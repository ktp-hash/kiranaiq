'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  IndianRupee,
  Printer,
  Send,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useToast } from '@/components/ui/ToastContext';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/lib/formatters';
import type { CashDrawerSummary, TopSellingItemRow } from '@/lib/data-service';
import type {
  DailyReportPoint,
  KhataEntry,
  MonthlyProfitBreakdown,
  QuickBillRecord,
} from '@/types/kiranaiq';

type PeriodFilter = 'today' | 'week' | 'month';

interface ReportsOperationsViewProps {
  initialBills: QuickBillRecord[];
  initialKhataList: KhataEntry[];
  initialDailySeries: DailyReportPoint[];
  initialTopItems: TopSellingItemRow[];
  initialCashDrawer: CashDrawerSummary;
  initialMonthlyBreakdown: MonthlyProfitBreakdown;
}

export function ReportsOperationsView({
  initialBills,
  initialKhataList,
  initialDailySeries,
  initialTopItems,
  initialCashDrawer,
  initialMonthlyBreakdown,
}: ReportsOperationsViewProps) {
  const { locale, t, getLocalizedName } = useLanguage();
  const { showToast } = useToast();

  const [period, setPeriod] = useState<PeriodFilter>('week');
  const [bills, setBills] = useState<QuickBillRecord[]>(initialBills);
  const [khataList, setKhataList] = useState<KhataEntry[]>(initialKhataList);
  const [cashDrawer, setCashDrawer] = useState<CashDrawerSummary>(initialCashDrawer);
  const [monthlyBreakdown, setMonthlyBreakdown] = useState<MonthlyProfitBreakdown>(
    initialMonthlyBreakdown
  );

  useEffect(() => {
    setBills(initialBills);
  }, [initialBills]);

  useEffect(() => {
    setKhataList(initialKhataList);
  }, [initialKhataList]);

  useEffect(() => {
    setCashDrawer(initialCashDrawer);
  }, [initialCashDrawer]);

  useEffect(() => {
    setMonthlyBreakdown(initialMonthlyBreakdown);
  }, [initialMonthlyBreakdown]);
  const [busyKhataId, setBusyKhataId] = useState<string | null>(null);
  const [expandedKhata, setExpandedKhata] = useState<Record<string, boolean>>({
    'khata-3': true,
    'khata-1': true,
  });

  const periodStats = useMemo(() => {
    const todayPoint = initialDailySeries[initialDailySeries.length - 1] ?? {
      day_label: 'Today',
      revenue_inr: 0,
      profit_inr: 0,
    };

    if (period === 'today') {
      return {
        series: [todayPoint],
        revenue: todayPoint.revenue_inr,
        profit: todayPoint.profit_inr,
        multiplier: 1,
      };
    }

    if (period === 'week') {
      const revenue = initialDailySeries.reduce((s, p) => s + p.revenue_inr, 0);
      const profit = initialDailySeries.reduce((s, p) => s + p.profit_inr, 0);
      return {
        series: initialDailySeries,
        revenue,
        profit,
        multiplier: 4,
      };
    }

    // Month summary (4x weekly baseline + live today delta)
    const weekRevenue = initialDailySeries.reduce((s, p) => s + p.revenue_inr, 0);
    const weekProfit = initialDailySeries.reduce((s, p) => s + p.profit_inr, 0);
    return {
      series: [
        { day_label: 'Week 1', revenue_inr: 12400, profit_inr: 2480 },
        { day_label: 'Week 2', revenue_inr: 13850, profit_inr: 2770 },
        { day_label: 'Week 3', revenue_inr: 14620, profit_inr: 2940 },
        { day_label: 'This Week', revenue_inr: weekRevenue, profit_inr: weekProfit },
      ],
      revenue: 12400 + 13850 + 14620 + weekRevenue,
      profit: 2480 + 2770 + 2940 + weekProfit,
      multiplier: 12,
    };
  }, [period, initialDailySeries]);

  const maxChartRevenue = useMemo(
    () => Math.max(500, ...periodStats.series.map((p) => p.revenue_inr)),
    [periodStats.series]
  );

  const pendingKhataTotal = useMemo(
    () => khataList.reduce((s, k) => s + (k.status === 'due' ? k.due_inr : 0), 0),
    [khataList]
  );

  const handleExportCsv = () => {
    const headers = [
      'Date',
      'Invoice ID',
      'Customer',
      'Payment Mode (Cash/UPI vs Khata)',
      'Payment Status (Paid vs Unpaid)',
      'GST Type',
      'Items',
      'GST INR',
      'Total INR',
      'Est. Profit INR',
    ];
    const rows = bills.map((bill) => {
      const itemsText = bill.items.map((i) => `${i.name_en} x${i.qty}`).join('; ');
      const paymentModeLabel =
        bill.payment_mode === 'khata'
          ? 'Khata (Credit)'
          : bill.payment_mode === 'cash'
          ? 'Cash'
          : 'UPI';
      const paymentStatusLabel =
        bill.payment_status === 'khata_unpaid'
          ? 'Unpaid (Khata)'
          : bill.payment_status === 'khata_settled'
          ? 'Paid (Khata Settled)'
          : 'Paid';
      return [
        bill.created_at.slice(0, 10),
        bill.invoice_no,
        `"${bill.customer_name.replace(/"/g, '""')}"`,
        paymentModeLabel,
        paymentStatusLabel,
        bill.is_gst_invoice ? 'GST Tax Invoice' : 'Simple Estimate',
        `"${itemsText.replace(/"/g, '""')}"`,
        bill.gst_inr,
        bill.grand_total_inr,
        bill.estimated_profit_inr,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kiranaiq-sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Sales CSV Report Exported', `${bills.length} bill(s) downloaded.`);
  };

  const handlePrintZReport = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleSendKhataReminder = async (entry: KhataEntry, itemized = false) => {
    setBusyKhataId(entry.id);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: itemized ? 'send_itemized_khata_bill' : 'send_khata_reminder',
          khataId: entry.id,
          locale,
          itemized,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; khataList?: KhataEntry[] };
      if (data.ok && data.khataList) {
        setKhataList(data.khataList);
        showToast(
          itemized ? 'Itemized Khata Bill Sent' : t.reports.reminderSent,
          `${entry.customer_name} (${formatINR(entry.due_inr)})`
        );
      }
    } finally {
      setBusyKhataId(null);
    }
  };

  const handleMarkKhataPaid = async (entry: KhataEntry) => {
    setBusyKhataId(entry.id);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'mark_khata_paid',
          khataId: entry.id,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        khataList?: KhataEntry[];
        salesBills?: QuickBillRecord[];
        cashDrawer?: CashDrawerSummary;
        monthlyBreakdown?: MonthlyProfitBreakdown;
      };
      if (data.ok && data.khataList) {
        setKhataList(data.khataList);
        if (data.salesBills) setBills(data.salesBills);
        if (data.cashDrawer) setCashDrawer(data.cashDrawer);
        if (data.monthlyBreakdown) setMonthlyBreakdown(data.monthlyBreakdown);
        showToast(
          'Khata Settled & Profit Realized',
          `${entry.customer_name} • ${formatINR(entry.due_inr)} marked Paid (Khata Settled).`
        );
      }
    } finally {
      setBusyKhataId(null);
    }
  };

  const getKhataNote = (entry: KhataEntry) =>
    locale === 'hi' ? entry.note_hi : locale === 'kn' ? entry.note_kn : entry.note_en;

  const filterButtons: { id: PeriodFilter; label: string }[] = [
    { id: 'today', label: t.reports.filterToday },
    { id: 'week', label: t.reports.filterWeek },
    { id: 'month', label: t.reports.filterMonth },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header + Action Buttons */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1113]">
            {t.reports.title}
          </h1>
          <p className="text-base text-[#574B4E]">{t.reports.subtitle}</p>
        </div>

        <div className="print:hidden flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-xl bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] text-[15px] font-semibold transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{t.reports.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={handlePrintZReport}
            className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#65081B] text-[#65081B] hover:bg-[#F9E8EC] text-[15px] font-semibold transition-colors"
          >
            <Printer className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{t.reports.printZReport}</span>
          </button>
        </div>
      </header>

      {/* Transparent Monthly Profit Breakdown (Cash/UPI vs Khata) */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#F5ECE3]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1113]">
              Monthly Profit Breakdown (Cash/UPI vs. ₹500 Khata)
            </h2>
            <p className="text-[13px] text-[#574B4E]">
              Realized profit updates immediately when any Khata customer settles their ₹500+ bill
            </p>
          </div>
          <StatusBadge tone="crimson">Live Accounting Split</StatusBadge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KpiCard
            title={t.reports.monthlySalesCard}
            value={formatINR(monthlyBreakdown.total_monthly_sales_inr)}
            subtitle={`${bills.length} total bills (Paid + Khata)`}
            icon={<IndianRupee className="w-5 h-5 text-[#65081B]" strokeWidth={1.75} />}
            tone="crimson"
          />
          <KpiCard
            title={t.reports.realizedProfitCard}
            value={`+${formatINR(monthlyBreakdown.realized_profit_inr)}`}
            subtitle="Cash + UPI + Settled Khata profit collected"
            icon={<TrendingUp className="w-5 h-5 text-[#15803D]" strokeWidth={1.75} />}
            tone="profit"
          />
          <KpiCard
            title={t.reports.pendingKhataProfitCard}
            value={formatINR(monthlyBreakdown.pending_khata_profit_inr)}
            subtitle={`${khataList.filter((k) => k.status === 'due').length} Khata accounts pending (${formatINR(pendingKhataTotal)} due)`}
            icon={<Wallet className="w-5 h-5 text-[#B45309]" strokeWidth={1.75} />}
            tone={monthlyBreakdown.pending_khata_profit_inr > 0 ? 'warning' : 'profit'}
          />
        </div>
      </section>

      {/* Period Filters + Top KPIs */}
      <div className="print:hidden flex flex-wrap items-center gap-2">
        {filterButtons.map((btn) => {
          const active = period === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setPeriod(btn.id)}
              className={`min-h-[44px] px-4 py-1.5 rounded-full text-[14px] font-semibold border transition-colors ${
                active
                  ? 'bg-[#65081B] text-[#FFFFFF] border-[#65081B]'
                  : 'bg-[#FFFFFF] text-[#574B4E] border-[#E6DCD2] hover:text-[#1A1113]'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <KpiCard
          title={t.reports.kpiRevenue}
          value={formatINR(periodStats.revenue)}
          subtitle={`${period === 'today' ? bills.length : periodStats.series.length} period records`}
          icon={<IndianRupee className="w-5 h-5 text-[#65081B]" strokeWidth={1.75} />}
          tone="crimson"
        />
        <KpiCard
          title={t.reports.kpiProfit}
          value={`+${formatINR(periodStats.profit)}`}
          subtitle="Net margin ~20% across daily staples"
          icon={<TrendingUp className="w-5 h-5 text-[#15803D]" strokeWidth={1.75} />}
          tone="profit"
        />
        <KpiCard
          title={t.reports.kpiKhata}
          value={formatINR(pendingKhataTotal)}
          subtitle={`${khataList.filter((k) => k.status === 'due').length} customer accounts due`}
          icon={<Wallet className="w-5 h-5 text-[#B45309]" strokeWidth={1.75} />}
          tone={pendingKhataTotal > 0 ? 'warning' : 'profit'}
        />
      </section>

      {/* Visual Bar Chart + Cash & UPI Drawer Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Revenue vs. Profit Visual Bar Chart */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F5ECE3]">
            <h2 className="font-display text-xl font-bold text-[#1A1113]">
              {t.reports.chartTitle}
            </h2>
            <div className="flex items-center gap-4 text-[13px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#65081B]">
                <span className="w-3 h-3 rounded-sm bg-[#65081B]" />
                Revenue (₹)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                <span className="w-3 h-3 rounded-sm bg-[#15803D]" />
                Profit (₹)
              </span>
            </div>
          </div>

          <div
            className="grid gap-3 items-end pt-4 pb-2 border-b border-[#E6DCD2] min-h-[220px]"
            style={{
              gridTemplateColumns: `repeat(${periodStats.series.length}, minmax(0, 1fr))`,
            }}
          >
            {periodStats.series.map((pt) => {
              const revPct = Math.max(12, Math.round((pt.revenue_inr / maxChartRevenue) * 100));
              const profPct = Math.max(6, Math.round((pt.profit_inr / maxChartRevenue) * 100));
              return (
                <div
                  key={pt.day_label}
                  className="flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="font-mono text-[12px] font-bold text-[#1A1113] tabular-nums">
                    {formatINR(pt.revenue_inr)}
                  </span>
                  <div className="w-full max-w-[54px] h-[148px] flex items-end justify-center gap-1.5">
                    <div
                      title={`Revenue: ${formatINR(pt.revenue_inr)}`}
                      className="w-5 rounded-t-md bg-[#65081B] transition-all duration-300"
                      style={{ height: `${revPct}%` }}
                    />
                    <div
                      title={`Profit: ${formatINR(pt.profit_inr)}`}
                      className="w-4 rounded-t-md bg-[#15803D] transition-all duration-300"
                      style={{ height: `${profPct}%` }}
                    />
                  </div>
                  <span className="text-[13px] font-semibold text-[#574B4E] text-center">
                    {pt.day_label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 cols: Today's Cash & UPI Drawer Summary */}
        <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-[#65081B] px-5 py-3.5 text-[#FFFFFF] flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold uppercase tracking-wider">
              {t.reports.drawerTitle}
            </span>
            <span className="font-mono text-[12px] font-bold text-[#FBF4ED]">LIVE TALLY</span>
          </div>

          <div className="p-5 flex flex-col gap-3 tabular-nums text-base">
            <div className="flex justify-between">
              <span className="text-[#574B4E]">{t.reports.openingCash}</span>
              <span className="font-mono font-bold text-[#1A1113]">
                {formatINR(cashDrawer.opening_cash_inr)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#574B4E]">{t.reports.cashSales}</span>
              <span className="font-mono font-bold text-[#1A1113]">
                +{formatINR(cashDrawer.cash_sales_inr)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#574B4E]">{t.reports.upiSales}</span>
              <span className="font-mono font-bold text-[#1A1113]">
                +{formatINR(cashDrawer.upi_sales_inr)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#574B4E]">{t.reports.khataCollections}</span>
              <span className="font-mono font-bold text-[#15803D]">
                +{formatINR(cashDrawer.khata_collections_inr)}
              </span>
            </div>

            <div className="mt-2 rounded-xl bg-[#ECFDF5] border border-[#15803D]/25 px-4 py-3.5 flex items-center justify-between text-[#15803D]">
              <span className="font-bold text-base">{t.reports.closingBalance}</span>
              <span className="font-mono text-2xl font-extrabold">
                {formatINR(cashDrawer.expected_closing_inr)}
              </span>
            </div>
          </div>
        </aside>
      </section>

      {/* Top-Selling Items Breakdown Table */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-[#65081B] px-5 py-3 text-[13px] font-bold uppercase tracking-wider text-[#FFFFFF]">
          {t.reports.topItemsTitle}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FBF4ED] border-b border-[#E6DCD2]">
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E]">
                  {t.reports.colItem}
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E] text-right">
                  {t.reports.colUnits}
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E] text-right">
                  {t.reports.colRevenue}
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E] text-right">
                  {t.reports.colProfit}
                </th>
                <th className="px-4 py-3 text-[13px] font-bold text-[#574B4E] text-right">
                  {t.reports.colMargin}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DCD2]">
              {initialTopItems.map((item) => {
                const factor = period === 'today' ? 1 : periodStats.multiplier;
                const units = item.units_sold * factor;
                const rev = item.revenue_inr * factor;
                const prof = item.profit_inr * factor;
                return (
                  <tr key={item.item_id} className="hover:bg-[#FBF4ED]">
                    <td className="px-4 py-3.5 text-base font-semibold text-[#1A1113]">
                      {getLocalizedName(item)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-base text-[#1A1113]">
                      {units}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-base font-semibold text-[#1A1113]">
                      {formatINR(rev)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-base font-bold text-[#15803D]">
                      +{formatINR(prof)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-base text-[#574B4E]">
                      {item.margin_pct}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Digital Khata / Udhaar Threshold Tracker Cards */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-[#65081B] px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[#FFFFFF]">
          <span className="text-[13px] font-bold uppercase tracking-wider">
            {t.reports.khataTitle}
          </span>
          <span className="text-[13px] text-[#FBF4ED]">{t.reports.khataSub}</span>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 gap-4">
          {khataList.map((entry) => {
            const isPaid = entry.status === 'paid';
            const threshold = entry.threshold_inr || 500;
            const pct = isPaid
              ? 100
              : Math.min(100, Math.round((entry.due_inr / threshold) * 100));
            const thresholdCrossed = !isPaid && entry.due_inr >= threshold;
            const isExpanded = Boolean(expandedKhata[entry.id]);

            return (
              <article
                key={entry.id}
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col gap-3.5 transition-colors ${
                  thresholdCrossed
                    ? 'bg-[#FEF3C7]/35 border-[#B45309]/45'
                    : 'bg-[#FBF4ED]/55 border-[#E6DCD2]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-lg font-bold text-[#1A1113]">
                        {entry.customer_name}
                      </span>
                      <span className="font-mono text-[13px] text-[#574B4E]">
                        {entry.phone}
                      </span>
                      <StatusBadge
                        tone={isPaid ? 'profit' : thresholdCrossed ? 'warning' : 'crimson'}
                        className="font-mono"
                      >
                        {isPaid
                          ? t.reports.paidBadge
                          : `${formatINR(entry.due_inr)} / ${formatINR(threshold)}`}
                      </StatusBadge>
                    </div>
                    <p className="text-[14px] text-[#574B4E]">{getKhataNote(entry)}</p>
                  </div>

                  {!isPaid ? (
                    <div className="print:hidden flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyKhataId === entry.id || entry.reminder_sent}
                        onClick={() => handleSendKhataReminder(entry, thresholdCrossed)}
                        className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg text-[14px] font-semibold border transition-colors ${
                          entry.reminder_sent
                            ? 'bg-[#ECFDF5] text-[#15803D] border-[#15803D]'
                            : 'bg-[#FFFFFF] text-[#65081B] border-[#E6DCD2] hover:bg-[#F9E8EC]'
                        }`}
                      >
                        <Send className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        <span>
                          {entry.reminder_sent
                            ? t.reports.reminderSent
                            : thresholdCrossed
                            ? t.reports.sendItemizedBill
                            : t.reports.sendReminder}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={busyKhataId === entry.id}
                        onClick={() => handleMarkKhataPaid(entry)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] text-[14px] font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        <span>
                          {thresholdCrossed ? t.reports.markThresholdPaid : t.reports.markPaid}
                        </span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* ₹500 Threshold Progress Bar */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[13px] font-semibold tabular-nums">
                    <span className="text-[#574B4E]">
                      {isPaid
                        ? 'Consolidated bill settled — Khata Profit realized'
                        : `Pay Threshold Progress (${formatINR(entry.due_inr)} of ${formatINR(threshold)})`}
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        isPaid
                          ? 'text-[#15803D]'
                          : thresholdCrossed
                          ? 'text-[#B45309]'
                          : 'text-[#65081B]'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#FFFFFF] border border-[#E6DCD2] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isPaid
                          ? 'bg-[#15803D]'
                          : thresholdCrossed
                          ? 'bg-[#B45309]'
                          : 'bg-[#65081B]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Auto-Triggered ₹500 Threshold Alert Banner */}
                {thresholdCrossed ? (
                  <div className="bg-[#FEF3C7] border border-[#B45309]/40 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-start gap-2">
                      <AlertTriangle
                        className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5"
                        strokeWidth={2}
                      />
                      <p className="text-[14px] font-semibold text-[#1A1113]">
                        {t.reports.thresholdReached}: {entry.customer_name}&apos;s Khata is{' '}
                        <span className="font-mono font-bold text-[#B45309]">
                          {formatINR(entry.due_inr)}
                        </span>{' '}
                        (Limit {formatINR(threshold)}). Ready for consolidated settlement.
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Expandable Itemized Khata Bills */}
                {entry.items && entry.items.length > 0 ? (
                  <div className="border-t border-[#E6DCD2] pt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedKhata((prev) => ({
                          ...prev,
                          [entry.id]: !isExpanded,
                        }))
                      }
                      className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#65081B] hover:underline"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" strokeWidth={1.75} />
                      ) : (
                        <ChevronDown className="w-4 h-4" strokeWidth={1.75} />
                      )}
                      <span>
                        {isExpanded
                          ? `${t.reports.hideItems} (${entry.items.length})`
                          : `${t.reports.showItems} (${entry.items.length})`}
                      </span>
                    </button>

                    {isExpanded ? (
                      <ul className="mt-2.5 bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl divide-y divide-[#F5ECE3] text-[14px]">
                        {entry.items.map((line, idx) => (
                          <li
                            key={`${entry.id}-line-${idx}`}
                            className="px-3.5 py-2 flex items-center justify-between gap-2 tabular-nums"
                          >
                            <span className="text-[#1A1113]">
                              <span className="font-mono text-[12px] text-[#574B4E] mr-2">
                                {line.date_label}
                              </span>
                              <span className="font-medium">{line.product_summary}</span>
                            </span>
                            <span className="font-mono font-bold text-[#1A1113]">
                              {formatINR(line.amount_inr)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
