'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronDown, LogOut, Radar, ClipboardList, ReceiptText, PieChart, BarChart3 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface UserMenuDropdownProps {
  initials: string;
  userName: string;
  shopLabel: string;
}

export function UserMenuDropdown({
  initials,
  userName,
  shopLabel,
}: UserMenuDropdownProps) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch('/api/auth/signout', { method: 'POST' });
    } catch {
      // Proceed to login
    } finally {
      setOpen(false);
      router.push('/');
      router.refresh();
    }
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[48px] rounded-full bg-[#FFFFFF] border border-[#E6DCD2] hover:bg-[#FBF4ED] transition-colors"
      >
        <span className="w-7 h-7 rounded-full bg-[#F9E8EC] text-[#65081B] text-[13px] font-bold flex items-center justify-center shrink-0">
          {initials}
        </span>
        <span className="hidden sm:inline text-[14px] font-semibold text-[#1A1113]">
          {userName}
        </span>
        <ChevronDown className="w-4 h-4 text-[#574B4E] shrink-0" strokeWidth={1.75} />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-[54px] z-50 w-[268px] bg-[#FFFFFF] border border-[#E6DCD2] shadow-sm rounded-xl p-3 flex flex-col gap-2"
        >
          <div className="pb-2 border-b border-[#E6DCD2] flex flex-col gap-0.5">
            <span className="text-[13px] font-semibold text-[#574B4E]">
              {t.activeSession}
            </span>
            <span className="text-base font-semibold text-[#1A1113]">{shopLabel}</span>
          </div>

          <div className="flex flex-col gap-1 py-1">
            <Link
              href="/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 min-h-[44px] px-2.5 py-1.5 rounded-lg text-base text-[#1A1113] hover:bg-[#FBF4ED]"
            >
              <Radar className="w-4 h-4 text-[#65081B] shrink-0" strokeWidth={1.75} />
              <span>{t.nav.radar}</span>
            </Link>
            <Link
              href="/dashboard/mylist"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 min-h-[44px] px-2.5 py-1.5 rounded-lg text-base text-[#1A1113] hover:bg-[#FBF4ED]"
            >
              <ClipboardList className="w-4 h-4 text-[#65081B] shrink-0" strokeWidth={1.75} />
              <span>{t.nav.mylist}</span>
            </Link>
            <Link
              href="/dashboard/billing"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 min-h-[44px] px-2.5 py-1.5 rounded-lg text-base text-[#1A1113] hover:bg-[#FBF4ED]"
            >
              <ReceiptText className="w-4 h-4 text-[#65081B] shrink-0" strokeWidth={1.75} />
              <span>{t.nav.billing}</span>
            </Link>
            <Link
              href="/dashboard/reports"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 min-h-[44px] px-2.5 py-1.5 rounded-lg text-base text-[#1A1113] hover:bg-[#FBF4ED]"
            >
              <PieChart className="w-4 h-4 text-[#65081B] shrink-0" strokeWidth={1.75} />
              <span>{t.nav.reports}</span>
            </Link>
            <Link
              href="/dashboard/assistant"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 min-h-[44px] px-2.5 py-1.5 rounded-lg text-base text-[#1A1113] hover:bg-[#FBF4ED]"
            >
              <BarChart3 className="w-4 h-4 text-[#65081B] shrink-0" strokeWidth={1.75} />
              <span>{t.nav.assistant}</span>
            </Link>
          </div>

          <div className="pt-2 border-t border-[#E6DCD2]">
            <button
              type="button"
              role="menuitem"
              disabled={signingOut}
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-lg bg-[#F9E8EC] text-[#65081B] font-semibold text-base hover:bg-[#F5ECE3] transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{t.logout}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
