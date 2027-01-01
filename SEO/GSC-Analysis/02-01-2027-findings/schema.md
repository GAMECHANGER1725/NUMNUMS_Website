# Schema audit 2027-01-01

**Score: 84/100.** Basis: local file analysis (root *.html + blog/*.html), plus live JSON-LD comparison of the same 179 URLs. Judgement score; Rich Results Test not run.

Scope: 179 files, 181 JSON-LD blocks, every file has at least one.

## Passed
- 0 parse failures; @context https://schema.org everywhere; 0 dangling @id references; no relative URLs found.
- Wikidata Q140076208 present on all Organization (179) and Bakery (290) nodes: 0 missing.
- AggregateRating only on #riverstone (index.html:716, locations.html:280): 4.5 / 95, matches commit af9903d (profiles read 2026-12-22). The 4.6 (88) in the audit brief and CLAUDE.md/context is out of date.
- Address, geo, phone, hours identical across nodes (147 Harris Park, 143 Riverstone); hours match ops/catalog.mjs.
- 171 Article blocks have headline, image, datePublished, dateModified, author, publisher; no date-order or format errors. No breadcrumb position/name/item errors. All blog posts have Article, BreadcrumbList, FAQPage.
- Product/Offer (6, indian-sweet.html): no missing-image check needed for validity of Offer; see finding 9.
- No HowTo, SpecialAnnouncement or other retired types.
- Live JSON-LD equals disk on 178/179 URLs.

## Findings
1. **High - deposit/cancellation terms in FAQ conflict.** blog/how-to-order-cake-sydney.html (JSON-LD line ~239 and visible ~787): "30% deposit ... non-refundable ... 72 hours notice". blog/eggless-cake-cancellation-policy-sydney.html: 48 hours, no penalty. terms.html:232-252: online orders 50%, deposit refunded on cancellation. Fix: NON-CODE: owner confirms the custom-order policy; then make both posts (schema and visible) match it.
2. **Medium - FAQPage answers differ from the page.** 243 of 808 matched Q/A pairs, 90 files, have schema text not equal to (or contained in) the visible answer; many are small paraphrases, some are substantial (e.g. blog/eggless-cake-for-birthday.html, hanukkah-cakes-sydney.html, are-eggless-cakes-healthy.html). 9 schema questions are not on the page at all: how-to-order-cake-sydney (3), eggless-cake-seasonal-flavours (2), unique-birthday-cake-ideas-sydney (2), eggless-cake-school-celebration-sydney (1), luxury-cake-sydney (1). The gate (verify-blog.mjs:376-404) compares questions only and only sees `<p class="faq-q">`; 13 FAQ pages use other markup and are skipped. No FAQ rich result exists, so the risk is accuracy. Fix: regenerate each FAQPage from the visible text; extend the gate to answers and other markup.
3. **Medium - duplicate/parallel Microdata.** blog/how-to-order-cake-sydney.html:756-800 marks the visible FAQ with itemprop/itemtype (Question/Answer) alongside a JSON-LD FAQPage with different text. Fix: remove the itemscope/itemtype/itemprop attributes. Microdata was not swept site-wide in this run.
4. **Medium - reviews in schema not on the page.** locations.html:290-325: 3 Review items (Vijit Desai, Nilesh Patel, Varuni Bottu), none of those names or bodies visible. Fix: delete the `review` array there (keep aggregateRating).
5. **Medium - whole-shop eggless/vegetarian signal on Riverstone.** #riverstone `servesCuisine`: "Eggless Cakes" (7), "Eggless Cakes, Bakery" (1), ["Eggless","Vegetarian","Jain-friendly"] (2). Riverstone sells items with egg. Fix: set `servesCuisine: "Bakery"` on all #riverstone nodes (129 already do).
6. **Medium - halal-friendly claims in schema.** blog/eggless-cakes-eid-sydney.html:137,138,170,233 ("halal-friendly", "no pork or alcohol-based ingredients", unverified); also custom-kids-birthday-cakes-marsden-park-schofields.html:242 ("without any modification") and best-dessert-shop-sydney.html:189. We are not certified. Fix: "ask us about ingredients; not halal-certified", in schema and visible text.
7. **Low - two logo URLs 404 (file not on disk).** blog/eggless-cake-delivery-sydney.html:235 brand_assets/Logo.png; blog/eggless-cake-for-vegetarians-sydney.html:190 brand_assets/Num_Nums_Logo.png. Fix: use brand_assets/Logo_TParent.png.
8. **Low - two social handle sets.** 4 Bakery + 15 Organization nodes use instagram.com/numnums.bakery + facebook.com/numnumsbakery; the rest use numnumsbakery + Numnumsbakeryharrispark (3 Organization nodes are partial variants). Fix: NON-CODE: owner confirms real profiles, then normalise.
9. **Low - invalid `sameAs` on Review nodes.** index.html #review-rs-1..3 carry the business's Instagram, Facebook and Wikidata, which asserts the review is the business. Fix: delete `sameAs` from those three. The 9 top-level Reviews (6 Harris Park, 3 Riverstone) get no rich result (self-serving).
10. **Low - live lags main.** /blog/cake-delivery-areas-sydney serves dateModified 2026-07-21 and "80 individual Sydney suburbs" FAQ; disk is 2026-12-24. Fix: NON-CODE: publish the latest build.
11. **Low - "48 hours" in schema strings** (about 216 matches including visible-FAQ copies) while the stated rule is 2 days' notice (order today, collect day after tomorrow). Fix: reword when posts are next touched.
12. **Low - dateModified possibly stale.** 164 of 171 Articles are older than the file's last commit (mostly 2026-12-22). Many commits were menu/font changes, so this is an upper bound; the clone is shallow and text changes were not isolated. Fix: bump only where body text changed (egg wording commits).
13. **Low - small gaps.** No Article `description`: blog/eggless-cake-for-pregnancy-sydney.html, how-to-design-birthday-cake-sydney.html. The 6 Products on indian-sweet.html have no `image` (required for Product snippets; key list shows none). Fix: add both.

## Change since 2026-12-01 (88 -> 84; lower mainly because answers were compared this time)
- Fixed: delivery post's wrong social handles; 16 Wikidata-only Bakery nodes; HalalDiet on indian-sweet.html.
- Reduced: mixed social handles (still 19 nodes).
- Changed: rating 4.6/88 -> 4.5/95.
- New: findings 1-7, 9-13 (last month's heuristic reported 0 FAQ mismatches).
