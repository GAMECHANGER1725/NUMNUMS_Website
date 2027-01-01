Version 9 · Updated 2027-01-02 · Master copy: local folder (this repo, `main`)

# Num Num's Bakery website — context (READ THIS FIRST)

The only place status lives. Rules live in the CLAUDE.md files (root for
site-wide, `ops/`, `shop-app/`, `phone-agent/` per area); business-wide strategy
lives in the AI Brain (`My AI Brain/companies/Num Nums Bakery/`). This file
links to both and copies neither.

## How to use this file
1. It is imported by the root `CLAUDE.md`, so it is already loaded. Read the area CLAUDE.md for what you touch.
2. Before starting, say in one line which decisions below the work depends on.
3. If new work would contradict a decision here, stop and ask Vaidik first. Never quietly change either. When agreed: update the entry, keep a History line, log it.
4. At the end: update Status, Open items and the Change log; bump the version line. Rules go in the owning CLAUDE.md, outcomes in the AI Brain (root `CLAUDE.md` → *Log Everything*).

## The project in short
- **What:** the Num Num's web estate in one repo: public static site (`numnumsbakery.com.au`, 221 blog posts), `/shop` checkout (`shop-app/` → `shop/`, Stripe), `/review`, the staff ops app (`ops.numnumsbakery.com.au`), and a phone assistant (built, not live).
- **Why:** both shops trade below target (Riverstone ~$200–300/day against $700/day — AI Brain *Marketing History*); the site's job is to turn traffic into paid orders, and ops' job is to make every order countable.
- **Mode:** business · **Deadline:** ongoing, rolling horizon to 2027-01-01, next review **2026-12-08** (the SEO read).
- **End product:** live sites on Netlify. Auto-publish is off: Vaidik publishes each build by hand, so pushed ≠ live.
- **Time budget:** [FILL: hours per week Vaidik spends on the website]
- **People:** Vaidik (owns website, marketing, strategy; decides). Tarun Patel (founder; receives order alerts; signs the welcome email). Staff and roles: ops `profiles` table and AI Brain *Staff*.
- **Scope:** this repo only. The claude.ai Project in Claude Desktop handles the non-code side of the business; Yum Yum, cake toppers and the home puffs channel stay out of this file.

## Success criteria
**Goal metric:** paid web orders (live Stripe carts, not cancelled) per week.
- **Target:** [FILL: web orders per week target, and by when]
- **Baseline** (Supabase `orders`, `from_website` + `cs_live_` session, distinct cart, by Sydney week of `created_at`; queried 2026-11-20):

| Week of | 12 Oct | 19 Oct | 26 Oct | 2 Nov | 9 Nov | 16 Nov (partial) |
| --- | --- | --- | --- | --- | --- | --- |
| Web carts | 6 | 1 | 3 | 2 | 1 | 3 |
| All ops orders | 35 | 33 | 31 | 14 | 22 | 33 |

16 web carts in 6 weeks ≈ 2.7/week (inferred from the table). Re-run the same query for every review so the series stays comparable.

**Done means, per piece:** stated in `01-plan.md` beside each piece.

## Numbers ledger
| Figure | Value | Source | Status | Date |
| --- | --- | --- | --- | --- |
| Web carts/week | table above | Supabase query | known | 2026-11-20 |
| Orders/day, all channels | ~4.3 | `phone-agent/CLAUDE.md` (30 days to 2026-11-07) | known | 2026-11-07 |
| AOV | A$93.05 (custom A$102.86, normal A$58.75) | AI Brain *Num Nums Bakery*, 19 orders | known, small sample | 2026-09-11 |
| Custom share / Fri–Sat share | 79% / 74% | same 19 orders | known, small sample | 2026-09-11 |
| Phone share of sessions | 70% (3,264 of 4,671) | GA4, 90 days | known | 2026-10-08 |
| Google rating / reviews | Harris Park 4.2 (682), Riverstone 4.5 (95) | read off both Maps profiles (commit `af9903d`) | known | 2026-12-22 |
| AI share of voice | named in 20/20 answers, #1 in 19 (ChatGPT 11, Gemini 9; 7 buying questions) | logged-out test, AI Brain *SEO & GEO Status* | known, partial | 2026-11-21 |
| PSI mobile performance (production) | `/` 100, `/order` 100, `/shop` 99–100 (3 runs each) | pagespeed.web.dev | known | 2026-12-15 |
| SEO health | 86/100 | seo-audit routine | known | 2026-09-01 |
| Blog posts on disk | 221 | `ls blog/*.html` | known | 2026-11-20 |
| Prices, sizes, flavours, hours | — | `ops/catalog.mjs` (gated against `verify-blog.mjs` FACTS) | known | live |

