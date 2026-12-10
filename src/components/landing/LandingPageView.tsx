'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Minus,
  PieChart,
  Plus,
  Radar,
  ReceiptText,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useToast } from '@/components/ui/ToastContext';
import { KiranaLogo } from '@/components/ui/KiranaLogo';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { calculateTrialCartonEconomics, formatINR } from '@/lib/formatters';

type ShowcaseTabKey = 'radar' | 'trial' | 'mylist' | 'sahayak';

interface ShowcaseSlide {
  id: ShowcaseTabKey;
  tabLabel: string;
  promptQuestion: string;
  scanningStatus: string;
  aiAnswer: string;
  aiProfitTag: string;
  centerTop: string;
  centerHighlight: string;
  centerBottom: string;
  centerDesc: string;
  centerCtaLabel: string;
  centerCtaHref: string;
  recordTitle: string;
  tabALabel: string;
  tabBLabel: string;
  rowsA: { title: string; valueRight: string; tone: 'blue' | 'warning' }[];
  rowsB: { title: string; valueRight: string; tone: 'profit' | 'crimson' }[];
}

const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'radar',
    tabLabel: '1. 10-Min App Trend Radar',
    promptQuestion: "I only sell 5 items—what's trending near me?",
    scanningStatus: 'Scanning Bidar 585401 Blinkit & Zepto trends...',
    aiAnswer:
      'Amul Kool Cold Coffee & Dark Fantasy are surging +34%. Try 1 carton (₹480) for +₹120 profit on 1 carton.',
    aiProfitTag: '+₹120 profit on 1 carton',
    centerTop: 'Spot local',
    centerHighlight: '10-Min Trends',
    centerBottom: 'in seconds',
    centerDesc:
      'See real-time demand shifts on Blinkit, Zepto, and Instamart in your pincode—zero old bills or spreadsheets required.',
    centerCtaLabel: 'Open Trend Radar',
    centerCtaHref: '/dashboard',
    recordTitle: 'AREA TREND RECORDS',
    tabALabel: 'TRENDING NOW',
    tabBLabel: '1-CARTON PROFIT',
    rowsA: [
      { title: 'Amul Kool Cold Coffee 180ml', valueRight: '+34% Blinkit/Zepto', tone: 'blue' },
      { title: 'Dark Fantasy Choco 6-Pack', valueRight: '5 PM Stockout', tone: 'warning' },
      { title: 'Tata Tea Gold 250g', valueRight: '+19% Instamart', tone: 'blue' },
    ],
    rowsB: [
      { title: 'Amul Kool (24 bottles • ₹480)', valueRight: '+₹120 Profit', tone: 'profit' },
      { title: 'Dark Fantasy (20 packs • ₹420)', valueRight: '+₹110 Profit', tone: 'profit' },
      { title: 'Amul Elaichi Milk (24u • ₹456)', valueRight: '+₹144 Profit', tone: 'profit' },
    ],
  },
  {
    id: 'trial',
    tabLabel: '2. 1-Carton Trial Math',
    promptQuestion: 'Which 1 small carton should I test with ₹500?',
    scanningStatus: 'Calculating 1-carton outlay vs. selling return...',
    aiAnswer:
      'Pick 1 carton of Dark Fantasy (₹420 for 20 packs). Sells quickly with tea and milk for +₹110 profit on 1 carton.',
    aiProfitTag: '26.2% Margin',
    centerTop: 'Start small with',
    centerHighlight: '1 Trial Carton',
    centerBottom: 'not risky bulk',
    centerDesc:
      'Test fast-moving items with ₹420–₹480 cash outlay before committing larger shelf space or wholesale budgets.',
    centerCtaLabel: 'Check Profit Calculator',
    centerCtaHref: '#calculator',
    recordTitle: '1-CARTON TRIAL LEDGER',
    tabALabel: 'UNDER ₹500',
    tabBLabel: 'FASTEST TURNOVER',
    rowsA: [
      { title: 'Dark Fantasy Choco (20u)', valueRight: 'Cost ₹420', tone: 'blue' },
      { title: 'Amul Kool Cold Coffee (24u)', valueRight: 'Cost ₹480', tone: 'blue' },
      { title: 'Amul Butter Mini (24u)', valueRight: 'Morning Peak', tone: 'warning' },
    ],
    rowsB: [
      { title: 'Cold Coffee 180ml (3–4 days)', valueRight: '+₹120 Profit', tone: 'profit' },
      { title: 'Choco Biscuits 6-Pack', valueRight: '+₹110 Profit', tone: 'profit' },
      { title: 'Spiced Buttermilk 200ml', valueRight: '+₹120 Profit', tone: 'profit' },
    ],
  },
  {
    id: 'mylist',
    tabLabel: '3. Auto Billing & Stock',
    promptQuestion: 'Generate quick bill for 2 Milk & 1 Tata Tea.',
    scanningStatus: 'Generating #INV-104 & auto-deducting shelf stock...',
    aiAnswer:
      'Bill #INV-104 (₹201) saved! Shelf stock deducted automatically and Agentic AI queued 1 restock alert for low items.',
    aiProfitTag: 'Auto Stock Deducted',
    centerTop: 'Quick GST bills',
    centerHighlight: 'Sync Your Stock',
    centerBottom: 'in one tap',
    centerDesc:
      'Create counter bills in 5 seconds. Every bill automatically deducts shelf counts and flags low-stock items under 5 units.',
    centerCtaLabel: 'Open Quick Billing',
    centerCtaHref: '/dashboard/billing',
    recordTitle: 'COUNTER BILLING & STOCK',
    tabALabel: 'INSTANT RECEIPT',
    tabBLabel: 'LIVE SHELF STOCK',
    rowsA: [
      { title: 'Amul Milk 500ml × 2', valueRight: '₹56', tone: 'blue' },
      { title: 'Tata Tea 250g × 1', valueRight: '₹145', tone: 'blue' },
      { title: 'Digital Bill #INV-104', valueRight: '₹201 Paid', tone: 'blue' },
    ],
    rowsB: [
      { title: 'Amul Milk 500ml', valueRight: '5 units left', tone: 'crimson' },
      { title: 'Tata Tea 250g', valueRight: 'Low: 4 left', tone: 'crimson' },
      { title: 'Parle-G Biscuits', valueRight: '14 in stock', tone: 'profit' },
    ],
  },
  {
    id: 'sahayak',
    tabLabel: '4. AI Customer Alerts',
    promptQuestion: 'Notify regular buyers that fresh Amul Kool arrived!',
    scanningStatus: 'Drafting English / हिंदी / ಕನ್ನಡ customer alerts...',
    aiAnswer:
      'Sent 1-tap Restock Broadcast & Digital Bill #INV-104 receipt to nearby buyers. Delivery confirmed across local numbers.',
    aiProfitTag: 'Delivered Instantly',
    centerTop: 'Engage buyers in',
    centerHighlight: 'Your Language',
    centerBottom: 'automatically',
    centerDesc:
      'Share digital bills and fresh-stock broadcasts drafted by Kirana Sahayak in English, हिंदी, or ಕನ್ನಡ with 1 tap.',
    centerCtaLabel: 'Open Customer Alerts',
    centerCtaHref: '/dashboard/billing',
    recordTitle: 'CUSTOMER ALERTS LOG',
    tabALabel: 'AI DRAFTS',
    tabBLabel: 'DELIVERY LOG',
    rowsA: [
      { title: 'Restock Broadcast (EN)', valueRight: 'Ready to Send', tone: 'blue' },
      { title: 'रीस्टॉक संदेश (हिंदी)', valueRight: 'Ready to Send', tone: 'blue' },
      { title: 'ರೀಸ್ಟಾಕ್ ಮಾಹಿತಿ (ಕನ್ನಡ)', valueRight: 'Ready to Send', tone: 'blue' },
    ],
    rowsB: [
      { title: 'Bidar 585401 Buyers', valueRight: 'Delivered', tone: 'profit' },
      { title: 'Bill #INV-104 Receipt', valueRight: 'Delivered', tone: 'profit' },
      { title: 'Agentic Restock Queue', valueRight: 'Active', tone: 'profit' },
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Check Local 10-Min App Trends',
    desc: 'See what families within 2 km are searching and buying on Blinkit, Zepto, and Instamart today.',
    source: 'Blinkit • Zepto • Instamart',
  },
  {
    num: '02',
    title: 'Ask Kirana Sahayak in Your Language',
    desc: 'Even with only 5 items and zero past invoices, ask Sahayak in English, हिंदी, or ಕನ್ನಡ what to add next.',
    source: 'English • हिंदी • ಕನ್ನಡ',
  },
  {
    num: '03',
    title: 'Bring 1 Carton & Auto-Bill',
    desc: 'Save 1 low-risk carton (~₹420–₹480), bill walk-in customers with auto stock deduction, and send 1-tap alerts.',
    source: '+₹110 to +₹144 / Carton',
  },
];

