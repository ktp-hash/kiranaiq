'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  LayoutGrid,
  MapPin,
  Plus,
  Table2,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useGlobalSearch } from '@/lib/SearchContext';
import { useToast } from '@/components/ui/ToastContext';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AgentActivityFeed } from '@/components/dashboard/AgentActivityFeed';
import { formatINR } from '@/lib/formatters';
import { PINCODE_LABELS } from '@/lib/demo-seed-data';
import type {
  AgentTask,
  AreaTrendItem,
  BuyListItem,
  PincodeCode,
  TrendCategory,
  TrendWindow,
} from '@/types/kiranaiq';

interface TrendRadarViewProps {
  initialPincode: PincodeCode;
  initialTrends: AreaTrendItem[];
  initialBuyList: BuyListItem[];
  initialAgentTasks?: AgentTask[];
}

export function TrendRadarView({
  initialPincode,
  initialTrends,
  initialBuyList,
  initialAgentTasks = [],
}: TrendRadarViewProps) {
  const router = useRouter();
  const { t, getLocalizedName, getTrendSignalBadge, getTrendWhy } = useLanguage();
  const { searchQuery } = useGlobalSearch();
  const { showToast } = useToast();

  const [pincode, setPincode] = useState<PincodeCode>(initialPincode);
  const [timeWindow, setTimeWindow] = useState<'all' | TrendWindow>('all');
  const [category, setCategory] = useState<'all' | TrendCategory>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [buyList, setBuyList] = useState<BuyListItem[]>(initialBuyList);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    setPincode(initialPincode);
  }, [initialPincode]);

  useEffect(() => {
    setBuyList(initialBuyList);
  }, [initialBuyList]);

  const savedTrendIds = useMemo(
    () => new Set(buyList.map((b) => b.trend_id)),
    [buyList]
  );

  const pincodeTrends = useMemo(
    () => initialTrends.filter((item) => item.pincode === pincode),
    [initialTrends, pincode]
  );

  const topPincodeTrend = useMemo(() => {
    if (pincodeTrends.length === 0) return undefined;
    return [...pincodeTrends].sort(
      (a, b) => b.search_growth_pct - a.search_growth_pct
    )[0];
  }, [pincodeTrends]);

  const fastestStockoutTrend = useMemo(() => {
    if (pincodeTrends.length === 0) return undefined;
    return (
      pincodeTrends.find((item) => item.is_stockout_alert) ?? topPincodeTrend
    );
  }, [pincodeTrends, topPincodeTrend]);

  const getCategoryLabel = (cat: TrendCategory) => {
    if (cat === 'Milk & Dairy') return t.radar.catDairy;
    if (cat === 'Biscuits & Snacks') return t.radar.catSnacks;
    if (cat === 'Cold Drinks') return t.radar.catDrinks;
    return t.radar.catEssentials;
  };

  const filteredTrends = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pincodeTrends.filter((item) => {
      if (timeWindow !== 'all' && item.time_window !== timeWindow) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return `${item.name_en} ${item.name_hi} ${item.name_kn} ${item.category} ${item.source_platform}`
        .toLowerCase()
        .includes(q);
    });
  }, [pincodeTrends, timeWindow, category, searchQuery]);

  const handlePincodeChange = async (nextPin: PincodeCode) => {
    setPincode(nextPin);
    window.dispatchEvent(
      new CustomEvent('kiranaiq:profile-updated', { detail: { pincode: nextPin } })
    );
    showToast(
      `Area Radar updated to ${PINCODE_LABELS[nextPin]}`,
      `Showing 10-minute app trends & KPIs for ${PINCODE_LABELS[nextPin]}.`
    );
    try {
      await fetch('/api/trends', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pincode: nextPin }),
      });
    } catch {
      // Non-blocking
    }
  };

  const handleSaveCarton = async (trend: AreaTrendItem) => {
    setSavingId(trend.id);
    try {
      const res = await fetch('/api/shop/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_buy_list',
          trendId: trend.id,
          cartonsQty: 1,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; item?: BuyListItem };
      if (data.ok && data.item) {
        setBuyList((prev) => {
          const exists = prev.some((p) => p.id === data.item!.id);
          if (exists) {
            return prev.map((p) => (p.id === data.item!.id ? data.item! : p));
          }
          return [data.item!, ...prev];
        });
        showToast(
          t.radar.savedBtn,
          `${getLocalizedName(trend)} • 1 Carton (+${formatINR(trend.expected_profit_inr)} Est. Profit)`
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const totalBuyListCartons = buyList.reduce((sum, b) => sum + b.cartons_qty, 0);
  const totalBuyListCost = buyList.reduce(
    (sum, b) => sum + b.cartons_qty * b.carton_cost_inr,
    0
  );
  const totalBuyListProfit = buyList.reduce(
    (sum, b) => sum + b.cartons_qty * b.expected_profit_inr,
    0
  );

  const windows: { id: 'all' | TrendWindow; label: string }[] = [
    { id: 'all', label: t.radar.catAll },
    { id: 'today', label: t.radar.winToday },
    { id: 'week', label: t.radar.winWeek },
    { id: 'festival', label: t.radar.winFestival },
  ];

  const categories: { id: 'all' | TrendCategory; label: string }[] = [
    { id: 'all', label: t.radar.catAll },
    { id: 'Milk & Dairy', label: t.radar.catDairy },
    { id: 'Biscuits & Snacks', label: t.radar.catSnacks },
    { id: 'Cold Drinks', label: t.radar.catDrinks },
    { id: 'Daily Essentials', label: t.radar.catEssentials },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Top Control Strip */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-extrabold text-[#1A1113]">{t.radar.title}</h1>
            <p className="text-base text-[#574B4E]">{t.radar.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg px-3 min-h-[48px]">
              <MapPin className="w-4 h-4 text-[#65081B] shrink-0" strokeWidth={1.75} />
              <label htmlFor="pincode-select" className="text-[13px] font-semibold text-[#574B4E]">
                {t.radar.selectPincode}:
              </label>
              <select
                id="pincode-select"
                value={pincode}
                onChange={(e) => handlePincodeChange(e.target.value as PincodeCode)}
                className="bg-transparent text-base font-bold text-[#1A1113] focus:outline-none"
              >
                <option value="585401">585401 • Bidar</option>
                <option value="560001">560001 • Bengaluru</option>
                <option value="400001">400001 • Mumbai</option>
              </select>
            </div>

            {/* Cards vs Record Table Toggle */}
            <div
              role="group"
              aria-label="View mode toggle"
              className="inline-flex items-center bg-[#FFFFFF] border border-[#E6DCD2] rounded-lg p-1 gap-1 shadow-xs"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'cards'}
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-md text-[14px] transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-[#65081B] text-[#FFFFFF] shadow-xs font-semibold'
                    : 'bg-[#FFFFFF] text-[#1A1113] hover:bg-[#FBF4ED] font-medium'
                }`}
              >
                <LayoutGrid className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{t.radar.viewCards}</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-md text-[14px] transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[#65081B] text-[#FFFFFF] shadow-xs font-semibold'
                    : 'bg-[#FFFFFF] text-[#1A1113] hover:bg-[#FBF4ED] font-medium'
                }`}
              >
                <Table2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{t.radar.viewTable}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Time Window + Category Pills */}
        <div className="pt-3 border-t border-[#F5ECE3] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {windows.map((w) => {
              const active = timeWindow === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setTimeWindow(w.id)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-lg text-[14px] font-semibold border transition-colors ${
                    active
                      ? 'bg-[#F9E8EC] text-[#65081B] border-[#65081B]/30'
                      : 'bg-[#FFFFFF] text-[#574B4E] border-[#E6DCD2] hover:text-[#1A1113]'
                  }`}
                >
                  {w.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-[14px] font-semibold border transition-colors ${
                    active
                      ? 'bg-[#65081B] text-[#FFFFFF] border-[#65081B]'
                      : 'bg-[#FFFFFF] text-[#1A1113] border-[#E6DCD2] hover:bg-[#FBF4ED]'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3 Summary KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <KpiCard
          title={t.radar.kpi1Title}
          value={
            topPincodeTrend
              ? getCategoryLabel(topPincodeTrend.category)
              : t.radar.kpi1Value
          }
          subtitle={
            topPincodeTrend
              ? `+${topPincodeTrend.search_growth_pct}% • ${getLocalizedName(topPincodeTrend)} (${PINCODE_LABELS[pincode]})`
              : t.radar.kpi1Sub
          }
          icon={<TrendingUp className="w-5 h-5 text-[#15803D]" strokeWidth={1.75} />}
          tone="profit"
        />
        <KpiCard
          title={t.radar.kpi2Title}
          value={
            fastestStockoutTrend
              ? getLocalizedName(fastestStockoutTrend)
              : t.radar.kpi2Value
          }
          subtitle={
            fastestStockoutTrend
              ? `${getTrendSignalBadge(fastestStockoutTrend)} (+${fastestStockoutTrend.search_growth_pct}%)`
              : t.radar.kpi2Sub
          }
          icon={<Zap className="w-5 h-5 text-[#B45309]" strokeWidth={1.75} />}
          tone="warning"
        />
        <Link href="/dashboard/mylist" className="block h-full">
          <KpiCard
            title={t.radar.kpi3Title}
            value={`${totalBuyListCartons} ${t.radar.kpi3Unit}`}
            subtitle={`${t.radar.estCost} ${formatINR(totalBuyListCost)} • ${t.radar.estProfit} +${formatINR(totalBuyListProfit)}`}
            icon={<ClipboardList className="w-5 h-5 text-[#65081B]" strokeWidth={1.75} />}
            tone="crimson"
          />
        </Link>
      </section>

      {/* Autonomous Agent Activity & Pending Approvals Feed */}
      {initialAgentTasks.length > 0 ? (
        <AgentActivityFeed
          initialTasks={initialAgentTasks}
          activePincode={pincode}
          topAreaTrend={topPincodeTrend}
          onTaskApproved={() => router.refresh()}
        />
      ) : null}

      {/* Trending Products Feed: Cards or Clean Record Table */}
      {filteredTrends.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl p-8 text-center text-base text-[#574B4E]">
          No trend records match this filter. Try selecting &ldquo;All&rdquo; categories or time windows.
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredTrends.map((item) => {
            const isSaved = savedTrendIds.has(item.id);
            return (
              <article
                key={item.id}
                className="bg-[#FFFFFF] border border-[#E6DCD2] hover:border-[#D5C7BA] shadow-sm transition-colors duration-150 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4 h-full"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F5ECE3]">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge tone={item.is_stockout_alert ? 'warning' : 'blue'}>
                        {getTrendSignalBadge(item)}
                      </StatusBadge>
                      <StatusBadge tone="neutral">{item.category}</StatusBadge>
                    </div>
                    <span className="font-mono text-base font-bold text-[#15803D] tabular-nums">
                      {item.demand_range_label}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#1A1113]">
                    {getLocalizedName(item)}
                  </h2>

                  <div className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-3.5 flex flex-col gap-2">
                    <span className="text-[13px] font-bold uppercase tracking-wider text-[#8A1228]">
                      {t.radar.whyLabel}
                    </span>
                    <p className="text-base text-[#1A1113] leading-relaxed">
                      {getTrendWhy(item)}
                    </p>
                    <p className="inline-flex items-start gap-1.5 text-[13px] text-[#574B4E]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={1.75} />
                      <span>{t.radar.disclaimer}</span>
                    </p>
                  </div>

                  {/* 1-Carton Trial Economics */}
                  <div className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3 tabular-nums">
                    <div>
                      <span className="text-[13px] font-semibold text-[#574B4E] block">
                        {t.radar.trialHeading} (1 Carton = {item.carton_units} {item.unit_label})
                      </span>
                      <span className="font-mono text-base font-bold text-[#1A1113]">
                        {t.radar.estCost} {formatINR(item.carton_cost_inr)} → Sale{' '}
                        {formatINR(item.expected_revenue_inr)}
                      </span>
                    </div>
                    <span className="font-mono px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#15803D]/20 text-[#15803D] text-base font-bold">
                      {t.radar.estProfit} +{formatINR(item.expected_profit_inr)}
                    </span>
                  </div>
                </div>

                <footer className="pt-2 border-t border-[#F5ECE3]">
                  <button
                    type="button"
                    disabled={savingId === item.id || isSaved}
                    onClick={() => handleSaveCarton(item)}
                    className={`w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-lg font-semibold text-base transition-all duration-150 active:scale-[0.99] ${
                      isSaved
                        ? 'bg-[#ECFDF5] text-[#15803D] border border-[#15803D]'
                        : 'bg-[#65081B] text-[#FFFFFF] hover:bg-[#4D0514] active:bg-[#3B030F]'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                        <span>{t.radar.savedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                        <span>{t.radar.saveBtn}</span>
                      </>
                    )}
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto bg-[#FFFFFF] rounded-2xl border border-[#E6DCD2] shadow-xs">
          <table className="w-full min-w-[980px] text-left border-collapse">
            <thead>
              <tr className="bg-[#65081B] text-[#FFFFFF] text-xs font-bold uppercase tracking-wider">
                <th className="px-4 py-3.5">Product &amp; Category</th>
                <th className="px-4 py-3.5">10-Min App Signal</th>
                <th className="px-4 py-3.5 text-right">Area Surge</th>
                <th className="px-4 py-3.5 text-right">1-Carton Cost</th>
                <th className="px-4 py-3.5 text-right">Est. Profit</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DCD2]">
              {filteredTrends.map((item) => {
                const isSaved = savedTrendIds.has(item.id);
                return (
                  <tr key={item.id} className="min-h-[68px] hover:bg-[#FBF4ED]/60 transition-colors">
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-base font-bold text-[#1A1113]">
                          {getLocalizedName(item)}
                        </span>
                        <span className="text-[13px] text-[#574B4E]">
                          {getCategoryLabel(item.category)} • {item.carton_units} {item.unit_label}/carton
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col items-start gap-1 max-w-xs">
                        <StatusBadge tone={item.is_stockout_alert ? 'warning' : 'blue'}>
                          {getTrendSignalBadge(item)}
                        </StatusBadge>
                        <p className="text-[13px] text-[#574B4E] leading-snug line-clamp-2">
                          {getTrendWhy(item)}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right align-top font-mono tabular-nums text-base font-bold text-[#B45309]">
                      +{item.search_growth_pct}%
                    </td>
                    <td className="px-4 py-3.5 text-right align-top font-mono tabular-nums text-base font-semibold text-[#1A1113]">
                      {formatINR(item.carton_cost_inr)}
                    </td>
                    <td className="px-4 py-3.5 text-right align-top font-mono tabular-nums">
                      <span className="text-base font-bold text-[#15803D] block">
                        +{formatINR(item.expected_profit_inr)}
                      </span>
                      <span className="text-[12px] text-[#574B4E]">
                        {item.margin_pct}% margin
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right align-top">
                      <button
                        type="button"
                        disabled={savingId === item.id || isSaved}
                        onClick={() => handleSaveCarton(item)}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-[14px] whitespace-nowrap transition-colors ${
                          isSaved
                            ? 'bg-[#ECFDF5] text-[#15803D] border border-[#15803D]'
                            : 'bg-[#65081B] text-[#FFFFFF] hover:bg-[#4D0514]'
                        }`}
                      >
                        {isSaved ? '✓ Saved' : '+ Save 1 Carton'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
