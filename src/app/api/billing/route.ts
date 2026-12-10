import { NextResponse } from 'next/server';
import {
  createQuickBill,
  getShopSnapshot,
  recordVoiceSale,
  sendCustomerAlert,
  undoQuickBill,
} from '@/lib/data-service';
import { parseVoiceSaleTranscript } from '@/lib/voiceSaleParser';
import {
  boundedString,
  hasJsonContentType,
  isValidLocale,
  parseJsonBody,
} from '@/lib/api-validation';
import type { PaymentMode } from '@/types/kiranaiq';

export const dynamic = 'force-dynamic';

export async function GET() {
  const snapshot = await getShopSnapshot();
  return NextResponse.json({
    currentItems: snapshot.currentItems,
    salesBills: snapshot.salesBills,
    customerAlerts: snapshot.customerAlerts,
    khataList: snapshot.khataList,
    agentTasks: snapshot.agentTasks,
    todaySalesInr: snapshot.todaySalesInr,
    monthlyBreakdown: snapshot.monthlyBreakdown,
  });
}

export async function POST(request: Request) {
  if (!hasJsonContentType(request)) {
    return NextResponse.json(
      { error: 'Content-Type must be application/json' },
      { status: 415 }
    );
  }

  const body = await parseJsonBody<{
    action?: unknown;
    customerName?: unknown;
    customerPhone?: unknown;
    isGstInvoice?: unknown;
    paymentMode?: unknown;
    khataCustomerId?: unknown;
    lines?: unknown;
    alertType?: unknown;
    customerTarget?: unknown;
    locale?: unknown;
    message?: unknown;
    transcript?: unknown;
  }>(request);

  if (!body) {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    if (body.action === 'generate_bill') {
      if (!Array.isArray(body.lines) || body.lines.length === 0 || body.lines.length > 50) {
        return NextResponse.json(
          { error: 'lines must be a non-empty array of at most 50 items' },
          { status: 400 }
        );
      }

      const parsedLines: { itemId: string; qty: number }[] = [];
      for (const entry of body.lines) {
        if (!entry || typeof entry !== 'object') {
          return NextResponse.json({ error: 'Invalid bill line item' }, { status: 400 });
        }
        const record = entry as { itemId?: unknown; qty?: unknown };
        const itemId = boundedString(record.itemId, 80);
        if (
          !itemId ||
          typeof record.qty !== 'number' ||
          !Number.isFinite(record.qty) ||
          record.qty < 1 ||
          record.qty > 500
        ) {
          return NextResponse.json(
            { error: 'Each line requires itemId and qty between 1 and 500' },
            { status: 400 }
          );
        }
        parsedLines.push({ itemId, qty: Math.floor(record.qty) });
      }

      const customerName =
        body.customerName !== undefined ? boundedString(body.customerName, 80) : undefined;
      if (body.customerName !== undefined && customerName === null) {
        return NextResponse.json(
          { error: 'customerName must be <= 80 characters' },
          { status: 400 }
        );
      }

      const customerPhone =
        body.customerPhone !== undefined ? boundedString(body.customerPhone, 30) : undefined;
      if (body.customerPhone !== undefined && customerPhone === null) {
        return NextResponse.json(
          { error: 'customerPhone must be <= 30 characters' },
          { status: 400 }
        );
      }

      const paymentMode: PaymentMode =
        body.paymentMode === 'khata'
          ? 'khata'
          : body.paymentMode === 'cash'
          ? 'cash'
          : 'upi';

      const khataCustomerId =
        body.khataCustomerId !== undefined
          ? boundedString(body.khataCustomerId, 64)
          : undefined;
      if (body.khataCustomerId !== undefined && khataCustomerId === null) {
        return NextResponse.json(
          { error: 'khataCustomerId must be <= 64 characters' },
          { status: 400 }
        );
      }

      if (paymentMode === 'khata' && !khataCustomerId && (!customerName || customerName.trim().length === 0)) {
        return NextResponse.json(
          { error: 'Please select or enter a customer name for Khata billing' },
          { status: 400 }
        );
      }

      const result = await createQuickBill({
        customerName: customerName ?? undefined,
        customerPhone: customerPhone ?? undefined,
        isGstInvoice: body.isGstInvoice !== false,
        paymentMode,
        khataCustomerId: khataCustomerId ?? undefined,
        lines: parsedLines,
      });
      return NextResponse.json({ ok: true, ...result });
    }

    if (body.action === 'send_alert') {
      const message = boundedString(body.message, 400);
      if (!message || message.length === 0) {
        return NextResponse.json(
          { error: 'Alert message is required (max 400 characters)' },
          { status: 400 }
        );
      }
      const customerTarget =
        boundedString(body.customerTarget, 120) ?? 'Local Neighbourhood Customers';
      const locale = isValidLocale(body.locale) ? body.locale : 'en';
      const alertType =
        body.alertType === 'bill_receipt' || body.alertType === 'khata_reminder'
          ? body.alertType
          : 'restock_broadcast';

      const result = await sendCustomerAlert({
        alertType,
        customerTarget,
        locale,
        message,
      });
      return NextResponse.json({ ok: true, ...result });
    }

    if (body.action === 'voice_sale') {
      const transcript = boundedString(body.transcript, 300);
      if (!transcript || transcript.length === 0) {
        return NextResponse.json(
          { error: 'Voice transcript is required (max 300 characters)' },
          { status: 400 }
        );
      }
      const locale = isValidLocale(body.locale) ? body.locale : 'en';
      const snapshot = await getShopSnapshot();
      const parsed = parseVoiceSaleTranscript(
        transcript,
        snapshot.currentItems,
        snapshot.khataList
      );
      if (!parsed.isSaleIntent) {
        return NextResponse.json(
          {
            error:
              'Could not detect a sale amount in that phrase. Example: "Aaj 200 rs ka Maaza gaya" or "Ramesh ke khate mein 200 rs ka Maaza likh do"',
          },
          { status: 400 }
        );
      }
      const recorded = await recordVoiceSale(parsed, locale);
      const updated = await getShopSnapshot();
      return NextResponse.json({
        ok: true,
        recorded,
        salesBills: updated.salesBills,
        currentItems: updated.currentItems,
        khataList: updated.khataList,
        agentTasks: updated.agentTasks,
        todaySalesInr: updated.todaySalesInr,
        monthlyBreakdown: updated.monthlyBreakdown,
      });
    }

    return NextResponse.json({ error: 'Invalid billing action' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Billing request failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const billId = boundedString(searchParams.get('billId'), 80);
  if (!billId || billId.length === 0) {
    return NextResponse.json({ error: 'Valid billId is required' }, { status: 400 });
  }
  try {
    const result = await undoQuickBill(billId);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to undo invoice';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
