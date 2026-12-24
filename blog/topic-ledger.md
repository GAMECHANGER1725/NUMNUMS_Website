# Blog Topic Ledger

State file for blog topic selection, mirroring the GBP anti-repetition pattern
(`GBP/posts-queue.md` + `GBP/used-images.txt`). Read before picking any topic,
per `skills/blog-write/SKILL.md`'s TOPIC SELECTION gate and the
`NumNums-Blog-Writer-5am` routine prompt.

**Why this exists:** the prior process relied on `git log -10 -- blog/` plus a
fixed occasion calendar, which produced 359 posts with no demand validation and
real cannibalization (e.g. four separate "how do I order a cake online" pages
written on four different days). See `blog-cluster-report.md`,
`blog-gsc-per-page.md`, and `blog-consolidation-worklist.md` in the repo root
for the audit that found this. This ledger replaces the calendar as the topic
source going forward.

---

## Cluster registry

Reference only — which cluster pillar a new post's topic belongs under, and
who to interlink with. Derived from `blog-cluster-report.md`'s Tier 1 table
(2026-09-01), then corrected 2026-09-01 after Phase 4 execution — several
originally-named pillars did not survive the GSC-corrected consolidation
(`blog-consolidation-worklist.md`) and were themselves merged into a
higher-traffic page in their own cluster. Update this table if a future
cluster-analysis run changes the architecture.

| Cluster | Pillar page(s) |
|---|---|
| Site-wide | **`/shop`** owns "eggless cake(s) Sydney" (`eggless-cake-sydney.html` retired into it 2026-12-22; never write a post for that search) · `celebration-cake-sydney.html` |
| Suburb / near-me | **`/`** owns "eggless cake near me" and "eggless cake shop" (`eggless-cakes-near-me-sydney.html` retired into it 2026-12-22; never write a post for those searches) · `eggless-cakes-harris-park.html` and `eggless-cakes-riverstone.html` own their own suburb and everything nearby · `cake-delivery-areas-sydney.html` (which shop is closer). 46 suburb posts, including `eggless-cakes-northwest-sydney.html`, were retired into the two shop pages 2026-12-24 |
| Festival | `eggless-cakes-diwali-indian-festivals-sydney.html` (South Asian), `eggless-cakes-eid-milad-un-nabi-sydney.html` (other — was `multicultural-celebration-cake-sydney.html`, retired, 262 vs 173 impr/90d) |
| Life-event | `celebration-cake-sydney.html` |
| Dietary | `eggless-cake-calories-guide-sydney.html` (was `eggless-cake-nutrition-sydney.html`, retired, 589 vs 128 impr/90d), `eggless-cake-for-egg-allergy.html` |
| Vs-comparisons | `eggless-cake-vs-regular-cake.html` |
| Kids-birthday | `kids-birthday-cake-sydney.html` |
| Design | `custom-cake-sydney.html` |
| Ingredients | `eggless-cake-egg-substitutes.html` (was `how-eggless-cakes-are-made.html`, retired, 1197 vs 123 impr/90d) |
| Price/size | `cake-price-guide-sydney.html` (was `eggless-cake-price-sydney.html`, retired, 689 vs 23 impr/90d), `cake-serving-size-guide-sydney.html` (was `eggless-cake-size-guide-sydney.html`, retired, 1306 vs 28 impr/90d) |
| Ordering | `how-to-order-cake-sydney.html` (was `eggless-cake-online-order.html`, retired — literal quadruplicate, see cluster report) |
| Delivery | `eggless-cake-delivery-sydney.html` (was `cake-delivery-sydney.html`, retired, 148 vs 58 impr/90d) |
| Flavour | `eggless-cake-flavours.html` (was `cake-flavour-guide-sydney.html`, retired, 80 vs 58 impr/90d) |
| Seasonal | interlink only, no single pillar (4 posts, all keep) |
| Indian sweets | `indian-sweets-harris-park-riverstone-sydney.html` — currently the ONLY page for this product line; see open gap below |

---

## Open topic gaps

Validated-but-unwritten work goes here — a target URL + the cluster it belongs
to + the GSC evidence that justifies it. **Nothing goes in this section without
a real GSC query/impressions number attached.** The blog-writer routine's
TOPIC SELECTION gate checks here first; if this section is empty, it falls
back to a live GSC check for that run.

**Populated 2026-09-02** from a 90-day GSC pull (2026-06-04 → 2026-09-01,
`seo-baseline/2026-09-02/`). Evidence source is GSC query data for every row —
Google Ads Keyword Planner was not used (no API credentials configured); seeds
for an optional later cross-check are in
`seo-baseline/2026-09-02/keyword-planner-seeds.csv`.

**Read this before picking anything below.** Almost every validated gap here is
an *improve an existing page* job, not a new post. The research report
(`SEO and Content Strategy Frameworks for Num Num's Bakery.md`, §1 and §6) is
explicit that neglecting existing pages in favour of constant new content is a
documented pitfall, and that iterative improvement of existing pages beats
adding URLs. Only ONE row below justifies a new URL.

