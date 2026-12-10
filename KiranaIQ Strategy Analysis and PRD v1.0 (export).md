# KiranaIQ: AI-Powered Retail Intelligence & Collective Procurement Platform

*Strategy analysis + Product Requirements Document v1.0 · 9 December 2026 · 'KiranaIQ' is a working title*

## How to read this document

**Tag legend (used throughout)**

| Tag | Meaning |
| --- | --- |
| `[VERIFIED MARKET FACT]` | Widely reported, stable fact. Re-check the primary citation before using in an investor deck. |
| `[STRATEGIC ASSUMPTION]` | My judgement or a planning input. Must be validated in the field. |
| `[SIMULATED EXAMPLE]` | Invented numbers to demonstrate mechanics. Not evidence. |

**Evidence note.** This draft was written from knowledge through mid-2026 without live research. I have deliberately tagged very few items as verified. Competitor facts in A9 are marked for verification, because this sector changes fast. Treat every ₹ figure as a model input, not a finding.

**Structure.** Part A is the business and critical analysis you asked me to complete first. Part B is the 28-section PRD.

---

# PART A: BUSINESS MASTERY

## A1. The business in my own words

A kirana owner's profit is decided less by what they sell than by three weekly decisions: **what to buy, from whom, at what true landed cost, and how much cash to lock up**. Gross margins are thin and vary sharply by category. Staples and oil can be 3–8%, packaged foods and personal care 12–20%. The brief's 8–18% range is a fair blended band `[STRATEGIC ASSUMPTION]`. A 2% procurement improvement is therefore worth 10–25% of a shop's gross margin. That is the real prize, and it is bigger than any dashboard.

Today's purchasing reality `[STRATEGIC ASSUMPTION, validate in interviews]`:

- A distributor salesman visits weekly or fortnightly. Schemes are announced verbally or on WhatsApp.
- Prices differ by relationship, not by transparent slab.
- Credit of 7–15 days is the real currency. A supplier's udhaar matters as much as the price.
- Owners reorder from memory and stock-outs are discovered when a customer asks.

**Why this is not a delivery app.** Delivery is a cost centre at ₹250–600 baskets (see A7). The platform's identity is the **procurement-intelligence loop**: the AI gives the owner a reason to open the app, pooling gives a reason to stay, and the customer marketplace is a retention layer that protects the shop's demand. It is not the engine of the business.

## A2. The value ladder (which layer needs what)

| Layer | Needs internal sales data? | Needs local retailer density? | Time to first value | Role |
| --- | --- | --- | --- | --- |
| 1. Price and scheme transparency (supplier catalogue comparison) | No | No | Day 1 | **Hook** |
| 2. Seasonal and festival alerts (rule-based) | No | No | Day 1 | Habit |
| 3. Collective procurement | No | **Yes (8–15 shops per supplier zone)** | Weeks 4–12 | **Moat and revenue** |
| 4. Personalised reorder suggestions | **Yes (8+ weeks)** | No | Month 3–6 | Stickiness |
| 5. Customer marketplace | Needs catalogue and stock | Needs \~60+ shopper orders/day per cluster | Month 9+ | Retention |

**Key finding:** the brief's data flywheel only turns after layers 1–3 have been delivered without AI. The MVP must be valuable at zero data. Intelligence is the *voice* of the product on Day 1 and becomes the *brain* by Month 12+.

## A3. External data strategy and compliance boundaries

The central honesty problem: **quick-commerce shelf signals describe dark-store catchments, not kirana catchments.** Out-of-stock badges and promo banners are weak, biased proxies for demand. They are also exposed through apps whose Terms of Service typically restrict automated access `[STRATEGIC ASSUMPTION, legal review must confirm each platform's current ToS]`.

**Policy: no scraping, no auth bypass, no rate-limit evasion, no ToS violation.** Every source passes a *Signal Compliance Gate*: legal review of ToS and robots.txt, a written-permission or licence record, a documented rate limit, and an owner.

| Tier | What it is | Examples | Launch posture |
| --- | --- | --- | --- |
| **T1. Publicly observable, permissibly collectable** | Data that is public *and* whose terms allow the collection method | Government and public holiday and festival calendars; published industry seasonality reports; public weather forecast and climatology; MRP printed on packs; manufacturers' public catalogues | **Day 1** |
| **T2. Official API or licensed access** | Access granted by an API key or licence | Weather API under an open licence (IMD data or a licensed provider); Google Trends via an official programme; ONDC network catalogue data as a registered participant; licensed retail price and assortment panels from data vendors | **Day 1–Month 6** after licence |
| **T3. Formal partnerships** | Data that exists only through a commercial agreement | FMCG brand sell-in and scheme data; POS providers' anonymised sell-out; quick-commerce brand-analytics programmes; distributor DMS feeds | **Month 6+**, partnership led |
| **T4. Platform-generated (first-party)** | Data generated by our own users | Retailer stock-out taps, pooled order demand, supplier quote history, B2C orders | Grows from Day 1 and becomes the moat |

**Where quick-commerce signals fit.** They are *not* a Day-1 dependency. They enter only as (a) a licensed third-party panel, (b) a partner programme, or (c) human-observed spot checks used purely to *sanity-check* model outputs. They are never ingested at scale by automated means without written permission. This is a downgrade from the brief's ambition. I recommend it because a lawsuit or IP block would end the company before the data mattered.

**Derived proxy signals, all lawful (examples):**

- *Seasonal relevance score* = f(calendar position, temperature anomaly versus a 10-year norm, festival proximity).
- *Supplier-side momentum* = new SKUs and scheme depth in supplier catalogues uploaded to us.
- *Crowd stock-out index* = share of participating shops in a pincode tapping 'ran out today' by category. This is our own first-party signal and the most valuable leading indicator we can build.

## A4. AI system design and algorithm selection

**Principle: use the simplest model whose uncertainty we can honestly state.** Most SKU series at a kirana are short, intermittent (many zero-sale days) and noisy.

| Model | Strengths | Weaknesses in this setting | Verdict |
| --- | --- | --- | --- |
| **ARIMA / SARIMA** | Interpretable; fine for dense, stable series | Needs long, regular history; poor on intermittent SKU demand; one model per series is costly | Baseline only, for high-volume category aggregates at Month 18+ |
| **Prophet** | Handles holidays and seasonality; tolerant of gaps; quick | Weak for intermittent and sparse data; does not pool across stores | **Category-level** seasonality at Month 6 |
| **XGBoost / LightGBM** | Learns cross-store, cross-SKU patterns with covariates (price, scheme, weather, festival lags) | Needs thousands of series-weeks; overfits sparse data; opaque | **Month 18+ global model**, with quantile outputs |
| **Random Forest** | Robust; little tuning | No quantile output by default; dominated by GBMs here | Not selected, to keep the stack small |
| **Bayesian / rule-weighted cold-start** | Works with zero data; encodes priors; outputs ranges; explainable | Priors may be wrong; limited personalisation | **Day 1 default** |
| **Hierarchical Bayesian shrinkage (Gamma-Poisson)** | Borrows strength across similar shops and pincodes; honest intervals on sparse data | More engineering than Prophet | **Month 6 core** for SKU counts |
| **Croston / TSB** | Built for intermittent demand | Point forecasts only | Slow-mover SKUs from Month 6 |

**Stage plan**

| Stage | Data reality | Models | Outputs allowed |
| --- | --- | --- | --- |
| **Day 1** (zero internal sales data) | T1/T2 signals only | Rule-weighted Bayesian priors: category seasonal index × weather trigger × festival lift range | Category-level directional alerts, % ranges, **Low confidence only**. No reorder quantities |
| **Month 6** (sparse pooled procurement and stock-out taps) | 100–300 shops with purchase history | Gamma-Poisson shrinkage per SKU×pincode cluster; Prophet at category level; Croston/TSB for slow movers | SKU-level directional ranges, Medium confidence where data is sufficient. Reorder suggestions gated per shop |
| **Month 18+** (multi-store time series) | 1,000+ shops, 18+ months, price and scheme variation | LightGBM global quantile model, with Prophet and SARIMA as challengers; promotion-uplift features | Per-shop reorder ranges, High confidence when backtests pass |

**Reorder-quantity gate (strict).** A reorder quantity is shown for a shop×SKU only if *all* are true: at least 8 weeks of verified purchase or sales records, at least 6 non-zero demand weeks, no stock-out censoring above 30% of days (or a censoring correction applied), and a backtest WAPE for that segment below the configured limit. Otherwise the app shows a directional alert only.

**Confidence score (transparent, not magic).**

`C = 0.35·DataSufficiency + 0.25·SignalAgreement + 0.25·BacktestSkill + 0.15·Recency`

Each term is normalised to 0–1. Mapping: Low below 0.45, Medium 0.45–0.70, High above 0.70. Confidence is capped at **Low** whenever the only evidence is T1 priors. Every card carries a *Why am I seeing this?* panel listing the contributing signals in plain language.

**Worked illustration `[SIMULATED EXAMPLE]`.** Pre-summer heatwave:

- *Signals:* temperature forecast 3.5°C above the 10-year norm for next 10 days; Holi and cricket season approaching; supplier catalogues in the area added two mango-drink schemes; 14% of participating shops in this pincode tapped 'ran out' on cold drinks last week.
- *Output:* 'Higher seasonal demand is likely for cold drinks over the next 2–3 weeks. Our directional estimate is **+10% to +30%** versus recent weeks. Review stock and compare supplier schemes for 500 ml–2 L cola and mango SKUs.'
- *Confidence:* Low (priors only) rising to Medium once the shop has 8 weeks of history.
- *Guardrail text, always shown:* 'This is a directional estimate, not a promise of sales.'

