# SXO + cluster health, 2027-01-01 (GSC 3-30 Dec vs 5 Nov-2 Dec)

**SXO Gap Score: 59/100** (last: 52). **Cluster health: 62/100** (last: 61).
Basis: GSC API (query x page), local link graph (206 HTML files, 171 posts, nav/header/footer stripped, blog index excluded from inlink counts), live curl, URL Inspection, 3 WebSearch queries (US-only tool). Scores are judgement, not SEO Health.

Gap dimensions: Page type 9/15 (was 7), Content depth 11/15, UX 10/15 (no render), Schema 9/15, Media 8/15, Authority 6/15, Freshness 6/10.

## Passed
- 0 broken internal links, 0 internal links through a redirect, 0 indexable orphans (only /review has no inlink).
- All 171 posts are on the blog index; 166 of them link a commercial page in the body.
- "eggless cakes near me" owner problem part-fixed: near-me hub 301s to / (live, Google canonical = /, crawled 30 Dec).
- Brand, "cake shop near me" (/, 337 impr, pos 7), "cake shop harris park" (/locations, pos 3) and "cake shop riverstone" (/, pos 2) land on the right page type.
- Homepage and /locations link both shop pages; shop pages have tel, map, directions, FAQ, Bakery schema.

## SERP and page type
| Query | 28d impr / weighted pos (prev) | Top URL of ours | Observed SERP type (US tool, low confidence) | Severity |
|---|---|---|---|---|
| eggless cake near me | 1287 / 14.2 (1478 / 17.2); last 7d 245 / 11.0 | quakers-hill post (19 URLs) | local pack / shop pages (inferred) | HIGH |
| eggless cake shop | 485 / 28.7 (680 / 28.5); 7d 10.6 | best-shops list (16) | specialist shop sites, directories, listicles | HIGH |
| eggless cake(s) sydney | 337+294 / 36-41 (556+352 / 34-40); 7d 15-16 | 22 URLs each | directory listings and specialist shop/order pages | HIGH |
| indian sweets near me | 79 / 10.9 (476 / 9.6) | /indian-sweet 42, post 37 | local + press/directory | HIGH |

The 7-day figures are a small holiday week; do not bank them. The tool's SERP results did not include numnumsbakery.com.au. /shop (the transactional type) is noindex by owner decision.

User stories (signal -> need): "near me" (local intent) -> nearest shop, hours, directions, today (decision). "order online" results -> pick a flavour, see price, book pickup (decision). "what does eggless cake mean" / "egg vs eggless" (vs-post 106+35 impr) -> understand before buying (awareness). "best eggless cake shops" listicles -> compare (consideration). "barfi/mithai near me" -> see the sweets and price per kg, visit (decision).

Personas (Relevance/Clarity/Trust/Action, /100), weakest first: sweets buyer 18/20/14/12 = 64 (no product photos, no map link); near-me searcher landing on a suburb post 16/18/17/16 = 67; comparer 20/19/16/17 = 72; custom-cake planner 23/22/19/21 = 85.

## Findings

### 1. High: the 46-suburb merge is not published
Live sitemap has 239 URLs, disk 193. The 46 extra are the merged suburbs; e.g. https://numnumsbakery.com.au/blog/eggless-cakes-auburn and -parramatta return 200 with self-canonical. Live /blog/eggless-cakes-harris-park still links /blog/eggless-cakes-parramatta and -rosehill. Commit eeec400 (24 Dec, PR #167). Live cake-delivery-areas-sydney also differs from disk.
Fix: NON-CODE: Vaidik publishes current main in Netlify, then spot-check two retired URLs return 301. Until then every merge benefit is zero.

