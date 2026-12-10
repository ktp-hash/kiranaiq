import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import {
  Bricolage_Grotesque,
  DM_Sans,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
} from 'next/font/google';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';
import { SearchProvider } from '@/lib/SearchContext';
import { ToastProvider } from '@/components/ui/ToastContext';
import type { Locale } from '@/types/kiranaiq';
import './globals.css';

const displayFont = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const sansFont = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-devanagari',
  display: 'swap',
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ['kannada'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-kannada',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KiranaIQ — Area Trend Radar & Small-Shop AI Advisor',
  description:
    'Live area demand from Blinkit, Zepto & Instamart for small shops—even with 5 items and zero past invoices. Ask AI which 1 carton to bring in next.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get('kiranaiq_lang')?.value;
  const initialLocale: Locale =
    cookieLang === 'hi' || cookieLang === 'kn' ? cookieLang : 'en';

  return (
    <html
      lang={initialLocale}
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable} ${notoDevanagari.variable} ${notoKannada.variable}`}
    >
      <body className="font-sans antialiased bg-[#FBF4ED] text-[#1A1113] min-h-screen text-base">
        <LanguageProvider initialLocale={initialLocale}>
          <ToastProvider>
            <SearchProvider>{children}</SearchProvider>
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