Never write a number into a plan or page that is not here or in `ops/catalog.mjs`.

## Status
| Piece | Status | Where | Depends on |
| --- | --- | --- | --- |
| Shop checkout | Done — live since RV-1823 on a `cs_live_` session, 2026-10-13 | `shop-app/CLAUDE.md` | — |
| Roll the leaked live keys | **In progress — blocking** (keys pasted into chat 2026-10-11) | Stripe dashboard + Netlify env | Vaidik |
| Ops app | Done — in daily use since 2026-09-03 | `ops/CLAUDE.md` | — |
| SEO fix plan | On hold until the 2026-12-08 read (core update) | `plans/SEO Fix Plan — 2026-10.md` | 8 Dec read |
| Blog writer routine | Idle — "needs topic" 2026-11-05/12/19 (ledger exhausted, no unowned GSC demand) | `blog/topic-ledger.md` | SEO read |
| Unslop + speed pass (agent team) | Done — **live since 2026-12-15** (Vaidik published the `main` build). PSI mobile on production, 3 runs: `/` 100/100/100, `/order` 100/100/100 (CLS 0.01), `/shop` 99/100/100 | this file → Decisions | — |
| GBP auto-posting | Removed 2026-12-07 (routines paused) | root `CLAUDE.md` → Architecture | — |
| Phone assistant | Built, not live — no Twilio number, no voice chosen | `phone-agent/CLAUDE.md` | Vaidik |
| Web push on Tarun's iPhone (VAPID key, bell re-tap) | Parked 2026-11-20 | `ops/CLAUDE.md` | — |
| Make templates showing the cake fields | Parked 2026-11-20 | Make scenario 7790457 | — |
| Festival pre-order email | Parked 2026-11-20 — **the popup still promises it** | `shop-app/CLAUDE.md` (popup) | — |
| "Cake ready" email | Parked 2026-11-20 — the copy promises it | — | — |

## Decisions and why
Project-level calls only. The detailed rule behind each is in the file named on its Rules line.

### Shop-first build (2026-09-11)
- **Decided:** build cart + Stripe checkout as the next major project. **Why:** Vaidik's call, taken against the order-book read that 79% of orders are custom. **Source:** AI Brain *Num Nums Bakery* timeline, 2026-09-11. **Rules:** `shop-app/CLAUDE.md`.

### 50% deposit, refunded in full >24h before collection (2026-09-21)
- **Why:** a made-to-order cake cannot be resold, so a late cancellation is a genuine loss. **Source:** AI Brain *Shop Checkout Build*. **Rules:** `shop-app/CLAUDE.md` → deposit, refund window.

### Shop cakes need 2 days' notice (2026-10-11)
- **Why:** Vaidik: "today I can order a cake for Tuesday and not Monday." **History:** 48h → next day (2026-09-23) → 2 days (2026-10-11). **Source:** `shop-app/CLAUDE.md`.

### No discount codes (2026-10-06)
- **Why:** a first-order code mostly discounts local buyers who would order anyway; one-per-person can only match on email. **Source:** AI Brain *Shop Checkout Build* 2026-10-06. **Rules:** `shop-app/CLAUDE.md` → *No discount codes*.

### No daily cap, so no scarcity claim (2026-10-07)
- **Why:** Vaidik does not want a cap, and without one there is nothing true to count. **Source:** AI Brain *Shop Checkout Build* 2026-10-07.

### No PayPal (2026-09-21)
- **Why:** not available to AU Stripe merchants; it would be a second checkout at 48c more per cake. **Source:** `shop-app/CLAUDE.md`.

### Headings: Cormorant on the customer site, Jost in ops (2026-10-06)
- **History:** Jost headings 2026-09-20 → reversed 2026-10-06 ("on the hero it doesn't look traditional"). **Source:** root `CLAUDE.md` → *Everything is branded*.

### No smooth-scroll library, no reading progress bar
- **History:** Lenis removed 2026-09-21; the pink progress bar removed 2026-10-06. **Source:** `shop-app/CLAUDE.md`, AI Brain *Shop Checkout Build* 2026-10-06.

### Order alerts are web push from ops, free (2026-10-11)
- **Why:** Tarun reads Gmail every 2–3 days; Pushover costs; ntfy routes order details through a public server. **Source:** `ops/CLAUDE.md`.

### Website orders tag themselves; no human step (2026-10-10)
- **Source:** `ops/CLAUDE.md` → `orders.from_website`.

