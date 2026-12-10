'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import en from './en.json';
import hi from './hi.json';
import kn from './kn.json';
import type { AreaTrendItem, Locale } from '@/types/kiranaiq';

const DICTIONARIES = { en, hi, kn } as const;
export type Dictionary = typeof en;

interface LocalizedNameFields {
  name_en: string;
  name_hi: string;
  name_kn: string;
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Dictionary;
  getLocalizedName: (item: LocalizedNameFields) => string;
  getTrendSignalBadge: (item: AreaTrendItem) => string;
  getTrendWhy: (item: AreaTrendItem) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  children,
  initialLocale = 'en',
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('kiranaiq_lang');
      if (saved === 'en' || saved === 'hi' || saved === 'kn') {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem('kiranaiq_lang', next);
      document.cookie = `kiranaiq_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
    } catch {
      // Ignore storage errors
    }
  };

  const getLocalizedName = (item: LocalizedNameFields) => {
    if (locale === 'hi') return item.name_hi;
    if (locale === 'kn') return item.name_kn;
    return item.name_en;
  };

  const getTrendSignalBadge = (item: AreaTrendItem) => {
    if (locale === 'hi') return item.app_signal_badge_hi;
    if (locale === 'kn') return item.app_signal_badge_kn;
    return item.app_signal_badge_en;
  };

  const getTrendWhy = (item: AreaTrendItem) => {
    if (locale === 'hi') return item.why_trending_hi;
    if (locale === 'kn') return item.why_trending_kn;
    return item.why_trending_en;
  };

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        t: DICTIONARIES[locale],
        getLocalizedName,
        getTrendSignalBadge,
        getTrendWhy,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
