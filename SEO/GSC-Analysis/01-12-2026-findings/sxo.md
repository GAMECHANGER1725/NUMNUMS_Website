# SXO + Cluster report, 2026-12-01 (GSC 1-28 Nov vs 4-31 Oct)
SXO Gap Score: 52/100. Cluster health: 61/100. FREEZE in force: structural items tagged DEFER-AFTER-8-DEC.

## 1. Page-type mismatch (top impression queries)
| Query | Impr | Pos | We rank with | Likely winner (inferred, no live SERP pull) | Severity |
|---|---|---|---|---|---|
| eggless cake near me | 1043 | 18.2 (was 8.2) | 4 blog posts + / | local pack / GBP + shop home pages | CRITICAL |
| eggless cake shop | 614 | 29.1 (16.3) | blog list, /, /order | shop/category pages | HIGH |
| indian sweets near me | 524 | 9.3 | blog post (387) over /indian-sweet (138, pos 11.5) | local pack + shop pages | HIGH |
| eggless cake sydney | 435 | 34.9 (18.6) | /cakes (301 but still indexed), /order, blog | category/shop page | HIGH |
| eggless cakes / cakes near me / cakes sydney | 367/331/323 | 26-39 | blog + / | category page | HIGH |
| is egg free diet safe; clean eating vs egg free diet; egg free vs calorie counting | 2007/540/514 | 3.8-9.4 | /blog/are-eggless-cakes-healthy | informational, correct type, but 0 clicks and zero commercial intent | NOISE |
| num num bakery (brand) | 361 | 2.5 | /, /cakes, /order, /locations, /about all share | home | ALIGNED |
| cake shop near me | 259 | 6.5 | / | home/local | ALIGNED |

Key insight: ~3,060 of the top-15 impressions (about 40%) are one health post with 0 clicks; they inflate impressions, not revenue. Real money queries are commercial/local and we answer them with blog articles, not a transactional category page. Mismatch: informational blog vs commercial local intent. Fix needs a canonical "eggless cakes Sydney" money page = DEFER-AFTER-8-DEC.

## 2. Self-cannibalisation (3+ URLs, impr>=60: 45 queries)
- eggless cake near me: 1483 impr across near-me-sydney (314, pos 9.5), riverstone (259, 33), quakers-hill (218, 8.8), schofields (179, 9.3), / (171, 13.8). Pos worsened 8.2 to 18.2 month on month. DEFER-AFTER-8-DEC: pick one owner and consolidate/retarget.
- eggless cakes sydney: 388 impr, /cakes 86 (42.8), / 57, near-me-sydney 52, /order 51, nut-free 46. Five URLs, none above pos 34.
- eggless cake sydney: 553 impr, /cakes 99, /order 90, nut-free 78, / 68, near-me 68.
- eggless cake shop: 683 impr, near-me 181, best-shops 154, / 137, /order 111, /cakes 81.
- eggless cakes near me: 387 impr, / 118 (pos 55), near-me 85, best-shops 67, riverstone 32.
- eggless cakes: near-me 143, nut-free 97, best-shops 72, birthday 41, /cakes 19.
- Brand queries (num num bakery 2040 total impr) spread over /, /cakes, /order, /locations, /about: harmless.
- FACTUAL FIX NOW: /cakes still serves impressions (294 on "num num bakery") although it is a 301; zero internal links to it. Recrawl request is already an open Vaidik item (after 8 Dec).

## 3. Striking distance (pos 5-20, impr>=40): 52 queries. Top actionable (excluding diet noise)
- eggless cake near me 1043 / pos 18.2 / near-me-sydney
- indian sweets near me 524 / 9.3 / indian-sweets-harris-park-riverstone-sydney (should be /indian-sweet; DEFER)
- smash cake 160 / 10.6 / cake-smash-cakes-sydney
- gender reveal cake sydney 135 / 6.6 / eggless-cakes-gender-reveal-sydney (3 clicks)
- indian sweet shop near me 118 / 9.3; harris park sweet shop 104 / 5.5; sweet shop harris park 81 / 5.5 (all on the blog post; /indian-sweet missing)
- riverstone bakery 109 / 5.3 / /locations
- halal cakes 103 / 11.7 + halal cake 73 / 16.8 / halal-friendly-cakes-eggless-sydney (keep "halal-friendly", not certified)
- buy indian bakery online 102 / 6.8, indian sweets sydney 88 / 11.8, indian bakery 66 / 11.2 / /indian-sweet
- photo cake 102 / 13.7, print cake 85, photo print cake 70 / photo-cake-sydney
- cake shop harris park 76 / 5.8 / home
- egg free cakes parramatta 89, castle hill 75, egg free cakes sydney 73 (best-shops post)
Allowed now (factual, non-structural): verify on-page facts/CTAs only. Title, internal-link anchor and retarget changes: DEFER-AFTER-8-DEC.

## 4. Cluster health (programmatic, local HTML, nav/footer stripped; 220 blog posts)
- Posts linking to /order 215, /indian-sweet 210, /locations 214, /shop 209: money-page linking is excellent (97%+). 5 posts have no money link (list recoverable by script; factual-safe to add).
- Hub /blog/eggless-cakes-near-me-sydney: 58 inbound posts but only 8 outbound to blog spokes. Hub does not link to suburb spokes it should own (eggless-cakes-riverstone, quakers-hill, schofields).
- Spoke-to-pillar: near-me hub gets 58 inlinks, but the other ranking pillars are thin: best-eggless-cake-shops-sydney-2026 9 in, indian-sweets-harris-park-riverstone-sydney 9 in, are-eggless-cakes-healthy 4, nut-free 4.
- Homepage body links: only 10 inbound/9 outbound beyond nav; /locations outbound to blog 0.
- 40 of 220 posts (18%) have <=1 inbound link (near-orphans), e.g. bat-mitzvah, reunion-cake, hsc-results-day, pennant-hills, rhodes, eggless-cupcakes, sensory-friendly. Candidates for merge under the next round: DEFER-AFTER-8-DEC.
- No link to /cakes anywhere (good). Internal link count to /order 222.
- Cluster problem is not link volume but competing near-identical suburb/"near me" posts (cannibalisation above).

## 5. Gap dimension scores (site-level, estimated; no live render done)
Page type 7/15, Content depth 10/15, UX 8/15 (not measured), Schema 9/15 (not audited here), Media 9/15, Authority 6/15, Freshness 3/10 = 52.

## Recommended order
1. Now (factual): add missing money links to the 5 posts; confirm no delivery/halal-certified claims. 
2. 8 Dec: choose one owner for "eggless cake(s) near me / sydney" (candidate /order or a new category page), retarget hub, consolidate suburb overlap, point Indian-sweet queries to /indian-sweet, add spokes to hub, rescue near-orphans, request /cakes recrawl, decide /shop noindex.

## Limitations
No live SERP fetch (winner page types inferred from query intent and knowledge of the local market); no rendering/Core Web Vitals; schema not parsed; Nov core update (10 Nov) confounds position moves; GSC position is averaged across pages.