### Phone line: ElevenLabs, calls only, two numbers (2026-11-07)
- **Why:** at ~4.3 orders/day a text sender is not worth running; 0425 697 725 is the transfer target, so it must never forward to the assistant. **Source:** `phone-agent/CLAUDE.md`.

### Review rating split is concealed (2026-09-03)
- **Why:** Vaidik's call. Risk stated once: Google prohibits review gating. **Source:** AI Brain *Website*.

### No structural SEO changes until the 8 Dec read (2026-11-18)
- **Why:** the November core update and the 12 Nov work landed together; more changes would make both unreadable. **Source:** root `CLAUDE.md` → *SEO*.

### The homepage keeps "custom slots are limited each week" (2026-11-21)
- **Why:** Vaidik: "keep it". Raised because the no-cap decision (2026-10-07) says there is nothing true to count; the line is about peak dates (Diwali, Eid, long weekends) booking out, not a daily cap. **Source:** Vaidik, 2026-11-21. Do not flag it again.

### GBP auto-posting removed (2026-12-07)
- **Why:** ~70 posts over 6 months with no measurable effect: no UTM on links, Google organic flat-to-down Aug→Nov, published tests find posts do not move local rankings. Profiles and reviews stay. **Source:** Vaidik, 2026-12-07. **Rules:** root `CLAUDE.md` → Architecture.

### Unslop + speed pass: mobile Lighthouse 100, polish not redesign (2026-12-14)
- **Decided:** a 3-agent team (frontend dev, code/bug reviewer, customer-persona UI reviewer) runs the vendored `unslop` skill in polish mode on the main static pages + `/shop`, and a speed pass whose bar is **mobile Lighthouse 100 on `/`, `/order`, `/shop`** with proof from Lighthouse CLI. GSAP only where it replaces heavier animation, loaded deferred. Third-party scripts (GTM, Meta pixel, Stripe) are facaded or deferred to interaction/after load. Work lands on branch `unslop-speed`; Vaidik reviews before merge. **The heading font may change** if the pass needs it ("just do it"), with the brand guide and CLAUDE.md updated in the same change — this overrides the 2026-10-06 Cormorant decision only if exercised. **Risk stated once:** deferring GTM/pixel to interaction loses page-views/attribution from visitors who never interact. **Source:** Vaidik, 2026-12-14.

### We sell cupcakes, croissants, pastries and CakeShake™ (2026-12-14)
- **Decided:** all four are real products; copy that mentions them (e.g. the homepage "We also make" list) stays. **Source:** Vaidik, 2026-12-14. Not yet in `ops/catalog.mjs`, so no price or size for them may be stated anywhere until they are.

### The shop's rating stays "4.6 on Google", unnamed (2026-12-14)
- **Decided:** `/shop` and the cake pages keep "4.6 on Google" without naming Riverstone (`shop-app/lib/badges.ts`), reaffirming Vaidik's 2026-10-06 call over the 2026-11-21 per-shop rule, which still applies to the static pages. **Risk stated once (2026-12-14):** a Harris Park buyer reads Riverstone's rating (ACL s18). Do not flag it again. **Source:** Vaidik, 2026-12-14.

### CLAUDE.md split by area; this context file added (2026-11-20)
- **Why:** the single file was 146 KB and loaded in full every session. Root is now ~46 KB, and the area files load only where they apply. Moved word for word. **Source:** /restructure, Vaidik 2026-11-20.

### No online shop collections 25–27 Dec 2026 (2026-12-19)
- **Why:** the chef is away Fri 25 to Sun 27 Dec. **Stripe shop orders only**; custom cakes (`/order`, phone) are not blocked, on Vaidik's word. Thu 24 and Mon 28 Dec are open. **History:** first asked as 24–26, then 24–27 on every route, then narrowed the same day before anything was merged. **Source:** Vaidik, 2026-12-19. **Rules:** `shop-app/CLAUDE.md` → *Closed days*.

## Rulings from other people (dated)
| Date | Who | Ruling | How it reached Vaidik | Replaces |
| --- | --- | --- | --- | --- |
| 2026-10-06 | Vaidik's dad | Approved opening the Stripe account for GNT Ventures | in person (AI Brain *Shop Checkout Build*) | — |

## Consistency map (must match everywhere)
- Prices, sizes, flavours, surcharges, collection hours, ABN/entity: `ops/catalog.mjs` only. `verify-blog.mjs` FACTS gate it.
- Brand colours, fonts, logo, voice: `brand_assets/num_nums_brand_guidelines.html` and the `num-nums-brand` skill. Always "100% eggless"; never "Adult Cakes".
- Nav labels: `Shop Cakes · Indian Sweets · Custom Cakes · Locations · Blog`, identical on static pages and the shop.
- Lead time `LEAD_DAYS`, deposit `DEPOSIT_RATE`: `netlify/lib/shared.mjs`, mirrored for display in `shop-app/lib/cart.ts`.
- Pickup only, everywhere. We do not deliver. We are not halal-certified.
- Rating: 4.6, Riverstone's, always linked to that profile.