**Hallucination controls.** There is no free-text LLM in the numeric path. Numbers come only from the model service. An LLM, if used at all, only rewrites the structured explanation into plain Hindi or English, from a fixed template and fact list, and is blocked from adding facts.

## A5. Collective procurement: mechanics and net-savings math

### A5.1 Landed-cost model

For shop *s* buying quantity *qₛ* inside pool *P* from supplier *j*:

`NLC_j(P) = G_j + F_in,j + H + L_split + K_cap + R_risk + T_net − V_scheme − V_buffer`

| Term | Meaning |
| --- | --- |
| G | Goods cost at the slab price for the *ordered* quantity (including any MOQ top-up units) |
| F\_in | Inbound freight to the cluster drop point or the shops |
| H | Handling and drop-point storage |
| L\_split | Last-mile split delivery (milk-run) |
| K\_cap | Working-capital cost on cash locked (rate × days × value) |
| R\_risk | Expected spoilage or write-off on perishables and buffer units (probability × value) |
| T\_net | GST borne where ITC is not claimable (see below) |
| V\_scheme | Value of free-goods schemes (units free × resale value) |
| V\_buffer | Credit for MOQ-top-up units *expected to sell* (probability × value) |

**GST and ITC `[VERIFIED MARKET FACT, confirm current notifications]`:** since the September 2025 GST rationalisation, most goods sit on 5% or 18%, and sin goods (which include aerated sugary drinks) at 40%. Many kiranas are unregistered or on the composition scheme and **cannot claim ITC**, so GST is a real cost to them. Regular-registered shops can claim ITC, so GST is cash-timing only. The engine must therefore carry a per-shop `gst_status` field and compute cost per shop, not per pool.

**Decision rule.** Recommend a pool option only if all hold:

1. `Saving = Baseline − NLC` is positive and at least max(₹X, y% of the goods value) after *all* terms.
2. **Individual rationality:** every participating shop's pro-rata net saving is above zero. Otherwise rebalance the pool or exclude that shop.
3. Cash outlay per shop is within a configured cap and payment terms are acceptable to the shop.
4. Perishable SKUs: total holding days are within shelf-life margin.
5. If two options are within a 1% tolerance, prefer the one with lower cash outlay and lower buffer overstock.

**Baseline** is the shop's own best-known individual purchase cost, delivered. It is taken from their last purchase, or the lowest quote the shop can actually obtain, never an inflated list price.

### A5.2 Worked example `[SIMULATED EXAMPLE]`

Shops: A = 20, B = 30, C = 15, D = 25 units. **Pooled need = 90 units.**

- Supplier A: ₹92/unit, MOQ 50, a nearby distributor.
- Supplier B: ₹85/unit, MOQ 100, a farther wholesaler.
- Baseline: each shop buys alone at ₹104/unit delivered. Baseline for 90 units = ₹9,360.
- Logistics assumptions: A's freight ₹4/unit; B's freight ₹900 flat (longer route); handling ₹2/unit; milk-run ₹75 per shop; capital cost 2% on buffer value; expected write-off 15% of buffer; buffer units that sell are credited at cost.

**Option 1, Supplier A, 90 units (4 shops):**

| Item | ₹ |
| --- | --- |
| Goods 90 × 92 | 8,280 |
| Freight 90 × 4 | 360 |
| Handling 90 × 2 | 180 |
| Milk-run 4 × 75 | 300 |
| **NLC** | **9,120** |
| Saving vs baseline 9,360 | **₹240 (2.6%)** |

**Option 2, Supplier B, 100 units (90 needed plus a 10-unit buffer):**

| Item | ₹ |
| --- | --- |
| Goods 100 × 85 | 8,500 |
| Freight (flat) | 900 |
| Handling 100 × 2 | 200 |
| Milk-run 4 × 75 | 300 |
| Capital cost on buffer (850 × 2%) | 17 |
| Expected write-off (850 × 15%) | 128 |
| Less: credit for buffer expected to sell (850 × 85%) | −723 |
| **NLC for the 90 needed units** | **≈ 9,322** |
| Saving vs baseline 9,360 | **₹38 (0.4%)** |

### A5.3 The counter-example: the lower unit price **loses**

Supplier B's headline price is **7.6% lower** (₹85 vs ₹92). Once logistics and the buffer are priced in, Supplier B beats the baseline by only ₹38 and **loses to Supplier A by about ₹202** (9,322 vs 9,120). It also demands about ₹9,400 of upfront cash versus about ₹8,640 for Supplier A. A tool that sorted by unit price would have chosen the wrong supplier. The engine recommends **Option 1**.

### A5.4 The flip: when a 5th shop joins

Shop E needs 10 units, so demand is exactly 100 and the buffer disappears.

| Option | Calculation | NLC |
| --- | --- | --- |
| Supplier A, 100 units | 9,200 + 400 freight + 200 handling + 375 milk-run (5 × 75) | ₹10,175 |
| **Supplier B, 100 units** | 8,500 + 900 + 200 + 375 | **₹9,975** |
| Baseline | 100 × 104 | ₹10,400 |

Supplier B now saves **₹425 (4.1%)** against the baseline and ₹200 against Supplier A. The engine's *top-up prompt* is therefore: 'Add one more shop needing 10 units to unlock about ₹4.25 saved per unit.' The product mechanic is a **nudge to recruit a neighbour**, which doubles as the viral loop.

**Pro-rata allocation of the ₹425 saving (default: by units):** A ₹85, B ₹127.50, C ₹63.75, D ₹106.25, E ₹42.50. The alternative allocation, in proportion to each shop's baseline cost, is stored as a configurable rule. If a shop's own milk-run leg is more costly, the engine reallocates logistics cost by actual delivery leg before computing savings, so no shop subsidises another.

**Honest read:** a 2–4% saving is realistic and small. It matters because it is 15–30% of a thin gross margin, but it will not by itself make a shop switch supplier relationships. Credit terms, schemes and reliability must be part of the offer.

## A6. Supplier network

**Who participates, in rollout order**

| Supplier type | Why they join | Difficulty | Phase |
| --- | --- | --- | --- |
| Authorised FMCG distributors (mid-size, regional) | Aggregated drop sizes, higher route density, less sales-rep time per rupee | Medium. They fear channel conflict with the brand and with their own salesmen | Pilot |
| Cash-and-carry and wholesale traders | Volume and cash-flow predictability | Low | Pilot |
| Mandi and staples traders (atta, dal, oil, rice) | Lower customer-acquisition cost, firm orders in advance | Low | Pilot |
| Anchor kiranas (large stores acting as sub-wholesalers) | Extra margin on resale and a better price from their own distributor | Medium | Month 6 |
| Regional manufacturers | Direct reach to small stores | High | Month 12+ |

**Supplier capabilities (MVP):** catalogue upload via CSV or WhatsApp-style sheet; tiered slabs; MOQ; trade schemes (X+Y free, % off above quantity); credit and payment terms; service-area pincodes; delivery days; a one-tap accept or counter on a pooled order.

**Why distributors benefit** `[STRATEGIC ASSUMPTION, validate with 10+ distributors]`:

- **Lower customer-acquisition cost per order:** one pooled order replaces 4–8 small calls.
- **Predictable aggregated drop sizes** that fit the truck, so cost per case falls.
- **Route density:** pooled drops share the same milk-run stops.
- **Reduced sales-rep overhead:** the platform does the order taking and follow-up.
- **Faster inventory turnover** on slow-moving stock, because a pool can be pitched with a scheme.
- **Prepaid or short-credit settlement** if we guard payment (see A11, risk 10).

**The real friction:** distributors often hold territorial agreements with brands, which limits discounting. Our pitch is therefore *incremental volume at the same list price with lower serving cost*, not a price cut. Discounts, where they exist, are funded from the distributor's serving-cost saving.

## A7. Local customer marketplace (empowerment, not replacement)

The storefront is a thin layer on the shop's own catalogue and stock. It does not have a central warehouse, central inventory or a central price.

- **Discover:** verified participating shops within a hyperlocal radius (default 2 km).
- **Browse:** shop-controlled catalogue with in-stock toggles. Stock freshness is shown ('updated 2h ago') rather than falsely claimed as real time.
- **Compare:** price and pickup or delivery options across nearby shops for the same basket.
- **Order and track:** `Placed → Accepted by Kirana → Packed → Out for Delivery → Delivered`, with Rejected, Substituted and Cancelled branches.
- **Choice:** self-pickup or third-party delivery.

**Why it preserves the kirana:** the customer relationship, the price and the margin stay with the shop. The platform takes a capped low fee and never builds its own brand relationship that bypasses the shop. This is the strategic difference from dark-store quick-commerce. Honest caveat: this layer is **not** the growth engine. Shoppers already have Blinkit, Zepto and Instamart. The marketplace is a retention add-on and a way to connect procurement pooling to real sell-through.

## A8. Asset-light delivery and its unit economics

**Constraint:** zero owned fleet, zero salaried riders, zero dark stores. **Integrations to evaluate:** hyperlocal logistics aggregators (for example Porter, Shadowfax, Borzo) and ONDC logistics providers. Dunzo's status must be verified before any dependency `[STRATEGIC ASSUMPTION]`. A second option is shop-owned runners, where the shop's own delivery boy is used and the platform only tracks status.

**Unit economics of one delivery `[SIMULATED EXAMPLE]`:**

