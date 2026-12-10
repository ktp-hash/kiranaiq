'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useToast } from '@/components/ui/ToastContext';
import type { Locale } from '@/types/kiranaiq';

const LANGS: { code: Locale; label: string; switchedMsg: string }[] = [
  { code: 'en', label: 'English', switchedMsg: 'Language switched to English' },
  { code: 'hi', label: 'हिंदी', switchedMsg: 'भाषा हिंदी में बदली गई' },
  { code: 'kn', label: 'ಕನ್ನಡ', switchedMsg: 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ' },
];

export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();
  const { showToast } = useToast();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex flex-wrap items-center bg-[#FBF4ED] border border-[#E6DCD2] rounded-full p-1 gap-1"
    >
      {LANGS.map((lang) => {
        const active = locale === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => {
              if (locale !== lang.code) {
                setLocale(lang.code);
                showToast(lang.switchedMsg);
              }
            }}
            aria-pressed={active}
            className={`min-h-[40px] px-3 py-1 rounded-full text-[14px] leading-5 font-semibold transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65081B] focus-visible:ring-offset-1 ${
              active
                ? 'bg-[#65081B] text-[#FFFFFF]'
                : 'text-[#574B4E] hover:text-[#1A1113]'
            }`}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
}
