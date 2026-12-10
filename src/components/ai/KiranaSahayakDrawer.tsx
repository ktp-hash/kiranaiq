'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, CheckCircle2, Mic, MicOff, Plus, Send, X } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useToast } from '@/components/ui/ToastContext';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AgentActivityFeed } from '@/components/dashboard/AgentActivityFeed';
import { VoiceSaleReceiptCard } from '@/components/ai/VoiceSaleReceiptCard';
import { speakConfirmation, useVoiceInput } from '@/hooks/useVoiceInput';
import { formatINR } from '@/lib/formatters';
import type { AgentTask, PincodeCode, SahayakAdviceResponse } from '@/types/kiranaiq';

interface KiranaSahayakDrawerProps {
  open: boolean;
  onClose: () => void;
  pincode?: PincodeCode;
}

interface FeedEntry {
  id: string;
  question: string;
  advice: SahayakAdviceResponse;
}

export function KiranaSahayakDrawer({
  open,
  onClose,
  pincode = '585401',
}: KiranaSahayakDrawerProps) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { showToast } = useToast();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<FeedEntry[]>([]);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [agentTasks, setAgentTasks] = useState<AgentTask[]>([]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch('/api/agent', { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { agentTasks?: AgentTask[] }) => {
        if (data.agentTasks) {
          setAgentTasks(data.agentTasks);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [open]);

  const askQuestion = async (qText: string, fromVoice = false) => {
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
          fetch('/api/agent')
            .then((r) => r.json())
            .then((d: { agentTasks?: AgentTask[] }) => {
              if (d.agentTasks) setAgentTasks(d.agentTasks);
            })
            .catch(() => {});
        } else {
          showToast(
            `Saved #${advice.recordedSale.bill.invoice_no} to Selling Invoices`,
            `${advice.recordedSale.parsed.product_name} • ${formatINR(advice.recordedSale.bill.grand_total_inr)}`
          );
        }
        router.refresh();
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
    void askQuestion(finalText, true);
  });

  if (!open) return null;

  const quickQuestions = [
    t.sahayak.q1,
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
    setSavedIds((prev) => ({ ...prev, [trendId]: true }));
    showToast('Added 1 Carton to Buy List', productName);
    router.refresh();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1113]/25"
      role="dialog"
      aria-modal="true"
      aria-label={t.sahayak.title}
    >
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside className="w-full sm:w-[440px] bg-[#FFFFFF] border-l border-[#E6DCD2] h-full flex flex-col justify-between overflow-hidden">
        <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
          <header className="p-5 border-b border-[#E6DCD2] flex items-start justify-between gap-3 sticky top-0 bg-[#FFFFFF] z-10">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#F9E8EC] text-[#65081B] flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <h2 className="text-xl font-bold text-[#1A1113]">{t.sahayak.title}</h2>
              </div>
              <p className="text-[14px] text-[#574B4E]">{t.sahayak.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Kirana Sahayak"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-[#E6DCD2] bg-[#FFFFFF] text-[#1A1113] hover:bg-[#FBF4ED] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B]"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </header>

          {/* Autonomous Agent Activity & Pending Approvals Feed */}
          {agentTasks.length > 0 ? (
            <div className="p-4 border-b border-[#E6DCD2] bg-[#FBF4ED]">
              <AgentActivityFeed
                initialTasks={agentTasks}
                compact
                activePincode={pincode}
                onTaskApproved={() => router.refresh()}
              />
            </div>
          ) : null}

          <div className="p-5 border-b border-[#E6DCD2] bg-[#F5ECE3]/60 flex flex-col gap-2.5">
            <span className="text-[13px] font-bold uppercase tracking-wider text-[#574B4E]">
              {t.sahayak.quickLabel} / Speak Sale
            </span>
            <div className="flex flex-col gap-2">
              {quickQuestions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={loading}
                  onClick={() => askQuestion(chip)}
                  className="text-left min-h-[48px] px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#E6DCD2] text-[14px] font-semibold text-[#1A1113] hover:border-[#65081B] hover:text-[#65081B] transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 flex flex-col gap-4">
            {loading ? (
              <div className="bg-[#F9E8EC] border border-[#E6DCD2] rounded-lg p-4 text-base text-[#65081B] font-medium">
                Processing request...
              </div>
            ) : null}

            {entries.map((entry) => {
              if (entry.advice.intentType === 'voice_sale' && entry.advice.recordedSale) {
                return (
                  <VoiceSaleReceiptCard
                    key={entry.id}
                    question={entry.question}
                    recordedSale={entry.advice.recordedSale}
                    compact
                    onUndo={(_id, orig) => {
                      setQuestion(orig);
                      showToast('Invoice Reversed', 'Edit the sale note below and resend.');
                    }}
                  />
                );
              }

              const isSaved = entry.advice.recommendedTrendId
                ? Boolean(savedIds[entry.advice.recommendedTrendId])
                : false;

              return (
                <div key={entry.id} className="flex flex-col gap-3">
                  <div className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-3.5">
                    <span className="text-[13px] font-semibold text-[#574B4E] block mb-1">
                      You asked
                    </span>
                    <p className="text-base font-semibold text-[#1A1113]">{entry.question}</p>
                  </div>

                  <div className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl overflow-hidden flex flex-col shadow-sm">
                    <div className="bg-[#65081B] px-4 py-2.5 flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold uppercase tracking-wider text-[#FFFFFF]">
                        {entry.advice.recommendationTitle}
                      </span>
                      <StatusBadge tone="profit">{entry.advice.marginPct}% Margin</StatusBadge>
                    </div>

                    <div className="p-4 flex flex-col gap-3">
                      <p className="text-base text-[#1A1113] leading-snug">
                        {entry.advice.directAnswer}
                      </p>

                      <div className="grid grid-cols-3 gap-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-3 text-center tabular-nums">
                        <div>
                          <span className="text-[13px] text-[#574B4E] block">
                            {t.sahayak.cartonCost}
                          </span>
                          <span className="text-base font-bold text-[#1A1113]">
                            {formatINR(entry.advice.cartonCostInr)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[13px] text-[#574B4E] block">
                            {t.sahayak.expectedSale}
                          </span>
                          <span className="text-base font-bold text-[#1A1113]">
                            {formatINR(entry.advice.expectedRevenueInr)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[13px] text-[#15803D] font-semibold block">
                            {t.sahayak.expectedProfit}
                          </span>
                          <span className="text-base font-bold text-[#15803D]">
                            +{formatINR(entry.advice.expectedProfitInr)}
                          </span>
                        </div>
                      </div>

                      <ul className="list-disc pl-5 flex flex-col gap-1 text-[14px] text-[#574B4E]">
                        {entry.advice.whyTrending.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>

                      <p className="text-[13px] text-[#574B4E]">{entry.advice.disclaimer}</p>

                      {entry.advice.recommendedTrendId ? (
                        <button
                          type="button"
                          disabled={isSaved}
                          onClick={() =>
                            handleAddCarton(
                              entry.advice.recommendedTrendId,
                              entry.advice.recommendedProductName
                            )
                          }
                          className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2 rounded-lg font-semibold text-base transition-colors ${
                            isSaved
                              ? 'bg-[#ECFDF5] text-[#15803D] border border-[#15803D]'
                              : 'bg-[#65081B] text-[#FFFFFF] hover:bg-[#4D0514]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                              <span>{t.radar.savedBtn}</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" strokeWidth={1.75} />
                              <span>{t.sahayak.add1Carton}</span>
                            </>
                          )}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(question);
          }}
          className="p-4 border-t border-[#E6DCD2] bg-[#FFFFFF] flex flex-col gap-2"
        >
          {voice.error ? (
            <p className="text-[13px] text-[#B45309] font-medium">{voice.error}</p>
          ) : null}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={voice.isListening ? voice.stopListening : voice.startListening}
              aria-label={voice.isListening ? 'Stop voice input' : 'Speak sale or question'}
              title="Speak a sale like: aj 200 rs ka maaza gaya"
              className={`inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] ${
                voice.isListening
                  ? 'bg-[#65081B] text-[#FFFFFF] border-[#65081B] animate-pulse'
                  : 'bg-[#F9E8EC] text-[#65081B] border-[#E6DCD2] hover:bg-[#F5ECE3]'
              }`}
            >
              {voice.isListening ? (
                <MicOff className="w-5 h-5" strokeWidth={1.75} />
              ) : (
                <Mic className="w-5 h-5" strokeWidth={1.75} />
              )}
            </button>
            <input
              type="text"
              value={voice.isListening && voice.transcript ? voice.transcript : question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={voice.isListening ? 'Listening...' : t.sahayak.inputPlaceholder}
              className="flex-1 min-h-[48px] px-3 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] placeholder:text-[#574B4E] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              aria-label="Send to Kirana Sahayak"
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-lg bg-[#65081B] text-[#FFFFFF] font-semibold text-base hover:bg-[#4D0514] disabled:opacity-50"
            >
              <Send className="w-4 h-4" strokeWidth={1.75} />
              <span>{t.sahayak.send}</span>
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
