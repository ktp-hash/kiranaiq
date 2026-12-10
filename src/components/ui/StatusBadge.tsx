import React from 'react';

export type BadgeTone = 'profit' | 'warning' | 'blue' | 'crimson' | 'neutral';

interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function StatusBadge({
  children,
  tone = 'neutral',
  className = '',
}: StatusBadgeProps) {
  const styles: Record<BadgeTone, string> = {
    profit: 'bg-[#ECFDF5] text-[#15803D] border border-[#15803D]/20',
    warning: 'bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]',
    blue: 'bg-[#EBF4FF] text-[#0066CC] border border-[#BFDBFE]',
    crimson: 'bg-[#F9E8EC] text-[#65081B] border border-[#E6DCD2]',
    neutral: 'bg-[#FBF4ED] text-[#574B4E] border border-[#E6DCD2]',
  };

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] leading-4 font-semibold whitespace-nowrap tabular-nums ${styles[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
