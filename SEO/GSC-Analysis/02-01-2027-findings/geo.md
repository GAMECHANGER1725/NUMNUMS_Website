# GEO / AI Search Readiness - numnumsbakery.com.au (2027-01-01)

Score: 74/100. Basis: live crawl + local file analysis (DataForSEO not available; no live LLM answer test this run).
Dimensions: Citability 68 (25%), Structural 84 (20%), Multi-modal 60 (15%), Authority 70 (20%), Technical 85 (20%).
Last month 78. The drop is mostly new or newly measured problems (policy contradictions, dead embeds, live lag), not a like-for-like fall.

## AI crawler access (live)
robots.txt 200. Allow /: *, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, anthropic-ai, CCBot, ChatGPT-User, Google-Extended, Applebot-Extended. Blocked: none. Homepage returns 200 to GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, PerplexityBot, bingbot, Google-Extended, CCBot user agents (user-agent spoof test only, not real bot IPs). Pages are static HTML (no SSR issue). RSL: `License: https://rsl.ai/1.0/allow-search-only` line in robots.txt and llms.txt; /license.xml and /rsl.xml are 404. llms-full.txt 404 (optional).

## llms.txt
Present, 200, 28.8 KB on live. Matches ops/catalog.mjs: 6 sizes/serves/prices, 15 flavours, hours (HP 11-22, RV 9-18:30), pickup only, 2 days' notice, shop with 50% deposit. Rating 4.5 (Riverstone) matches index.html/locations.html (4.5, 95; commit af9903d, 2026-12-22). The audit context's "4.6 (88), HP 666" is stale (now 4.5/95 and 4.2/682), not a site error.
Disk: every sitemap URL is in llms.txt (0 missing). Extra: /privacy-policy, /terms (fine). Live: still the pre-merge version (see finding 1).

## Passed
- All AI search crawlers allowed; static HTML; sitemap declared.
- llms.txt prices, flavours, hours, pickup, notice, shop all accurate.
- 171/171 posts: Article + FAQPage + BreadcrumbList JSON-LD, Wikidata Q140076208, 0 parse errors. 170 by Person "Tarun Patel".
- Core pages (index, order, about, locations, indian-sweet) carry the Wikidata sameAs.
- Wikidata item exists with referenced claims: type, country, inception 2019, website, location, coordinates, Instagram, Facebook, ABN, Google KG ID (/g/11jdb0s972). Values agree with site.
- 1,151/1,416 H2s (81%) are questions; 954/1,146 question sections with a following paragraph answer in 15-70 words (83%).
- 154/171 posts link an external source.
- Riverstone/Harris Park pages live (200), with address, hours, phone, pickup in the first screen.

## Findings

### 1. HIGH - live site is behind main: Dec suburb merges are not published
Evidence (live vs disk): live sitemap has 218 /blog/ URLs, disk 172; live llms.txt lists suburb posts deleted on disk (e.g. /blog/eggless-cakes-parramatta and -marsfield return 200 live); live llms.txt still titles cake-delivery-areas-sydney "Cake Delivery Areas" (disk: "Cake Pickup Areas"). AI crawlers are still reading ~46 doorway pages.
Fix: NON-CODE: Vaidik publishes the latest main build in Netlify, then re-checks one suburb URL returns 301. If holding it back is deliberate, ignore.

### 2. HIGH - three posts state deposit/cancellation terms that contradict terms.html
terms.html:232 (50% deposit online), :245-250 (full refund >24h before collection).
- blog/how-to-order-cake-sydney.html:242 and :791: "30% deposit"; also "Deposits are non-refundable but the order can be rescheduled with 72 hours notice". Confirmed on live.
- blog/eggless-cake-cancellation-policy-sydney.html:586 (and FAQ/JSON-LD): 48-hour cancellation window, full refund unlikely; also tells readers 48h / 4-5 day notice (:555).
- blog/eggless-cakes-eid-ul-adha-sydney.html:688: 30% deposit for custom/multi-tier.
An AI answering "Num Num's cancellation policy" will quote the wrong one.
Fix: rewrite visible text AND matching JSON-LD to terms.html wording. For custom cakes (terms may only cover online orders for deposit): NON-CODE: Vaidik confirms the custom-cake deposit rule (30%, 50% in blog/eggless-cake-delivery-sydney.html:611, or none), then use one figure everywhere.

