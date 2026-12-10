# KiranaIQ

**Agentic AI for Small-Shop Management & Area Trend Intelligence** — empowering neighbourhood kirana stores (even tiny shops selling 4–5 basic items with zero past digital invoices) to automate billing, track live shelf inventory, engage local customers in **English, हिंदी, and ಕನ್ನಡ**, monitor daily sales/cash/khata operations, and stock smarter using 10-minute delivery app signals.

---

## Alignment Across All 5 Problem Statement Pillars

1. **Area Trend Radar & 1-Carton Trial Intelligence (`/dashboard` & `/dashboard/mylist`):**
   - Tracks publicly observable area demand from **Blinkit, Zepto, and Swiggy Instamart**, local weather, and regional festival windows across pincodes (`585401 • Bidar`, `560001 • Bengaluru`, `400001 • Mumbai`).
   - Built specifically for shops with **zero past billing history**—pre-loaded with 5 starter shelf items and deterministic **1-Carton Trial Economics** (wholesale outlay vs. expected retail revenue & net profit) so shopkeepers never over-commit cash.
2. **Automated Quick Billing + Stock Deduction (`/dashboard/billing`):**
   - High-speed counter billing with `[ - ] qty [ + ]` steppers, **Simple Estimate Slip (No GST)** vs. **GST Tax Invoice** toggle, **Cash / UPI** payment mode selector, and `Enter` Quick Search shortcut.
   - Generating a bill atomically logs the invoice, **auto-deducts shelf `stock_qty`** across `/dashboard/billing` and `/dashboard/mylist`, updates daily sales & drawer totals, and triggers an **Agentic Low-Stock Task** whenever any item drops below 5 units.
3. **Automated Customer Communication (`/dashboard/billing` & `/dashboard/reports`):**
   - Auto-logs digital bill receipts and provides 1-tap AI-drafted **Trending Stock Broadcasts** and **Polite Digital *Khata* Payment Reminders** localized in **English, हिंदी, and ಕನ್ನಡ**, tracked in the **Sent Customer Messages (`Delivered`)** table.
4. **Sales Reporting & Daily Business Operations (`/dashboard/reports`):**
   - Filterable **Revenue vs. Net Profit (`₹`)** bar chart (`Today` | `Last 7 Days` | `This Month`), **Top-Selling Items Breakdown**, **Export Sales CSV Report**, and **Print Daily Z-Report** (`window.print()`).
   - Includes **Today's Cash & UPI Drawer Summary** (Opening Cash + Cash Sales + UPI Sales + *Khata* Collections) and a **Digital *Khata / Udhaar* Ledger** with 1-tap polite reminders and instant balance settlement.
5. **Autonomous Multi-Step Kirana Sahayak AI (`/dashboard/assistant`, Drawer & Agent Feed):**
   - **Autonomous Agent Activity & Pending Approvals** feed on `/dashboard` and inside `KiranaSahayakDrawer` surfaces `[Auto-Detected]` low-stock drafts, `[Trend Radar]` profit math, and 1-tap `[Pending Approval]` customer/restock actions backed by `/api/agent` and Gemini 2.5 Flash (`/api/ai/sahayak`, with deterministic offline fallback).

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript strict mode, Tailwind CSS)
- **Typography:** `Bricolage Grotesque` (Display), `DM Sans` + `Noto Sans Devanagari` + `Noto Sans Kannada` (Multilingual UI), `JetBrains Mono` (`tabular-nums` currency & pincodes)
- **AI & Data:** `@google/genai` (`gemini-2.5-flash` grounded Q&A), `@supabase/ssr` + `@supabase/supabase-js` with zero-config Demo Store fallback
- **Testing:** Node.js built-in test runner via `tsx` (`src/__tests__/business-logic.test.ts`)

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open **`http://localhost:3000`**.
When Supabase or Gemini API keys are omitted (or `NEXT_PUBLIC_ENABLE_DEMO_MODE=true`), **KiranaIQ** launches immediately in full interactive Demo Mode (`Sri Lakshmi Small Store • Bidar 585401`).

---

## Verification Commands

```bash
npm test            # Run automated unit tests (1-Carton math, Quick Bill/GST/Stock, Khata & Cash Tally)
npm run typecheck   # Run TypeScript strict check (tsc --noEmit)
npm run lint        # Run ESLint
npm run build       # Production Next.js build
```

---

## Active Application Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Landing page with 4-module interactive Zoho-style showcase & 1-Carton calculator |
| `/login` | Simple shopkeeper sign-in & 1-click Demo Shop access |
| `/dashboard` | Area Trend Radar & Autonomous Agent Activity Feed |
| `/dashboard/mylist` | My Current Shelf Items (zero invoices needed) & Wholesale Buy List |
| `/dashboard/billing` | Quick Counter Billing (GST / Non-GST), Auto Stock Deduction & Customer Alerts |
| `/dashboard/reports` | Sales Reporting Chart, CSV/Z-Report Export, Cash/UPI Drawer & *Khata* Ledger |
| `/dashboard/assistant` | Kirana Sahayak Trilingual AI Advisor |
