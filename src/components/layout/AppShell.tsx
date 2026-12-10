'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Menu,
  PieChart,
  Radar,
  ReceiptText,
  RotateCcw,
  Search,
  Store,
  X,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useGlobalSearch } from '@/lib/SearchContext';
import { useToast } from '@/components/ui/ToastContext';
import { KiranaLogo } from '@/components/ui/KiranaLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { UserMenuDropdown } from './UserMenuDropdown';
import { KiranaSahayakDrawer } from '@/components/ai/KiranaSahayakDrawer';
import type { PincodeCode } from '@/types/kiranaiq';

interface AppShellProps {
  children: React.ReactNode;
  initialShopName?: string;
  initialPincode?: PincodeCode;
}

export function AppShell({
  children,
  initialShopName = 'Sri Lakshmi Kirana',
  initialPincode = '585401',
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const { searchQuery, setSearchQuery } = useGlobalSearch();
  const { showToast } = useToast();
  const [sahayakOpen, setSahayakOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [shopName, setShopName] = useState(initialShopName);
  const [activePincode, setActivePincode] = useState<PincodeCode>(initialPincode);
  const [resettingDemo, setResettingDemo] = useState(false);

  useEffect(() => {
    setShopName(initialShopName);
  }, [initialShopName]);

  useEffect(() => {
    setActivePincode(initialPincode);
  }, [initialPincode]);

  useEffect(() => {
    const onProfileUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ pincode?: PincodeCode; shopName?: string }>).detail;
      if (detail?.pincode) setActivePincode(detail.pincode);
      if (detail?.shopName) setShopName(detail.shopName);
    };
    window.addEventListener('kiranaiq:profile-updated', onProfileUpdate);
    return () => window.removeEventListener('kiranaiq:profile-updated', onProfileUpdate);
  }, []);

  const liveStoreBadge = `Demo Shop: ${shopName} • ${activePincode}`;

  const handleResetDemo = async () => {
    if (resettingDemo) return;
    setResettingDemo(true);
    try {
      const res = await fetch('/api/demo/reset', { method: 'POST' });
      const data = (await res.json()) as {
        ok?: boolean;
        profile?: { shop_name: string; pincode: PincodeCode };
      };
      if (data.ok) {
        const nextShop = data.profile?.shop_name ?? 'Sri Lakshmi Kirana';
        const nextPin = data.profile?.pincode ?? '585401';
        setShopName(nextShop);
        setActivePincode(nextPin);
        window.dispatchEvent(
          new CustomEvent('kiranaiq:profile-updated', {
            detail: { shopName: nextShop, pincode: nextPin },
          })
        );
        router.refresh();
        showToast(
          'Demo Data Reset',
          'Invoices, Khata balances, shelf stock, and buy list restored to clean defaults.'
        );
      }
    } finally {
      setResettingDemo(false);
    }
  };

  const navItems = [
    {
      href: '/dashboard',
      label: t.nav.radar,
      mobileLabel: t.nav.mobileRadar,
      icon: Radar,
      exact: true,
    },
    {
      href: '/dashboard/mylist',
      label: t.nav.mylist,
      mobileLabel: t.nav.mobileList,
      icon: ClipboardList,
      exact: false,
    },
    {
      href: '/dashboard/billing',
      label: t.nav.billing,
      mobileLabel: t.nav.mobileBilling,
      icon: ReceiptText,
      exact: false,
    },
    {
      href: '/dashboard/reports',
      label: t.nav.reports,
      mobileLabel: t.nav.mobileReports,
      icon: PieChart,
      exact: false,
    },
    {
      href: '/dashboard/assistant',
      label: t.nav.assistant,
      mobileLabel: t.nav.mobileAi,
      icon: BarChart3,
      exact: false,
    },
  ];

  const renderNavLinks = (onNavigate?: () => void) =>
    navItems.map((item) => {
      const Icon = item.icon;
      const active = item.exact
        ? pathname === item.href
        : pathname.startsWith(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={`flex items-center gap-2.5 min-h-[48px] px-3 py-2.5 rounded-r-lg text-base transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] ${
            active
              ? 'bg-[#F9E8EC] text-[#65081B] font-bold border-l-[3px] border-[#65081B]'
              : 'text-[#1A1113] hover:bg-[#FBF4ED] font-normal rounded-l-lg border-l-[3px] border-transparent'
          }`}
        >
          <Icon
            className={`w-5 h-5 shrink-0 ${
              active ? 'text-[#65081B]' : 'text-[#574B4E]'
            }`}
            strokeWidth={1.75}
          />
          <span className="leading-snug">{item.label}</span>
        </Link>
      );
    });

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF4ED] text-[#1A1113]">
      {/* Top Utility Header */}
      <header className="print:hidden sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E6DCD2] min-h-[68px] px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-lg border border-[#E6DCD2] bg-[#FFFFFF] text-[#1A1113] hover:bg-[#FBF4ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B]"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </button>

          <Link
            href="/"
            title="Back to KiranaIQ Home"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] focus-visible:ring-offset-2"
          >
            <KiranaLogo />
          </Link>

          <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FBF4ED] border border-[#E6DCD2] text-[13px] font-semibold text-[#1A1113]">
            <Store className="w-4 h-4 text-[#65081B] shrink-0" strokeWidth={1.75} />
            <span>Demo Shop: {shopName}</span>
            <span className="font-mono text-[12px] text-[#574B4E]">({activePincode})</span>
            <button
              type="button"
              disabled={resettingDemo}
              onClick={handleResetDemo}
              aria-label="Reset Demo Data"
              title="Reset Demo Data"
              className="ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFFFF] border border-[#E6DCD2] text-[12px] font-bold text-[#65081B] hover:bg-[#F9E8EC] transition-colors disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              <span>{resettingDemo ? 'Resetting...' : 'Reset Demo'}</span>
            </button>
          </div>
        </div>

        {/* Center Search */}
        <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-md">
          <div className="relative flex items-center w-full">
            <Search
              className="w-4 h-4 text-[#574B4E] absolute left-3.5 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={t.searchPlaceholder}
              placeholder={t.searchPlaceholder}
              className="w-full min-h-[48px] pl-10 pr-4 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] placeholder:text-[#574B4E] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
            />
          </div>
        </div>

        {/* Right Controls */}
        <div className="order-2 lg:order-3 flex flex-wrap items-center gap-2">
          <LanguageSwitcher />

          <button
            type="button"
            onClick={() => setSahayakOpen(true)}
            className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-lg border border-[#E6DCD2] bg-[#F9E8EC] text-[#65081B] font-semibold text-[14px] hover:bg-[#F5ECE3] transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B]"
          >
            <BarChart3 className="w-4 h-4 text-[#65081B] shrink-0" strokeWidth={1.75} />
            <span>{t.askSahayak}</span>
          </button>

          <UserMenuDropdown
            initials="RK"
            userName="Ramesh K."
            shopLabel={liveStoreBadge}
          />
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-[#1A1113]/25"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <aside className="w-[280px] max-w-[85vw] bg-[#FFFFFF] border-r border-[#E6DCD2] h-full p-4 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F5ECE3]">
                <Link href="/" onClick={() => setMobileDrawerOpen(false)}>
                  <KiranaLogo showSubtag subtagText="AREA TREND RADAR" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-lg border border-[#E6DCD2] text-[#1A1113]"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {renderNavLinks(() => setMobileDrawerOpen(false))}
              </nav>
            </div>

            <div className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-3.5 flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-[#15803D] text-[14px] font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{t.syncStatus}</span>
              </div>
              <p className="text-[14px] text-[#574B4E]">{t.clusterLabel}</p>
              <button
                type="button"
                disabled={resettingDemo}
                onClick={() => {
                  setMobileDrawerOpen(false);
                  void handleResetDemo();
                }}
                className="mt-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-lg bg-[#FFFFFF] border border-[#E6DCD2] text-[13px] font-bold text-[#65081B] hover:bg-[#F9E8EC]"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                <span>{resettingDemo ? 'Resetting...' : 'Reset Demo Data'}</span>
              </button>
            </div>
          </aside>
          <div className="flex-1" onClick={() => setMobileDrawerOpen(false)} />
        </div>
      ) : null}

      {/* Body Shell: Left Rail (250px) + Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row pb-20 lg:pb-0">
        <aside
          aria-label="Primary navigation"
          className="print:hidden hidden lg:flex lg:w-[250px] lg:shrink-0 bg-[#FFFFFF] border-r border-[#E6DCD2] p-3.5 flex-col justify-between gap-6"
        >
          <nav className="flex flex-col gap-1">{renderNavLinks()}</nav>

          <div className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg p-3.5 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-[#15803D] text-[14px] font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{t.syncStatus}</span>
            </div>
            <p className="text-[14px] text-[#574B4E]">{t.clusterLabel}</p>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 flex flex-col gap-5 min-w-0 max-w-[1320px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (5 crisp tabs, 56px height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="print:hidden lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF] border-t border-[#E6DCD2] grid grid-cols-5"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[56px] px-2 py-1.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] ${
                active
                  ? 'text-[#65081B] bg-[#F9E8EC] border-t-[3px] border-[#65081B] font-semibold'
                  : 'text-[#574B4E] border-t-[3px] border-transparent'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" strokeWidth={1.75} />
              <span className="text-[13px] leading-tight mt-0.5 line-clamp-1">
                {item.mobileLabel}
              </span>
            </Link>
          );
        })}
      </nav>

      <KiranaSahayakDrawer
        open={sahayakOpen}
        onClose={() => setSahayakOpen(false)}
        pincode={activePincode}
      />
    </div>
  );
}