### 3. MEDIUM - notice period is "48 hours" in most of the blog, "2 days" elsewhere
Evidence: 156 files mention 48 hours (781 hits), 139 inside JSON-LD. The rule is 2 calendar days (order today, collect the day after tomorrow). 127 files also mention 3-7 day lead times (mostly peak/tiered advice); 8 files mention 72 hours. Core pages and llms.txt say 2 days.
Fix: scripted replace in blog/*.html of "48 hours (notice)" with "2 days' notice", visible text and JSON-LD together, with manual review of cancellation-window uses. Factual fix; allowed under a structural freeze.

### 4. MEDIUM - unsupported "internal order data" statistics are still citable
Evidence: 106 of 171 posts cite "Num Num's internal order data"; 39 pair it with a percentage (e.g. "64% of our red velvet orders"). 45 posts still show [Personal Experience]/[Original Data]/[Unique Insight] labels. Project record: only 19 orders are sourced. Already an open owner item.
Fix: NON-CODE: Vaidik verifies against Supabase or approves stripping; then script removal of the figure+attribution sentences and the bracket labels.

### 5. MEDIUM - video embeds: 3 dead, and 42 posts embed one third-party recipe
Evidence (YouTube oEmbed): 404 for ixf7CJMHAB8 (blog/eggless-cake-for-pooja-sydney.html), r2bVhLkEdwY (blog/naked-cake-sydney.html), xhSbjB-jTeg (blog/eggless-cakes-bat-mitzvah-sydney.html). iIDRvOJP7V8, "eggless vanilla cake recipe" by Hebbars Kitchen, is on 42 posts: it sends readers to bake at home and cites another brand. No VideoObject anywhere.
Fix: delete the 3 dead iframe blocks; delete the Hebbars embed from the 42 posts (or replace with own footage). NON-CODE: film shop/decorating clips.

### 6. MEDIUM - thin off-site entity signals
Evidence: no YouTube, LinkedIn, TikTok or Reddit profile link anywhere in *.html or blog/*.html; sameAs is Wikidata + Instagram + Facebook only. English Wikipedia search "Num Nums Bakery": 0 hits. Reddit: not checkable (403). Wikidata has no sitelinks.
Fix: NON-CODE: create a YouTube channel (then add to sameAs on index/about/order/locations/indian-sweet); earn local press/directory mentions; genuine Reddit replies. Do not create a Wikipedia article.

### 7. LOW (defer to after the SEO read) - passage shape
Evidence: 96/171 posts do not open with a 25-70 word paragraph after H1 (75 do). 1 of 4,969 paragraphs over 20 words is 134-167 words; 67 are 100-190. 39/171 posts have a table. Core pages have no 100-190 word passage. The two shop pages' first paragraph is only "Pickup only, with 2 days' notice."
Fix: when unfrozen, give blog/eggless-cakes-harris-park.html and -riverstone.html a 40-60 word answer paragraph under H1 (name, address, hours, 100% eggless cakes, pickup, 2 days); add one self-contained 130-170 word "About" block to about.html; rewrite openers on top GSC posts. The word band is a heuristic; do not pad.

### 8. LOW - only 4/171 posts show a visible date
All have JSON-LD dateModified (2026-04-06 to 2026-12-24).
Fix: render "Updated <date>" from dateModified under H1 in blog/*.html (scripted).

### 9. LOW - llms.txt small items
Line 19 "4.5-star Google rating" lacks the count (use "4.5 from 95 Google reviews (Riverstone)"). Line 11 "Jain-friendly" is broader than "eggless" supports (Jain diets can also exclude root vegetables etc.): NON-CODE: confirm. No Google review/map short link for citation is needed. "2019" matches Wikidata (2017 elsewhere is an open owner item).

## Brand mentions
Wikipedia: none. Wikidata: yes. Reddit: unverified. YouTube: none evidenced. Instagram/Facebook: linked. LinkedIn: none linked.

## Platform estimates (judgement, not measured)
Google AIO 76, ChatGPT 75, Perplexity 70, Bing Copilot 70.

## Changed vs 2026-12-01
- Fixed: llms.txt "does not sell online" text; "Order Online" label now "Custom Cakes"; shop section added.
- Changed: corpus 220 -> 171 posts on disk (not yet live). Tables 40/220 -> 39/171; visible dates unchanged (4); opener pass rate 36% -> 44%.
- New: live lag (1), policy contradictions (2), 48h wording (3), dead/third-party embeds (5), unsupported stats counted here (4).
- Unchanged: no YouTube/Reddit presence.

## Top 5 actions
1. Publish main (minutes). 2. Fix deposit/refund text (1 h + owner answer). 3. 48h -> 2 days script (1 h). 4. Remove dead and third-party embeds (30 min). 5. Decide on internal-data stats (owner), then strip.