### 2. High: /cakes still indexed 15 weeks after it stopped existing
URL Inspection: "Submitted and indexed", last crawl 2026-09-19, Google canonical /cakes, user canonical /order. 28d: 1545 impr, 16 clicks, pos 14.9; takes 310 impr on "num num bakery" and ranks for eggless cake sydney (pos 77). Same as last month.
Fix: NON-CODE: Search Console, URL Inspection, Request indexing on https://numnumsbakery.com.au/cakes (the 8 Dec hold has passed).

### 3. High: Indian-sweet queries split between /indian-sweet and the blog post; money pages do not link /indian-sweet in the body
168 sweet queries, 880 impr, 4 clicks: /indian-sweet 482, post 307, / 71. Post owns "harris park sweet shop" (39), "indian sweets harris park" (14), "indian sweets parramatta" (21), "indian sweets sydney" (12).
index.html, locations.html, blog/eggless-cakes-harris-park.html and -riverstone.html have no body link to /indian-sweet (nav/footer only). Harris Park page links the blog post instead. /indian-sweet links out only to /locations.
Fix:
- index.html (near the "Collect your cake from" line ~1649): add "Indian sweets in Harris Park and Riverstone" -> /indian-sweet.
- locations.html (each shop card): "Indian sweets at this shop" -> /indian-sweet.
- blog/eggless-cakes-harris-park.html and -riverstone.html: add body link "Indian sweets in <shop>" -> /indian-sweet (replace the link to the post).
- indian-sweet.html: title to "Indian Sweets Shop Harris Park & Riverstone | Num Num's" (keep "eggless" off a whole-shop claim; the H1 can stay), and add a "Visit" block with both addresses, hours and map links (0 map links now) plus links to both shop pages.
- blog/indian-sweets-harris-park-riverstone-sydney.html: retitle to events/occasions intent, e.g. "Indian Sweets for Events and Festivals: What to Order", and shrink "Where to Find Us" (line 496) to one link to /indian-sweet. It already links /indian-sweet 5 times. If it still outranks at the next read, 301 it into /indian-sweet.

### 4. High: /indian-sweet has no product photos
indian-sweet.html: the only <img> tags are the logo (x2) and the Meta pixel; no <picture> or CSS product images. Six product ranges with prices are text only. URL Inspection: Product snippets FAIL, "Missing field image" (ERROR) on the products.
Fix: NON-CODE: photograph the six ranges. Then add one real image per H2 section in indian-sweet.html and set it as `image` on each Product node.

### 5. High: generic "eggless cake(s) sydney / shop / near me" still has no single owner
3833 impr, 25 clicks across 45 queries. "eggless cake sydney": 22 URLs, none above weighted pos 15; /blog/eggless-cake-nut-free-sydney (an allergy warning page) is the top URL with 43 impr. Landing spread: best-shops 497, kenthurst 444, quakers-hill 433, near-me (retired) 358, birthday 311, / 280. Best owner is / (title "100% Eggless Cake Shop Sydney", and it now absorbs the near-me 301).
Fix: index.html H1 is custom-cake framed ("A Custom Cake So Good...") and duplicates /order's job. Keep the H1, add a visible line or H2 directly under the hero: "Eggless cake shop in Harris Park and Riverstone, Sydney" with links to both shop pages. Point in-body "eggless cakes Sydney" anchors (eggless-cake-for-birthday, eggless-cake-vs-regular-cake, eggless-cake-flavours, are-eggless-cakes-healthy) to /. Re-read in 4 weeks, after publish, before doing more.

### 6. Medium: retained suburb posts take the "near me" impressions but are barely linked
kenthurst (824 impr, 1 inlink), winston-hills (376, 1), both only from cake-delivery-areas-sydney; custom-kids-marsden-park (500, 1). "eggless cake near me": quakers-hill 325, kenthurst 196, riverstone 162, winston-hills 131.
Fix (no new posts): blog/eggless-cakes-riverstone.html nearby-suburbs list (~line 535): add Kenthurst link. blog/eggless-cakes-harris-park.html list (~line 526): add Winston Hills link. custom-kids links neither shop page: add a link to /blog/eggless-cakes-riverstone. The other suburb posts with traffic link one (good).