## Rules for every piece
- Never invent evidence: numbers, names, reviews, quotes, test results. Use `[FILL: ...]` and list it below.
- Label facts, estimates, inferences and unverified research. Never state an assumption as fact.
- Legal, tax and money questions: give facts and options, look up current rules first, and say Claude is not a lawyer or accountant.
- No money spent, keys changed, messages sent or builds published on Vaidik's behalf without an explicit yes for that action.
- Flag real risk once, briefly; then it is Vaidik's call. Be direct and rate things out of 10.

## Open items only Vaidik (or someone else) can fill
| Item | Who | Needed for | By when |
| --- | --- | --- | --- |
| Publish `main` in Netlify: production is still the build before the 24 Dec suburb merge (46 retired URLs return 200 live). Then resubmit `sitemap.xml` and remove the legacy `sitemap_index.xml` in Search Console (found 2027-01-02) | Vaidik | every Dec change, SEO | now |
| Custom-cake (message/phone) deposit and cancellation rule: posts said 30% non-refundable / 72h; now say the deposit is confirmed with the quote. Also confirm: gluten-free / dairy-free (posts now say not offered), tasting boxes (`eggless-cake-tasting-sydney`), slab cakes and cupcake boxes (found 2027-01-02) | Vaidik | honest copy | open |
| Roll the `sk_live` and `rk_live` keys pasted into chat on 2026-10-11, and put the new secret in Netlify | Vaidik | security of the live checkout | now |
| [FILL: web orders per week target, and by when] | Vaidik | Success criteria | 2026-12-08 review |
| [FILL: hours per week Vaidik spends on the website] | Vaidik | Plan | 2026-12-08 review |
| The popup promises a festival pre-order email that is parked. Send it, or change the copy in `festPanel`/`done()`. | Vaidik | honest copy | before the next festival pre-order opens |
| Founding year: 2019 on the site and in Wikidata, 2017 elsewhere | Vaidik / Tarun | schema, About | open |
| Should `create-checkout` refuse `sk_test_` keys on the production host? | Vaidik | no free orders on test keys | open |
| Drop the unused `coupons` table and `coupon_person_status()`? | Vaidik | tidy schema | open |
| Sign-up marketing tick: pick one of the compliant opt-in lifts (AI Brain *Shop Checkout Build* 2026-10-08) | Vaidik | marketing list | open |
| Request indexing for `/cakes` in Search Console (the API cannot) | Vaidik | SEO | after 8 Dec |
| `/shop` is still `noindex` (`shop-app/app/layout.tsx`) and missing from the sitemap, though live since 2026-10-13. Flip it + add to sitemap/`llms.txt`? (found 2026-11-21) | Vaidik | SEO, the only page that takes money | after 8 Dec |
| Re-run the AI test for the failed questions (Indian sweets, wedding, Jain, Diwali, "tell me about Num Num's") + Perplexity, Copilot, AI Overview | Vaidik | complete baseline | 2026-12-08 |
| Switch off the two GBP scenarios in Make.com (webhooks now receive nothing) | Vaidik | tidy | anytime |
| A sharper shopfront photo for `/about` (current one is 518×388, blurry at desktop size) | Vaidik | trust on /about | open |
| Every `.md` in the repo root is publicly fetchable (`noindex` only, netlify.toml). Accept, or block internal paths? | Vaidik | privacy of strategy docs | open |
| 146 posts cite "Num Num's internal order data 2025-26" with percentages (only 19 orders are sourced). Verify against Supabase or strip? (found 2026-12-01) | Vaidik | never-invent-evidence rule, trust | 2026-12-08 review |
| Which Instagram/Facebook handles are real (`numnumsbakery` + `Numnumsbakeryharrispark`, or `numnums.bakery` + `numnumsbakery`)? (found 2026-12-01) | Vaidik | schema sameAs | open |

## Ideas parking lot (never in the plan until chosen)
- Popup concepts not chosen 2026-10-08: "spin for a flavour", "how many are you feeding".
- A live "N pickups left" line: only with a real daily cap.
- A next-order perk: only with 4–6 weeks of live order and margin data.
- Bonuses with an order (candle, knife, box): "not now" (2026-10-06).
- Cheaper voice platforms (Vapi, Retell, Bolna, Sarvam): revisit only if the bill hurts.

