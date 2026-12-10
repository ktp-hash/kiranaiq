'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Megaphone,
  Mic,
  MicOff,
  Minus,
  Plus,
  ReceiptText,
  RotateCcw,
  Send,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useGlobalSearch } from '@/lib/SearchContext';
import { useToast } from '@/components/ui/ToastContext';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { speakConfirmation, useVoiceInput } from '@/hooks/useVoiceInput';
import { formatINR } from '@/lib/formatters';
import type {
  CustomerAlertLog,
  KhataEntry,
  Locale,
  PaymentMode,
  QuickBillRecord,
  RecordedVoiceSaleResult,
  ShopCurrentItem,
} from '@/types/kiranaiq';

interface QuickBillingViewProps {
  initialCurrentItems: ShopCurrentItem[];
  initialBills: QuickBillRecord[];
  initialAlerts: CustomerAlertLog[];
  initialKhataList: KhataEntry[];
  initialTodaySalesInr: number;
}

const LOCALE_RESTOCK_TEMPLATES: Record<Locale, string> = {
  en: 'Fresh stock arrived at Sri Lakshmi Stores! Chilled Amul Kool & Dark Fantasy Biscuits now available. Visit us today!',
  hi: 'श्री लक्ष्मी स्टोर्स में ताज़ा स्टॉक आ गया है! ठंडी Amul Kool और Dark Fantasy बिस्कुट अभी उपलब्ध हैं। आज ही पधारें!',
  kn: 'ಶ್ರೀ ಲಕ್ಷ್ಮಿ ಸ್ಟೋರ್ಸ್‌ನಲ್ಲಿ ತಾಜಾ ಸ್ಟಾಕ್ ಬಂದಿದೆ! ತಂಪಾದ Amul Kool ಮತ್ತು Dark Fantasy ಬಿಸ್ಕತ್ತು ಈಗ ಲಭ್ಯವಿದೆ. ಇಂದೇ ಭೇಟಿ ನೀಡಿ!',
};

function buildReceiptTemplate(locale: Locale, invoiceNo: string, amount: number): string {
  const formatted = formatINR(amount);
  if (locale === 'hi') {
    return `श्री लक्ष्मी स्टोर्स से खरीदारी के लिए धन्यवाद! आपका डिजिटल बिल #${invoiceNo} (${formatted}) कन्फर्म हो गया है।`;
  }
  if (locale === 'kn') {
    return `ಶ್ರೀ ಲಕ್ಷ್ಮಿ ಸ್ಟೋರ್ಸ್‌ನಲ್ಲಿ ಖರೀದಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಬಿಲ್ #${invoiceNo} (${formatted}) ದೃಢೀಕರಿಸಲಾಗಿದೆ.`;
  }
  return `Thank you for shopping at Sri Lakshmi Stores! Your digital bill #${invoiceNo} of ${formatted} is confirmed.`;
}

