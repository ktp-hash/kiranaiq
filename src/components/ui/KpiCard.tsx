import React from 'react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'crimson' | 'warning' | 'blue' | 'profit';
}

export function KpiCard({
  title,
  value,
  subtitle,
  icon,
  tone = 'default',
}: KpiCardProps) {
  const valueColor =
    tone === 'crimson'
      ? 'text-[#65081B]'
      : tone === 'profit'
      ? 'text-[#15803D]'
      : tone === 'warning'
      ? 'text-[#B45309]'
      : tone === 'blue'
      ? 'text-[#0066CC]'
      : 'text-[#1A1113]';

  return (
    <article className="bg-[#FFFFFF] border border-[#E6DCD2] hover:border-[#D5C7BA] shadow-sm transition-colors duration-150 rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-3 h-full">
      <header className="flex items-start justify-between gap-3">
        <h2 className="text-[13px] leading-4 font-semibold uppercase tracking-wider text-[#574B4E]">
          {title}
        </h2>
        {icon ? (
          <span className="shrink-0 w-9 h-9 rounded-lg bg-[#FBF4ED] border border-[#E6DCD2] flex items-center justify-center text-[#574B4E]">
            {icon}
          </span>
        ) : null}
      </header>
      <div className="flex flex-col gap-1 pt-2 border-t border-[#F5ECE3]">
        <p className={`font-display text-2xl sm:text-3xl leading-tight font-extrabold tracking-tight tabular-nums ${valueColor}`}>
          {value}
        </p>
        <p className="text-base text-[#574B4E] tabular-nums leading-snug">{subtitle}</p>
      </div>
    </article>
  );
}