| Line | ₹ per order |
| --- | --- |
| Basket (AOV) | 400 |
| Shop gross margin at 12% | 48 |
| 3PL rider cost, 3 km (base + distance) | 45 |
| Customer delivery fee | 20 |
| **Net delivery cost to shop** (45 − 20) | **25** |
| Shop margin after delivery | **23 (5.8%)** |
| Platform commission (2%) | 8 |
| Shop margin after platform | **15 (3.8%)** |

At ₹250 AOV the margin of ₹30 is wiped out. **Findings:**

- Minimum basket of ₹300 for delivery; free delivery above ₹500 only if the shop opts in.
- Prefer **batching**: two orders per rider trip cuts cost per order by 30–40%.
- Delivery must be profitable for the *shop*, so default to **pickup** and shop-runner modes. 3PL delivery is premium and optional.
- **Density needed:** about 25–40 orders per day within a 3 km zone before batching is reliable `[STRATEGIC ASSUMPTION]`.
- The platform earns nothing on delivery in Phase 1 (pure pass-through) so it does not hide cost from the shop.

## A9. Competitor and market analysis

**Method note:** the entries below are my understanding from publicly reported information through mid-2026. Anything about a company's current features, scale or funding is **unverified here and must be refreshed from primary sources before use**. I mark only the most stable facts as verified.

| Player | Category | Model (as I understand it) | Kirana empowerment | Collective procurement | Public AI claims | B2C layer | Delivery |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **ONDC** | Ecosystem partner | Government-backed open network protocol (Beckn), not a single app `[VERIFIED MARKET FACT]` | High in principle; adoption by shops varies | No; network enablement only | None core | Via buyer apps | Via logistics network participants |
| **Kirana Club** | Indirect, possible partner | Retailer community and brand engagement platform | Education and brand programmes | Limited or none `[verify]` | Not a core claim `[verify]` | No | No |
| **DigiDukaan** | Indirect | Digital storefront and billing for kiranas `[verify]` | Medium | Not a documented focus `[verify]` | Unknown | Yes | Mixed |
| **Kiko Live** | Direct-adjacent | Kirana-enablement quick-commerce layer `[verify]` | Positioning is pro-kirana | Not known `[verify]` | Unknown | Yes | Partner-led |
| **KiranaPro** | Direct-adjacent | AI and voice-led kirana ordering positioning `[verify]` | Medium | Not known `[verify]` | Voice and AI claims in marketing `[verify]` | Yes | Partner-led |
| **Blinkit, Zepto, Swiggy Instamart** | Indirect, the incumbent threat | Dark-store quick commerce `[VERIFIED MARKET FACT]` | Low; they compete for the shop's customer | None | Heavy internal demand AI, undisclosed | Core | Owned or gig fleet |
| **Udaan, Jumbotail** | Direct on the B2B side | B2B marketplace and supply, with credit `[VERIFIED MARKET FACT]` | Medium; strong on supply and credit | Pricing is transactional, not neighbour-pooled | Some analytics | No | Own logistics network |

**Categorisation**