### Tier 1 — owner page exists but earns none of its own demand (IMPROVE, do not write new)

Each row: the site already has a dedicated page, but Google ranks a *different*
page for the theme. Fix = strengthen the owner page and point internal links at
it, per the report's cluster-owner rule. No new URL.

| Theme | Owner page | 90d impr | Clicks | % impr on owner | Action |
|---|---|---:|---:|---:|---|
| Dairy-free cakes | `dairy-free-vs-eggless-cakes` | 517 | 0 | **0%** | **DONE 2026-09-17** — verified live via GSC (90d query+page pull) that the owner still earned literally 0 impressions for any dairy-free query while `best-eggless-cake-shops-sydney-2026` absorbed 122 impr/pos 17.7 on "dairy free cakes sydney" alone; defect was real, not stale. Retitled `<title>`/meta/OG/JSON-LD headline to "Dairy-Free Cakes Sydney" framing, updated H1, added a new FAQ item (+ matching FAQPage JSON-LD) answering "Where can I find dairy-free cakes in Sydney?", and changed the pillar's internal link anchor from "dairy-free vs eggless cakes" to "dairy-free cakes in Sydney". Also fixed a factual inconsistency found in passing: the pillar's FAQ claimed Num Num's "can make dairy-free to order" while the owner page's own FAQ said "we are not a dairy-free or vegan bakery" — corrected the pillar (HTML + JSON-LD) to match the owner's honest claim so the two pages don't contradict each other. |
| Halal cakes | `halal-friendly-cakes-eggless-sydney` | 481 | 2 | 25% | **DONE 2026-09-24** — verified live via GSC (90d page+query pull) that the homepage still genuinely outranks/competes with the owner for every halal query (e.g. "halal bakery sydney" 96 impr: homepage pos 43.2 vs owner pos 18.7; "halal cake shop sydney" 82 impr: homepage pos 52.4 vs owner pos 24.4; "halal cakes sydney" 63 impr: homepage pos 54.5 vs owner pos 20.7), caused by the homepage's own FAQPage schema entry mentioning "halal-friendly". FAQ + FAQPage schema already existed on the owner (added in an earlier pass) so that part of the original action was already done. Retitled `<title>`/meta/OG/twitter/JSON-LD headline + H1 from generic "Why Eggless Is a Great Choice" framing to commercial "Halal Cakes Sydney" framing matching the query, and bumped `dateModified`. Added the highest-leverage missing piece: internal links from the two homepage mentions of "halal-friendly" (the Why-Choose-Us feature text and the homepage FAQ answer — both in the visible body, not just schema) to the owner page, anchored on the exact phrase "halal-friendly". |
| Number cakes | `number-cakes-sydney` | 281 | 1 | **2%** | **DONE 2026-10-01** — verified live via GSC (90d query+page pull) that the owner page earns zero query+page rows for any "number cake(s) sydney" variant; the homepage and the retired `/cakes` URL still absorb 75–79 impr each at pos 64–90, well below page 1, and neither page even mentioned "number cake" anywhere in its body copy. Owner itself checked fine (indexed, in sitemap/llms.txt, no noindex, FAQPage present, title/meta already target the query) — the defect was purely a missing-internal-link problem, not a content or indexation problem. Added an exact-phrase link ("number cakes" → `/blog/number-cakes-sydney`) from the two pages absorbing the impressions: the homepage's Kids Cakes collection-card paragraph and `/order`'s Kids Birthday Cakes gallery strip, both now mentioning number cakes as a milestone-birthday option. |
| Nut-free cakes | `eggless-cake-nut-free-sydney` | 260 | 1 | 30% | **DONE — verified already fixed 2026-10-08.** Live GSC (90d query+page): the owner now holds "nut free cake" (43 impr, 1 click, pos 9.5) and "birthday cake nut free"; the pillar only has one stray row ("best nut free bakery near me", 1 impr, pos 49). The owner is linked from 4 other posts. The defect no longer exists. |
| Gluten-free cakes | `eggless-cake-gluten-free-sydney` | 38 | 2 | **0%** | **CLOSED, no action — checked 2026-10-08.** 90d GSC shows 7 impressions across every gluten query (homepage 5, owner 0). The owner page honestly says Num Num's does not make gluten-free cakes, so pushing more traffic at it, or adding gluten claims to the homepage, is not worth doing. Reopen only if demand reaches triple figures. |
| Chocolate cakes | `eggless-chocolate-cake-sydney` | 162 (28d) | 0 | **0%** | **DONE 2026-10-15** — found via live GSC (28d query+page), not the 2026-09-02 pull: "best chocolate cake sydney" 151 impr / pos 23.1 and "best chocolate cake in sydney" 11 impr all landed on `best-cake-sydney`; the owner earned zero impressions for any chocolate query. Retitled `<title>`/meta/JSON-LD headline to "Best Chocolate Cake Sydney?" framing, added an FAQ item (+ FAQPage JSON-LD), bumped `dateModified`, and linked `best-cake-sydney`'s Chocolate bullet to the owner with the exact phrase. Re-check GSC in ~4 weeks. **RE-CHECKED 2026-11-26** — live GSC (28d): "best chocolate cake sydney" fell 151 → 30 impr (pos 28.9), still all on `best-cake-sydney`; owner still 0 impr and only ~37 chocolate impr in total: low volume, and a listicle-intent query that `best-cake-sydney` legitimately matches. Added one more exact-phrase link ("eggless chocolate cake") from the flavours pillar `eggless-cake-flavours` Chocolate bullet (owner now has 6 inbound links). Do not touch again; re-check only if chocolate impressions pass ~100/28d. Also re-verified 2026-11-26: number-cakes owner now holds "number cakes sydney" (49 impr, pos 8.4, 3 clicks) and halal owner holds "halal cake" (67 impr, pos 16.8) — both fixes worked. |

