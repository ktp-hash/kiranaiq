import { NextResponse } from 'next/server';
import {
  getShopSnapshot,
  markKhataPaid,
  sendKhataReminder,
} from '@/lib/data-service';
import {
  boundedString,
  hasJsonContentType,
  isValidLocale,
  parseJsonBody,
} from '@/lib/api-validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const snapshot = await getShopSnapshot();
  return NextResponse.json({
    salesBills: snapshot.salesBills,
    khataList: snapshot.khataList,
    dailySeries: snapshot.dailySeries,
    topSellingItems: snapshot.topSellingItems,
    cashDrawer: snapshot.cashDrawer,
    monthlyBreakdown: snapshot.monthlyBreakdown,
    agentTasks: snapshot.agentTasks,
    todaySalesInr: snapshot.todaySalesInr,
    todayProfitInr: snapshot.todayProfitInr,
    customerAlerts: snapshot.customerAlerts,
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
    khataId?: unknown;
    locale?: unknown;
    itemized?: unknown;
  }>(request);

  if (!body) {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  const khataId = boundedString(body.khataId, 64);
  if (!khataId) {
    return NextResponse.json({ error: 'Valid khataId is required' }, { status: 400 });
  }

  try {
    if (body.action === 'send_khata_reminder' || body.action === 'send_itemized_khata_bill') {
      const locale = isValidLocale(body.locale) ? body.locale : 'en';
      const result = await sendKhataReminder({
        khataId,
        locale,
        itemized: body.action === 'send_itemized_khata_bill' || body.itemized === true,
      });
      return NextResponse.json({ ok: true, ...result });
    }

    if (body.action === 'mark_khata_paid') {
      const result = await markKhataPaid(khataId);
      return NextResponse.json({ ok: true, ...result });
    }

    return NextResponse.json({ error: 'Invalid reports action' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Reports action failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