- **Direct competitors:** Udaan and Jumbotail (procurement relationship), and Kiko Live and KiranaPro if their feature sets overlap.
- **Indirect:** Blinkit, Zepto, Instamart (the shopper's alternative); Kirana Club; DigiDukaan.
- **Ecosystem partners:** ONDC (open catalogue and logistics rails).

**There is real competition.** Udaan and Jumbotail already own the shop's B2B purchasing habit and credit. Our wedge is narrower:

> **The only product that tells a kirana *what* to buy (explainable, honest-confidence guidance) and then lets neighbours *pool* that demand into a supplier slab, with a net-landed-cost proof per shop.**

**What is genuinely defensible:** (1) the first-party hyperlocal pooled-demand dataset, (2) a per-shop net-landed-cost engine trusted over time because it recommends *against* the cheapest unit price when that is correct, (3) supplier relationships built cluster by cluster, and (4) density by neighbourhood, which cannot be copied by a feature release. **What is not defensible:** the UI, or a single AI alert. A funded competitor could copy pooling as a feature. Our protection is being faster in specific clusters and being the trusted neutral party between shops and suppliers.

## A10. Business model and phasing

| # | Stream | Pros | Cons | Verdict |
| --- | --- | --- | --- | --- |
| 1 | Supplier commission on fulfilled pooled GMV (1–2.5%) | Aligned: paid only when the shop saves | Disintermediation risk after the first order | **Core from Phase 2** |
| 2 | Retailer SaaS (freemium to Pro) | Predictable | Low willingness to pay at first | Pro tier from Month 9 |
| 3 | Coordination or logistics fee | Covers real cost | Hard to charge on thin saving | Only a cost-recovery fee |
| 4 | B2C commission (cap 1.5–2%) | Scales with orders | Protects kirana margin only if capped | Phase 3 |
| 5 | Delivery pass-through | Transparent | No margin by design | Pass-through, zero take |
| 6 | Brand promotions, sponsored trade-intelligence | High margin | Trust damage if it biases AI | Month 18+, clearly labelled, never changes recommendations |

**Phased model**

- **Phase 1 (0–6 months): everything free to shops.** The target is pooled-order frequency, not revenue.
- **Phase 2 (6–12 months): supplier commission** (about 1.5%) on fulfilled pooled orders.
- **Phase 3 (12+ months): retailer Pro tier** (forecasting depth, multi-supplier credit tools) plus capped B2C commission.

**Unit economics per participating shop per month `[SIMULATED EXAMPLE]`:**

| Line | ₹ |
| --- | --- |
| Shop monthly purchases | 2,00,000 |
| Share pooled (target, Month 12) | 20% = 40,000 |
| Supplier commission at 1.75% | 700 |
| Pro subscription (30% of shops at ₹299) | 90 |
| **Revenue per shop per month** | **≈ 790** |
| Cloud, support, ops allocation | − 250 |
| Contribution | **≈ 540** |
| Field onboarding cost per shop (one time) | 2,000 |
| **Payback** | **≈ 3.7 months** |

**Acquisition:** cluster-by-cluster. Pick 3–4 pincodes, onboard 25–40 shops via a field agent and local distributor introductions, and start pooling only when a cluster hits the density threshold. Do not expand until pooled-order repeat rate passes the gate in Part B, Section 27. **Operating expenses:** a small field-ops team, a support desk in Hindi and a regional language, supplier-success staff, and cloud and API costs.

## A11. Critical business analysis: the 11 tough questions

**1. Is this commercially viable in thin-margin grocery?** *Conditionally.* Revenue per shop is small (about ₹800 a month in the model). It works only if field onboarding is cheap and pooling reaches 20% of purchases. It does not work as a venture-scale business if saving per pool stays under 2%. Viability is unproven until pilots measure repeat pooling.

**2. Is the pain urgent enough to change habits?** For *price transparency and scheme visibility*, yes, because owners care. For *AI forecasting*, not urgently. Owners trust their gut and a supplier's salesman. Pooling asks them to change ordering cadence, accept a delivery slot and pay upfront. That is a real habit change. The offer must be at least 3% net savings or better credit terms.

**3. Are public sources enough to launch?** They are enough for *directional seasonal alerts*, not for forecasting individual SKUs. Day 1 value must come from supplier price and scheme comparison and pooling, not from AI accuracy.

**4. How does it create value before data scale?** Through layers 1–3 of A2: transparent comparison, seasonal alerts with honest labels, and pooling. The crowd stock-out tap is the first proprietary data and starts on Day 1.

**5. Can AI be trustworthy from proxy data?** Only if it says less. That means ranges, Low confidence, no reorder numbers under the gate, no free-text LLM numerics, and a *Why am I seeing this?* panel. The honest product is narrower than the brief's most ambitious reading.

**6. Minimum density?** Working hypothesis `[STRATEGIC ASSUMPTION]`: **8–15 active shops within about 1.5 km** buying the same SKU through the same supplier zone, with at least 25 shops onboarded per cluster so that 8 participate in a given week. Below that, most pools miss the MOQ. Test it in the pilot and adjust the number.

**7. Persuading distributors?** Offer incremental, pre-committed volume with lower serving cost, guaranteed payment (prepaid or platform-guaranteed), and no list-price cut. Start with 2–3 regional distributors and wholesalers who have idle truck capacity. Brand-authorised distributors may need brand approval, so expect delays.

**8. What stops copying?** Little, on features. Defence is density per neighbourhood, first-party pooled-demand data, supplier trust, the net-landed-cost engine's credibility, and speed. If Kiko Live, ONDC apps or Udaan add pooling, our fallback is cluster density and being a neutral aggregator across suppliers.

**9. Positive unit economics?** Only at about 3.7-month payback under the model above, with a thin margin for error. Risks: low saving per pool, supplier disintermediation, and support cost per shop. The B2C layer is margin-negative at small baskets unless the shop opts for pickup.

**10. Single biggest operational risk:** **payment and default on pooled orders**, with **supplier disintermediation** a close second. If one shop in a pool fails to pay or collect, the pool breaks for everyone. Mitigations: prepaid or escrowed commitment (UPI collect at approval), a trust score per shop, partial-pool substitution, and no platform-funded udhaar in the MVP. Credit expectations are the real cultural risk: shops expect 7–15 days of credit, so prepayment lowers adoption.

**11. The wedge and MVP.** **Build one thing first:** *WhatsApp-light, mobile-first group buying for 3–5 high-velocity SKUs per category (for example staples, oil, cold drinks, biscuits) in 3–4 pincodes, with a net-landed-cost proof and a seasonal alert.* No B2C marketplace. No delivery integration. No ML. The success test is that **at least 40% of onboarded shops join a second pooled order within 4 weeks of their first**, and measured net saving averages at least 3%. If that fails, do not build further.

---

# PART B: PRODUCT REQUIREMENTS DOCUMENT

## 1. Product Overview

**KiranaIQ** is a mobile-first PWA that helps independent grocery retailers (a) understand seasonal and local demand shifts in plain language, (b) compare supplier prices and schemes on a true landed-cost basis, and (c) pool purchases with neighbouring shops to reach wholesale slabs. A lightweight customer storefront and optional third-party delivery coordination are layered on later. **Identity:** AI-powered market intelligence + demand forecasting + collective procurement + independent retailer empowerment. It is explicitly not a dark-store or delivery-first product.

## 2. Executive Summary

- **Problem:** kiranas buy on gut and salesman relationships, miss slab pricing, and discover demand shifts late.
- **Solution:** a procurement decision loop with honest AI, built around a net-landed-cost engine.
- **Wedge MVP:** group buying for 3–5 high-velocity SKUs per category in 3–4 pincodes, a seasonal alert, and a stock-out tap (A11, Q11).
- **Validation gate:** at least 40% of onboarded shops join a second pooled order within 4 weeks, and measured net saving averages at least 3%.
- **Key risks:** payment default in pools, supplier disintermediation, and thin savings of 2–4% (A5).
- **Honest scale:** the SOM revenue in Section 5 is modest. This is a capital-efficient regional business first.

## 3. Problem Statement

The eight problems in the brief map to product modules as follows.

| # | Problem | Module | Day-1 solvable? |
| --- | --- | --- | --- |
| 1 | No hyperlocal demand visibility | Intelligence feed | Partly (seasonal priors) |
| 2 | Late discovery of trending products | Trend alerts from supplier catalogues and crowd taps | Weakly |
| 3 | Seasonal and festival spikes unquantified | Seasonal engine (ranges) | Yes (directional) |
| 4 | No supplier price and scheme comparison | Comparison and landed-cost view | **Yes** |
| 5 | Volumes too small for slabs | Collective pools | **Yes, with density** |
| 6 | Weak digital competitiveness | Customer storefront | Phase 3 |
| 7 | Stock-outs and churn | Stock-out tap and gated reorder alerts | Partly |
| 8 | No inventory analytics or working-capital tools | Cash-outlay view and, later, inventory lite | Phase 2 |

## 4. Product Vision & Minimalist UX Principles

**Vision:** every neighbourhood shop buys as smartly as a chain, while staying independent.

**UX principles (mandatory)**

1. **One screen, one decision.** Each card ends in a single large button (Approve, Skip).
2. **Numbers first.** Rupees saved, units, and a delivery day. Body text is 18 px or more, key numbers 32 px or more.
3. **High contrast** (WCAG AA minimum, AAA for key numbers), light theme default, a sunlight-readable mode.
4. **Icons plus words.** Every icon has a label. Hindi and English at launch, with the string table ready for Marathi, Tamil, Telugu and Kannada.
5. **Thumb zone.** Primary actions in the bottom 40% of the screen; tap targets 48 px or more.
6. **No dashboards in MVP.** Three tabs only: **Today** (alerts), **Buy** (pools and compare), **Orders**.
7. **Honesty in the UI.** Confidence chips (Low, Medium, High) and a *Why am I seeing this?* link on every AI card, plus the fixed line 'directional estimate, not a guarantee'.
8. **Offline tolerance.** A stock-out tap and a pool approval queue offline and sync later.

## 5. Market Opportunity (TAM / SAM / SOM)

All figures are **transparent assumptions** except the store count.

| Layer | Definition | Calculation | Result |
| --- | --- | --- | --- |
| Store base | India's kirana and general-trade grocery stores | Commonly cited at about 12 million `[VERIFIED MARKET FACT; estimates vary, re-verify the citation]` | \~12 M stores |
| **TAM** | Annual purchasing GMV of all kiranas | 12 M × average ₹18 L per year `[STRATEGIC ASSUMPTION, skewed by many very small shops]` | **≈ ₹21.6 lakh crore** |
| **SAM** | Smartphone-owning, urban and semi-urban shops in about 30 target cities, with reachable supplier clusters | 1.2 M stores × ₹24 L | **≈ ₹2.9 lakh crore** |
| **SOM (Year 3)** | Stores we can realistically reach and the share they pool | 15,000 stores × ₹24 L × 20% pooled | **≈ ₹72 crore pooled GMV** |

Revenue at the SOM, at about 1.75% commission, is roughly ₹1.3 crore a year plus a small Pro-tier contribution. That is sub-scale for a venture return on its own. The upside is the supplier-side and data network effects in Phase 3 and a rollout to more cities. Investors should be told this plainly.

## 6. Target Users & Personas

| Persona | Profile | Goals | Frustrations | Success metric |
| --- | --- | --- | --- | --- |
| **Kirana Owner (Ramesh, 42)** | Runs a 250 sq ft shop in Pune, Android phone with 4G of variable quality, Hindi and Marathi, 12% blended margin | Avoid stock-outs, get a better rate, protect cash | Salesman price drift, minimum quantities, cash tied up | Net saving per pool; fewer stock-out days |
| **Distributor or Wholesaler (Sunita, 50)** | Regional distributor with 8 trucks and 120 shop accounts | Fewer small drops, predictable volume, guaranteed payment | Rep cost, small orders, delayed payments | Orders per truck, order size, on-time payment |
| **Neighbourhood Shopper (Anita, 34)** | Orders weekly groceries, uses UPI and quick commerce | Trust, price, convenience, support local | Missing items, inconsistent delivery | Order fill rate and delivery time |
| **Platform Ops Admin** | KiranaIQ field and ops staff | Keep pools running, resolve disputes, onboard shops | Manual reconciliation, defaults | Pool success rate and dispute turnaround |

## 7. Competitor Analysis

The structured matrix and categorisation are in **Part A, section A9**. Product implication: do not compete on storefront or B2B catalogue breadth. Compete on explainable demand guidance and the per-shop net-landed-cost pooling proof. All competitor data is to be refreshed from primary sources before any external use.

## 8. Business Model & Unit Economics

The stream evaluation, phasing and per-shop unit economics are in **Part A, section A10**, and the delivery economics in **A8**. PRD-level rule: **Phase 1 is free to retailers; the platform's first revenue is a supplier commission on fulfilled pooled orders.**

## 9. Functional Requirements

Priority: **P0** = MVP, **P1** = Phase 2, **P2** = Phase 3.

### Module M1. Identity & Onboarding

| ID | User story | Acceptance criteria | P |
| --- | --- | --- | --- |
| M1-1 | As a retailer I sign up with my mobile number and OTP | OTP login via Supabase Auth; session persists 30 days; language picker on first screen; works on 3G with a page weight under 150 KB for the login route | P0 |
| M1-2 | As a retailer I create a shop profile | Fields: name, pincode, GPS pin (optional), categories sold, GST status (unregistered, composition, regular), GSTIN (optional); profile saved in under 3 taps per field | P0 |
| M1-3 | As ops I verify a shop | Ops can approve, reject or request documents; unverified shops cannot join pools | P0 |
| M1-4 | As a supplier I register and get verified | Business name, GSTIN, service pincodes, contact; ops-approved before catalogue goes live | P0 |

### Module M2. Market Intelligence Feed

| ID | User story | Acceptance criteria | P |
| --- | --- | --- | --- |
| M2-1 | As a retailer I see a daily list of 'what's changing' | Each card has: category, direction (Up, Down, Watch), % range, confidence chip, one-line reason, a fixed disclaimer. Maximum 5 cards per day | P0 |
| M2-2 | I can tap **Why am I seeing this?** | Panel lists signals used, their source tier, the data date and a plain-language summary. Language follows the user's setting | P0 |
| M2-3 | I can mark an alert useful or not useful | One tap; stored for model evaluation | P0 |
| M2-4 | I see reorder suggestions only when the gate is met | Gate per A4. When not met, the card shows a directional alert with the text 'Add 8 weeks of purchases to unlock quantity suggestions' | P1 |
| M2-5 | Alerts never present a number as guaranteed | Automated test: every card has a range, a confidence chip and the disclaimer | P0 |

### Module M3. Stock-out & Light Inventory

| ID | User story | Acceptance criteria | P |
| --- | --- | --- | --- |
| M3-1 | As a retailer I tap 'ran out today' for a product or category | One tap from the Today tab; works offline and syncs; recorded with timestamp and shop | P0 |
| M3-2 | I record purchases by scanning a supplier bill or typing | Manual entry in under 30 seconds for 5 lines; photo upload stored for later OCR | P1 |
| M3-3 | I view my working capital tied in stock | Simple view: stock value and days of cover, only where data exists | P2 |

### Module M4. Collective Procurement

| ID | User story | Acceptance criteria | P |
| --- | --- | --- | --- |
| M4-1 | As a retailer I list what I need this week | SKU picker with quantities, recent items first, defaults from last order; save in under 60 seconds | P0 |
| M4-2 | The system groups my need with nearby shops | Clusters by SKU, brand, delivery zone and delivery day; shows pool progress ('72 of 100 units') | P0 |
| M4-3 | I see supplier options on landed cost | For each option, the net-landed-cost breakdown from A5, the saving versus my baseline, and my share | P0 |
| M4-4 | The system refuses or warns when the saving is not real | If saving is negative or under the configured minimum, the recommended option is the cheaper-net option or 'buy alone'; a counter-example banner explains why | P0 |
| M4-5 | I approve my commitment with one tap | Shows final ₹, units, delivery day and payment method; payment captured by UPI before pool lock; cancellable until cut-off | P0 |
| M4-6 | I can invite a neighbour to unlock a better slab | Share link by WhatsApp; the top-up prompt text from A5.4 | P0 |
| M4-7 | A pool with a failed shop is handled | If a participant fails to pay by the cut-off, the engine recomputes; if still beneficial, proceed; otherwise cancel with full refunds | P0 |
| M4-8 | I confirm receipt per shop | Photo and quantity confirmation; disputes flagged to ops | P0 |

### Module M5. Supplier Portal

| ID | User story | Acceptance criteria | P |
| --- | --- | --- | --- |
| M5-1 | Upload a catalogue by CSV | Validates SKU, price slabs, MOQ, GST rate; row-level errors reported | P0 |
| M5-2 | Define schemes and credit terms | X+Y free, % off above quantity, validity dates, payment terms | P0 |
| M5-3 | See open pools and bid or accept | Accept as-is or counter with a different slab or MOQ within 24 hours | P0 |
| M5-4 | Mark fulfilment and delivery | Dispatch, drop-point or milk-run, proof of delivery | P0 |

### Module M6. Customer Storefront (P1)

See Section 15.

### Module M7. Ops & Admin

| ID | User story | Acceptance criteria | P |
| --- | --- | --- | --- |
| M7-1 | Verify users and review disputes | Queue with filters, audit log | P0 |
| M7-2 | Configure engine parameters | Logistics rates per cluster, minimum saving, cash caps; every change versioned | P0 |
| M7-3 | Monitor pool health | Pool status, fill rate, default rate, saving realised versus predicted | P0 |

## 10. Non-Functional Requirements

| Area | Requirement |
| --- | --- |
| **Latency** | p75 route load under 2.5 s on 3G Fast with a mid-range Android; API p95 under 400 ms for reads and 800 ms for writes; landed-cost compute under 1.5 s for a 10-shop, 20-SKU pool |
| **Mobile performance** | Lighthouse performance 85 or more on a low-end profile; JS per route under 150 KB gzipped; image budget under 100 KB per screen |
| **Offline and low bandwidth** | PWA with service worker; stock-out taps and approvals queued; read-only cache of last 7 days of cards; clear 'you are offline' state |
| **Accessibility** | WCAG 2.2 AA; text scaling to 200%; no information carried by colour alone; screen-reader labels; voice-input on search fields |
| **Localisation** | Hindi and English at launch; ICU message format; rupee format in Indian grouping |
| **Availability** | 99.5% for MVP; graceful degradation when the AI worker is down (feed shows the last good cards) |
| **Data durability** | Daily database backups; point-in-time recovery enabled; restore tested quarterly |
| **Auditability** | Every procurement calculation is stored with its input snapshot and engine version so any quote can be reproduced |
| **Scalability target** | 5,000 shops and 500 concurrent pools without architecture change |

## 11. AI and Machine Learning Architecture

**Pipeline**

1. **Ingest** (scheduled jobs) pulls T1 and T2 sources into `raw_signals`.
2. **Normalise** maps products to a canonical `products` taxonomy (category, brand, pack size), pincodes to clusters, and dates to the festival calendar.
3. **Feature store** is a set of Postgres tables (`features_category_daily`, `features_shop_sku_weekly`) with a feature version and an as-of date to prevent leakage.
4. **Model service** (a Python worker, FastAPI, deployed as a container on a low-cost host and called from a Supabase Edge Function or a scheduled job) runs the stage-appropriate model from A4.
5. **Post-processing** applies the gating rules, computes the confidence score and generates the structured explanation payload.
6. **Serve** writes `recommendations` rows. The Next.js app only reads them.
7. **Feedback** records alert usefulness, stock-out taps and realised purchase data, and runs weekly backtests.

**Cold-start heuristic (Day 1)**

`Lift = SeasonIndex(category, week) × WeatherFactor(temp_anomaly) × FestivalFactor(days_to_festival)`

Each factor has a prior range stored in a `priors` table and reviewed by a human category analyst. The result is converted to a % range; confidence is capped at Low.

**Evaluation:** rolling-origin backtests with WAPE and bias, per category and cluster; calibration of the ranges (does '+10% to +30%' contain the realised change at least 70% of the time?); a model is promoted only if it beats a naive seasonal baseline by a configured margin. Models and priors are versioned (`model_versions`).

**Explainability layer:** every recommendation stores `explanation` JSON: signals with weights, data dates and source tiers, rule or model version, confidence components. The UI renders it in plain language through a fixed template. If an LLM is used, it rephrases the template only, with a post-check that no new numbers appear.

## 12. External Data Integration Strategy

| Source | Tier | Method | Frequency | Guardrails |
| --- | --- | --- | --- | --- |
| Festival and holiday calendars | T1 | Curated table, manually maintained | Annual plus updates | Source and review date recorded |
| Weather forecast and climatology | T2 | Licensed or open-licence API | 6-hourly | Attribution, quota and key held server-side only |
| Search-interest trends | T2 | Official programme only | Weekly | No unofficial endpoints |
| Supplier catalogues and schemes | T4 (supplier-uploaded) | Supplier portal | On change | Supplier warranties accuracy |
| ONDC network catalogue data | T2 | As a registered participant | Daily | Network policies followed |
| Licensed price and assortment panels | T2/T3 | Contract | Weekly | Contract limits on redistribution |
| Quick-commerce public pages | T1 only if terms allow | **Disabled by default.** Enabled per source only after legal sign-off recorded in `source_registry` | Rate-limited as the sign-off states | No login, no bypass, no personal data, honour robots.txt and ToS |

**Engineering guardrails:** every connector is registered in `source_registry` with its tier, licence and legal-review date, and has a kill switch. A job cannot run if its registry row is not `approved`. Rate limits and a user-agent identifying KiranaIQ are enforced in code. Raw payloads are stored with their source URL and retrieval time. No scraper of any kind is shipped in the MVP codebase.

## 13. Supplier Management Module

- **Data model:** `suppliers`, `supplier_catalogue_items`, `price_slabs`, `schemes`, `service_areas`, `credit_terms`.
- **Catalogue import:** CSV template, validation, versioning; price changes effective-dated.
- **Comparison:** the landed-cost view in A5, side by side, with the supplier's credit terms shown in the same rupee terms (cost of capital).
- **Quality signals:** on-time rate, fill rate and dispute rate per supplier, shown to retailers as simple badges.
- **Anti-disintermediation:** supplier contact details are not revealed until an order is fulfilled; repeated off-platform billing of pooled shops triggers review; prices are tied to the pool (not the shop) so a one-off direct deal is no cheaper.

## 14. Collective Procurement & Net-Savings Optimisation Engine

**Formula** (from A5.1): `NLC_j(P) = G + F_in + H + L_split + K_cap + R_risk + T_net − V_scheme − V_buffer`; `Saving_s = Baseline_s − NLC_s`.

**Edge-case rules**

| # | Case | Rule |
| --- | --- | --- |
| 1 | Pool below the MOQ | Offer top-up: show the extra units needed and the extra shop to invite; never silently buy buffer |
| 2 | Buffer units required | Price the buffer through K\_cap and R\_risk; allow the buffer only for non-perishables with at least 90 days of shelf life |
| 3 | Perishables | Maximum holding days = shelf life × 0.3; otherwise reject the option |
| 4 | A shop's saving is negative | Exclude and recompute; if the pool then fails MOQ, cancel |
| 5 | Two options within 1% | Choose lower cash outlay and lower overstock |
| 6 | Free-goods schemes | Value free units at the *shop's* resale price times a sell-through probability, never at MRP in full |
| 7 | GST | Compute per shop by `gst_status`; ITC credit only if regular-registered and invoice is B2B-compliant |
| 8 | Slabs with a cliff | Evaluate all slab breakpoints and the next breakpoint above current demand |
| 9 | Default after lock | Pool re-run with remaining shops; refunds automatic; defaulting shop's trust score drops |
| 10 | Stale supplier price | Quote expires in 24 hours; stale quotes cannot be approved |
| 11 | Rounding | Allocate in whole rupees with the remainder to the largest participant; sum of shares always equals the total |

**Reference implementation sketch**

```
function evaluate(pool, supplier, params):
  q_needed = sum(pool.lines.qty)
  q_order  = max(q_needed, supplier.moq)            # top-up if below MOQ
  buffer   = q_order - q_needed
  G        = priceAtSlab(supplier, q_order) * q_order - schemeValue(supplier, q_order)
  F_in     = freight(supplier, pool.dropPoint, q_order)
  H        = params.handlingPerUnit * q_order
  L        = params.milkRunPerShop * pool.shopCount
  K        = G_buffer * params.capitalRate + cashDays * G * params.dailyRate
  R        = buffer * unitPrice * params.writeOffProb(sku)
  T        = sum(gstCost(shop) for shop in pool.shops)
  V_buf    = buffer * unitPrice * params.sellThroughProb(sku)
  NLC      = G + F_in + H + L + K + R + T - V_buf
  return NLC, perShopAllocation(pool, NLC)
```

**Verification:** the numeric examples in A5 become golden tests (Section 25).

## 15. Customer Marketplace Module (P1)

- **Discovery:** nearby verified shops by radius using PostGIS `ST_DWithin`, sorted by distance and basket fit.
- **Catalogue:** each shop maps its items to the canonical `products` list; in-stock toggle with last-updated time; shop-controlled price.
- **Basket and compare:** the shopper builds a basket; the app shows total per nearby shop with pickup and delivery options.
- **Order lifecycle:** `Placed → Accepted by Kirana → Packed → Out for Delivery → Delivered`; Rejected, Out-of-stock substitution and Cancelled branches; shop has a 5-minute accept window, then the order escalates to the next shop only with the shopper's consent.
- **Payments:** UPI collect with payout to the shop's account; refunds supported.
- **Margin protection:** platform commission capped at 2%, shown transparently to the shop; the shopper sees the shop's name and identity at every step.

## 16. Asset-Light Delivery Coordination Module (P1)

- **Modes:** self-pickup; shop-runner (tracked by the shop); 3PL aggregator (quote and book by API).
- **Adapter pattern:** a `DeliveryProvider` interface (`quote`, `book`, `cancel`, `track`, `webhook`) with one adapter per partner so partners can be added or removed without schema change.
- **Pricing:** show the customer fee, shop absorption and payout clearly before checkout; block delivery where the shop's net margin would be negative unless the shop opts in.
- **Batching:** group orders from the same shop to the same neighbourhood within a 15-minute window.
- **Failure handling:** rider no-show, item missing and customer unreachable each have a defined status and refund rule.
- **No dependency on any single provider.** All delivery partners require signed commercial agreements and API access before integration.

---

## 17. System Architecture Diagram

```
                           +---------------------------------------------+
                           |            USERS (Android PWA / web)        |
                           |  Retailer  |  Supplier  |  Shopper |  Admin |
                           +----------------------+----------------------+
                                                  | HTTPS
                                   +--------------v--------------+
                                   |   VERCEL (Next.js App Router)|
                                   |  RSC pages, Server Actions,  |
                                   |  PWA service worker, i18n    |
                                   +------+----------------+------+
                                          |                |
                          supabase-js (RLS enforced)   Server-only calls
                                          |                |
   +--------------------------------------v----------------v-----------------------+
   |                                SUPABASE                                       |
   |  Auth (phone OTP, JWT) | PostgreSQL + PostGIS (RLS on every table)            |
   |  Storage (bills, catalogue CSVs) | Realtime (pool progress, order status)     |
   |  Edge Functions: engine-evaluate, pool-lock, payment-webhook, delivery-webhook|
   |  pg_cron: nightly features, expiry of quotes, reminders                       |
   +------+------------------+-------------------+------------------+--------------+
          |                  |                   |                  |
          | jobs / reads     | webhooks          | quote/book       | collect/refund
   +------v------+    +------v------+     +------v-------+   +------v-------+
   | PYTHON AI   |    | DATA INGEST |     | 3PL ADAPTERS |   | UPI PAYMENT  |
   | WORKER      |<---| (approved   |     | (Porter,     |   | GATEWAY      |
   | FastAPI:    |    |  connectors |     |  Shadowfax,  |   +--------------+
   | priors,     |    |  only, kill |     |  Borzo, ONDC |
   | Gamma-Poisson|   |  switch)    |     |  logistics)  |
   | Prophet,    |    +------^------+     +--------------+
   | LightGBM    |           |
   +-------------+   +-------+-----------------------------------+
                     | EXTERNAL DATA (tiered, source_registry)     |
                     | Weather API | Festival calendar | Trends    |
                     | ONDC catalogue | Licensed panels | Supplier |
                     +---------------------------------------------+
```

## 18. End-to-End Data Flow Diagram (12-step loop)

```
 [1] COLLECT approved signals -----> raw_signals, features (tiers T1/T2)
          |
 [2] ANALYSE seasonality, momentum --> features_category_daily
          |
 [3] MODEL directional ranges + confidence --> recommendations (Low at start)
          |
 [4] PERSONALISE (only if data gate met) --> reorder ranges per shop
          |
 [5] RETAILER reviews alert, enters need --> pool_lines (draft)
          |
 [6] CLUSTER needs by SKU, brand, zone, day --> pools
          |
 [7] COMPARE supplier slabs, MOQ, schemes --> supplier_items, price_slabs, schemes
          |
 [8] ENGINE net landed cost per shop --> pool_quotes (inputs snapshotted)
          |
 [9] ONE-TAP approve + UPI pay --> payments, pool locked
          |
 [10] SUPPLIER fulfils (milk-run or drop point) --> purchase_orders, delivery proof
          |
 [11] SHOPPER discovers shop, orders --> customer_orders (Phase 2+)
          |
 [12] FEEDBACK: purchases, stock-outs, orders --> features --> retrain / re-tune priors
          |                                                         |
          +-----------------------<---------------------------------+
```

## 19. Database Design (PostgreSQL / Supabase)

**Conventions:** UUID primary keys, `created_at` and `updated_at` on every table, money in integer paise (`*_paise`), RLS enabled on all tables. The SQL below is the v1 core and is intended to run as the first migration.

```sql
create extension if not exists postgis;
create extension if not exists pgcrypto;

create type user_role as enum ('retailer','supplier','customer','admin');
create type gst_status as enum ('unregistered','composition','regular');
create type verify_status as enum ('pending','verified','rejected');
create type pool_status as enum ('draft','open','quoted','locked','ordered','delivered','settled','cancelled');
create type conf_level as enum ('low','medium','high');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  role user_role not null,
  full_name text, phone text unique, language text default 'hi',
  created_at timestamptz default now()
);

create table clusters (
  id uuid primary key default gen_random_uuid(),
  name text not null, city text not null, pincodes text[] not null,
  center geography(point,4326)
);

create table shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id),
  cluster_id uuid references clusters(id),
  name text not null, pincode text not null,
  location geography(point,4326),
  gst_status gst_status not null default 'unregistered', gstin text,
  status verify_status not null default 'pending',
  trust_score numeric(4,2) default 5.00,
  created_at timestamptz default now()
);
create index shops_cluster_idx on shops(cluster_id);
create index shops_geo_idx on shops using gist(location);

create table suppliers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id),
  name text not null, gstin text, type text not null,
  status verify_status not null default 'pending',
  credit_days int default 0, created_at timestamptz default now()
);
create table supplier_service_areas (
  supplier_id uuid references suppliers(id) on delete cascade,
  pincode text not null, delivery_days int[] not null,
  primary key (supplier_id, pincode)
);

create table products (
  id uuid primary key default gen_random_uuid(),
  category text not null, brand text, name text not null,
  pack_size text, mrp_paise int, gst_rate numeric(4,2) not null,
  shelf_life_days int, is_perishable boolean default false
);
create index products_cat_idx on products(category);

create table supplier_items (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references suppliers(id) on delete cascade,
  product_id uuid not null references products(id),
  moq int not null default 1, valid_from date, valid_to date,
  active boolean default true,
  unique (supplier_id, product_id, valid_from)
);
create table price_slabs (
  id uuid primary key default gen_random_uuid(),
  supplier_item_id uuid not null references supplier_items(id) on delete cascade,
  min_qty int not null, price_paise int not null check (price_paise > 0)
);
create table schemes (
  id uuid primary key default gen_random_uuid(),
  supplier_item_id uuid not null references supplier_items(id) on delete cascade,
  buy_qty int not null, free_qty int not null, valid_to date
);

create table pools (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references clusters(id),
  product_id uuid not null references products(id),
  delivery_date date, cutoff_at timestamptz not null,
  status pool_status not null default 'open',
  target_qty int, created_at timestamptz default now()
);
create index pools_open_idx on pools(cluster_id, status);

create table pool_lines (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references pools(id) on delete cascade,
  shop_id uuid not null references shops(id),
  qty int not null check (qty > 0),
  baseline_paise int not null,          -- shop's own best-known delivered unit cost
  approved_at timestamptz, paid_at timestamptz,
  unique (pool_id, shop_id)
);

create table pool_quotes (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references pools(id) on delete cascade,
  supplier_id uuid not null references suppliers(id),
  q_needed int, q_ordered int,
  goods_paise int, freight_paise int, handling_paise int, split_paise int,
  capital_paise int, risk_paise int, gst_cost_paise int, scheme_value_paise int, buffer_credit_paise int,
  nlc_paise int not null, saving_paise int,
  recommended boolean default false,
  engine_version text not null, inputs jsonb not null,   -- reproducible snapshot
  expires_at timestamptz, created_at timestamptz default now()
);
create table pool_quote_shares (
  quote_id uuid references pool_quotes(id) on delete cascade,
  shop_id uuid references shops(id),
  share_paise int not null, saving_paise int not null,
  primary key (quote_id, shop_id)
);

create table purchase_orders (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references pools(id),
  supplier_id uuid not null references suppliers(id),
  quote_id uuid references pool_quotes(id),
  status text not null default 'placed', dispatched_at timestamptz,
  delivered_at timestamptz
);
create table payments (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id), pool_id uuid references pools(id),
  amount_paise int not null, gateway_ref text unique,
  status text not null, created_at timestamptz default now()
);

create table stockout_events (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id),
  category text, product_id uuid references products(id),
  occurred_at timestamptz not null default now()
);
create index stockout_cat_time on stockout_events(category, occurred_at);

create table source_registry (
  id uuid primary key default gen_random_uuid(),
  name text unique not null, tier text not null check (tier in ('T1','T2','T3','T4')),
  licence_note text, legal_review_date date,
  approved boolean not null default false, kill_switch boolean not null default false
);
create table raw_signals (
  id bigserial primary key,
  source_id uuid not null references source_registry(id),
  signal_key text not null, region text, observed_for date,
  payload jsonb not null, retrieved_at timestamptz default now()
);
create index raw_signals_idx on raw_signals(signal_key, region, observed_for);

create table priors (
  id uuid primary key default gen_random_uuid(),
  category text not null, week_of_year int, season_index_low numeric, season_index_high numeric,
  weather_sensitivity numeric, reviewed_by text, reviewed_on date
);
create table model_versions (
  id uuid primary key default gen_random_uuid(),
  stage text not null, name text not null, backtest jsonb, promoted boolean default false
);
create table recommendations (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id), cluster_id uuid references clusters(id),
  category text, product_id uuid references products(id),
  direction text check (direction in ('up','down','watch')),
  change_low_pct numeric, change_high_pct numeric,
  reorder_low int, reorder_high int,           -- NULL unless the data gate is met
  confidence conf_level not null, explanation jsonb not null,
  model_version_id uuid references model_versions(id),
  valid_until date, created_at timestamptz default now()
);
create table recommendation_feedback (
  recommendation_id uuid references recommendations(id) on delete cascade,
  shop_id uuid references shops(id), useful boolean, created_at timestamptz default now(),
  primary key (recommendation_id, shop_id)
);

create table customer_orders (          -- Phase 2
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references profiles(id), shop_id uuid not null references shops(id),
  status text not null default 'placed'
    check (status in ('placed','accepted','packed','out_for_delivery','delivered','rejected','cancelled')),
  fulfilment text not null check (fulfilment in ('pickup','shop_runner','3pl')),
  total_paise int not null, delivery_fee_paise int default 0,
  created_at timestamptz default now()
);
create table customer_order_items (
  order_id uuid references customer_orders(id) on delete cascade,
  product_id uuid references products(id), qty int not null, price_paise int not null,
  primary key (order_id, product_id)
);
create table delivery_jobs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references customer_orders(id), provider text, provider_ref text,
  quote_paise int, status text, created_at timestamptz default now()
);
create table audit_log (
  id bigserial primary key, actor uuid, action text not null,
  entity text, entity_id uuid, detail jsonb, at timestamptz default now()
);
```

**Row-Level Security (core policies)**

```sql
create or replace function public.my_role() returns user_role
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

alter table shops enable row level security;
alter table pool_lines enable row level security;
alter table pool_quotes enable row level security;
alter table pool_quote_shares enable row level security;
alter table stockout_events enable row level security;
alter table recommendations enable row level security;
alter table customer_orders enable row level security;
alter table supplier_items enable row level security;
alter table price_slabs enable row level security;
alter table raw_signals enable row level security;   -- no policy = no client access

-- A retailer sees and edits only their own shops; admins see all.
create policy shops_owner on shops for all
  using (owner_id = auth.uid() or my_role() = 'admin')
  with check (owner_id = auth.uid() or my_role() = 'admin');

-- A retailer sees only their own pool lines.
create policy lines_owner on pool_lines for all
  using (shop_id in (select id from shops where owner_id = auth.uid()) or my_role() = 'admin')
  with check (shop_id in (select id from shops where owner_id = auth.uid()));

-- Pool quotes: visible to retailers who are in that pool, to the quoting supplier, and admins.
create policy quotes_read on pool_quotes for select using (
  my_role() = 'admin'
  or supplier_id in (select id from suppliers where owner_id = auth.uid())
  or pool_id in (select pool_id from pool_lines pl join shops s on s.id = pl.shop_id
                 where s.owner_id = auth.uid()));

-- A shop's own share only (no peer shares visible).
create policy shares_own on pool_quote_shares for select using (
  shop_id in (select id from shops where owner_id = auth.uid()) or my_role() = 'admin');

-- Stock-out taps are insert-own, read-own. Aggregates are exposed via a security-definer view.
create policy stockout_own on stockout_events for all
  using (shop_id in (select id from shops where owner_id = auth.uid()) or my_role() = 'admin')
  with check (shop_id in (select id from shops where owner_id = auth.uid()));

create policy recs_own on recommendations for select using (
  shop_id in (select id from shops where owner_id = auth.uid())
  or (shop_id is null and cluster_id in (select cluster_id from shops where owner_id = auth.uid()))
  or my_role() = 'admin');

-- Suppliers manage only their own catalogue; verified retailers read active items.
create policy items_supplier on supplier_items for all
  using (supplier_id in (select id from suppliers where owner_id = auth.uid()) or my_role() = 'admin')
  with check (supplier_id in (select id from suppliers where owner_id = auth.uid()));
create policy items_read on supplier_items for select using (active and my_role() = 'retailer');

-- Shoppers see their own orders; the shop sees orders addressed to it.
create policy orders_parties on customer_orders for select using (
  customer_id = auth.uid()
  or shop_id in (select id from shops where owner_id = auth.uid())
  or my_role() = 'admin');
```

The `price_slabs` policies mirror `supplier_items`. Writes to `pool_quotes`, `payments` and `recommendations` happen only through the service role in Edge Functions, never from the client.

**Sample seed rows `[SIMULATED EXAMPLE]`**

```sql
insert into clusters (id, name, city, pincodes) values
  ('00000000-0000-0000-0000-0000000000c1','Kothrud Pilot','Pune','{411038,411052}');

insert into products (id, category, brand, name, pack_size, mrp_paise, gst_rate, shelf_life_days, is_perishable) values
  ('00000000-0000-0000-0000-0000000000a1','Beverages','GenericCola','Cola','2 L',9500,40.00,180,false),
  ('00000000-0000-0000-0000-0000000000a2','Staples','GenericBrand','Atta','5 kg',27500,5.00,120,false);

insert into source_registry (name, tier, licence_note, legal_review_date, approved) values
  ('festival_calendar','T1','Curated manually; sources recorded','2026-12-01',true),
  ('weather_api','T2','Licensed provider; attribution required','2026-12-01',true),
  ('qcommerce_public_pages','T1','DISABLED pending legal sign-off',null,false);

-- Supplier A: slab 92 at MOQ 50;  Supplier B: slab 85 at MOQ 100  (see A5)
-- price_slabs rows: (A, min_qty 50, 9200), (B, min_qty 100, 8500)
```

## 20. User Roles and Permissions Matrix

| Capability | Kirana Retailer | Supplier | End Customer | Super Admin |
| --- | --- | --- | --- | --- |
| Manage own profile | Yes | Yes | Yes | Yes (all) |
| Verify shops and suppliers | No | No | No | **Yes** |
| View intelligence feed | **Yes** (own shop and cluster) | Aggregated demand only (no shop identity) | No | Yes |
| Record stock-out taps | **Yes** | No | No | Read |
| Create and approve pool lines | **Yes** (own) | No | No | Override with audit |
| View pool quotes | Own pool only, own share only | Own quotes | No | Yes |
| Upload catalogue, slabs, schemes | No | **Yes** (own) | No | Yes |
| Accept or counter pool orders | No | **Yes** | No | Yes |
| Read other shops' data | No | No | No | Yes |
| Browse storefront | Yes | No | **Yes** | Yes |
| Place customer orders | No | No | **Yes** | No |
| Accept and pack customer orders | **Yes** (own shop) | No | No | Read |
| Configure engine parameters | No | No | No | **Yes** |
| View audit log | No | No | No | **Yes** |
| Raw signals and source registry | No | No | No | **Yes** |

## 21. Complete End-to-End User Journeys

**Retailer (Ramesh)**

1. Opens the PWA, enters his mobile number, enters the OTP, picks Hindi.
2. Creates his shop (name, pincode, GST status). An ops agent verifies him within a day.
3. **Today tab:** sees 'Cold drinks: seasonal demand likely to rise 10–30% (Low confidence)'. Taps *Why am I seeing this?* and reads the signals.
4. Taps 'ran out today' on 2 L cola when it sells out.
5. **Buy tab:** adds 30 units of 2 L cola for next week's delivery. Sees 'pool at 72 of 100 units'.
6. Sees two supplier options on net landed cost; the cheapest unit price is *not* the recommended one, and a banner explains why (A5.3).
7. Taps 'Invite a neighbour' and shares the WhatsApp link; a fifth shop joins and the saving rises.
8. Taps **Approve** and pays by UPI. Receives the delivery date.
9. On delivery day, he confirms the quantity with a photo. His realised saving appears.

**Supplier (Sunita)**

1. Registers, uploads GST details and service pincodes; ops verifies.
2. Uploads a CSV with slabs, MOQs and a scheme; fixes row errors shown by the validator.
3. Sees a pooled demand request: 100 units, 5 shops, Kothrud, Thursday. Contact details of shops stay hidden until fulfilment.
4. Accepts, or counters with a different slab.
5. Dispatches via milk-run, uploads proof of delivery, and receives settlement (net of commission) on the agreed terms.

**Customer (Anita), Phase 2**

1. Opens the storefront, allows location, sees verified shops within 2 km.
2. Builds a basket, compares totals across two shops and picks Ramesh's store.
3. Chooses self-pickup, pays by UPI, and sees `Placed → Accepted → Packed`.
4. Gets a pickup notification; or chooses delivery, sees the fee, and tracks the rider.
5. Rates the order.

## 22. MVP Features (Strict Scope for v1)

| In scope (v1) | Explicitly out of scope (v1) |
| --- | --- |
| OTP auth, shop and supplier profiles, ops verification | Customer storefront and checkout |
| Supplier catalogue CSV, slabs, MOQ, schemes | 3PL delivery integrations |
| Net-landed-cost engine with golden tests | Any ML model (use the rule-weighted prior only) |
| Group buying for 3–5 SKUs per category in 3–4 pincodes | Reorder quantity suggestions |
| Seasonal alerts from T1/T2 sources, Low confidence, ranges | Quick-commerce data ingestion |
| Stock-out tap (offline-capable) | Inventory or POS features |
| UPI payment and refund, pool cut-off and default handling | Credit or udhaar financing |
| Hindi and English UI, PWA | Brand promotions |
| Ops console: verify, parameters, pool health | Complex analytics dashboards |

**Launch gate:** the second-order repeat of at least 40% of shops and an average net saving of 3% or more.

## 23. Phased Development Roadmap & Git/Vercel CI/CD Workflow

| Phase | Window | Deliverables | Exit gate |
| --- | --- | --- | --- |
| **0. Discovery** | Weeks 0–4 | 30 kirana and 10 supplier interviews; baseline price capture; legal review of data sources; clickable prototype | Willingness to pool confirmed by at least 20 shops and 3 suppliers |
| **1. MVP pilot** | Weeks 5–14 | Section 22 scope; 3–4 pincodes; 100–150 shops | Repeat and saving gate met |
| **2. Scale-out** | Months 4–9 | Supplier commission; hierarchical Bayesian model; Hindi plus one more language; reorder suggestions (gated); the customer storefront in pilot clusters | Pool success rate above 80%; default rate below 2% |
| **3. Platform** | Months 10–18 | Delivery adapters; Pro tier; ONDC participant integration; LightGBM global model | Contribution-positive per shop |
| **4. Network** | Months 18+ | Brand-partner intelligence; more cities; credit partners | Sustainable unit economics in 3 cities |

**Git and Vercel workflow**

- **Branching:** trunk-based. `main` is protected; features in short-lived branches; PRs require one review and green checks.
- **GitHub Actions on every PR:** lint, `tsc --noEmit`, unit tests, **procurement golden tests**, Supabase local start with `supabase db reset` followed by **pgTAP RLS tests**, Playwright smoke tests on a low-end mobile viewport, and a Lighthouse budget check.
- **Vercel:** every PR gets a preview deployment pointing to a *staging* Supabase project; `main` deploys to production after checks pass.
- **Database:** migrations in `supabase/migrations`, applied to staging automatically and to production with a manual approval step; never edit production schema by hand.
- **Secrets:** stored in Vercel and Supabase encrypted env vars; the service-role key is only available server-side and in Edge Functions; secret scanning enabled.
- **Python AI worker:** its own repository folder with a Dockerfile; tests include backtests on frozen datasets; deployment is gated by `model_versions.promoted`.
- **Releases:** semver tags; a feature flag table for gradual rollout per cluster.

## 24. Security, Data Privacy & Compliance

- **DPDP Act alignment** `[STRATEGIC ASSUMPTION; confirm with counsel against the current Act and Rules]`: notice and consent in the user's language at signup; purpose limitation (shop data is used for the stated procurement and intelligence purposes); data minimisation; retention schedule; a deletion and correction request flow; a grievance contact; special care for any data about children (none is collected); breach-notification runbook.
- **Tenant isolation:** RLS on every table, tested in CI. Cross-shop data is exposed only as aggregates with a minimum cohort size (k of 5 shops) to prevent re-identification.
- **Supplier visibility:** suppliers see aggregated demand, not shop identities, until fulfilment.
- **Secrets and keys:** no keys in the client bundle; service-role key server-side only; weather and other API keys behind Edge Functions; key rotation every 90 days.
- **Payments:** no card data is stored; payments are processed through a licensed gateway; webhook signatures verified; idempotency keys on all payment calls.
- **Application security:** input validation (zod), CSRF-safe Server Actions, rate limiting, content-security policy, dependency scanning, and an annual third-party penetration test before scale-out.
- **Ethical data governance:** a source registry with legal sign-off; no scraping; no use of customer personal data from third-party platforms; model cards for every deployed model; sponsored placements never alter recommendation ranking.
- **Tax and invoicing:** GST-compliant invoices come from the supplier; the platform stores a copy and does not give tax advice.

## 25. Testing Strategy

| Layer | Approach |
| --- | --- |
| **Unit** | Vitest for pricing, allocation and gating functions; property tests (shares always sum to total; savings never exceed goods value) |
| **Procurement math verification** | **Golden tests** from A5: Option 1 NLC = 912,000 paise, Option 2 NLC for needed units = 932,250 paise, five-shop case B = 997,500 paise; per-shop shares 8,500 / 12,750 / 6,375 / 10,625 / 4,250 paise; the counter-example must select Supplier A |
| **RLS security tests** | pgTAP: for each role, assert allowed and denied reads and writes on each table; assert that one retailer cannot read another's pool lines, shares or stock-out taps; assert `raw_signals` returns zero rows to clients |
| **AI backtesting** | Rolling-origin backtests per category; WAPE and bias; interval calibration; comparison against a naive seasonal baseline; a model is blocked from promotion if it fails; weekly drift report |
| **AI guardrail tests** | Every card has range, confidence and disclaimer; no reorder number appears unless the gate passes; LLM rephrasing introduces no new numbers |
| **Integration** | Pool lifecycle end to end including default, refund and recompute; payment webhooks; supplier acceptance and counter |
| **Low-end Android** | Playwright on a 360×640 viewport with 4x CPU throttle and Slow 3G; manual checks on two real sub-₹8,000 devices; offline mode tests |
| **Accessibility** | axe automated checks; manual screen-reader pass; 200% text scale |
| **Load** | k6 for 500 concurrent pools and 5,000 users |
| **Data and legal** | Connector tests assert that disabled sources never run |

## 26. Business & Operational Risks (Risk Register)

| # | Risk | L | I | Mitigation |
| --- | --- | --- | --- | --- |
| 1 | Shop defaults on or fails to pay a pooled order | H | H | Prepaid UPI at approval; trust score; recompute and refund; no platform credit in v1 |
| 2 | Supplier disintermediation after the first order | H | H | Hide contacts until fulfilment; pool-based pricing; supplier value via incremental volume |
| 3 | Real savings below 2%, so shops lose interest | M | H | Net-landed-cost honesty; credit-term sweeteners; focus on high-velocity SKUs with wide slab gaps |
| 4 | Insufficient cluster density | H | H | Cluster-by-cluster rollout; do not start pooling below the threshold; invite-a-neighbour loop |
| 5 | Distributors refuse due to brand territorial constraints | M | M | Start with wholesalers and mandi traders; incremental-volume pitch |
| 6 | Legal or ToS action over data collection | M | H | Source registry; no scraping; legal sign-off; kill switch |
| 7 | AI errors damage trust | M | M | Ranges, Low confidence, gating, feedback buttons, human-reviewed priors |
| 8 | Delivery cost wipes shop margin | H | M | Pickup default; opt-in delivery; minimum basket; margin guard |
| 9 | Low digital literacy and churn | H | M | Voice and icon-led UX; field agents; WhatsApp-based support |
| 10 | Incumbents copy pooling | M | M | Density, first-party data, supplier trust, speed |
| 11 | Perishable spoilage in pools | L | M | Shelf-life holding rule; non-perishables first |
| 12 | GST handling errors | M | M | Per-shop `gst_status`; supplier-issued invoices; CA review of logic |
| 13 | Unit economics too thin for venture funding | M | H | Stay capital-efficient; supplier-side revenue; test Pro tier willingness early |
| 14 | Data breach | L | H | RLS, secrets hygiene, pen test, breach runbook |

## 27. Performance Metrics & North Star KPIs

**North Star:** **net rupees saved per active shop per month, as verified from supplier invoices.**

| Category | KPI | Target (pilot) |
| --- | --- | --- |
| Activation | Shops joining a pool within 14 days of onboarding | 60% |
| **Retention (gate)** | Shops in a second pool within 4 weeks | **≥ 40%** |
| Value | Average net saving versus baseline | **≥ 3%** |
| Pool health | Pools reaching MOQ and fulfilled | ≥ 80% |
| Reliability | Pool default rate | ≤ 2% |
| Supplier | Repeat suppliers per cluster; on-time rate | ≥ 2; ≥ 90% |
| AI | Alert usefulness (thumbs-up share); interval calibration; WAPE trend | ≥ 55%; ≥ 70% coverage; falling |
| Trust | Share of AI cards opened to *Why am I seeing this?* | Tracked, no target |
| Economics | CAC per shop; contribution per shop per month | ≤ ₹2,000; ≥ ₹500 by Month 12 |
| Marketplace (Phase 2) | Orders per shop per day; delivery cost as % of AOV | ≥ 3; ≤ 8% |

## 28. Future Scope

**v2**

- Gated per-shop reorder ranges and a shared 'what neighbours are buying' view (aggregated, anonymised).
- Customer storefront in pilot clusters and delivery adapters.
- Bill OCR for purchase capture and a lightweight inventory view.
- Supplier credit marketplace through a regulated lending partner (never platform-funded in early stages).
- Additional languages and voice input.

**v3**

- LightGBM global forecasting and promotion-uplift modelling.
- ONDC participant integration for catalogue and logistics.
- Brand partnerships for authorised sell-out data and clearly labelled sponsored intelligence.
- Regional private-label sourcing pools and a shared cold-chain pilot.
- Multi-city rollout with city-level cluster playbooks.

---

*End of document. Every \[VERIFIED MARKET FACT\] should be re-checked against a primary source, and every competitor entry in A9 refreshed, before this goes to an investor or partner.*