### 7. Medium: kids-cake cannibalisation
"kids cake(s)/birthday cake(s) sydney": 792 impr, 0 clicks. kids-birthday-cake-sydney (pos 30-35), custom-kids-...-marsden-park-schofields (pos 18-25, 1 inlink), first-birthday (pos 9-40). custom-kids has no link to kids-birthday-cake-sydney.
Fix: in blog/custom-kids-birthday-cakes-marsden-park-schofields.html add "kids birthday cakes in Sydney" -> /blog/kids-birthday-cake-sydney; same anchor from first-birthday-cake-sydney if absent; link custom-kids from eggless-cakes-schofields. Do not merge yet (the suburb page ranks higher).

### 8. Medium: 74 of 171 posts have 0-1 contextual inlinks (36 have 0)
Last month reported 40 (method likely differed; do not read as a trend). They hold 2842 impr / 21 clicks, so equity is wasted mostly on long-tail. Zero-inlink examples: novelty-sculpted-cake-designs (102 impr), eggless-cake-vs-brownies, tet-vietnamese-new-year, cupcakes-sydney, reunion, rhodes, doonside.
Fix (Related Reading blocks): farewell <- corporate-cake-sydney; novelty-sculpted <- theme-cakes-sydney, custom-cake-sydney; cupcakes-sydney <- eggless-cakes-harris-park/riverstone or kids-birthday; vs-cheesecake and vs-ice-cream <- eggless-cake-vs-regular-cake (hub, add all vs- posts); ingredient-labels, lactose <- eggless-cake-egg-substitutes. Best done as a script that gives every post at least 3 related-link inlinks from its topic group.

### 9. Medium: hubs are one-directional
best-eggless-cake-shops 8 inlinks, indian-sweets post 7, are-eggless-cakes-healthy 3 (828 impr), photo-cake 6 (926 impr, pos 19.6). /indian-sweet has 33 referrers but mostly shop footers; only 15 posts.
Fix: link photo-cake-sydney with anchor "photo cake" from kids-birthday, first-birthday, custom-cake-sydney, milestone-birthday (where not already). Link /indian-sweet from the festival posts that lack it (diwali-indian-festivals, karwa-chauth, dussehra, holi, ram-navami, pooja).

### 10. Low: five posts with no commercial body link
luxury-cake-sydney, naked-cake-sydney, eggless-cake-for-vegetarians-sydney, eggless-cake-for-pooja-sydney, afternoon-tea-cakes-sydney (nav only). Unchanged from last month.
Fix: one body CTA each to /order (pooja also /indian-sweet).

### 11. Low: "riverstone bakery" lands on /locations, not the Riverstone shop page
235 impr: /locations 145 @7, riverstone page 53 @8, 1 click total.
Fix: locations.html Riverstone card: change link text at ~line 497 to "Riverstone bakery: directions and how to order". No other change.

## Changes since 2026-12-01
- Done: near-me hub retired into /; shop pages rebuilt as real shop pages; 46 suburbs merged (disk only, finding 1); best-shops list rewritten; no kitchen-wide eggless claims pass.
- Still open: /cakes indexed; five no-CTA posts; sweet-query split; near-orphans.
- "Informational diet queries inflate impressions" noise has fallen out of the top queries (egg-free diet now 105 impr).
- Site query-level clicks 270 vs 349, impressions 23.7k vs 28.6k. Holiday period and late-Dec changes confound this.
- Previous "halal cakes" note holds: post ranks 12 for "halal cakes sydney" (77 impr); keep "halal-friendly".

## Limitations
WebSearch is US-only and returns no map pack, PAA, ads or AI Overview, so SERP types are low confidence and "near me" types are inferred. No rendering or screenshots (no above-fold or CWV check); no wireframe (not requested). Link graph is from disk, which differs from live until published. GSC query rows are privacy-filtered.
