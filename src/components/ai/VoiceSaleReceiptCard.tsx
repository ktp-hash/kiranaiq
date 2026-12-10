'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowRight, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { formatINR } from '@/lib/formatters';
import type { RecordedVoiceSaleResult } from '@/types/kiranaiq';

interface VoiceSaleReceiptCardProps {
  question: string;
  recordedSale: RecordedVoiceSaleResult;
  onUndo?: (billId: string, originalText: string) => Promise<void> | void;
  compact?: boolean;
}

export function VoiceSaleReceiptCard({
  question,
  recordedSale,
  onUndo,
  compact = false,
}: VoiceSaleReceiptCardProps) {
  const router = useRouter();
  const { locale } = useLanguage();
  const [undone, setUndone] = useState(false);
  const [undoBusy, setUndoBusy] = useState(false);
  const [itemizedSent, setItemizedSent] = useState(false);
  const [sendBusy, setSendBusy] = useState(false);

  const {
    bill,
    parsed,
    deductedFromInventory,
    remainingStock,
    confirmationSpeech,
    khataEntry,
    thresholdTriggered,
  } = recordedSale;
  const isKhata = bill.payment_mode === 'khata';
  const progressPct = khataEntry
    ? Math.min(100, Math.round((khataEntry.due_inr / khataEntry.threshold_inr) * 100))
    : 0;

  const handleSendItemizedBill = async () => {
    if (!khataEntry || sendBusy || itemizedSent) return;
    setSendBusy(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_itemized_khata_bill',
          khataId: khataEntry.id,
          locale,
          itemized: true,
        }),
      });
      if (res.ok) {
        setItemizedSent(true);
        router.refresh();
      }
    } finally {
      setSendBusy(false);
    }
  };

  const handleUndo = async () => {
    if (undoBusy || undone) return;
    setUndoBusy(true);
    try {
      const res = await fetch(`/api/billing?billId=${encodeURIComponent(bill.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setUndone(true);
        router.refresh();
        await onUndo?.(bill.id, question);
      }
    } finally {
      setUndoBusy(false);
    }
  };

  return (
    <article className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl overflow-hidden shadow-sm flex flex-col">
      <div className="bg-[#65081B] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-[#FFFFFF]">
          <CheckCircle2 className="w-4 h-4 text-[#ECFDF5] shrink-0" strokeWidth={2} />
          <span className="text-[13px] font-bold uppercase tracking-wider">
            {undone
              ? 'Invoice Undone'
              : isKhata && khataEntry
              ? `✓ Added to ${khataEntry.customer_name}'s Khata`
              : '✓ Saved to Selling Invoices'}
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5">
          {!undone ? (
            <StatusBadge tone={isKhata ? 'warning' : 'profit'}>
              {isKhata ? 'Khata • Unpaid' : 'Cash / UPI • Paid'}
            </StatusBadge>
          ) : null}
          <StatusBadge tone={undone ? 'neutral' : 'profit'} className="font-mono">
            #{bill.invoice_no}
          </StatusBadge>
        </div>
      </div>

      <div className={`${compact ? 'p-4' : 'p-5 sm:p-6'} flex flex-col gap-3.5`}>
        <p className="text-[14px] text-[#574B4E] italic">&ldquo;{question}&rdquo;</p>

        <div className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-xl p-4 grid grid-cols-2 gap-3 tabular-nums">
          <div>
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#574B4E] block">
              Invoice ID
            </span>
            <span className="font-mono text-base font-bold text-[#1A1113]">
              #{bill.invoice_no}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#574B4E] block">
              Amount Logged
            </span>
            <span className="font-mono text-xl font-extrabold text-[#15803D]">
              {formatINR(bill.grand_total_inr)}
            </span>
          </div>
          {isKhata && khataEntry ? (
            <div className="col-span-2 pt-2 border-t border-[#E6DCD2] flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[13px] font-semibold">
                <span className="text-[#1A1113]">
                  {khataEntry.customer_name} • Khata Progress
                </span>
                <span
                  className={`font-mono font-bold ${
                    khataEntry.threshold_reached ? 'text-[#B45309]' : 'text-[#65081B]'
                  }`}
                >
                  {formatINR(khataEntry.due_inr)} / {formatINR(khataEntry.threshold_inr)}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#F5ECE3] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    khataEntry.threshold_reached ? 'bg-[#B45309]' : 'bg-[#65081B]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          ) : null}
          <div>
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#574B4E] block">
              Item
            </span>
            <span className="text-base font-bold text-[#1A1113]">
              {parsed.product_name}{' '}
              {parsed.quantity > 1 ? (
                <span className="font-mono text-[14px] text-[#574B4E]">
                  × {parsed.quantity}
                </span>
              ) : null}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#574B4E] block">
              Stock &amp; Sales Report
            </span>
            <span className="text-[14px] font-semibold text-[#15803D]">
              {deductedFromInventory && typeof remainingStock === 'number'
                ? `Updated automatically (${remainingStock} left)`
                : 'Updated automatically'}
            </span>
          </div>
        </div>

        {thresholdTriggered && khataEntry && !undone ? (
          <div className="bg-[#FEF3C7] border border-[#B45309]/40 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" strokeWidth={2} />
              <p className="text-[13px] font-semibold text-[#1A1113] leading-snug">
                Threshold Reached: {khataEntry.customer_name}&apos;s Khata is now{' '}
                <span className="font-mono font-bold text-[#B45309]">
                  {formatINR(khataEntry.due_inr)}
                </span>{' '}
                (Limit {formatINR(khataEntry.threshold_inr)}). Send itemized bill &amp; reminder?
              </p>
            </div>
            <button
              type="button"
              disabled={itemizedSent || sendBusy}
              onClick={handleSendItemizedBill}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] text-[13px] font-bold shrink-0 disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>{itemizedSent ? '✓ Itemized Bill Sent' : 'Send Itemized Bill'}</span>
            </button>
          </div>
        ) : null}

        <p className="text-[14px] font-medium text-[#1A1113] bg-[#ECFDF5] border border-[#15803D]/20 rounded-lg px-3.5 py-2.5">
          {confirmationSpeech}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={undone || undoBusy}
            onClick={handleUndo}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E6DCD2] bg-[#FFFFFF] hover:bg-[#FBF4ED] text-[14px] font-semibold text-[#65081B] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B]"
          >
            <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{undone ? 'Reversed' : 'Undo / Edit Invoice'}</span>
          </button>

          <Link
            href="/dashboard/billing"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] text-[14px] font-semibold transition-colors"
          >
            <span>View in Selling Invoices</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </article>
  );
}
