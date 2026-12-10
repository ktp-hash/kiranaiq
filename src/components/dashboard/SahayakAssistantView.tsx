'use client';

import React, { useState } from 'react';
import { BarChart3, CheckCircle2, Mic, MicOff, Plus, Send } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useToast } from '@/components/ui/ToastContext';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VoiceSaleReceiptCard } from '@/components/ai/VoiceSaleReceiptCard';
import { speakConfirmation, useVoiceInput } from '@/hooks/useVoiceInput';
import { formatINR } from '@/lib/formatters';
import type { PincodeCode, SahayakAdviceResponse } from '@/types/kiranaiq';

interface SahayakAssistantViewProps {
  pincode: PincodeCode;
  initialAdvice: SahayakAdviceResponse;
}

interface ChatEntry {
  id: string;
  question: string;
  advice: SahayakAdviceResponse;
}

export function SahayakAssistantView({
  pincode,
  initialAdvice,
}: SahayakAssistantViewProps) {
  const { locale, t } = useLanguage();
  const { showToast } = useToast();

  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [savedTrendIds, setSavedTrendIds] = useState<Record<string, boolean>>({});
  const [entries, setEntries] = useState<ChatEntry[]>([
    {
      id: 'initial-1',
      question: t.sahayak.q1,
      advice: initialAdvice,
    },
  ]);

  const askSahayak = async (qText: string, fromVoice = false) => {
    const clean = qText.trim();
    if (!clean || loading) return;
    setLoading(true);
    setQuestion('');

    try {
      const res = await fetch('/api/ai/sahayak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: clean, locale, pincode }),
      });
      const advice = (await res.json()) as SahayakAdviceResponse;
      setEntries((prev) => [
        { id: `msg-${Date.now()}`, question: clean, advice },
        ...prev,
      ]);

      if (advice.intentType === 'voice_sale' && advice.recordedSale) {
        const isKhata = advice.recordedSale.bill.payment_mode === 'khata';
        if (isKhata && advice.recordedSale.khataEntry) {
          showToast(
            `Added #${advice.recordedSale.bill.invoice_no} to ${advice.recordedSale.khataEntry.customer_name}'s Khata`,
            advice.recordedSale.thresholdTriggered
              ? `₹500 Threshold Reached! Due: ${formatINR(advice.recordedSale.khataEntry.due_inr)}`
              : `${advice.recordedSale.parsed.product_name} • Balance: ${formatINR(advice.recordedSale.khataEntry.due_inr)}`,
            advice.recordedSale.thresholdTriggered ? 'warning' : 'success'
          );
        } else {
          showToast(
            `Saved #${advice.recordedSale.bill.invoice_no} to Selling Invoices`,
            `${advice.recordedSale.parsed.product_name} • ${formatINR(advice.recordedSale.bill.grand_total_inr)}`
          );
        }
        if (fromVoice) {
          speakConfirmation(advice.recordedSale.confirmationSpeech, locale);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const voice = useVoiceInput(locale, (finalText) => {
    setQuestion(finalText);
    void askSahayak(finalText, true);
  });

  const starterChips = [
    t.sahayak.q1,
    t.sahayak.q2,
    'aj 200 rs nka mazza gya',
    'Ramesh ke khate mein 200 rs ka Maaza likh do',
  ];

  const handleAddCarton = async (trendId?: string, productName?: string) => {
    if (!trendId) return;
    await fetch('/api/shop/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_buy_list', trendId, cartonsQty: 1 }),
    });
    setSavedTrendIds((prev) => ({ ...prev, [trendId]: true }));
    showToast('Added 1 Carton to My Buy List', productName);
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-lg bg-[#F9E8EC] text-[#65081B] flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" strokeWidth={1.75} />
          </span>
          <h1 className="font-display text-2xl font-extrabold text-[#1A1113]">{t.sahayak.title}</h1>
        </div>
        <p className="text-base text-[#574B4E]">{t.sahayak.subtitle}</p>
      </header>

      {/* Starter Chips & Voice-Enabled Input Bar */}
      <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-bold uppercase tracking-wider text-[#574B4E]">
            {t.sahayak.quickLabel} • Or Speak a Sale Note
          </span>
          <div className="flex flex-wrap gap-2">
            {starterChips.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={loading}
                onClick={() => askSahayak(chip)}
                className="text-left min-h-[48px] px-4 py-2 rounded-lg bg-[#FBF4ED] border border-[#E6DCD2] hover:border-[#65081B] hover:text-[#65081B] text-[15px] font-semibold text-[#1A1113] transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askSahayak(question);
          }}
          className="flex flex-col gap-2 pt-2 border-t border-[#F5ECE3]"
        >
          {voice.error ? (
            <p className="text-[13px] text-[#B45309] font-medium">{voice.error}</p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={voice.isListening ? voice.stopListening : voice.startListening}
              aria-label={voice.isListening ? 'Stop listening' : 'Tap to speak a sale or question'}
              className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-lg border font-semibold text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] ${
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
              <span>{voice.isListening ? 'Listening...' : 'Speak'}</span>
            </button>

            <input
              type="text"
              value={voice.isListening && voice.transcript ? voice.transcript : question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder='Try: "aj 200 rs ka maaza gaya" or ask what is trending'
              className="flex-1 min-w-[240px] min-h-[48px] px-4 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-lg bg-[#65081B] text-[#FFFFFF] font-semibold text-base hover:bg-[#4D0514] disabled:opacity-50"
            >
              <Send className="w-4 h-4" strokeWidth={1.75} />
              <span>{loading ? 'Processing...' : t.sahayak.send}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Grounded Ledger Responses & Voice Sale Receipts */}
      <div className="flex flex-col gap-5">
        {entries.map((entry) => {
          if (entry.advice.intentType === 'voice_sale' && entry.advice.recordedSale) {
            return (
              <VoiceSaleReceiptCard
                key={entry.id}
                question={entry.question}
                recordedSale={entry.advice.recordedSale}
                onUndo={(_id, orig) => {
                  setQuestion(orig);
                  showToast('Invoice Reversed', 'Edit the sale note above and submit again.');
                }}
              />
            );
          }

          const isSaved = entry.advice.recommendedTrendId
            ? Boolean(savedTrendIds[entry.advice.recommendedTrendId])
            : false;

          return (
            <article
              key={entry.id}
              className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl overflow-hidden shadow-sm flex flex-col"
            >
              <div className="bg-[#65081B] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-bold uppercase tracking-wider text-[#FFFFFF]">
                  {entry.advice.recommendationTitle}
                </span>
                <StatusBadge tone="profit">{entry.advice.marginPct}% Margin</StatusBadge>
              </div>

              <div className="p-5 sm:p-6 flex flex-col gap-4">
                <p className="text-[14px] font-semibold text-[#574B4E]">
                  Question: <span className="text-[#1A1113]">{entry.question}</span>
                </p>

                <p className="text-base text-[#1A1113] leading-relaxed font-medium">
                  {entry.advice.directAnswer}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-4 tabular-nums">
                  <div>
                    <span className="text-[13px] font-semibold text-[#574B4E] block">
                      {t.sahayak.cartonCost}
                    </span>
                    <span className="font-mono text-2xl font-bold text-[#1A1113]">
                      {formatINR(entry.advice.cartonCostInr)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[13px] font-semibold text-[#574B4E] block">
                      {t.sahayak.expectedSale}
                    </span>
                    <span className="font-mono text-2xl font-bold text-[#1A1113]">
                      {formatINR(entry.advice.expectedRevenueInr)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[13px] font-semibold text-[#15803D] block">
                      {t.sahayak.expectedProfit}
                    </span>
                    <span className="font-mono text-2xl font-bold text-[#15803D]">
                      +{formatINR(entry.advice.expectedProfitInr)}
                    </span>
                  </div>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-lg p-4 flex flex-col gap-2">
                  <span className="text-[13px] font-bold uppercase tracking-wider text-[#8A1228]">
                    {t.sahayak.whyTrending}
                  </span>
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-base text-[#1A1113]">
                    {entry.advice.whyTrending.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E6DCD2]">
                    <span className="text-[13px] font-semibold text-[#574B4E]">
                      {t.sahayak.sources}:
                    </span>
                    {entry.advice.dataSources.map((src) => (
                      <StatusBadge key={src} tone="blue">
                        {src}
                      </StatusBadge>
                    ))}
                  </div>
                  <p className="text-[13px] text-[#574B4E]">{entry.advice.disclaimer}</p>
                </div>

                {entry.advice.recommendedTrendId ? (
                  <div>
                    <button
                      type="button"
                      disabled={isSaved}
                      onClick={() =>
                        handleAddCarton(
                          entry.advice.recommendedTrendId,
                          entry.advice.recommendedProductName
                        )
                      }
                      className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-lg font-semibold text-base transition-colors ${
                        isSaved
                          ? 'bg-[#ECFDF5] text-[#15803D] border border-[#15803D]'
                          : 'bg-[#65081B] text-[#FFFFFF] hover:bg-[#4D0514]'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />
                          <span>{t.radar.savedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-5 h-5" strokeWidth={1.75} />
                          <span>{t.sahayak.add1Carton}</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
