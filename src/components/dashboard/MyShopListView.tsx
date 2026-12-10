'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardList,
  Minus,
  Plus,
  Store,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useToast } from '@/components/ui/ToastContext';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/lib/formatters';
import type { BuyListItem, ShopCurrentItem } from '@/types/kiranaiq';

interface MyShopListViewProps {
  initialCurrentItems: ShopCurrentItem[];
  initialBuyList: BuyListItem[];
}

export function MyShopListView({
  initialCurrentItems,
  initialBuyList,
}: MyShopListViewProps) {
  const { t, getLocalizedName } = useLanguage();
  const { showToast } = useToast();

  const [currentItems, setCurrentItems] =
    useState<ShopCurrentItem[]>(initialCurrentItems);
  const [buyList, setBuyList] = useState<BuyListItem[]>(initialBuyList);
  const [newItemName, setNewItemName] = useState('');
  const [adding, setAdding] = useState(false);
  const [busyBuyId, setBusyBuyId] = useState<string | null>(null);

  useEffect(() => {
    setCurrentItems(initialCurrentItems);
  }, [initialCurrentItems]);

  useEffect(() => {
    setBuyList(initialBuyList);
  }, [initialBuyList]);

  const handleAddCurrent = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newItemName.trim();
    if (!clean || adding) return;
    setAdding(true);
    try {
      const res = await fetch('/api/shop/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add_current', name: clean }),
      });
      const data = (await res.json()) as { ok?: boolean; item?: ShopCurrentItem };
      if (data.ok && data.item) {
        setCurrentItems((prev) => [data.item!, ...prev]);
        setNewItemName('');
        showToast('Item Added to Your Shop', clean);
      }
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveCurrent = async (id: string) => {
    setCurrentItems((prev) => prev.filter((item) => item.id !== id));
    await fetch(`/api/shop/items?currentId=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  };

  const handleChangeCartons = async (item: BuyListItem, nextQty: number) => {
    setBusyBuyId(item.id);
    try {
      const res = await fetch('/api/shop/items', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyItemId: item.id, cartonsQty: nextQty }),
      });
      const data = (await res.json()) as { ok?: boolean; item?: BuyListItem | null };
      if (data.ok) {
        if (nextQty <= 0 || !data.item) {
          setBuyList((prev) => prev.filter((b) => b.id !== item.id));
        } else {
          setBuyList((prev) =>
            prev.map((b) => (b.id === item.id ? data.item! : b))
          );
        }
      }
    } finally {
      setBusyBuyId(null);
    }
  };

  const handleMarkPurchased = async (item: BuyListItem) => {
    setBusyBuyId(item.id);
    try {
      const res = await fetch('/api/shop/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_purchased', buyItemId: item.id }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        movedItem?: ShopCurrentItem;
        remainingBuyList?: BuyListItem[];
      };
      if (data.ok && data.movedItem) {
        setCurrentItems((prev) => [data.movedItem!, ...prev]);
        setBuyList(data.remainingBuyList ?? buyList.filter((b) => b.id !== item.id));
        showToast(
          'Marked Purchased & Added to Shop',
          `${getLocalizedName(item)} is now in your shop shelf list.`
        );
      }
    } finally {
      setBusyBuyId(null);
    }
  };

  const totalCash = buyList.reduce(
    (sum, item) => sum + item.cartons_qty * item.carton_cost_inr,
    0
  );
  const totalReturn = buyList.reduce(
    (sum, item) => sum + item.cartons_qty * item.expected_revenue_inr,
    0
  );
  const totalProfit = buyList.reduce(
    (sum, item) => sum + item.cartons_qty * item.expected_profit_inr,
    0
  );

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-extrabold text-[#1A1113]">{t.mylist.title}</h1>
        <p className="text-base text-[#574B4E]">{t.mylist.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Column: Items I Currently Sell (No Invoices Needed) */}
        <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl overflow-hidden shadow-sm flex flex-col">
          <div className="bg-[#65081B] px-5 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#FFFFFF]">
              <Store className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="text-[13px] font-bold uppercase tracking-wider">
                {t.mylist.leftTitle}
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFFF]/20 text-[#FFFFFF] text-[13px] font-bold tabular-nums">
              {currentItems.length} items
            </span>
          </div>

          <div className="p-5 sm:p-6 flex flex-col gap-4">
            <p className="text-[14px] text-[#574B4E]">{t.mylist.leftSub}</p>

            <form onSubmit={handleAddCurrent} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder={t.mylist.addItemPlaceholder}
                className="flex-1 min-w-[200px] min-h-[48px] px-3.5 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={adding || !newItemName.trim()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-lg bg-[#65081B] text-[#FFFFFF] font-semibold text-base hover:bg-[#4D0514] disabled:opacity-50"
              >
                <Plus className="w-4 h-4" strokeWidth={1.75} />
                <span>{t.mylist.addItemBtn}</span>
              </button>
            </form>

            <ul className="flex flex-col divide-y divide-[#E6DCD2]">
              {currentItems.map((item) => {
                const isLow = item.stock_qty < 5;
                return (
                  <li
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-base font-semibold text-[#1A1113]">
                        {getLocalizedName(item)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="text-[14px] text-[#574B4E] font-mono tabular-nums">
                          {item.category} • {formatINR(item.selling_price_inr)}
                        </span>
                        <StatusBadge tone={isLow ? 'warning' : 'profit'} className="font-mono">
                          {isLow ? `Low Stock: ${item.stock_qty}` : `Stock: ${item.stock_qty}`}
                        </StatusBadge>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCurrent(item.id)}
                      aria-label="Remove item"
                      className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-[#574B4E] hover:text-[#65081B] hover:bg-[#F9E8EC]"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Right Column: My Next Wholesale Market Buy List */}
        <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl overflow-hidden shadow-sm flex flex-col">
          <div className="bg-[#65081B] px-5 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#FFFFFF]">
              <ClipboardList className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="text-[13px] font-bold uppercase tracking-wider">
                {t.mylist.rightTitle}
              </span>
            </div>
            <StatusBadge tone="blue">{buyList.length} SKUs</StatusBadge>
          </div>

          <div className="p-5 sm:p-6 flex flex-col gap-4">
            <p className="text-[14px] text-[#574B4E]">{t.mylist.rightSub}</p>

            {/* Summary Strip */}
            <div className="grid grid-cols-3 gap-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-3.5 text-center tabular-nums">
              <div>
                <span className="text-[13px] text-[#574B4E] block">
                  {t.mylist.totalCash}
                </span>
                <span className="font-mono text-lg font-bold text-[#1A1113]">
                  {formatINR(totalCash)}
                </span>
              </div>
              <div>
                <span className="text-[13px] text-[#574B4E] block">
                  {t.mylist.totalReturn}
                </span>
                <span className="font-mono text-lg font-bold text-[#1A1113]">
                  {formatINR(totalReturn)}
                </span>
              </div>
              <div>
                <span className="text-[13px] text-[#15803D] font-semibold block">
                  {t.mylist.totalProfit}
                </span>
                <span className="font-mono text-lg font-bold text-[#15803D]">
                  +{formatINR(totalProfit)}
                </span>
              </div>
            </div>

            {buyList.length === 0 ? (
              <div className="py-8 text-center flex flex-col items-center gap-3">
                <p className="text-base text-[#574B4E]">{t.mylist.emptyBuyList}</p>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center min-h-[48px] px-4 py-2 rounded-lg bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] font-semibold text-base"
                >
                  {t.nav.radar}
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {buyList.map((item) => (
                  <article
                    key={item.id}
                    className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-4 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#1A1113]">
                          {getLocalizedName(item)}
                        </h3>
                        <p className="text-[14px] text-[#574B4E] font-mono tabular-nums">
                          {item.cartons_qty * item.carton_units} units • Cost{' '}
                          {formatINR(item.cartons_qty * item.carton_cost_inr)} • Profit{' '}
                          <span className="font-bold text-[#15803D]">
                            +{formatINR(item.cartons_qty * item.expected_profit_inr)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6DCD2]">
                      <div className="inline-flex items-center border border-[#D5C7BA] rounded-lg bg-[#FFFFFF] overflow-hidden">
                        <button
                          type="button"
                          disabled={busyBuyId === item.id}
                          onClick={() =>
                            handleChangeCartons(item, item.cartons_qty - 1)
                          }
                          aria-label="Decrease cartons"
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center border-r border-[#E6DCD2] hover:bg-[#FBF4ED]"
                        >
                          <Minus className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <span className="px-3 text-base font-mono font-bold tabular-nums">
                          {item.cartons_qty} {item.cartons_qty === 1 ? 'Carton' : 'Cartons'}
                        </span>
                        <button
                          type="button"
                          disabled={busyBuyId === item.id}
                          onClick={() =>
                            handleChangeCartons(item, item.cartons_qty + 1)
                          }
                          aria-label="Increase cartons"
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center border-l border-[#E6DCD2] hover:bg-[#FBF4ED]"
                        >
                          <Plus className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={busyBuyId === item.id}
                        onClick={() => handleMarkPurchased(item)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-lg bg-[#65081B] text-[#FFFFFF] font-semibold text-[15px] hover:bg-[#4D0514]"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        <span>{t.mylist.markPurchased}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
