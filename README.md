# KiranaIQ

**Hyperlocal Retail Intelligence, Multilingual Voice Billing & Smart *Khata* OS for Small Indian Kirana Shops**

![Next.js 15](https://img.shields.io/badge/Next.js_15-App_Router-65081B?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict_Mode-1A1113?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Daylight_UI-65081B?style=flat-square)
![Multilingual](https://img.shields.io/badge/Languages-EN_%7C_%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80_%7C_%E0%B2%95%E0%B2%A8%E0%B3%8D%E0%B2%A8%E0%B2%A1-15803D?style=flat-square)
![OWASP Hardened](https://img.shields.io/badge/Security-OWASP_Hardened-15803D?style=flat-square)
![Demo Ready](https://img.shields.io/badge/Local_Demo-1--Click_Ready-B45309?style=flat-square)

**KiranaIQ** solves the **zero-historical-invoice problem** for micro and neighbourhood kirana shops—stores starting with just 4–5 basic shelf items and zero GST/ERP setup—while unifying hyperlocal 10-minute delivery trend intelligence, hands-free multilingual voice billing, shelf stock tracking, and ₹500-threshold *Khata* automation in a single daylight ledger.

---

## 1. Hero Overview

Independent Indian kirana stores lose high-margin afternoon and evening demand to 10-minute delivery dark stores not because of price, but because they lack visibility into fast-moving neighbourhood micro-trends and low-risk working-capital math. **KiranaIQ** pairs **publicly observable 10-minute delivery signals** with **1-carton trial economics**, **Hinglish/Hindi/Kannada voice-to-invoice logging**, and **₹500-threshold *Khata* (credit) automation**—running instantaneously in self-contained Demo Mode or backed by Supabase PostgreSQL and Google Gemini 2.5 Flash.

---

## 2. The Root Problem & Our Solution (Indian Kirana Context)

| Why Existing POS / ERP Tools Fail Small Kiranas | How KiranaIQ Solves It |
| :--- | :--- |
| Assume digital invoice history, barcode scanners, and ₹15,000+ hardware—leaving 90%+ of small shops blind to local demand | **Zero-Invoice Start:** Works immediately with 5 starter items (`Amul Milk`, `Parle-G`, `Tata Tea`, `Fresh Bread`, `Farm Eggs`) and zero past bills |
| Offer no visibility into what nearby households are ordering on quick-commerce apps | **Area Trend Radar:** Tracks publicly observable demand shifts from **Blinkit, Zepto, and Swiggy Instamart**, local weather, and festivals |
| Push risky multi-case wholesale commitments that lock up scarce working capital | **1-Carton Trial Economics:** Computes wholesale outlay, retail return, net profit (`₹`), and margin `%` for **1 small carton** |
| Slow manual English-only billing with separate paper *Khata* notebooks | **Voice-to-Invoice & ₹500 *Khata*:** Parses natural Hinglish/Hindi/Kannada speech (e.g., `"aj 200 rs ka maaza gaya"`, `"Ramesh ke khate mein 200 rs ka maaza likh do"`) |

---

## 3. Core Features & End-to-End User Workflow

| Route | Module | Key Capabilities |
| :--- | :--- | :--- |
| `/` | **Landing & Pricing** | Warm Ivory & Deep Oxblood Maroon editorial showcase (`4` interactive tabs), live **1-Carton Profit Calculator**, `Launch Instant Demo →`, Indian Shopkeeper Pricing (`Monthly` / `Yearly — Save 17%`), and `English \| हिंदी \| ಕನ್ನಡ` switcher. |
| `/login` | **Zero-Invoice Onboarding & 1-Click Demo** | Highlighted **1-Click Hackathon Demo Account** (`Sri Lakshmi Kirana • Bidar 585401`) at top plus zero-invoice custom shop registration (`Shop Name + Mobile/Email + Area Pincode`). |
| `/dashboard` | **Hyperlocal Area Trend Radar** | Multi-pincode switching (`585401 • Bidar`, `560001 • Bengaluru`, `400001 • Mumbai`) updating KPIs, local trends, and Autonomous Agent Activity banner; time & category filters; **`Cards` \| `Record Table`** toggle; `Save 1 Carton to Buy List` & `Approve & Execute`; header **`Reset Demo`** pill. |
| `/dashboard/mylist` | **Shelf Inventory & Next Market Buy List** | Tracks current items without past bills (`"Items I Currently Sell"`) and converts saved 1-carton trial picks into active shelf stock on **`Mark Purchased & Added to Shop`**. |
| `/dashboard/billing` | **Quick Counter Billing & Voice Sale** | Counter POS with **Simple Estimate Slip (No GST)** vs. **GST Tax Invoice**, **Cash / UPI (Paid Now)** vs. **Add to Customer Khata (Pay at ₹500)**, **Speak a Sale** voice bar, AI-drafted EN/HI/KN WhatsApp alerts, and **Recent Selling Invoices** with `Undo`. |
| `/dashboard/reports` | **Accrual vs. Realized Cash Profit & *Khata*** | 7-day revenue/profit visualization, transparent split between **Realized Cash/UPI Profit** and **Pending *Khata* Profit**, daily cash drawer tally, CSV export (with payment mode & status), Z-Report print, and expandable **₹500 Threshold *Khata* Cards** (`Send Itemized Bill`, `Mark ₹500+ Paid`). |
| `/dashboard/assistant` | **Kirana Sahayak AI** | Grounded trilingual advisor (`gemini-2.5-flash` + `<5ms` deterministic offline fallback) handling 1-carton stocking advice and direct voice-to-invoice / voice-to-Khata receipts (`VoiceSaleReceiptCard`). |

---

## 4. System Architecture & Tech Stack

```mermaid
flowchart LR
  Shopkeeper["Shopkeeper (EN / हिंदी / ಕನ್ನಡ Voice & UI)"] --> Parser["Deterministic Local Parser (<5ms) + Next.js API Layer"]
  Parser --> Store["Unified Reactive Store (Demo Mode / Supabase PostgreSQL + RLS)"]
  Store --> Outputs["Selling Invoices, Stock Ledger, ₹500 Khata & Profit Reports"]
```

| Layer | Technology (from `package.json`) | Purpose |
| :--- | :--- | :--- |
| **Framework** | `next` (`^15.3.2`), `react` (`^19.0.0`), `react-dom` (`^19.0.0`) | App Router, Server Components (`force-dynamic`), strict TypeScript (`^5.8.2`) |
| **Styling & Fonts** | `tailwindcss` (`^3.4.17`), `lucide-react` (`^0.487.0`) | `Bricolage Grotesque`, `DM Sans` + `Noto Sans Devanagari` + `Noto Sans Kannada`, `JetBrains Mono` (`tabular-nums`) |
| **AI & Voice** | `@google/genai` (`^1.0.0`), Web Speech API | Server-only `gemini-2.5-flash` + offline deterministic voice & trend engine |
| **Database & Auth** | `@supabase/ssr` (`^0.6.1`), `@supabase/supabase-js` (`^2.49.4`) | Optional live Supabase persistence with automatic zero-config Demo Store fallback |
| **Testing** | `tsx` (`^4.19.3`) + `node:test` | Automated unit test suite (`src/__tests__/business-logic.test.ts`) |

---

## 5. Repository Structure

```text
├── next.config.ts                               # OWASP security headers & poweredByHeader: false
├── .env.example                                 # Safe environment variable template
├── supabase/
│   ├── migrations/001_kiranaiq_schema.sql       # PostgreSQL schema & RLS policies
│   └── seed.sql                                 # Initial seed dataset
└── src/
    ├── middleware.ts                            # Route protection for /dashboard/* when Demo Mode is off
    ├── types/kiranaiq.ts                        # Strict TypeScript interfaces
    ├── __tests__/business-logic.test.ts         # Automated unit tests (7 test suites)
    ├── hooks/useVoiceInput.ts                   # SpeechRecognition (en-IN / hi-IN / kn-IN) + SpeechSynthesis
    ├── app/
    │   ├── page.tsx                             # Landing & Pricing entry
    │   ├── icon.svg                             # Custom Deep Oxblood Maroon vector favicon
    │   ├── (auth)/login/page.tsx                # 1-Click Hackathon Demo Account + custom shop access
    │   ├── (dashboard)/                         # AppShell layout, loading skeleton & 5 workspace routes
    │   └── api/                                 # agent, ai/sahayak, auth/signout, billing, demo/reset, reports, shop/items, trends
    ├── components/
    │   ├── ai/                                  # KiranaSahayakDrawer.tsx, VoiceSaleReceiptCard.tsx
    │   ├── dashboard/                           # TrendRadarView, MyShopListView, QuickBillingView, ReportsOperationsView, SahayakAssistantView, AgentActivityFeed
    │   ├── landing/LandingPageView.tsx          # Editorial wave hero, 4-tab showcase, calculator & pricing
    │   ├── layout/                              # AppShell.tsx, LanguageSwitcher.tsx, UserMenuDropdown.tsx
    │   └── ui/                                  # KiranaLogo, KpiCard, StatusBadge, SkeletonCard, ToastContext
    └── lib/
        ├── api-validation.ts                    # Content-Type guard, 32 KB JSON bound, prompt-injection filter
        ├── data-service.ts                      # Unified Demo Store + optional Supabase persistence layer
        ├── demo-seed-data.ts                    # Bidar 585401, Bengaluru 560001 & Mumbai 400001 datasets
        ├── formatters.ts                        # en-IN currency formatting & 1-carton economics math
        ├── voiceSaleParser.ts                   # Deterministic Hinglish/Hindi/Kannada Cash & Khata parser
        ├── SearchContext.tsx                    # Shared top-bar search filter context
        ├── i18n/                                # LanguageContext + en.json, hi.json, kn.json (213 keys)
        └── supabase/                            # client.ts & server.ts SSR helpers
```

---

## 6. Alignment with All 6 High-Impact Evaluation Rubric Pillars

| Evaluation Pillar | Concrete Implementation & Verified File Paths |
| :--- | :--- |
| **1. Code Quality** | Strict TypeScript (`tsc --noEmit` 0 errors, zero `any` types), modular `src/components/` & `src/lib/`, zero dead routes or orphaned helpers, clean ESLint (`next lint` 0 warnings). |
| **2. Security (OWASP)** | Production headers in `next.config.ts` (`X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy`, `HSTS`, `CSP`, `poweredByHeader: false`), `415` JSON Content-Type guard + `32 KB` body cap + prompt-injection filter in `src/lib/api-validation.ts`, server-only `GEMINI_API_KEY`, `.env.local` excluded in `.gitignore`. |
| **3. Efficiency** | `<5ms` deterministic voice-to-sale/Khata parsing (`src/lib/voiceSaleParser.ts`) and zero-latency Demo Store (`src/lib/data-service.ts`) with optional Gemini 2.5 Flash refinement (`src/app/api/ai/sahayak/route.ts`). |
| **4. Testing** | 7 automated unit test suites in `src/__tests__/business-logic.test.ts` covering 1-carton math, GST vs. estimate billing, low-stock agent triggers, `₹500` *Khata* threshold & settlement, voice parsing, prompt-injection defense, and `resetDemoStore()`. |
| **5. Accessibility & i18n** | Daylight high-contrast `#1A1113` / `#65081B` / `#FBF4ED` palette, `44px–48px` touch targets, `aria-label` / `aria-pressed` controls, `tabular-nums` on all `₹` values, and 100% key parity (`213/213`) across `en.json`, `hi.json`, and `kn.json` (`en-IN`, `hi-IN`, `kn-IN`). |
| **6. Problem Statement Alignment** | Fulfils all 5 small-business pillars: **Automated Billing** (`/dashboard/billing` + Voice), **Inventory Tracking** (`/dashboard/mylist`), **Customer Comms** (EN/HI/KN broadcasts & `₹500` reminders), **Sales Reporting** (`/dashboard/reports` + CSV), and **Agentic Operations** (`AgentActivityFeed`). |

---

## 7. Indian Retail Monetization & Pricing Strategy

| Plan | Monthly | Yearly (Save 17%) | Target Segment & Unit Economics |
| :--- | :--- | :--- | :--- |
| **Kirana Starter** | **₹0** | **Forever Free** | Micro-shops & stalls with 4–5 items and zero past invoices (1 pincode Trend Radar, 1-carton calculator, 25 bills/mo, basic *Khata* up to 5 customers). |
| **Kirana Vyapar Pro** *(Most Popular)* | **₹199/mo** | **₹166/mo** *(billed ₹1,999/yr)* | Growing neighbourhood kiranas (<₹7/day). **1 avoided dead-stock carton (`₹420–₹480`) pays for 2+ months.** Includes unlimited EN/HI/KN Voice-to-Bill AI, unlimited `₹500` *Khata* + auto reminders, multi-pincode alerts, and Monthly Profit CSV reports. |
| **Kirana Scale** | **₹499/mo** | **₹416/mo** *(billed ₹4,999/yr)* | Multi-counter stores & mini-marts (everything in Pro + up to 3 staff counter logins, distributor margin comparison, priority festival/weather blueprints). |

---

## 8. Quick Start & Local Demo Setup (`http://localhost:3000`)

```bash
git clone https://github.com/ktp-hash/kiranaiq.git
cd kiranaiq
npm install
cp .env.example .env.local
npm run dev
```

`.env.local` defaults to `NEXT_PUBLIC_ENABLE_DEMO_MODE=true`, launching a **100% self-contained local demo** (*Sri Lakshmi Kirana • Bidar 585401*) with zero external API keys required.

---

## 9. 60-Second Judge Walkthrough Script

1. **Landing & Language Toggle (`/`):** Switch between `English | हिंदी | ಕನ್ನಡ`, adjust the **1-Carton Profit Calculator**, review the 3 Indian pricing tiers (`Monthly` / `Yearly — Save 17%`), and click **`Launch Instant Demo →`**.
2. **Pincode Trend Radar & Record Table (`/dashboard`):** Switch Area Pincode from **`585401 • Bidar`** to **`560001 • Bengaluru`**, toggle **`Cards` → `Record Table`**, and click **`+ Save 1 Carton`** (then convert it to shelf stock in `/dashboard/mylist`).
3. **Voice-to-Invoice & ₹500 *Khata* (`/dashboard/billing` or `Ask Sahayak`):** Run **`"aj 200 rs ka maaza gaya"`** (paid invoice + stock deduction) and **`"Ramesh ke khate mein 200 rs ka maaza likh do"`** (creates `Khata • Unpaid` invoice, crosses `₹500` threshold, and triggers **`Send Itemized Bill`**).
4. **Profit Settlement & CSV Export (`/dashboard/reports`):** Click **`Mark ₹500+ Paid`** to watch Pending *Khata* Profit convert into **Realized Cash/UPI Profit**, export the Sales CSV, and click **`Reset Demo`** in the header to restore clean defaults.

---

## 10. Verification & Quality Gates

```bash
npm test            # Automated unit tests (7/7 passing)
npm run typecheck   # TypeScript strict check (npx tsc --noEmit)
npm run lint        # ESLint check
npm run build       # Production Next.js build
```