## Change log
| Date | What changed | Why | Approved by |
| --- | --- | --- | --- |
| 2027-01-02 | SEO monthly routine (PR, not live until published): deposit/refund text matched to `terms.html`, gluten/dairy-free offers and a wrong $70–80 price removed, halal wording qualified, Menulog dropped, 2027 Holi/Easter/Ramadan dates, 307 FAQ schema answers synced to the page, 74 weakly linked posts linked, blog heads get deferred analytics + self-hosted fonts, `promo.js`/`style.css` no longer cached immutable, `48 hours` -> `2 days' notice` (1,004 strings). **Production still lacks the 24 Dec suburb merge** | routine audit | routine (unattended) |
| 2026-12-19 | Closed dates 25–27 Dec 2026 for online shop (Stripe) orders only: cart calendar + checkout. Custom cakes unchanged. Christmas page notes it. Merged to `main` 2026-12-19, not live until published | chef away | Vaidik (dates, scope) |
| 2026-09-03 | Ops app live; `/review` rebuilt | replace WhatsApp relays | from history |
| 2026-09-11 | Shop-first build chosen | Vaidik's call | from history |
| 2026-10-06 | Stripe account; no discount codes; Cormorant headings back | see Decisions | from history |
| 2026-10-11 | Shop lead time 2 days; web push alerts; live webhook | see Decisions | from history |
| 2026-10-13 | First live Stripe order (RV-1823) | checkout live | from history |
| 2026-11-07 | Phone assistant built (not live) | — | from history |
| 2026-11-18 | SEO hold until 8 Dec | core update | from history |
| 2026-11-20 | Restructured from history: CLAUDE.md split by area, context/ workspace added | /restructure | Vaidik |
| 2026-11-21 | AI-visibility baseline; review counts sourced and ratings labelled per shop; WhatsApp review asks per shop in ops; "How did you hear about us?" on cart + `/order` | AI-SEO video, Vaidik: "do all 4" | Vaidik |
| 2026-11-21 | Bing Webmaster Tools set up (Vaidik) | ChatGPT search draws on Bing's index | Vaidik |
| 2026-11-21 | `orders.heard_from` column added and written by the webhook; scarcity line kept | Vaidik: "yes. keep it" | Vaidik |
| 2026-12-01 | SEO monthly routine: factual fixes only (YouTube CSP, Riverstone hours, delivery wording, llms.txt shop, schema); score 85/100; head terms fell in the core update, clicks flat | SEO freeze until 8 Dec | routine (unattended) |
| 2026-12-15 | Shop login fixed and published (PR #157, `81a035b1`): the build that went live 11:24 lacked `.env.local`, so log-in, sign-up and password reset were dead until 17:59. `verify-blog.mjs` now fails such a build. Also cleared `node_modules/` locally to save disk: run `npm ci` before a website update | login fault found during disk cleanup | Vaidik: "Yep" to rebuild and push live |
| 2026-12-15 | Unslop + speed pass published; production PSI mobile `/` 100×3, `/order` 100×3, `/shop` 99/100/100 | Vaidik published | Vaidik |
| 2026-12-15 | `unslop-speed` merged to `main` for Vaidik's review (not published); popup entrance slowed (0.7s fade, no bounce) | Vaidik: "merge to main for me to review" | Vaidik |
| 2026-12-15 | Unslop + speed pass finished on `unslop-speed` (`8bc669ca`): PSI mobile 100 ×3 on `/`, `/order`, `/shop` (TBT 0, LCP ≤1.0s, CLS 0 except `/order` 0.01); not merged | proof run | pending Vaidik |
| 2026-12-14 | Unslop answers: watermarked Baby_Shower_1 ("@MiNi CupOCakes") swapped for Baby_Shower_4; homepage section retitled "How it works"; /shop gets a one-line shops/phone/pickup strip; hero button "Order Your Cake" on all sizes. Open: sharper /about shopfront photo needed | team question | Vaidik |
| 2026-12-14 | Shop rating stays unnamed "4.6 on Google"; croissants, pastries, CakeShake™ confirmed as products | unslop finding | Vaidik |
| 2026-12-14 | Cupcakes confirmed: we sell them (Vaidik). Cupcake mentions in copy are true; `ops/catalog.mjs` still has no cupcake entry | open item closed | Vaidik |
| 2026-12-14 | Orchestration rules added to CLAUDE.md; `unslop` skill vendored; unslop + Lighthouse-100 team started on `unslop-speed` | first agent-team run | Vaidik |
| 2026-12-07 | GBP auto-posting removed; routines paused; image bank → `brand_assets/` | no measurable improvement | Vaidik |