export function QuickBillingView({
  initialCurrentItems,
  initialBills,
  initialAlerts,
  initialKhataList,
  initialTodaySalesInr,
}: QuickBillingViewProps) {
  const { locale, t, getLocalizedName } = useLanguage();
  const { searchQuery } = useGlobalSearch();
  const { showToast } = useToast();

  const [shelfItems, setShelfItems] = useState<ShopCurrentItem[]>(initialCurrentItems);
  const [bills, setBills] = useState<QuickBillRecord[]>(initialBills);
  const [alerts, setAlerts] = useState<CustomerAlertLog[]>(initialAlerts);
  const [khataList, setKhataList] = useState<KhataEntry[]>(initialKhataList);
  const [todaySales, setTodaySales] = useState<number>(initialTodaySalesInr);

  useEffect(() => {
    setShelfItems(initialCurrentItems);
  }, [initialCurrentItems]);

  useEffect(() => {
    setBills(initialBills);
  }, [initialBills]);

  useEffect(() => {
    setAlerts(initialAlerts);
  }, [initialAlerts]);

  useEffect(() => {
    setKhataList(initialKhataList);
  }, [initialKhataList]);

  useEffect(() => {
    setTodaySales(initialTodaySalesInr);
  }, [initialTodaySalesInr]);

  const [cartQty, setCartQty] = useState<Record<string, number>>({
    [initialCurrentItems[0]?.id ?? 'cur-1']: 2,
    [initialCurrentItems[2]?.id ?? 'cur-3']: 2,
  });
  const [customerName, setCustomerName] = useState('Rohan Kulkarni');
  const [customerPhone, setCustomerPhone] = useState('+91 98450 22334');
  const [selectedKhataId, setSelectedKhataId] = useState<string>(
    initialKhataList[0]?.id ?? 'new'
  );
  const [isGstInvoice, setIsGstInvoice] = useState<boolean>(true);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('upi');
  const [billingBusy, setBillingBusy] = useState(false);
  const [sendingAlertId, setSendingAlertId] = useState<string | null>(null);
  const [agentRestocked, setAgentRestocked] = useState<Record<string, boolean>>({});
  const [voiceNote, setVoiceNote] = useState('');
  const [voiceBusy, setVoiceBusy] = useState(false);

  const selectedKhataAccount = useMemo(
    () => khataList.find((k) => k.id === selectedKhataId),
    [khataList, selectedKhataId]
  );

  const submitVoiceSale = async (textToParse: string, fromMic = false) => {
    const clean = textToParse.trim();
    if (!clean || voiceBusy) return;
    setVoiceBusy(true);
    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'voice_sale',
          transcript: clean,
          locale,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        recorded?: RecordedVoiceSaleResult;
        salesBills?: QuickBillRecord[];
        currentItems?: ShopCurrentItem[];
        khataList?: KhataEntry[];
        todaySalesInr?: number;
      };
      if (!res.ok || !data.ok || !data.recorded) {
        showToast('Could not parse sale', data.error ?? 'Try: "Aaj 200 rs ka Maaza gaya"', 'warning');
        return;
      }
      if (data.salesBills) setBills(data.salesBills);
      if (data.currentItems) setShelfItems(data.currentItems);
      if (data.khataList) setKhataList(data.khataList);
      if (typeof data.todaySalesInr === 'number') setTodaySales(data.todaySalesInr);
      setVoiceNote('');
      if (data.recorded.bill.payment_mode === 'khata' && data.recorded.khataEntry) {
        showToast(
          `Added to ${data.recorded.khataEntry.customer_name}'s Khata (#${data.recorded.bill.invoice_no})`,
          data.recorded.thresholdTriggered
            ? `₹500 Limit Crossed! Balance: ${formatINR(data.recorded.khataEntry.due_inr)}`
            : `${data.recorded.parsed.product_name} • Balance: ${formatINR(data.recorded.khataEntry.due_inr)}`,
          data.recorded.thresholdTriggered ? 'warning' : 'success'
        );
      } else {
        showToast(
          `Voice Sale Saved (#${data.recorded.bill.invoice_no})`,
          `${data.recorded.parsed.product_name} • ${formatINR(data.recorded.bill.grand_total_inr)}`
        );
      }
      if (fromMic) {
        speakConfirmation(data.recorded.confirmationSpeech, locale);
      }
    } finally {
      setVoiceBusy(false);
    }
  };

  const handleUndoInvoice = async (billId: string) => {
    const res = await fetch(`/api/billing?billId=${encodeURIComponent(billId)}`, {
      method: 'DELETE',
    });
    const data = (await res.json()) as {
      ok?: boolean;
      salesBills?: QuickBillRecord[];
      currentItems?: ShopCurrentItem[];
      khataList?: KhataEntry[];
      todaySalesInr?: number;
    };
    if (data.ok) {
      if (data.salesBills) setBills(data.salesBills);
      if (data.currentItems) setShelfItems(data.currentItems);
      if (data.khataList) setKhataList(data.khataList);
      if (typeof data.todaySalesInr === 'number') setTodaySales(data.todaySalesInr);
      showToast('Invoice Undone', 'Stock, Khata & sales tally restored.');
    }
  };

  const voice = useVoiceInput(locale, (finalText) => {
    setVoiceNote(finalText);
    void submitVoiceSale(finalText, true);
  });

  const filteredShelf = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return shelfItems;
    return shelfItems.filter((item) =>
      `${item.name_en} ${item.name_hi} ${item.name_kn} ${item.category}`
        .toLowerCase()
        .includes(q)
    );
  }, [shelfItems, searchQuery]);

  // Press Enter inside Quick Search to add +1 of top matching item
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const active = document.activeElement as HTMLInputElement | null;
      if (active?.type === 'search' && searchQuery.trim() && filteredShelf.length > 0) {
        e.preventDefault();
        const topItem = filteredShelf[0];
        if (topItem.stock_qty > 0) {
          setCartQty((prev) => ({
            ...prev,
            [topItem.id]: Math.min(topItem.stock_qty, (prev[topItem.id] ?? 0) + 1),
          }));
          showToast('Added +1 to Bill', getLocalizedName(topItem));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredShelf, searchQuery, getLocalizedName, showToast]);

  const billPreview = useMemo(() => {
    const lines = shelfItems
      .map((item) => {
        const qty = cartQty[item.id] ?? 0;
        if (qty <= 0) return null;
        const lineTotal = qty * item.selling_price_inr;
        const gst = isGstInvoice
          ? Math.round(lineTotal - lineTotal / (1 + item.gst_pct / 100))
          : 0;
        return { item, qty, lineTotal, gst };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const grandTotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const gstTotal = lines.reduce((s, l) => s + l.gst, 0);
    const subtotal = Math.round(grandTotal - gstTotal);

    return { lines, subtotal, gstTotal, grandTotal };
  }, [shelfItems, cartQty, isGstInvoice]);

  const lowStockItems = useMemo(
    () => shelfItems.filter((item) => item.stock_qty < 5),
    [shelfItems]
  );

  const latestBill = bills[0];
  const latestInvoiceNo = latestBill?.invoice_no ?? 'INV-104';
  const latestBillAmount = latestBill?.grand_total_inr ?? 145;

  const restockDraftText = LOCALE_RESTOCK_TEMPLATES[locale];
  const receiptDraftText = buildReceiptTemplate(
    locale,
    latestInvoiceNo,
    latestBillAmount
  );

  const updateCart = (itemId: string, nextQty: number, maxStock: number) => {
    const clamped = Math.max(0, Math.min(Math.max(1, maxStock), nextQty));
    setCartQty((prev) => ({ ...prev, [itemId]: clamped }));
  };

  const handleGenerateBill = async () => {
    if (billPreview.lines.length === 0 || billingBusy) return;
    if (
      paymentMode === 'khata' &&
      selectedKhataId === 'new' &&
      customerName.trim().length === 0
    ) {
      showToast('Customer Name Needed', 'Enter a customer name for Khata billing.', 'warning');
      return;
    }

    setBillingBusy(true);
    try {
      const effectiveCustomerName =
        paymentMode === 'khata' && selectedKhataAccount
          ? selectedKhataAccount.customer_name
          : customerName;
      const effectiveCustomerPhone =
        paymentMode === 'khata' && selectedKhataAccount
          ? selectedKhataAccount.phone
          : customerPhone;

      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_bill',
          customerName: effectiveCustomerName,
          customerPhone: effectiveCustomerPhone,
          isGstInvoice,
          paymentMode,
          khataCustomerId:
            paymentMode === 'khata' && selectedKhataId !== 'new'
              ? selectedKhataId
              : undefined,
          lines: billPreview.lines.map((l) => ({
            itemId: l.item.id,
            qty: l.qty,
          })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        bill?: QuickBillRecord;
        currentItems?: ShopCurrentItem[];
        customerAlerts?: CustomerAlertLog[];
        khataList?: KhataEntry[];
        todaySalesInr?: number;
      };
      if (data.ok && data.bill) {
        setBills((prev) => [data.bill!, ...prev]);
        if (data.currentItems) setShelfItems(data.currentItems);
        if (data.customerAlerts) setAlerts(data.customerAlerts);
        if (data.khataList) setKhataList(data.khataList);
        if (typeof data.todaySalesInr === 'number') setTodaySales(data.todaySalesInr);
        setCartQty({});

        if (data.bill.payment_mode === 'khata') {
          const updatedAcct = data.khataList?.find(
            (k) => k.id === data.bill!.khata_customer_id
          );
          showToast(
            `Added to ${data.bill.customer_name}'s Khata (#${data.bill.invoice_no})`,
            updatedAcct?.threshold_reached
              ? `₹500 Threshold Reached! Due: ${formatINR(updatedAcct.due_inr)}`
              : `Khata balance updated: ${formatINR(updatedAcct?.due_inr ?? data.bill.grand_total_inr)} / ₹500`,
            updatedAcct?.threshold_reached ? 'warning' : 'success'
          );
        } else if (data.bill.low_stock_alerts.length > 0) {
          showToast(
            `Bill #${data.bill.invoice_no} Generated (${formatINR(data.bill.grand_total_inr)})`,
            `Stock deducted! Low-stock alert triggered for ${data.bill.low_stock_alerts[0].name_en}.`,
            'warning'
          );
        } else {
          showToast(
            `Bill #${data.bill.invoice_no} Generated (${formatINR(data.bill.grand_total_inr)})`,
            'Shelf stock automatically deducted.'
          );
        }
      } else if (data.error) {
        showToast('Could not generate bill', data.error, 'warning');
      }
    } finally {
      setBillingBusy(false);
    }
  };

  const handleAgentAddRestock = async (itemId: string, itemName: string) => {
    await fetch('/api/shop/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_buy_list',
        trendId: 'trend-amul-kool',
        cartonsQty: 1,
      }),
    });
    setAgentRestocked((prev) => ({ ...prev, [itemId]: true }));
    showToast('Added 1 Carton to Buy List', `Restock queued after low stock on ${itemName}.`);
  };

  const handleSendAlert = async (
    key: 'restock_broadcast' | 'bill_receipt',
    target: string,
    message: string
  ) => {
    setSendingAlertId(key);
    try {
      const res = await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_alert',
          alertType: key,
          customerTarget: target,
          locale,
          message,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        customerAlerts?: CustomerAlertLog[];
      };
      if (data.ok && data.customerAlerts) {
        setAlerts(data.customerAlerts);
        showToast('Customer Alert Delivered', target);
      }
    } finally {
      setSendingAlertId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1113]">
          {t.billing.title}
        </h1>
        <p className="text-base text-[#574B4E]">{t.billing.subtitle}</p>
      </header>

      {/* Speak a Sale (Voice Quick-Log) Pill Bar */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F9E8EC] text-[#65081B] text-[12px] font-bold uppercase tracking-wider">
              Voice Quick-Log
            </span>
            <h2 className="font-display text-lg font-bold text-[#1A1113]">
              Speak a Sale (Hinglish, Hindi, Kannada or English)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={voiceBusy}
              onClick={() => submitVoiceSale('aj 200 rs nka mazza gya')}
              className="text-[13px] font-semibold px-3 py-1.5 rounded-full bg-[#FBF4ED] border border-[#E6DCD2] text-[#65081B] hover:bg-[#F9E8EC] transition-colors"
            >
              Try Cash: &ldquo;aj 200 rs ka maaza gaya&rdquo;
            </button>
            <button
              type="button"
              disabled={voiceBusy}
              onClick={() => submitVoiceSale('Ramesh ke khate mein 200 rs ka Maaza likh do')}
              className="text-[13px] font-semibold px-3 py-1.5 rounded-full bg-[#FEF3C7] border border-[#B45309]/30 text-[#B45309] hover:bg-[#FDE68A]/50 transition-colors"
            >
              Try Khata: &ldquo;Ramesh ke khate mein 200 rs ka Maaza&rdquo;
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitVoiceSale(voiceNote);
          }}
          className="flex flex-wrap items-center gap-2.5"
        >
          <button
            type="button"
            onClick={voice.isListening ? voice.stopListening : voice.startListening}
            aria-label={voice.isListening ? 'Stop mic' : 'Tap mic to speak sale'}
            className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full font-semibold text-[14px] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] ${
              voice.isListening
                ? 'bg-[#65081B] text-[#FFFFFF] border-[#65081B] animate-pulse'
                : 'bg-[#F9E8EC] text-[#65081B] border-[#E6DCD2] hover:bg-[#F5ECE3]'
            }`}
          >
            {voice.isListening ? (
              <MicOff className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            ) : (
              <Mic className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            )}
            <span>{voice.isListening ? 'Listening...' : 'Tap Mic'}</span>
          </button>

          <input
            type="text"
            value={voice.isListening && voice.transcript ? voice.transcript : voiceNote}
            onChange={(e) => setVoiceNote(e.target.value)}
            placeholder="Say: 'Aaj 200 rs ka Maaza gaya' or 'Ramesh ke khate mein 200 rs ka Maaza likh do'"
            className="flex-1 min-w-[240px] min-h-[48px] px-4 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-full text-base text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
          />

          <button
            type="submit"
            disabled={voiceBusy || !voiceNote.trim()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 rounded-full bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] font-semibold text-[15px] disabled:opacity-50"
          >
            <Send className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{voiceBusy ? 'Saving...' : 'Log Voice Sale'}</span>
          </button>
        </form>

        {voice.error ? (
          <p className="text-[13px] text-[#B45309] font-medium">{voice.error}</p>
        ) : null}
      </section>

      {/* Top KPI Summary Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <KpiCard
          title={t.billing.todaySalesTitle}
          value={formatINR(todaySales)}
          subtitle={`${bills.length} ${t.billing.billsCountSub}`}
          icon={<TrendingUp className="w-5 h-5 text-[#15803D]" strokeWidth={1.75} />}
          tone="profit"
        />
        <KpiCard
          title={t.billing.lowStockCountTitle}
          value={`${lowStockItems.length} SKUs`}
          subtitle={t.billing.lowStockCountSub}
          icon={<AlertTriangle className="w-5 h-5 text-[#B45309]" strokeWidth={1.75} />}
          tone={lowStockItems.length > 0 ? 'warning' : 'default'}
        />
        <KpiCard
          title={t.billing.alertsSentTitle}
          value={`${alerts.length} Sent`}
          subtitle={t.billing.alertsSentSub}
          icon={<Megaphone className="w-5 h-5 text-[#65081B]" strokeWidth={1.75} />}
          tone="crimson"
        />
      </section>

      {/* Agentic AI Low-Stock Action Card */}
      {lowStockItems.length > 0 ? (
        <section className="bg-[#FEF3C7]/40 border-2 border-[#FDE68A] rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-[#65081B] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#FFFFFF]">
              <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span className="text-[13px] font-bold uppercase tracking-wider">
                {t.billing.agentAlertTitle}
              </span>
            </div>
            <span className="font-mono text-[13px] font-bold text-[#FBF4ED]">
              {lowStockItems.length} item(s) &lt; 5 units
            </span>
          </div>
          <div className="p-5 flex flex-col gap-3">
            {lowStockItems.map((low) => {
              const added = Boolean(agentRestocked[low.id]);
              return (
                <div
                  key={low.id}
                  className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-base font-bold text-[#1A1113]">
                      {getLocalizedName(low)}{' '}
                      <span className="font-mono text-[#B45309]">
                        ({low.stock_qty} left)
                      </span>
                    </p>
                    <p className="text-[14px] text-[#574B4E]">
                      Kirana Sahayak recommends adding 1 restock carton before evening rush.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={added}
                      onClick={() => handleAgentAddRestock(low.id, getLocalizedName(low))}
                      className={`min-h-[44px] px-4 py-2 rounded-lg text-[14px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                        added
                          ? 'bg-[#ECFDF5] text-[#15803D] border border-[#15803D]'
                          : 'bg-[#65081B] text-[#FFFFFF] hover:bg-[#4D0514]'
                      }`}
                    >
                      {added ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                          <span>Added to Buy List</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" strokeWidth={1.75} />
                          <span>{t.billing.agentRestockBtn}</span>
                        </>
                      )}
                    </button>
                    <Link
                      href="/dashboard/mylist"
                      className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E6DCD2] text-[14px] font-semibold text-[#65081B] hover:bg-[#F9E8EC] inline-flex items-center"
                    >
                      View Shop List
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* TOP HALF: Quick Counter Billing + Auto Stock Deduction */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F5ECE3]">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1A1113]">
                {t.billing.shelfTitle}
              </h2>
              <p className="text-[14px] text-[#574B4E]">{t.billing.shelfSub}</p>
            </div>
            <StatusBadge tone="crimson" className="font-mono">
              {shelfItems.length} Shelf SKUs
            </StatusBadge>
          </div>

          <p className="text-[13px] font-medium text-[#574B4E] bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg px-3 py-1.5">
            {t.billing.enterHint}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-semibold text-[#574B4E]">
                {t.billing.customerName}
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="min-h-[44px] px-3 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-semibold text-[#574B4E]">
                {t.billing.customerPhone}
              </label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="min-h-[44px] px-3 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base font-mono text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
              />
            </div>
          </div>

          <ul className="flex flex-col divide-y divide-[#E6DCD2]">
            {filteredShelf.map((item) => {
              const selectedQty = cartQty[item.id] ?? 0;
              const isLow = item.stock_qty < 5;
              return (
                <li
                  key={item.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-base font-bold text-[#1A1113]">
                      {getLocalizedName(item)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="font-mono tabular-nums text-[14px] font-semibold text-[#1A1113]">
                        {formatINR(item.selling_price_inr)}
                      </span>
                      <span className="text-[13px] text-[#574B4E] font-mono">
                        GST {item.gst_pct}%
                      </span>
                      <StatusBadge tone={isLow ? 'warning' : 'profit'} className="font-mono">
                        {isLow ? `Low: ${item.stock_qty} left` : `Stock: ${item.stock_qty}`}
                      </StatusBadge>
                    </div>
                  </div>

                  <div className="inline-flex items-center border border-[#D5C7BA] rounded-lg bg-[#FBF4ED] overflow-hidden">
                    <button
                      type="button"
                      disabled={selectedQty <= 0}
                      onClick={() => updateCart(item.id, selectedQty - 1, item.stock_qty)}
                      aria-label={`Remove one ${item.name_en}`}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center border-r border-[#E6DCD2] hover:bg-[#FFFFFF] disabled:opacity-40"
                    >
                      <Minus className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                    <span className="px-3.5 font-mono font-bold tabular-nums text-base min-w-[44px] text-center">
                      {selectedQty}
                    </span>
                    <button
                      type="button"
                      disabled={item.stock_qty <= 0 || selectedQty >= item.stock_qty}
                      onClick={() => updateCart(item.id, selectedQty + 1, item.stock_qty)}
                      aria-label={`Add one ${item.name_en}`}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center border-l border-[#E6DCD2] hover:bg-[#FFFFFF] disabled:opacity-40"
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right 5 cols: Instant Digital Receipt / GST Bill */}
        <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl overflow-hidden shadow-sm lg:sticky lg:top-24">
          <div className="bg-[#65081B] px-5 py-3.5 flex items-center justify-between gap-2 text-[#FFFFFF]">
            <div className="flex items-center gap-2">
              <ReceiptText className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="text-[13px] font-bold uppercase tracking-wider">
                {t.billing.receiptHeader}
              </span>
            </div>
            <span className="font-mono text-[13px] font-bold text-[#FBF4ED]">
              #{latestInvoiceNo}
            </span>
          </div>

          <div className="p-5 flex flex-col gap-4">
            {/* GST vs Simple Estimate Slip Toggle */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg">
              <button
                type="button"
                onClick={() => setIsGstInvoice(false)}
                className={`min-h-[40px] px-2 rounded-md text-[13px] font-semibold transition-colors ${
                  !isGstInvoice
                    ? 'bg-[#FFFFFF] text-[#65081B] border border-[#E6DCD2]'
                    : 'text-[#574B4E]'
                }`}
              >
                {t.billing.estimateSlip}
              </button>
              <button
                type="button"
                onClick={() => setIsGstInvoice(true)}
                className={`min-h-[40px] px-2 rounded-md text-[13px] font-semibold transition-colors ${
                  isGstInvoice
                    ? 'bg-[#FFFFFF] text-[#65081B] border border-[#E6DCD2]'
                    : 'text-[#574B4E]'
                }`}
              >
                {t.billing.gstInvoice}
              </button>
            </div>

            {/* 2-Option Payment Selector: Paid Now vs Khata (Pay at ₹500) */}
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#FBF4ED] border border-[#E6DCD2] rounded-xl">
                <button
                  type="button"
                  onClick={() => setPaymentMode(paymentMode === 'cash' ? 'cash' : 'upi')}
                  className={`min-h-[42px] px-2.5 rounded-lg text-[13px] font-bold transition-colors ${
                    paymentMode !== 'khata'
                      ? 'bg-[#65081B] text-[#FFFFFF]'
                      : 'text-[#574B4E] hover:text-[#1A1113]'
                  }`}
                >
                  {t.reports.cashUpiNow}
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('khata')}
                  className={`min-h-[42px] px-2.5 rounded-lg text-[13px] font-bold transition-colors ${
                    paymentMode === 'khata'
                      ? 'bg-[#B45309] text-[#FFFFFF]'
                      : 'text-[#574B4E] hover:text-[#1A1113]'
                  }`}
                >
                  {t.reports.payAtThreshold}
                </button>
              </div>

              {paymentMode !== 'khata' ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#574B4E]">
                    Payment Mode:
                  </span>
                  <div className="inline-flex gap-1.5">
                    {(['cash', 'upi'] as const).map((mode) => {
                      const active = paymentMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setPaymentMode(mode)}
                          className={`min-h-[36px] px-3 rounded-full text-[13px] font-bold border transition-colors ${
                            active
                              ? 'bg-[#65081B] text-[#FFFFFF] border-[#65081B]'
                              : 'bg-[#FBF4ED] text-[#574B4E] border-[#E6DCD2]'
                          }`}
                        >
                          {mode === 'cash' ? t.billing.payCash : t.billing.payUpi}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-[#FEF3C7]/45 border border-[#B45309]/30 rounded-xl p-3 flex flex-col gap-2.5">
                  <label className="text-[12px] font-bold uppercase tracking-wider text-[#B45309] flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span>Select Khata Customer (₹500 Pay Limit)</span>
                  </label>
                  <select
                    aria-label="Select Khata Customer"
                    value={selectedKhataId}
                    onChange={(e) => setSelectedKhataId(e.target.value)}
                    className="min-h-[44px] px-3 py-2 bg-[#FFFFFF] border border-[#E6DCD2] rounded-lg text-[14px] font-semibold text-[#1A1113] focus:border-[#65081B] focus:outline-none"
                  >
                    {khataList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.customer_name} ({formatINR(k.due_inr)} / {formatINR(k.threshold_inr)})
                      </option>
                    ))}
                    <option value="new">+ New Customer (Use Name Above)</option>
                  </select>

                  {selectedKhataAccount ? (
                    <div className="text-[13px] flex flex-col gap-1 tabular-nums">
                      <div className="flex justify-between text-[#574B4E]">
                        <span>Current Due:</span>
                        <span className="font-mono font-bold text-[#1A1113]">
                          {formatINR(selectedKhataAccount.due_inr)}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span className="text-[#1A1113]">After This Bill:</span>
                        <span
                          className={`font-mono ${
                            selectedKhataAccount.due_inr + billPreview.grandTotal >=
                            selectedKhataAccount.threshold_inr
                              ? 'text-[#B45309]'
                              : 'text-[#65081B]'
                          }`}
                        >
                          {formatINR(
                            selectedKhataAccount.due_inr + billPreview.grandTotal
                          )}{' '}
                          / {formatINR(selectedKhataAccount.threshold_inr)}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2 text-[14px]">
              <span className="font-semibold text-[#1A1113]">
                {paymentMode === 'khata' && selectedKhataAccount
                  ? selectedKhataAccount.customer_name
                  : customerName || 'Walk-in Customer'}
              </span>
              <span className="font-mono text-[#574B4E]">
                {paymentMode === 'khata'
                  ? 'KHATA • UNPAID'
                  : customerPhone || 'UPI / Cash'}
              </span>
            </div>

            {billPreview.lines.length === 0 ? (
              <p className="py-6 text-center text-base text-[#574B4E]">
                {t.billing.emptyBill}
              </p>
            ) : (
              <ul className="divide-y divide-dashed divide-[#D5C7BA] text-base">
                {billPreview.lines.map(({ item, qty, lineTotal }) => (
                  <li
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <span className="font-medium text-[#1A1113]">
                      {getLocalizedName(item)}{' '}
                      <span className="font-mono text-[14px] text-[#574B4E]">× {qty}</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[#1A1113]">
                      {formatINR(lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-[#E6DCD2] pt-3 flex flex-col gap-2 text-[15px] tabular-nums">
              <div className="flex justify-between text-[#574B4E]">
                <span>{t.billing.subtotal}</span>
                <span className="font-mono font-semibold text-[#1A1113]">
                  {formatINR(billPreview.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#574B4E]">
                <span>{t.billing.gst}</span>
                <span className="font-mono font-semibold text-[#1A1113]">
                  {formatINR(billPreview.gstTotal)}
                </span>
              </div>
              <div className="mt-1 rounded-xl bg-[#ECFDF5] border border-[#15803D]/25 px-4 py-3 flex items-center justify-between text-[#15803D]">
                <span className="font-bold text-base">{t.billing.grandTotal}</span>
                <span className="font-mono text-2xl font-extrabold tabular-nums">
                  {formatINR(billPreview.grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={billPreview.lines.length === 0 || billingBusy}
              onClick={handleGenerateBill}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#65081B] hover:bg-[#4D0514] active:bg-[#3B030F] text-[#FFFFFF] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <ReceiptText className="w-5 h-5 shrink-0" strokeWidth={1.75} />
              <span>
                {billingBusy
                  ? 'Generating...'
                  : paymentMode === 'khata'
                  ? 'Add Bill to Customer Khata'
                  : t.billing.generateBtn}
              </span>
            </button>
          </div>
        </aside>
      </section>

      {/* BOTTOM HALF: Automated Customer Communication & Restock Broadcast */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F5ECE3]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1A1113]">
              {t.billing.commsTitle}
            </h2>
            <p className="text-[14px] text-[#574B4E]">{t.billing.commsSub}</p>
          </div>
          <StatusBadge tone="crimson">English • हिंदी • ಕನ್ನಡ</StatusBadge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <article className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold uppercase tracking-wider text-[#65081B]">
                  {t.billing.draft1Title}
                </span>
                <StatusBadge tone="blue">Broadcast</StatusBadge>
              </div>
              <p className="text-base text-[#1A1113] leading-relaxed bg-[#FFFFFF] border border-[#E6DCD2] rounded-lg p-3.5">
                &ldquo;{restockDraftText}&rdquo;
              </p>
            </div>
            <button
              type="button"
              disabled={sendingAlertId === 'restock_broadcast'}
              onClick={() =>
                handleSendAlert(
                  'restock_broadcast',
                  'Nearby Neighbourhood Customers (Bidar 585401)',
                  restockDraftText
                )
              }
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{t.billing.sendAlertBtn}</span>
            </button>
          </article>

          <article className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold uppercase tracking-wider text-[#8A1228]">
                  {t.billing.draft2Title}
                </span>
                <StatusBadge tone="profit" className="font-mono">
                  #{latestInvoiceNo}
                </StatusBadge>
              </div>
              <p className="text-base text-[#1A1113] leading-relaxed bg-[#FFFFFF] border border-[#E6DCD2] rounded-lg p-3.5">
                &ldquo;{receiptDraftText}&rdquo;
              </p>
            </div>
            <button
              type="button"
              disabled={sendingAlertId === 'bill_receipt'}
              onClick={() =>
                handleSendAlert(
                  'bill_receipt',
                  `${latestBill?.customer_name ?? customerName} (${latestBill?.customer_phone ?? customerPhone})`,
                  receiptDraftText
                )
              }
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{t.billing.sendAlertBtn}</span>
            </button>
          </article>
        </div>

        {/* Sent Customer Messages Table */}
        <div className="border border-[#E6DCD2] rounded-xl overflow-x-auto">
          <div className="bg-[#65081B] px-5 py-2.5 text-[13px] font-bold uppercase tracking-wider text-[#FFFFFF]">
            {t.billing.sentLogTitle}
          </div>
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FBF4ED] border-b border-[#E6DCD2]">
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E]">
                  Recipient
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E]">
                  Message Sent
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E] text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DCD2]">
              {alerts.map((al) => (
                <tr key={al.id} className="hover:bg-[#FBF4ED]">
                  <td className="px-4 py-3.5 text-[14px] font-semibold text-[#1A1113] whitespace-nowrap">
                    {al.customer_target}
                  </td>
                  <td className="px-4 py-3.5 text-[14px] text-[#574B4E]">
                    {al.message}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <StatusBadge tone="profit">{t.billing.deliveredBadge}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Compact Customer Khata ₹500 Threshold Strip */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#F5ECE3]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1113]">
              Customer Khata ₹500 Pay Threshold Tracker
            </h2>
            <p className="text-[13px] text-[#574B4E]">
              Small purchases accumulate here until ₹500 is reached for consolidated settlement
            </p>
          </div>
          <Link
            href="/dashboard/reports"
            className="text-[14px] font-bold text-[#65081B] hover:underline"
          >
            Settle &amp; View Profit Breakdown →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {khataList.slice(0, 3).map((k) => {
            const pct = Math.min(100, Math.round((k.due_inr / k.threshold_inr) * 100));
            const reached = k.status === 'due' && k.threshold_reached;
            return (
              <div
                key={k.id}
                className={`rounded-xl border p-4 flex flex-col gap-2.5 ${
                  reached
                    ? 'bg-[#FEF3C7]/40 border-[#B45309]/40'
                    : 'bg-[#FBF4ED] border-[#E6DCD2]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1A1113] text-base truncate">
                    {k.customer_name}
                  </span>
                  <StatusBadge
                    tone={k.status === 'paid' ? 'profit' : reached ? 'warning' : 'crimson'}
                    className="font-mono shrink-0"
                  >
                    {k.status === 'paid'
                      ? t.reports.paidBadge
                      : reached
                      ? 'Limit Reached'
                      : `${pct}%`}
                  </StatusBadge>
                </div>
                <div className="flex items-center justify-between text-[13px] font-mono tabular-nums">
                  <span className="font-bold text-[#1A1113]">
                    {formatINR(k.due_inr)}
                  </span>
                  <span className="text-[#574B4E]">Limit {formatINR(k.threshold_inr)}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#FFFFFF] border border-[#E6DCD2] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      k.status === 'paid'
                        ? 'bg-[#15803D]'
                        : reached
                        ? 'bg-[#B45309]'
                        : 'bg-[#65081B]'
                    }`}
                    style={{ width: `${k.status === 'paid' ? 100 : pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Selling Invoices Ledger Table */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-[#65081B] px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[#FFFFFF]">
          <span className="text-[13px] font-bold uppercase tracking-wider">
            Recent Selling Invoices
          </span>
          <span className="font-mono text-[13px] text-[#FBF4ED]">
            {bills.length} Invoice(s)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FBF4ED] border-b border-[#E6DCD2]">
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E]">
                  Invoice
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E]">
                  Items &amp; Buyer
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E]">
                  Status &amp; Source
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E] text-right">
                  Total
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E] text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DCD2]">
              {bills.map((bill) => {
                const isVoice = bill.source === 'voice';
                return (
                  <tr key={bill.id} className="hover:bg-[#FBF4ED]/60">
                    <td className="px-4 py-3.5 font-mono text-[14px] font-bold text-[#1A1113] whitespace-nowrap">
                      #{bill.invoice_no}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[14px] font-semibold text-[#1A1113]">
                        {bill.items.map((i) => `${getLocalizedName(i)} ×${i.qty}`).join(', ')}
                      </p>
                      <p className="text-[13px] text-[#574B4E]">
                        {bill.customer_name} • {bill.payment_mode.toUpperCase()}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {bill.payment_status === 'khata_unpaid' ? (
                          <StatusBadge tone="warning">{t.reports.khataUnpaid}</StatusBadge>
                        ) : bill.payment_status === 'khata_settled' ? (
                          <StatusBadge tone="profit">{t.reports.khataSettled}</StatusBadge>
                        ) : (
                          <StatusBadge tone="profit">
                            Paid ({bill.payment_mode.toUpperCase()})
                          </StatusBadge>
                        )}
                        <StatusBadge tone={isVoice ? 'crimson' : 'blue'}>
                          {isVoice ? 'Voice Logged' : 'Counter Bill'}
                        </StatusBadge>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-base font-bold text-[#15803D]">
                      {formatINR(bill.grand_total_inr)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleUndoInvoice(bill.id)}
                        aria-label={`Undo invoice ${bill.invoice_no}`}
                        className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1 rounded-lg border border-[#E6DCD2] text-[13px] font-semibold text-[#65081B] hover:bg-[#F9E8EC]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Undo</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