export function LandingPageView() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { showToast } = useToast();
  const [launchingDemo, setLaunchingDemo] = useState(false);

  const handleLaunchInstantDemo = async () => {
    if (launchingDemo) return;
    setLaunchingDemo(true);
    try {
      document.cookie = 'kiranaiq_demo_shop=1; path=/; max-age=86400; SameSite=Lax';
      await fetch('/api/trends', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pincode: '585401',
          shopName: 'Sri Lakshmi Kirana',
          mobileOrEmail: 'ramesh.shop@kiranaiq.in',
        }),
      }).catch(() => {});
      router.push('/dashboard');
    } finally {
      setLaunchingDemo(false);
    }
  };

  const [slideIdx, setSlideIdx] = useState<number>(0);
  const [recordSubTab, setRecordSubTab] = useState<'a' | 'b'>('a');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Interactive 1-Carton Trial Profit Calculator
  const [cartons, setCartons] = useState<number>(1);
  const [cartonCost, setCartonCost] = useState<number>(480);
  const [packSellPrice, setPackSellPrice] = useState<number>(25);
  const [savingCalc, setSavingCalc] = useState(false);
  const [savedCalc, setSavedCalc] = useState(false);
  const unitsPerCarton = 24;

  const calcTotals = useMemo(
    () =>
      calculateTrialCartonEconomics({
        cartons,
        cartonCost,
        packSellPrice,
        unitsPerCarton,
      }),
    [cartons, cartonCost, packSellPrice]
  );

  const activeSlide = SHOWCASE_SLIDES[slideIdx];
  const recordRows = recordSubTab === 'a' ? activeSlide.rowsA : activeSlide.rowsB;

  const handleSaveFromCalculator = async () => {
    setSavingCalc(true);
    try {
      await fetch('/api/shop/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_buy_list',
          trendId: 'trend-amul-kool',
          cartonsQty: cartons,
        }),
      });
      setSavedCalc(true);
      showToast(
        'Saved to My Buy List',
        `${cartons} ${cartons === 1 ? 'Carton' : 'Cartons'} • Est. Profit +${formatINR(calcTotals.netProfit)}`
      );
    } finally {
      setSavingCalc(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#1A1113]">
      {/* 1. Ultra-Clean Floating Glass-Free Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 border-b border-[#E6DCD2]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 min-h-[64px] py-2 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B]"
          >
            <KiranaLogo />
          </Link>

          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-7 text-[15px] font-medium text-[#574B4E]"
          >
            <a href="#showcase" className="hover:text-[#65081B] transition-colors">
              {t.landing.navTrends}
            </a>
            <a href="#calculator" className="hover:text-[#65081B] transition-colors">
              {t.landing.navCalc}
            </a>
            <a href="#how-it-works" className="hover:text-[#65081B] transition-colors">
              {t.landing.navSahayak}
            </a>
            <a href="#pricing" className="hover:text-[#65081B] transition-colors">
              {t.landing.navPricing}
            </a>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <LanguageSwitcher />
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#65081B] hover:bg-[#4D0514] active:bg-[#3B030F] px-6 h-11 font-semibold text-[15px] text-[#FFFFFF] transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] focus-visible:ring-offset-2"
            >
              <span>{t.landing.openRadar}</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Modern Editorial Hero on Warm Ivory Cream curving into Deep Oxblood Maroon */}
        <section className="relative bg-[#FBF4ED] overflow-hidden pt-14 sm:pt-18 pb-32 sm:pb-40 px-4 sm:px-6">
          {/* Sculpted Deep Oxblood Maroon Bottom Wave SVG (#65081B -> #7D0D23) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] sm:h-[340px]"
          >
            <svg
              viewBox="0 0 1440 340"
              preserveAspectRatio="none"
              className="w-full h-full block"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="oxbloodWaveMain" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#65081B" stopOpacity="0.92" />
                  <stop offset="45%" stopColor="#7D0D23" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#8A1228" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="oxbloodWaveSoft" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8A1228" stopOpacity="0.35" />
                  <stop offset="50%" stopColor="#65081B" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#7D0D23" stopOpacity="0.32" />
                </linearGradient>
              </defs>
              <path
                d="M0,150 C360,260 720,40 1120,145 C1290,190 1390,155 1440,122 L1440,340 L0,340 Z"
                fill="url(#oxbloodWaveSoft)"
              />
              <path
                d="M0,195 C420,90 840,295 1230,158 C1345,118 1405,135 1440,158 L1440,340 L0,340 Z"
                fill="url(#oxbloodWaveMain)"
              />
              <path
                d="M0,295 C480,255 960,255 1440,295 L1440,340 L0,340 Z"
                fill="#FBF4ED"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-[960px] mx-auto text-center flex flex-col items-center gap-6">
            {/* Soft Active Tint Eyebrow Pill (#F9E8EC bg, #65081B text) */}
            <div className="inline-flex items-center gap-2 bg-[#F9E8EC] border border-[#E6DCD2] rounded-full px-4 py-1.5 text-[13px] font-semibold tracking-wider uppercase text-[#65081B]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#15803D] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#15803D]" />
              </span>
              <span>{t.landing.eyebrow}</span>
            </div>

            {/* Centered #65081B Radar Orb with Soft #F9E8EC Pulse Ring */}
            <div className="relative flex items-center justify-center w-24 h-24">
              <span
                aria-hidden="true"
                className="animate-gentle-pulse absolute inset-0 rounded-full bg-[#F9E8EC] border border-[#65081B]/20"
              />
              <div className="relative w-16 h-16 rounded-full bg-[#65081B] shadow-md flex items-center justify-center border-2 border-[#FFFFFF]">
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 34 34"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M7 10H27M7 10L8.5 14H12.5L13.5 10M13.5 10L14.5 14H19.5L20.5 10M20.5 10L21.5 14H25.5L27 10"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="8.5" y="20.5" width="3.8" height="5.5" rx="0.9" fill="#FFFFFF" fillOpacity="0.9" />
                  <rect x="15.1" y="17.5" width="3.8" height="8.5" rx="0.9" fill="#FFFFFF" fillOpacity="0.95" />
                  <rect x="21.7" y="14.5" width="3.8" height="11.5" rx="0.9" fill="#FFFFFF" />
                </svg>
              </div>
            </div>

            {/* Bold Modern H1 */}
            <h1 className="font-display text-4xl sm:text-6xl lg:text-[68px] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#1A1113]">
              {locale === 'en' ? (
                <>
                  Know what&apos;s trending nearby. Stock{' '}
                  <span className="text-[#8A1228]">smarter.</span>
                </>
              ) : (
                t.landing.heroTitle
              )}
            </h1>

            {/* Concise Subheadline */}
            <p className="text-lg sm:text-xl text-[#574B4E] max-w-xl mx-auto font-normal leading-relaxed">
              {t.landing.heroSub}
            </p>

            {/* Dual Pill Buttons (#65081B primary + bordered #FFFFFF secondary) */}
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                disabled={launchingDemo}
                onClick={handleLaunchInstantDemo}
                className="inline-flex items-center justify-center gap-2 rounded-full h-[52px] px-8 font-semibold text-base bg-[#65081B] hover:bg-[#4D0514] active:bg-[#3B030F] text-[#FFFFFF] shadow-lg shadow-[#65081B]/25 hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] focus-visible:ring-offset-2 disabled:opacity-70"
              >
                <span>{launchingDemo ? 'Opening Demo...' : t.landing.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
              </button>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full h-[52px] px-8 font-semibold text-base bg-[#FFFFFF] text-[#65081B] border border-[#65081B] hover:bg-[#F9E8EC] transition-all duration-150 hover:-translate-y-0.5"
              >
                {t.landing.ctaSecondary}
              </Link>
            </div>
          </div>
        </section>

        {/* 3. Modern Interactive Bento Showcase Stage (#FBF4ED outer, #FFFDFB inner) */}
        <section
          id="showcase"
          className="bg-[#FBF4ED] py-16 px-4 sm:px-6 border-b border-[#E6DCD2]"
        >
          <div className="max-w-[1220px] mx-auto rounded-[32px] bg-[#FFFDFB] border border-[#E6DCD2] p-6 sm:p-10 shadow-sm flex flex-col gap-8">
            {/* 4 Sleek Pill Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="KiranaIQ modules"
                className="flex flex-wrap items-center gap-2"
              >
                {SHOWCASE_SLIDES.map((slide, idx) => {
                  const active = slideIdx === idx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setSlideIdx(idx);
                        setRecordSubTab('a');
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded-full text-[14px] font-semibold border transition-all duration-200 ${
                        active
                          ? 'bg-[#65081B] text-[#FFFFFF] border-[#65081B]'
                          : 'bg-[#FFFFFF] text-[#1A1113] border-[#E6DCD2] hover:border-[#65081B]/50'
                      }`}
                    >
                      {slide.tabLabel}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-[13px] font-semibold px-3.5 py-1.5 rounded-full bg-[#F9E8EC] border border-[#E6DCD2] text-[#65081B] tabular-nums">
                PIN 585401 • LIVE
              </span>
            </div>

            {/* 3-Column Bento Grid */}
            <div
              key={activeSlide.id}
              className="animate-stage-enter grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
            >
              {/* Left: Live Kirana Sahayak Prompt Card */}
              <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-5 flex flex-col gap-4 shadow-xs">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F5ECE3]">
                  <span className="text-[13px] font-bold uppercase tracking-wider text-[#65081B]">
                    Kirana Sahayak
                  </span>
                  <StatusBadge tone="profit" className="font-mono">
                    {activeSlide.aiProfitTag}
                  </StatusBadge>
                </div>

                <div className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-xl p-3.5">
                  <span className="text-[13px] font-semibold text-[#574B4E] block mb-1">
                    Shopkeeper asks
                  </span>
                  <p className="text-base font-semibold text-[#1A1113] leading-snug">
                    &ldquo;{activeSlide.promptQuestion}&rdquo;
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#8A1228]">
                  <span className="w-2 h-2 rounded-full bg-[#65081B] shrink-0" />
                  <span>{activeSlide.scanningStatus}</span>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-xl p-3.5">
                  <p className="text-base text-[#1A1113] leading-relaxed tabular-nums">
                    {activeSlide.aiAnswer}
                  </p>
                </div>
              </div>

              {/* Center: High-Contrast font-display Headline + Hairline + Summary */}
              <div className="lg:col-span-4 px-2 sm:px-4 flex flex-col gap-4 text-left lg:text-center items-start lg:items-center">
                <h2 className="font-display text-3xl sm:text-[40px] leading-[1.03] font-extrabold tracking-[-0.04em] text-[#1A1113]">
                  <span className="block">{activeSlide.centerTop}</span>
                  <span className="block text-[#8A1228]">{activeSlide.centerHighlight}</span>
                  <span className="block">{activeSlide.centerBottom}</span>
                </h2>

                <div className="w-16 h-[1px] bg-[#E6DCD2]" />

                <p className="text-base text-[#574B4E] leading-relaxed">
                  {activeSlide.centerDesc}
                </p>

                <Link
                  href={activeSlide.centerCtaHref}
                  className="inline-flex items-center gap-2 rounded-full h-11 px-6 bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] text-[15px] font-semibold transition-all duration-150 hover:-translate-y-0.5"
                >
                  <span>{activeSlide.centerCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                </Link>
              </div>

              {/* Right: Sleek Record Card with #65081B Deep Oxblood Header Bar */}
              <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl overflow-hidden shadow-xs flex flex-col">
                <div className="bg-[#65081B] px-5 py-3 flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold tracking-wider uppercase text-[#FFFFFF]">
                    {activeSlide.recordTitle}
                  </span>
                  <span className="font-mono text-[13px] font-bold text-[#FBF4ED]">
                    585401
                  </span>
                </div>

                <div className="grid grid-cols-2 border-b border-[#E6DCD2] bg-[#FBF4ED]">
                  <button
                    type="button"
                    onClick={() => setRecordSubTab('a')}
                    className={`min-h-[44px] px-3 py-2 text-[13px] font-bold tracking-wide uppercase border-b-2 transition-colors ${
                      recordSubTab === 'a'
                        ? 'border-[#65081B] text-[#65081B] bg-[#FFFFFF]'
                        : 'border-transparent text-[#574B4E] hover:text-[#1A1113]'
                    }`}
                  >
                    {activeSlide.tabALabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecordSubTab('b')}
                    className={`min-h-[44px] px-3 py-2 text-[13px] font-bold tracking-wide uppercase border-b-2 transition-colors ${
                      recordSubTab === 'b'
                        ? 'border-[#65081B] text-[#65081B] bg-[#FFFFFF]'
                        : 'border-transparent text-[#574B4E] hover:text-[#1A1113]'
                    }`}
                  >
                    {activeSlide.tabBLabel}
                  </button>
                </div>

                <ul className="divide-y divide-[#E6DCD2]">
                  {recordRows.map((row) => (
                    <li
                      key={row.title}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <span className="text-[15px] font-semibold text-[#1A1113] truncate">
                        {row.title}
                      </span>
                      <StatusBadge tone={row.tone} className="font-mono shrink-0">
                        {row.valueRight}
                      </StatusBadge>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Pagination Dots */}
            <div className="flex items-center justify-center gap-2 pt-1">
              {SHOWCASE_SLIDES.map((slide, idx) => {
                const active = slideIdx === idx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`View ${slide.tabLabel}`}
                    onClick={() => {
                      setSlideIdx(idx);
                      setRecordSubTab('a');
                    }}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      active ? 'w-8 bg-[#65081B]' : 'w-2 bg-[#E6DCD2]'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Interactive 1-Carton Profit Calculator (#FFFFFF Section) */}
        <section
          id="calculator"
          className="bg-[#FFFFFF] py-16 sm:py-20 px-4 sm:px-6 border-b border-[#E6DCD2]"
        >
          <div className="max-w-[1160px] mx-auto flex flex-col gap-9">
            <div className="text-center max-w-2xl mx-auto flex flex-col gap-2.5">
              <span className="inline-flex self-center items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F9E8EC] border border-[#E6DCD2] text-[#65081B] text-[13px] font-bold uppercase tracking-wider">
                <Calculator className="w-3.5 h-3.5" strokeWidth={1.75} />
                1-Carton Profit Calculator
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05] text-[#1A1113]">
                {t.landing.calcTitle}
              </h2>
              <p className="text-base sm:text-lg text-[#574B4E]">{t.landing.calcSub}</p>
            </div>

            <div className="bg-[#FBF4ED] border border-[#E6DCD2] rounded-2xl p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-[minmax(0,54fr)_minmax(0,46fr)] gap-8 items-center">
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-base font-semibold text-[#1A1113]">
                      Cartons ({unitsPerCarton} packs/carton)
                    </label>
                    <div className="inline-flex items-center border border-[#D5C7BA] bg-[#FFFFFF] rounded-full overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          setCartons((c) => Math.max(1, c - 1));
                          setSavedCalc(false);
                        }}
                        aria-label="Decrease cartons"
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center border-r border-[#E6DCD2] hover:bg-[#FBF4ED]"
                      >
                        <Minus className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                      <span className="px-4 font-mono font-bold tabular-nums text-base">
                        {cartons} {cartons === 1 ? 'Carton' : 'Cartons'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCartons((c) => Math.min(10, c + 1));
                          setSavedCalc(false);
                        }}
                        aria-label="Increase cartons"
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center border-l border-[#E6DCD2] hover:bg-[#FBF4ED]"
                      >
                        <Plus className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={cartons}
                    onChange={(e) => {
                      setCartons(Number(e.target.value));
                      setSavedCalc(false);
                    }}
                    className="w-full accent-[#65081B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[14px] font-semibold text-[#1A1113]">
                      Carton Cost (₹)
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={10}
                      value={cartonCost}
                      onChange={(e) => {
                        setCartonCost(Number(e.target.value) || 100);
                        setSavedCalc(false);
                      }}
                      className="min-h-[48px] px-4 py-2 bg-[#FFFFFF] border border-[#D5C7BA] rounded-xl text-base font-mono font-bold tabular-nums focus:border-[#65081B] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[14px] font-semibold text-[#1A1113]">
                      Pack Selling Price (₹)
                    </label>
                    <input
                      type="number"
                      min={5}
                      step={1}
                      value={packSellPrice}
                      onChange={(e) => {
                        setPackSellPrice(Number(e.target.value) || 5);
                        setSavedCalc(false);
                      }}
                      className="min-h-[48px] px-4 py-2 bg-[#FFFFFF] border border-[#D5C7BA] rounded-xl text-base font-mono font-bold tabular-nums focus:border-[#65081B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-6 flex flex-col gap-3.5 shadow-sm">
                <div className="flex justify-between text-base">
                  <span className="text-[#574B4E]">Total Wholesale Cost</span>
                  <span className="font-mono font-bold tabular-nums text-[#1A1113]">
                    {formatINR(calcTotals.totalCost)}
                  </span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="text-[#574B4E]">
                    Expected Revenue ({cartons * unitsPerCarton} packs)
                  </span>
                  <span className="font-mono font-bold tabular-nums text-[#1A1113]">
                    {formatINR(calcTotals.expectedRevenue)}
                  </span>
                </div>

                <div
                  className={`rounded-xl p-4 border flex items-center justify-between gap-3 ${
                    calcTotals.netProfit >= 0
                      ? 'bg-[#ECFDF5] border-[#15803D]/20 text-[#15803D]'
                      : 'bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]'
                  }`}
                >
                  <div>
                    <span className="text-[13px] font-bold uppercase block">
                      Net Profit
                    </span>
                    <span className="font-display tabular-nums text-3xl font-extrabold tracking-tight">
                      {calcTotals.netProfit >= 0 ? '+' : ''}
                      {formatINR(calcTotals.netProfit)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[13px] font-bold uppercase block">Margin</span>
                    <span className="font-display tabular-nums text-3xl font-extrabold tracking-tight">
                      {calcTotals.marginPct}%
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={savingCalc || savedCalc}
                  onClick={handleSaveFromCalculator}
                  className={`w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-full font-semibold text-base transition-colors ${
                    savedCalc
                      ? 'bg-[#ECFDF5] text-[#15803D] border border-[#15803D]'
                      : 'bg-[#65081B] text-[#FFFFFF] hover:bg-[#4D0514] active:bg-[#3B030F]'
                  }`}
                >
                  {savedCalc ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                      <span>Saved to My Buy List</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                      <span>Save to My Buy List</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 5. 3-Column Workflow Strip (#F5ECE3 Soft Linen Section) */}
        <section
          id="how-it-works"
          className="bg-[#F5ECE3] py-16 sm:py-20 px-4 sm:px-6 border-b border-[#E6DCD2]"
        >
          <div className="max-w-[1240px] mx-auto flex flex-col gap-10">
            <div className="text-center max-w-2xl mx-auto flex flex-col gap-2.5">
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05] text-[#1A1113]">
                {t.landing.workflowTitle}
              </h2>
              <p className="text-base sm:text-lg text-[#574B4E]">{t.landing.workflowSub}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WORKFLOW_STEPS.map((step) => (
                <article
                  key={step.num}
                  className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <span className="inline-flex self-start px-3 py-1 rounded-full bg-[#F9E8EC] text-[#65081B] text-[13px] font-mono font-bold tabular-nums">
                      Step {step.num}
                    </span>
                    <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#1A1113]">
                      {step.title}
                    </h3>
                    <p className="text-base text-[#574B4E] leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="pt-3 border-t border-[#F5ECE3]">
                    <StatusBadge tone="blue" className="font-mono">
                      {step.source}
                    </StatusBadge>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Indian Shopkeeper Pricing Section (#FFFFFF) */}
        <section
          id="pricing"
          className="bg-[#FFFFFF] py-16 sm:py-20 px-4 sm:px-6 border-b border-[#E6DCD2]"
        >
          <div className="max-w-[1160px] mx-auto flex flex-col gap-10">
            <div className="text-center max-w-2xl mx-auto flex flex-col items-center gap-3">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#F9E8EC] border border-[#E6DCD2] text-[#65081B] text-[13px] font-bold uppercase tracking-wider">
                {t.pricing.eyebrow}
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.06] text-[#1A1113]">
                {t.pricing.title}
              </h2>
              <p className="text-base sm:text-lg text-[#574B4E]">{t.pricing.subtitle}</p>

              {/* Billing Cycle Toggle */}
              <div
                role="group"
                aria-label="Billing cycle"
                className="mt-2 inline-flex items-center bg-[#FBF4ED] border border-[#E6DCD2] rounded-full p-1 gap-1"
              >
                <button
                  type="button"
                  aria-pressed={billingCycle === 'monthly'}
                  onClick={() => setBillingCycle('monthly')}
                  className={`min-h-[42px] px-5 rounded-full text-[14px] font-semibold transition-colors ${
                    billingCycle === 'monthly'
                      ? 'bg-[#65081B] text-[#FFFFFF] shadow-xs'
                      : 'text-[#574B4E] hover:text-[#1A1113]'
                  }`}
                >
                  {t.pricing.monthly}
                </button>
                <button
                  type="button"
                  aria-pressed={billingCycle === 'yearly'}
                  onClick={() => setBillingCycle('yearly')}
                  className={`min-h-[42px] px-5 rounded-full text-[14px] font-semibold transition-colors inline-flex items-center gap-2 ${
                    billingCycle === 'yearly'
                      ? 'bg-[#65081B] text-[#FFFFFF] shadow-xs'
                      : 'text-[#574B4E] hover:text-[#1A1113]'
                  }`}
                >
                  <span>{t.pricing.yearly}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {/* Tier 1 — Kirana Starter */}
              <article className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-2xl font-bold text-[#1A1113]">
                      {t.pricing.starterName}
                    </h3>
                    <p className="text-[14px] text-[#574B4E] leading-snug">
                      {t.pricing.starterSub}
                    </p>
                  </div>

                  <div className="pb-4 border-b border-[#F5ECE3] flex items-baseline gap-2 tabular-nums">
                    <span className="font-mono text-4xl font-extrabold text-[#1A1113]">
                      {t.pricing.starterPrice}
                    </span>
                    <span className="text-[14px] font-semibold text-[#574B4E]">
                      {t.pricing.starterPeriod}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-3 text-[15px] text-[#1A1113]">
                    {[
                      t.pricing.starterF1,
                      t.pricing.starterF2,
                      t.pricing.starterF3,
                      t.pricing.starterF4,
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                          strokeWidth={1.75}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/dashboard?demo=true"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl border border-[#65081B] bg-[#FFFFFF] hover:bg-[#F9E8EC] text-[#65081B] font-bold text-base transition-colors"
                >
                  <span>{t.pricing.starterCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                </Link>
              </article>

              {/* Tier 2 — Kirana Vyapar Pro (Most Popular) */}
              <article className="relative bg-[#FFFDFB] border-2 border-[#65081B] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-sm">
                <div className="flex flex-col gap-4">
                  <span className="inline-flex self-start px-3 py-1 rounded-full bg-[#65081B] text-[#FFFFFF] text-[12px] font-bold uppercase tracking-wider">
                    {t.pricing.proBadge}
                  </span>

                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-2xl font-bold text-[#1A1113]">
                      {t.pricing.proName}
                    </h3>
                    <p className="text-[14px] text-[#574B4E] leading-snug">
                      {t.pricing.proSub}
                    </p>
                  </div>

                  <div className="pb-4 border-b border-[#E6DCD2] flex flex-col gap-1 tabular-nums">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-4xl font-extrabold text-[#65081B]">
                        {billingCycle === 'monthly' ? '₹199' : '₹166'}
                      </span>
                      <span className="text-[15px] font-semibold text-[#574B4E]">/mo</span>
                      {billingCycle === 'yearly' ? (
                        <span className="ml-2 font-mono text-[13px] font-semibold text-[#15803D]">
                          billed ₹1,999/yr
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="px-3 py-2 rounded-xl bg-[#ECFDF5] border border-[#15803D]/25 text-[#15803D] text-[13px] font-bold">
                    {t.pricing.proRoi}
                  </div>

                  <ul className="flex flex-col gap-3 text-[15px] text-[#1A1113]">
                    {[
                      t.pricing.proF1,
                      t.pricing.proF2,
                      t.pricing.proF3,
                      t.pricing.proF4,
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                          strokeWidth={1.75}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/dashboard?demo=true"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#65081B] hover:bg-[#4D0514] text-[#FFFFFF] font-bold text-base transition-colors"
                >
                  <span>{t.pricing.proCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                </Link>
              </article>

              {/* Tier 3 — Kirana Scale */}
              <article className="bg-[#FFFFFF] border border-[#E6DCD2] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-2xl font-bold text-[#1A1113]">
                      {t.pricing.scaleName}
                    </h3>
                    <p className="text-[14px] text-[#574B4E] leading-snug">
                      {t.pricing.scaleSub}
                    </p>
                  </div>

                  <div className="pb-4 border-b border-[#F5ECE3] flex flex-col gap-1 tabular-nums">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-4xl font-extrabold text-[#1A1113]">
                        {billingCycle === 'monthly' ? '₹499' : '₹416'}
                      </span>
                      <span className="text-[15px] font-semibold text-[#574B4E]">/mo</span>
                      {billingCycle === 'yearly' ? (
                        <span className="ml-2 font-mono text-[13px] font-semibold text-[#15803D]">
                          billed ₹4,999/yr
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <ul className="flex flex-col gap-3 text-[15px] text-[#1A1113]">
                    {[
                      t.pricing.scaleF1,
                      t.pricing.scaleF2,
                      t.pricing.scaleF3,
                      t.pricing.scaleF4,
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                          strokeWidth={1.75}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/login"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl border border-[#65081B] bg-[#FFFFFF] hover:bg-[#F9E8EC] text-[#65081B] font-bold text-base transition-colors"
                >
                  <span>{t.pricing.scaleCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                </Link>
              </article>
            </div>
          </div>
        </section>
      </main>

      {/* 6. Minimal Enterprise Footer */}
      <footer className="bg-[#FFFFFF] py-10 px-4 sm:px-6">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <KiranaLogo />
            <p className="text-[14px] text-[#574B4E]">
              © 2026 KiranaIQ • Area Trend Radar for Small Kirana Shops
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#574B4E] hover:text-[#65081B]"
            >
              <Radar className="w-4 h-4" strokeWidth={1.75} />
              <span>{t.nav.radar}</span>
            </Link>
            <Link
              href="/dashboard/mylist"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#574B4E] hover:text-[#65081B]"
            >
              <ClipboardList className="w-4 h-4" strokeWidth={1.75} />
              <span>{t.nav.mylist}</span>
            </Link>
            <Link
              href="/dashboard/billing"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#574B4E] hover:text-[#65081B]"
            >
              <ReceiptText className="w-4 h-4" strokeWidth={1.75} />
              <span>{t.nav.billing}</span>
            </Link>
            <Link
              href="/dashboard/reports"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#574B4E] hover:text-[#65081B]"
            >
              <PieChart className="w-4 h-4" strokeWidth={1.75} />
              <span>{t.nav.reports}</span>
            </Link>
            <Link
              href="/dashboard/assistant"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#574B4E] hover:text-[#65081B]"
            >
              <BarChart3 className="w-4 h-4" strokeWidth={1.75} />
              <span>{t.nav.assistant}</span>
            </Link>
            <Link
              href="/login"
              className="text-[15px] font-semibold text-[#8A1228] hover:underline"
            >
              {t.landing.signIn}
            </Link>
            <LanguageSwitcher />
          </div>
        </div>
      </footer>
    </div>
  );
}
