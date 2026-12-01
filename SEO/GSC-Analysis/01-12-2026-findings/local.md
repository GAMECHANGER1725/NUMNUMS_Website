# Local SEO findings, 2026-12-01 (static analysis of repo; no live GBP/Maps/citation data)

Score: 82/100. Type: brick-and-mortar x2 (Harris Park, Riverstone) + non-retail Factory listing. Vertical: food/bakery (schema Bakery, correct).
Dimensions: GBP signals 21/25, Reviews 15/20, On-page 17/20, NAP/citations 12/15 (citations unverified), Schema 9/10, Links/authority 8/10.

## Verified clean
- Address: "Shop 1, 96-98 Wigram Street, Harris Park NSW 2150" and "Shop 8, Riverstone Shopping Centre, Riverstone NSW 2765" match catalog.mjs:224/227 across ~600 occurrences; only variant is partial "96 Wigram St" (4, low).
- Phone: single number +61 425 697 725 everywhere (380 schema telephone, 235 tel: links, 1431 wa.me). No stray numbers.
- Hours: 11am-10pm Harris Park / 9am-6:30pm Riverstone in copy (variant spellings only) and schema (181 x 11:00-22:00, 158 x 09:00-18:30) match catalog.mjs:148-149.
- Geo: 7-decimal lat/long, consistent per shop (HP -33.8206078,151.0089521; Riv -33.6785397,150.8610698). Two Bakery nodes with hasMap, sameAs, telephone, priceRange on locations.html:154,249.
- Maps: embeds + place links on locations.html:648,695; 182/176 place links sitewide.
- Delivery: no claim of delivery found. ~60 suburb FAQs ("Does Num Num's deliver to X?") answer "pick-up only". Zero hits for we deliver/delivery fee/window in copy (2 files matched loosely, both denials).
- AggregateRating only on Riverstone node (locations.html:294, index.html:678): 4.6/88 matches source. Harris Park node has none (correct per rule).

## Findings
1. MEDIUM, FACTUAL: "750+ Google reviews" (index.html:1152,1165,1189,1480,1497; order.html:650). 666+88=754 is true today but hard-coded and unsourced in copy; index.html:1152 reads "Riverstone 4.6 (88) · 750+" which mixes two scopes. Fix: keep, but add to a refresh checklist; reword 1152 to "Riverstone 4.6 (88 reviews) · Harris Park 4.2 (666)". Harris Park 4.2/666 appears nowhere on site, so the larger review base is under-used.
2. MEDIUM, FACTUAL: Unqualified "4.6-star Google rating" implying both shops: blog/eggless-cake-for-vegetarians-sydney.html:515,590; blog/eggless-cake-for-pooja-sydney.html:613; llms.txt:19 is qualified (good). Fix: "4.6-star rating at our Riverstone shop". 
3. LOW, FACTUAL: .design-pickup/Main.dc.html:85 and Prominent.dc.html:82 say "4.6 · 50+ Google reviews" (stale, wrong). Folder is not gitignored/excluded in netlify.toml, so it may be publicly fetchable. Fix: delete/update or block the path.
4. LOW, FACTUAL: locations.html:728-740 and :836 publish "Factory, 10-12A Wingate Road, Mulgrave NSW 2756" as a third location card with a Maps link. Not a public shop, no hours/phone, no schema; third address in a NAP set can confuse GBP matching and visitors. Fix: label "Production kitchen, not open to the public" or remove from the public card grid. (If removal changes structure, defer.)
5. LOW, FACTUAL: "Seven years of customer reviews" (vegetarians:590) conflicts with founding-year open item (2019 vs 2017) and Riverstone opening Dec 2024; reword to avoid a year count.
6. LOW, STRUCTURAL (defer past 8 Dec): locations.html has one H1 and per-shop cards with embeds, but a "Serving suburbs..." line (locations.html:719) is the only suburb link surface; consider linking the existing ~60 suburb posts from each shop card. No new pages.
7. INFO: Reviews on locations.html schema (Review items for named people, 3 per node) must match visible on-page reviews; not verified. Review velocity (18-day rule), response rate, GBP category, photos/posts, Yelp/BBB/Apple/Bing presence not assessable offline.

## Limitations
No live GBP, citation, SERP-pack or DataForSEO data. Proximity (55% of ranking variance) is outside control. Ratings compared only to the figures supplied (HP 4.2/666, Riv 4.6/88).
