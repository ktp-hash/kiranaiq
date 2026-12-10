import React from 'react';

interface KiranaLogoProps {
  showSubtag?: boolean;
  subtagText?: string;
  compact?: boolean;
}

export function KiranaLogo({
  showSubtag = false,
  subtagText = 'AREA TREND RADAR',
  compact = false,
}: KiranaLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0 select-none">
      {/* 34x34px Deep Oxblood Maroon badge with Warm Ivory/White storefront + trend bars + Warm Gold pulse dot */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 34 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="34" height="34" rx="8" fill="#65081B" />
        {/* Storefront awning */}
        <path
          d="M7 10H27M7 10L8.5 14H12.5L13.5 10M13.5 10L14.5 14H19.5L20.5 10M20.5 10L21.5 14H25.5L27 10"
          stroke="#FFFFFF"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Rising 3-bar trend radar */}
        <path
          d="M7.5 26H26.5"
          stroke="#FFFFFF"
          strokeOpacity="0.72"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect x="8.5" y="20.8" width="3.8" height="5.2" rx="0.9" fill="#FFFFFF" fillOpacity="0.86" />
        <rect x="15.1" y="17.8" width="3.8" height="8.2" rx="0.9" fill="#FFFFFF" fillOpacity="0.95" />
        <rect x="21.7" y="14.5" width="3.8" height="11.5" rx="0.9" fill="#FFFFFF" />
        {/* Warm Gold live signal dot */}
        <circle cx="23.6" cy="11.2" r="2.4" fill="#D97706" stroke="#FFFFFF" strokeWidth="0.8" />
      </svg>

      {!compact ? (
        <div className="flex flex-col leading-none">
          <span className="font-display text-xl font-extrabold tracking-[-0.03em] text-[#1A1113]">
            Kirana<span className="text-[#65081B]">IQ</span>
          </span>
          {showSubtag ? (
            <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#574B4E] mt-0.5">
              {subtagText}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