### Tier 2 — commercial page with a CTR problem, not a ranking problem

| Theme | Page | 90d impr | Clicks | Position | Action |
|---|---|---:|---:|---:|---|
| Indian sweets / barfi | `/indian-sweet` | 1,106 | **3** | 7.9 on "barfi near me" (677 impr, **0 clicks**) | **DONE — verified already fixed 2026-09-17.** Checked live: page is now ~1,981 words with FAQPage schema present, title/meta already target barfi ("Fresh Barfi, Kaju, Laddoo"). The defect this row describes (528 words, no FAQ) no longer exists — it was fixed in the 2026-09-07 rewrite. Current live GSC (28d) still shows "barfi near me" at 332 impr/pos 8.1/**0 clicks**, but this is a **local-intent "near me" query** — a Google Maps pack above the organic results plausibly takes every click regardless of page quality. Recording as a GBP/local-pack problem, not a content problem; do not keep rewriting this page on this evidence alone. |

The report flags this product line directly: one page carries the entire Indian
sweets range against ~150 cake pages. The GSC data confirms real demand
(1,106 impressions) and near-zero capture (3 clicks).

### Tier 3 — the one justified NEW URL

| Proposed slug | Cluster | 90d impr | Clicks | Evidence |
|---|---|---:|---:|---|
| ~~`rasmalai-cake-sydney`~~ | Flavour | 291 | **14** | **RETIRED 2026-12-22 into `/shop/cakes/rasmalai`, which now owns every "rasmalai cake" search. Never write a post for it.** Earlier: **CLAIMED 2026-09-03** — published, see Published history below. No owner page existed. "rasmalai cake near me" 123 impr/6 clicks pos 7.8; "rasmalai cake" 92 impr/5 clicks pos 4.1; "rasmalai cake sydney" 24 impr/1 click. Best click-through of any unowned theme, and Rasmalai is a real premium flavour the business sells. Was scattered across `/`, `/cakes`, and a suburb page. |

Before writing it: confirm against the doorway/cannibalisation rules in
`SEO-ACTION-PLAN-2026-09-02.md` §5, and name `eggless-cake-flavours` as its
cluster owner so it interlinks rather than competes.

### Explicitly REJECTED candidates (do not write these)

Logged so the same false leads are not re-validated later:

| Query | 90d impr | Why rejected |
|---|---:|---|
| `organic neem cake in sydney` | 189 | Agricultural fertiliser, not food. Irrelevant intent. |
| `15 cullum street bossley park nsw 2176` | 90 | A street address; navigational noise. |
| `num noms cake` | 68 | Toy-brand confusion, not the business. |
| `cakes mosman` | 64 | Outside both shop catchments; the report warns against suburb pages for areas the business does not genuinely serve. |
| Per-suburb "eggless cakes <suburb>" expansion | — | **Permanently rejected.** 59 URLs already compete for "eggless cake near me". Adding more is the exact doorway-page pattern the report and Google's spam policy describe. |
| Any of the 46 suburbs retired 2026-12-24 (list: `seo-baseline/2026-12-24/merge_round3.py`) | — | **Never write these again.** 0 clicks each in 90 days, 29 between them in a year, no enquiries. Their addresses now 301 to the Harris Park or Riverstone shop page. They no longer show up in `ls blog/`, but that does not make them a gap. |

---


## Published history

Append one line per post, newest at the bottom. Never rewrite existing lines.

| Date | Slug | Cluster | Demand evidence | Gap claimed (if any) |
|---|---|---|---|---|
| 2026-09-03 | `rasmalai-cake-sydney` | Flavour | 291 impr / 14 clicks (90d, "rasmalai cake near me" + "rasmalai cake" + "rasmalai cake sydney") | Tier 3 — the one justified new URL |

