'use client';

import React, { useEffect, useState } from 'react';
import { Bot, CheckCircle2, Play } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useToast } from '@/components/ui/ToastContext';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/lib/formatters';
import { PINCODE_LABELS } from '@/lib/demo-seed-data';
import type { AgentTask, AreaTrendItem, PincodeCode } from '@/types/kiranaiq';

interface AgentActivityFeedProps {
  initialTasks: AgentTask[];
  compact?: boolean;
  onTaskApproved?: () => void;
  activePincode?: PincodeCode;
  topAreaTrend?: AreaTrendItem;
}

export function AgentActivityFeed({
  initialTasks,
  compact = false,
  onTaskApproved,
  activePincode,
  topAreaTrend,
}: AgentActivityFeedProps) {
  const { locale, t, getLocalizedName } = useLanguage();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<AgentTask[]>(initialTasks);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  const cityName =
    activePincode === '560001'
      ? 'Bengaluru'
      : activePincode === '400001'
      ? 'Mumbai'
      : 'Bidar';

  const getTaskTitle = (task: AgentTask) => {
    if (task.tag === 'Trend Radar' && activePincode && topAreaTrend) {
      const productName = getLocalizedName(topAreaTrend);
      if (locale === 'hi') {
        return `${cityName} ${activePincode} Blinkit और Zepto स्कैन: ${productName} +${topAreaTrend.search_growth_pct}% उछाल → 1-कार्टन लाभ +${formatINR(topAreaTrend.expected_profit_inr)}।`;
      }
      if (locale === 'kn') {
        return `${cityName} ${activePincode} Blinkit & Zepto ಸ್ಕ್ಯಾನ್: ${productName} +${topAreaTrend.search_growth_pct}% ಏರಿಕೆ → 1-ಕಾರ್ಟನ್ ಲಾಭ +${formatINR(topAreaTrend.expected_profit_inr)}.`;
      }
      return `Scanning ${cityName} ${activePincode} Blinkit & Zepto velocity — ${productName} surged +${topAreaTrend.search_growth_pct}% → +${formatINR(topAreaTrend.expected_profit_inr)} 1-carton trial profit.`;
    }
    return locale === 'hi' ? task.title_hi : locale === 'kn' ? task.title_kn : task.title_en;
  };

  const handleApprove = async (task: AgentTask) => {
    setBusyId(task.id);
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve_task',
          taskId: task.id,
          locale,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; agentTasks?: AgentTask[] };
      if (data.ok && data.agentTasks) {
        setTasks(data.agentTasks);
        showToast(t.agent.approvedBadge, getTaskTitle(task));
        onTaskApproved?.();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl overflow-hidden shadow-sm">
      <div className="bg-[#65081B] px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[#FFFFFF]">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span className="text-[13px] font-bold uppercase tracking-wider">
            {t.agent.title}
          </span>
        </div>
        <span className="font-mono text-[12px] font-bold text-[#FBF4ED]">
          {activePincode ? `${PINCODE_LABELS[activePincode]} • ` : ''}
          {tasks.filter((x) => x.status === 'pending').length} Pending
        </span>
      </div>

      {!compact ? (
        <p className="px-5 pt-3 text-[14px] text-[#574B4E]">{t.agent.subtitle}</p>
      ) : null}

      <ul className="p-4 sm:p-5 flex flex-col gap-3">
        {tasks.map((task) => {
          const isPending = task.status === 'pending';
          const isApproved = task.status === 'approved';
          const badgeTone =
            task.tag === 'Auto-Detected'
              ? 'warning'
              : task.tag === 'Pending Approval'
              ? 'crimson'
              : 'blue';

          return (
            <li
              key={task.id}
              className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-col gap-1.5 flex-1 min-w-[220px]">
                <div className="flex items-center gap-2">
                  <StatusBadge tone={badgeTone}>{task.tag}</StatusBadge>
                  {isApproved ? (
                    <StatusBadge tone="profit">{t.agent.approvedBadge}</StatusBadge>
                  ) : null}
                </div>
                <p className="text-[15px] font-medium text-[#1A1113] leading-snug">
                  {getTaskTitle(task)}
                </p>
              </div>

              {isPending && task.action_type ? (
                <button
                  type="button"
                  disabled={busyId === task.id}
                  onClick={() => handleApprove(task)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] text-[14px] font-semibold transition-colors shrink-0"
                >
                  <Play className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  <span>{t.agent.approveBtn}</span>
                </button>
              ) : isApproved ? (
                <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#15803D] shrink-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>{t.agent.approvedBadge}</span>
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
