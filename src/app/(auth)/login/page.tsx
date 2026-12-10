'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { KiranaLogo } from '@/components/ui/KiranaLogo';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { createClient } from '@/lib/supabase/client';
import type { PincodeCode } from '@/types/kiranaiq';

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [shopName, setShopName] = useState('Sri Lakshmi Kirana');
  const [identifier, setIdentifier] = useState('ramesh.shop@kiranaiq.in');
  const [pincode, setPincode] = useState<PincodeCode>('585401');
  const [secret, setSecret] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const enterDemoShop = async () => {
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
  };

  const handleSendOtp = async () => {
    const supabase = createClient();
    if (!supabase || !identifier.includes('@')) {
      setStatusMsg('OTP sent (Demo mode: click Enter Demo Shop Workspace below).');
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({ email: identifier });
    setStatusMsg(error ? error.message : '6-digit code sent to your email.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);

    try {
      const supabase = createClient();
      if (!supabase) {
        if (mode === 'register') {
          await fetch('/api/trends', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              pincode,
              shopName,
              mobileOrEmail: identifier,
            }),
          });
        }
        enterDemoShop();
        return;
      }

      if (mode === 'register') {
        const { error } = await supabase.auth.signUp({
          email: identifier,
          password: secret || 'KiranaIQ#2026',
          options: {
            data: { shop_name: shopName, pincode },
          },
        });
        if (error) {
          setStatusMsg(error.message);
          return;
        }
        router.push('/dashboard');
        return;
      }

      if (secret.length === 6 && /^\d{6}$/.test(secret) && identifier.includes('@')) {
        const { error } = await supabase.auth.verifyOtp({
          email: identifier,
          token: secret,
          type: 'email',
        });
        if (error) {
          setStatusMsg(error.message);
          return;
        }
        router.push('/dashboard');
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: identifier,
        password: secret,
      });
      if (error) {
        setStatusMsg(`${error.message} — Or click 1-Click Demo Shop Access below.`);
        return;
      }
      router.push('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF4ED] text-[#1A1113]">
      <header className="w-full bg-[#FFFFFF] border-b border-[#E6DCD2] px-4 lg:px-8 py-4 flex items-center justify-between">
        <Link href="/">
          <KiranaLogo />
        </Link>
        <LanguageSwitcher />
      </header>

      <main className="flex-1 flex items-center justify-center p-4 py-10">
        <article className="w-full max-w-[440px] bg-[#FFFFFF] border border-[#E6DCD2] shadow-sm rounded-2xl overflow-hidden flex flex-col">
          <div className="bg-[#65081B] px-6 py-3 text-[13px] font-bold uppercase tracking-wider text-[#FFFFFF]">
            KiranaIQ • Small-Shop Access
          </div>

          <div className="p-5 sm:p-6 flex flex-col gap-5">
            <header className="flex flex-col gap-2 pb-3 border-b border-[#F5ECE3]">
              <KiranaLogo showSubtag subtagText="SMALL-SHOP TREND RADAR" />
              <h1 className="text-2xl font-bold text-[#1A1113] pt-1">
                {t.login.title}
              </h1>
              <p className="text-base text-[#574B4E]">{t.login.subtitle}</p>
            </header>

            {/* Highlighted 1-Click Hackathon Demo Account Card at Top */}
            <section
              aria-label="1-Click Hackathon Demo Account"
              className="bg-[#FBF4ED] border border-[#65081B]/35 rounded-xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[#65081B] text-[13px] font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" strokeWidth={2} />
                  <span>{t.login.demoTitle}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] font-mono text-[12px] font-bold">
                  Instant
                </span>
              </div>
              <p className="text-[14px] text-[#1A1113] leading-snug font-medium">
                {t.login.demoSub}
              </p>
              <button
                type="button"
                onClick={enterDemoShop}
                className="w-full inline-flex items-center justify-between min-h-[48px] px-4 py-2.5 rounded-lg bg-[#65081B] hover:bg-[#4D0514] active:bg-[#3B030F] text-base font-bold text-[#FFFFFF] transition-colors"
              >
                <span>{t.login.demoBtn}</span>
                <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={2} />
              </button>
            </section>

            {/* Sign In / Register Mode Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`min-h-[44px] rounded-md text-[14px] font-semibold transition-colors ${
                  mode === 'signin'
                    ? 'bg-[#FFFFFF] text-[#65081B] border border-[#E6DCD2]'
                    : 'text-[#574B4E]'
                }`}
              >
                {t.login.signInTab}
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`min-h-[44px] rounded-md text-[14px] font-semibold transition-colors ${
                  mode === 'register'
                    ? 'bg-[#FFFFFF] text-[#65081B] border border-[#E6DCD2]'
                    : 'text-[#574B4E]'
                }`}
              >
                {t.login.registerTab}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === 'register' ? (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="text-[14px] font-semibold text-[#1A1113]">
                      {t.login.shopName}
                    </label>
                    <input
                      type="text"
                      required
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      className="w-full min-h-[48px] px-3 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[14px] font-semibold text-[#1A1113]">
                      {t.login.pincode}
                    </label>
                    <select
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value as PincodeCode)}
                      className="w-full min-h-[48px] px-3 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
                    >
                      <option value="585401">585401 • Bidar</option>
                      <option value="560001">560001 • Bengaluru</option>
                      <option value="400001">400001 • Mumbai</option>
                    </select>
                  </div>
                </>
              ) : null}

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="identifier-input"
                  className="text-[14px] font-semibold text-[#1A1113]"
                >
                  {t.login.mobileOrEmail}
                </label>
                <input
                  id="identifier-input"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="+91 98765 43210 or shop@kiranaiq.in"
                  className="w-full min-h-[48px] px-3 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="secret-input"
                    className="text-[14px] font-semibold text-[#1A1113]"
                  >
                    {t.login.passwordOrOtp}
                  </label>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-[14px] font-semibold text-[#8A1228] hover:underline min-h-[44px] px-1"
                  >
                    {t.login.sendOtp}
                  </button>
                </div>
                <input
                  id="secret-input"
                  type="password"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="••••••"
                  className="w-full min-h-[48px] px-3 py-2 bg-[#FBF4ED] border border-[#E6DCD2] rounded-lg text-base text-[#1A1113] focus:bg-[#FFFFFF] focus:border-[#65081B] focus:outline-none"
                />
              </div>

              {statusMsg ? (
                <div className="p-3 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-[14px] font-medium text-[#B45309]">
                  {statusMsg}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-lg border border-[#65081B] bg-[#FFFFFF] text-[#65081B] font-semibold text-base hover:bg-[#F9E8EC] transition-colors"
              >
                {mode === 'register' ? t.login.registerBtn : t.login.signInBtn}
              </button>
            </form>
          </div>
        </article>
      </main>
    </div>
  );
}
