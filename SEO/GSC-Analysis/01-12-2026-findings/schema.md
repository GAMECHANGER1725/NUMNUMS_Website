# Schema audit 2026-12-01 (repo = deployed; excludes shop/ ops/ review/ node_modules reviews-app)
Scope: 233 .html files, 230 JSON-LD blocks, 0 parse failures. 5 files with none (.design-pickup x2, brand_assets guidelines, supabase-email-templates x2: non-public/email, fine).
Score: 88/100

## Passes
- 0 parse failures; @context always https://schema.org; no relative URLs; no dangling @id refs.
- Wikidata Q140076208 present on all 339 Bakery and 228 Organization nodes (0 missing).
- AggregateRating only on #riverstone (index.html, locations.html; 4.6 / reviewCount 88 matches the 2026-11-21 profile read). None on Harris Park.
- Phone +61425697725, addresses and geo identical across all nodes; Harris Park 11:00-22:00, Riverstone 09:00-18:30 daily (matches COLLECTION in ops/catalog.mjs).
- 220 Article: all have headline, datePublished, author, image; 0 dateModified < datePublished; no HowTo / SpecialAnnouncement.

## Findings
1. MEDIUM FACTUAL - Inconsistent social sameAs across entity nodes. 318 Bakery nodes use instagram.com/numnumsbakery + facebook.com/Numnumsbakeryharrispark; 5 Bakery and ~21 Organization nodes use instagram.com/numnums.bakery + facebook.com/numnumsbakery (and 1 variant with facebook.com/numnumsbakery/). One page, blog/eggless-cake-delivery-sydney.html, uses instagram.com/numnums.com.au + facebook.com/numnum.com.au (looks like wrong/invented handles). Fix: pick the verified profile URLs (confirm with Vaidik which is real) and normalise via find/replace; fix the delivery post first. Keep the Wikidata URL.
2. MEDIUM FACTUAL - 16 Bakery nodes have sameAs = Wikidata only (e.g. blog/index.html); passes the gate but loses the social entity links. Add the same Instagram/Facebook as the other nodes.
3. LOW FACTUAL - indian-sweet.html Product "Kaju Sweets" has suitableForDiet HalalDiet (2 occurrences). CLAUDE.md: we are NOT halal-certified. Remove HalalDiet (keep VegetarianDiet).
4. LOW FACTUAL - 15 Review nodes (locations.html, plus others) carry named authors, datePublished 2024; no itemReviewed visible issue but verify these are real Google reviews, reviews on LocalBusiness are self-serving for rich results (no eligibility). Info only.
5. LOW FACTUAL - Organization nodes: url sometimes "https://numnumsbakery.com.au" (111+) vs "https://numnumsbakery.com.au/" (92+). Same @id so harmless; normalise when next touched.
6. LOW FACTUAL - 21 Article blocks use Person author with no url (Tarun Patel without url, plus 10 other names in 12 review/Person nodes are reviewers, not authors). Add url https://numnumsbakery.com.au/about to the 21 Tarun Patel authors for consistency with the other 219.
7. INFO FACTUAL - FAQPage on 222 pages (1128 Q/A). Visible FAQ content exists on all of them (0 mismatches by heuristic; 220 use non-<details> markup, spot check recommended). No Google rich result since 2026-05-07; no action, no SERP value. Do not add more; genuine Q&A uses QAPage.
8. INFO STRUCTURAL (frozen to 2026-12-08) - Only 1 WebSite node (home), 2 AggregateRating, Product only on indian-sweet.html (6, no shop product pages as shop/ excluded). Consider Product/Offer for shop cakes after the read.

## Not found
Invalid types/properties, article field gaps, date ordering errors, AggregateRating on wrong nodes, deprecated types: none.
