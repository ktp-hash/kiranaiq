# KiranaIQ

**Hyperlocal Retail Intelligence, Multilingual Voice Billing & Smart *Khata* OS for Small Indian Kirana Shops**

![Next.js 15](https://img.shields.io/badge/Next.js_15-App_Router-65081B?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict_Mode-1A1113?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Daylight_UI-65081B?style=flat-square)
![Multilingual](https://img.shields.io/badge/Languages-EN_%7C_%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80_%7C_%E0%B2%95%E0%B2%A8%E0%B3%8D%E0%B2%A8%E0%B2%A1-15803D?style=flat-square)
![OWASP Hardened](https://img.shields.io/badge/Security-OWASP_Hardened-15803D?style=flat-square)
![Demo Ready](https://img.shields.io/badge/Local_Demo-1--Click_Ready-B45309?style=flat-square)

**KiranaIQ** solves the **zero-historical-invoice problem** for independent neighbourhood kirana shops and micro-stalls—shops that carry 4–5 basic items, own no barcode scanner or ERP, and have zero digital billing history—while unifying hyperlocal demand signals, voice-driven billing, shelf stock tracking, and threshold-based customer *Khata* automation in a single daylight ledger.

---

## 1. Overview

Independent Indian kirana stores lose high-margin afternoon and evening demand to 10-minute delivery dark stores not because of price, but because they lack visibility into fast-moving neighbourhood micro-trends and low-risk working-capital math. KiranaIQ pairs **public 10-minute delivery trend intelligence** with **1-carton trial economics**, **hands-free Hinglish/Hindi/Kannada voice billing**, and **₹500-threshold *Khata / Udhaar* settlement**—running seamlessly in zero-config Demo Mode or backed by Supabase PostgreSQL and Google Gemini 2.5 Flash.

---

## 2. The Root Problem & Our Solution

| Why Existing POS / ERP Tools Fail Small Kiranas | How KiranaIQ Solves It |
| :--- | :--- |
| Assume months of digital invoice history, GST setup, and SKU spreadsheets before showing insights | **Zero-Invoice Start:** Works from 5 basic shelf items (`Amul Milk`, `Parle-G`, `Tata Tea`, `Fresh Bread`, `Farm Eggs`) with zero past bills |
| Leave shopkeepers blind to hyperlocal shifts happening 1–2 km away | **Area Trend Radar:** Surfaces publicly observable signals from **Blinkit, Zepto, and Swiggy Instamart**, local weather, and festivals |
| Encourage risky multi-case wholesale commitments that lock up scarce cash | **1-Carton Trial Economics:** Computes exact wholesale outlay, selling return, net profit (`₹`), and margin `%` for **1 small carton** |
| Slow manual billing forms in English only, with separate paper *Khata* notebooks | **Voice-to-Invoice & ₹500 *Khata*:** Understands natural Hinglish/Hindi/Kannada speech (e.g., `"aj 200 rs ka maaza gaya"`, `"Ramesh ke khate mein 200 rs ka maaza likh do"`) |

---

## 3. Core Features & End-to-End User Workflow

| Route | Module | Key Capabilities |
| :--- | :--- | :--- |
| `/` | **Landing & Pricing** | Warm Ivory & Deep Oxblood Maroon showcase (`4` interactive tabs), live **1-Carton Profit Calculator**, `Launch Instant Demo →`, Indian Shopkeeper Pricing (`Monthly` / `Yearly — Save 17%`), and trilingual switcher (`English \| हिंदी \| ಕನ್ನಡ`). |
| `/login` | **Demo Access & Custom Shop Sign-In** | Highlighted **1-Click Hackathon Demo Account** (`Sri Lakshmi Kirana • Bidar 585401`) at top plus zero-invoice custom shop login/registration (`Shop Name + Mobile/Email + Area Pincode`). |
| `/dashboard` | **Area Trend Radar** | Multi-pincode switcher (`585401 • Bidar`, `560001 • Bengaluru`, `400001 • Mumbai`) updating KPIs, local trends, and **Autonomous Agent Activity** banner; time & category filters; **`Cards` \| `Record Table`** toggle; 1-tap `Save 1 Carton to Buy List` & `Approve & Execute`. |
| `/dashboard/mylist` | **My Shop & Market Buy List** | Left pane: `"Items I Currently Sell"` (add/remove shelf items without invoices). Right pane: `"My Next Wholesale Market Buy List"` with carton steppers (`-` / `+`) and **`Mark Purchased & Added to Shop`** converting cartons into shelf stock. |
| `/dashboard/billing` | **Quick Bill, Voice Sale & Customer Alerts** | Counter POS with **Simple Estimate Slip (No GST)** vs. **GST Tax Invoice** toggle, **Cash / UPI (Paid Now)** vs. **Add to Customer Khata (Pay at ₹500)** selector, **Speak a Sale** voice quick-log bar, AI-drafted EN/HI/KN WhatsApp alerts, and **Recent Selling Invoices** with `Undo`. |
| `/dashboard/reports` | **Sales Reporting & ₹500 *Khata* Operations** | **Monthly Profit Breakdown** (*Total Monthly Sales*, *Realized Cash/UPI Profit*, *Pending Khata Profit*), `Today \| Last 7 Days \| This Month` chart, Top Items table, CSV export (with payment mode & status) + Z-Report print, Cash/UPI Drawer tally, and expandable **₹500 Threshold *Khata* Cards** (`Send Itemized Bill`, `Mark ₹500+ Paid`). |
| `/dashboard/assistant` | **Kirana Sahayak AI Console** | Grounded trilingual advisor (`gemini-2.5-flash` + instant deterministic offline fallback) handling both 1-carton stocking advice and direct voice-to-invoice / voice-to-Khata receipts (`VoiceSaleReceiptCard`) with drawer sync across every page. |

### Closed-Loop *Khata* & Voice Billing Flow
1. Speak or submit **`"aj 200 rs ka maaza gaya"`** → creates a `Paid` invoice (`#INV-xxx`), deducts shelf stock in `/dashboard/mylist`, and updates Cash/UPI sales in `/dashboard/reports`.
2. Speak or submit **`"Ramesh ke khate mein 200 rs ka maaza likh do"`** (or bill via Quick Bill **Add to Customer Khata**) → creates a **`Khata • Unpaid`** invoice, increments Ramesh Sharma's `₹ / ₹500` progress bar, and places his profit under **Pending Khata Profit**.
3. When any customer's running balance crosses **`₹500`**, **Kirana Sahayak** surfaces a **Threshold Reached** alert with a 1-tap **`Send Itemized Bill`** button and an Agentic **`Pending Approval`** task.
4. Clicking **`Mark ₹500+ Paid`** settles the account, flips linked invoices to **`Paid (Khata Settled)`**, adds the collection to the Cash Drawer, and moves Pending Profit into **Realized Cash/UPI Profit**.

---

## 4. Architecture & Tech Stack

```mermaid
flowchart TD
  UI["App Router Pages & Client Views (/, /login, /dashboard/*)"] -->|"English / हिंदी / ಕನ್ನಡ (en-IN / hi-IN / kn-IN)"| Voice["useVoiceInput & LanguageContext"]
  UI -->|"JSON POST / PATCH / DELETE (415 Guard + Validation)"| API["Next.js Route Handlers (/api/*)"]
  API -->|"Hybrid Regex + Fuzzy Match"| Parser["voiceSaleParser.ts"]
  API -->|"Optional LLM Refinement & Grounded Q&A"| Gemini["@google/genai (gemini-2.5-flash)"]
  API -->|"Unified Data Service"| Store["data-service.ts"]
  Store -->|"Demo Mode / Offline Fallback"| Seed["demo-seed-data.ts & In-Memory Store"]
  Store -->|"When Configured"| Supa["Supabase PostgreSQL + RLS"]
```

| Layer | Technology | Notes |
| :--- | :--- | :--- |
| **Framework** | `next` (`^15.3.2`), `react` (`^19.0.0`) | App Router, Server Components (`force-dynamic`), strict TypeScript (`^5.8.2`) |
| **Styling & Typography** | `tailwindcss` (`^3.4.17`), `lucide-react` (`^0.487.0`) | `Bricolage Grotesque`, `DM Sans` + `Noto Sans Devanagari` + `Noto Sans Kannada`, `JetBrains Mono` (`tabular-nums`) |
| **AI & Voice** | `@google/genai` (`^1.0.0`), Web Speech API | Server-only `gemini-2.5-flash` + offline `<5ms` deterministic parser & fallback |
| **Database & Auth** | `@supabase/ssr` (`^0.6.1`), `@supabase/supabase-js` (`^2.49.4`) | Optional live Supabase persistence with automatic zero-config Demo Store fallback |
| **Testing** | `tsx` (`^4.19.3`) + `node:test` | Deterministic business logic & API validation unit suite |

---

## 5. Hackathon Problem Statement Alignment

| Problem Statement Pillar | Verified Implementation in KiranaIQ |
| :--- | :--- |
| **Automated Billing** | Instant GST & Non-GST counter POS + Hinglish/Hindi/Kannada **Voice-to-Invoice** logging with 1-tap `Undo` and `Enter` quick-add. |
| **Inventory Tracking** | Zero-invoice shelf manager (`/dashboard/mylist`) + atomic stock deduction on every counter or voice bill + low-stock alerts (`< 5` units). |
| **Customer Communication** | AI-drafted EN/HI/KN **Restock Broadcasts**, **Digital Bill Receipts**, and **`₹500` Itemized *Khata* Reminders** logged in a Delivered Comms table. |
| **Sales Reporting** | Period-filterable (`Today` / `7 Days` / `Month`) Revenue vs. Profit chart, Cash/UPI Drawer tally, Monthly Realized vs. Pending *Khata* split, CSV Export & Z-Report print. |
| **Agentic Operations** | **Autonomous Agent Activity** feed auto-detecting low stock, scanning pincode 10-min app surges, flagging `₹500+` *Khata* settlements, and executing 1-tap approvals. |

---

## 6. Repository Structure

```text
├── next.config.ts                               # OWASP security headers & poweredByHeader: false
├── .env.example                                 # Safe placeholder environment variables
├── supabase/
│   ├── migrations/001_kiranaiq_schema.sql       # PostgreSQL schema & RLS policies
│   └── seed.sql                                 # Initial seed dataset
└── src/
    ├── middleware.ts                            # Auth guard for /dashboard/* when Demo Mode is disabled
    ├── types/kiranaiq.ts                        # Strict TypeScript interfaces
    ├── __tests__/business-logic.test.ts         # Automated unit tests (7 test suites)
    ├── hooks/useVoiceInput.ts                   # SpeechRecognition (en-IN / hi-IN / kn-IN) + SpeechSynthesis
    ├── lib/
    │   ├── api-validation.ts                    # Content-Type guard, 32 KB JSON bound, prompt-injection filter
    │   ├── data-service.ts                      # Unified Demo Store + optional Supabase persistence layer
    │   ├── demo-seed-data.ts                    # Bidar 585401, Bengaluru 560001 & Mumbai 400001 trend datasets
    │   ├── formatters.ts                        # en-IN currency formatting & 1-carton trial economics math
    │   ├── voiceSaleParser.ts                   # Deterministic Hinglish/Hindi/Kannada Cash & Khata parser
    │   ├── SearchContext.tsx                    # Shared top-bar search filter context
    │   ├── i18n/                                # LanguageContext + en.json, hi.json, kn.json (213 keys)
    │   └── supabase/                            # client.ts & server.ts SSR helpers
    ├── components/
    │   ├── ai/                                  # KiranaSahayakDrawer.tsx, VoiceSaleReceiptCard.tsx
    │   ├── dashboard/                           # TrendRadarView, MyShopListView, QuickBillingView, ReportsOperationsView, SahayakAssistantView, AgentActivityFeed
    │   ├── landing/LandingPageView.tsx          # Editorial wave hero, 4-tab showcase, calculator & pricing
    │   ├── layout/                              # AppShell.tsx (Demo pill + Reset Demo), LanguageSwitcher.tsx, UserMenuDropdown.tsx
    │   └── ui/                                  # KiranaLogo, KpiCard, StatusBadge, SkeletonCard, ToastContext
    └── app/
        ├── page.tsx                             # Landing & Pricing entry
        ├── icon.svg                             # Custom Deep Oxblood Maroon vector favicon
        ├── (auth)/login/page.tsx                # 1-Click Hackathon Demo Account + custom shop access
        ├── (dashboard)/                         # AppShell layout, loading skeleton & 5 workspace routes
        └── api/                                 # agent, ai/sahayak, auth/signout, billing, demo/reset, reports, shop/items, trends
```

---

## 7. API Endpoints Reference

| Endpoint | Methods | Purpose |
| :--- | :--- | :--- |
| `/api/trends` | `GET`, `PATCH` | Fetch trends filtered by `pincode` (`585401` / `560001` / `400001`); update active shop profile & pincode. |
| `/api/shop/items` | `GET`, `POST`, `PATCH`, `DELETE` | Manage shelf items (`add_current`), wholesale buy list (`add_buy_list`, carton stepper `PATCH`), and convert cartons to shelf stock (`mark_purchased`). |
| `/api/billing` | `GET`, `POST`, `DELETE` | Counter POS bills (`generate_bill` for Cash, UPI, or `₹500` Khata), `voice_sale` logging, customer alert broadcasts (`send_alert`), and atomic invoice `Undo`. |
| `/api/reports` | `GET`, `POST` | Retrieve sales series, Cash Drawer tally & Monthly Profit breakdown; send Khata/itemized reminders and mark *Khata* balances settled (`mark_khata_paid`). |
| `/api/ai/sahayak` | `POST` | Hybrid Voice-to-Sale / Voice-to-Khata intent execution and grounded 1-carton advisor (`gemini-2.5-flash` + offline fallback). |
| `/api/agent` | `GET`, `POST` | Fetch Autonomous Agent tasks and execute 1-tap pending approvals (`approve_task`). |
| `/api/demo/reset` | `POST` | Restore clean initial hackathon demo state (`Sri Lakshmi Kirana • 585401`) across all invoices, *Khata*, stock, and buy list. |
| `/api/auth/signout` | `GET`, `POST` | Clear session / demo cookie and redirect cleanly to `/`. |

---

## 8. Security Hardening & OWASP Controls

- **Production HTTP Headers ([next.config.ts](file:///c:/Users/Khuteja%20Tahreem/OneDrive/Desktop/KiranaIQ/next.config.ts)):** Strips `X-Powered-By` (`poweredByHeader: false`) and sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), geolocation=(), microphone=(self)`, `Strict-Transport-Security`, and `Content-Security-Policy`.
- **API Input Validation & DoS Guards ([api-validation.ts](file:///c:/Users/Khuteja%20Tahreem/OneDrive/Desktop/KiranaIQ/src/lib/api-validation.ts)):** Rejects non-JSON POST/PATCH payloads with HTTP `415`, enforces a `32 KB` body size cap, strips control characters via `boundedString`, validates pincodes/locales strictly, and blocks prompt-injection / env-exfiltration strings (`hasPromptInjection`) before any LLM call.
- **Secret & Repo Hygiene ([.gitignore](file:///c:/Users/Khuteja%20Tahreem/OneDrive/Desktop/KiranaIQ/.gitignore)):** `.env`, `.env.local`, `.env*.local`, `*.pem`, `*.key`, `.next/`, and `node_modules/` are ignored; `GEMINI_API_KEY` is read strictly server-side inside `src/app/api/ai/sahayak/route.ts`.

---

## 9. Local Quick Start & Verification

### Zero-Config Local Demo Setup
```bash
npm install
cp .env.example .env.local
npm run dev
```

Open **`http://localhost:3000`** and click **`Launch Instant Demo →`** (or visit **`http://localhost:3000/login`** and click **`Enter Demo Shop Workspace`**).

### Environment Variables (`.env.local`)
| Variable | Required for Demo? | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_ENABLE_DEMO_MODE=true` | Yes (default) | Enables zero-failure local Demo Store (`Sri Lakshmi Kirana • 585401`) and 1-click Reset Demo |
| `GEMINI_API_KEY` | Optional | Enables live `gemini-2.5-flash` responses; offline deterministic engine runs if omitted |
| `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Connects live Supabase Auth & PostgreSQL persistence when configured |

### Automated Checks
```bash
npm test            # 7 automated unit tests (1-carton math, billing/GST, Khata threshold, voice parser, security)
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint
npm run build       # Production Next.js build
```

---

## 10. Indian Market Pricing & 2-Minute Judge Demo Script

### Pricing Tiers (Built for Indian Retail Economics)
- **Kirana Starter (`₹0 / Forever Free`):** Live Area Trend Radar (1 pincode), 1-Carton Calculator, up to 25 bills/mo, basic *Khata* (up to 5 customers).
- **Kirana Vyapar Pro (`₹199/mo` or `₹166/mo` billed `₹1,999/yr` — Most Popular):** Unlimited Hinglish/Hindi/Kannada Voice-to-Bill AI, unlimited `₹500`-threshold *Khata* + reminders, multi-pincode alerts, and Monthly Realized vs. Pending Profit CSV reports. *(1 avoided dead-stock carton pays for 2 months.)*
- **Kirana Scale (`₹499/mo` or `₹416/mo` billed `₹4,999/yr`):** Everything in Vyapar Pro + up to 3 staff counter logins, distributor margin comparison, and priority festival/weather blueprints.

### 2-Minute Live Demo Walkthrough
1. **Start at `http://localhost:3000`:** Toggle `English | हिंदी | ಕನ್ನಡ`, slide the **1-Carton Profit Calculator**, and click **`Launch Instant Demo →`**.
2. **Area Trend Radar (`/dashboard`):** Switch Area Pincode from **`585401 • Bidar`** to **`560001 • Bengaluru`**, toggle **`Cards` → `Record Table`**, and click **`+ Save 1 Carton`**.
3. **Buy List to Shelf (`/dashboard/mylist`):** Click **`Mark Purchased & Added to Shop`** to add the new carton to your shelf inventory.
4. **Voice Sale & ₹500 *Khata* (`/dashboard/billing` or `Ask Sahayak`):** Run **`"aj 200 rs ka maaza gaya"`** (paid invoice + stock deduction) followed by **`"Ramesh ke khate mein 200 rs ka maaza likh do"`** (crosses `₹500` threshold → triggers `Send Itemized Bill`).
5. **Monthly Profit & Settlement (`/dashboard/reports`):** View Pending *Khata* Profit move into **Realized Cash/UPI Profit** upon clicking **`Mark ₹500+ Paid`**, then click **`Reset Demo`** in the header to reset cleanly.
