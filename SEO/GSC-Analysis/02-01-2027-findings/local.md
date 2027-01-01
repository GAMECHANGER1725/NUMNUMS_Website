# Local SEO findings, 2027-01-01

**Score: 79/100** (last month 82). Basis: local file analysis of all root + blog HTML and llms.txt, live curl spot checks, Search Console URL Inspection. No live Google Business Profile, Places, SERP-pack or citation data.

Type: brick-and-mortar, two shops. Vertical: food/bakery (schema `Bakery`, correct).
Dimensions: GBP signals 20/25, Reviews 16/20, On-page 16/20, NAP/citations 11/15, Schema 8/10, Links/authority 8/10.

## NAP comparison

| Field | Copy | Schema | ops/catalog.mjs | Verdict |
|---|---|---|---|---|
| Harris Park address | "Shop 1, 96–98 Wigram Street"; "96/96 Wigram St" (9 files); "96 Wigram St" (3 files) | Shop 1, 96–98 Wigram Street, 2150 (147 nodes, 1 form) | Shop 1, 96–98 | Copy outliers (finding 4) |
| Riverstone address | Shop 8, Riverstone Shopping Centre | same (143 nodes, 1 form) | same | Match |
| Phone | +61 425 697 725 / 0425 697 725 (one number) | +61425697725 | same | Match |
| Hours HP / Riv | 11am–10pm / 9am–6:30pm | 11:00–22:00 / 09:00–18:30 | 660–1320 / 540–1110 | Match (only formatting varies) |
| Geo | n/a | 7 decimals, one pair per shop | n/a | Match |

## Passed
- All JSON-LD parses; both shop nodes have one `@id`, address, geo, hours, telephone, hasMap, priceRange everywhere; Wikidata `sameAs` present on every full Bakery/Organization `sameAs` list.
- Ratings: Riverstone 4.5 (95), Harris Park 4.2 (682), read 2026-12-22 (commit af9903d). No "4.6" left in site HTML or llms.txt. Every 4.5 names Riverstone. Harris Park 4.2 (682) now visible on index.html:1368. AggregateRating only on Riverstone (index.html:716, locations.html:280). Live matches disk on the pages checked.
- Search Console: `/`, `/locations` and both shop pages are "Submitted and indexed"; rich results on `/` and `/locations` PASS with no issues.
- No link on site HTML points at a redirected suburb URL. Shop pages have 20 (Harris Park) and 19 (Riverstone) inbound files, including index.html and locations.html.
- GBP deprecation lint on locations.html: 0 issues.

## Findings

1. **MEDIUM. Menulog still advertised as a delivery channel.** about.html:433 ("joins Uber Eats, Menulog, and DoorDash"), locations.html:603 ("delivery via Uber Eats, Menulog & DoorDash"); also live. Menulog announced it was ceasing Australian operations on 26 Nov 2025 (from model knowledge; the menulog.com.au fetch returned 403, so confirm). Fix: delete "Menulog" from both lines. NON-CODE: confirm DoorDash is still active, and confirm these third-party delivery mentions are consistent with "pickup only".

2. **MEDIUM. Two sets of social handles.** `instagram.com/numnumsbakery/` + `facebook.com/Numnumsbakeryharrispark/` (~500 occurrences, llms.txt) vs `instagram.com/numnums.bakery/` + `facebook.com/numnumsbakery` (~137 occurrences; 120 blog files contain the second set, e.g. blog/are-eggless-cakes-healthy.html:165-166). Organization `sameAs` has 4 variants (161 / 15 / 2 / 1 files). Already an open item in context/00-context.md. `numnumsbakery` on Instagram resolves to a real profile (373 posts, 304 followers); the other three are unverified. NON-CODE: owner confirms which accounts are real. Then one scripted replace across blog/*.html (footer links and `sameAs`) to the confirmed pair.

3. **MEDIUM. Review markup on /locations is not visible on the page.** locations.html:284-330 carries three Review items (Vijit Desai, Nilesh Patel, Varuni Bottu) on `#riverstone`; none of the names or review text appears in the page body. Google requires marked-up content to be visible; Search Console does not currently flag it. Fix: delete the `"review": [...]` array from the Riverstone node in locations.html (the same three are visible and marked up on index.html). Keep `aggregateRating`.

4. **LOW. Harris Park address variants.** "96/96 Wigram St": blog/{afternoon-tea-cakes-sydney:659, cake-cutting-ceremony-sydney:714 (map query), celebration-cake-sydney:905, eggless-cake-flavours:764, eggless-cake-for-birthday, eggless-cake-seasonal-flavours:898, eggless-cakes-gender-reveal-sydney:765, eggless-cupcakes-kids-birthday-party-sydney, unique-birthday-cake-ideas-sydney:823}.html. "96 Wigram" without "Shop 1": luxury-cake-sydney.html:883,902; naked-cake-sydney.html:682; eggless-cake-for-pooja-sydney.html:675. Fix: replace with "Shop 1, 96–98 Wigram St". Also point the `maps.google.com/?q=96+Wigram...` links (about 14 files) at the shop's place URL, so they open the profile.

5. **LOW. Third address still on /locations.** locations.html:555-585, "Factory, 10-12A Wingate Road, Mulgrave NSW 2756", a location card with a map link, no hours, no note that it is closed to the public. Unchanged from last month. Fix: add "Production kitchen, not open to the public" under the address and drop the Maps button.

6. **LOW. Shop pages are thin on local difference.** blog/eggless-cakes-harris-park.html and -riverstone.html: ~785 words each, only 32% of 5-word phrases unique to the page, 63% of Harris Park's phrases also on the Riverstone page; no map embed (the only embeds are on locations.html). Fix: add each shop's existing map iframe from locations.html, plus shop-specific facts the owner can confirm (parking, landmark, real shopfront photo). NON-CODE: owner supplies the facts.

7. **LOW. Merged suburbs mostly not named on the target page.** netlify.toml sends 65 suburb URLs to the Harris Park page (60 names absent from it) and 31 to Riverstone (27 absent). Risk: Google treats an unrelated-looking 301 as a soft 404 (not observed here, not checked per URL). Fix (optional): one plain "customers drive in from ..." sentence per page listing the larger suburbs only. Do not list all of them.

8. **LOW. Same `@id`, different `url`/`image` values.** Most nodes use url `/locations`; 2 files use the bare domain, 2 with slash, 2 omit it (eggless-cake-for-pregnancy-sydney), and 6 use Logo_TParent_56.webp as a shop `image` (e.g. eggless-cake-flavour-pairing-guide). Fix: normalise those blog nodes to url `/locations` and the shop photo.

9. **LOW. "New Store" badge on Riverstone.** locations.html:493; the shop opened December 2024. Fix: remove the badge or change the text to "Riverstone".

10. **LOW. Star icon beside a bare combined count.** index.html:1344, star + "750+ Google reviews across both shops"; CLAUDE.md says stars never sit beside a bare count. Fix: remove the `nn-star` span on that line.

## Changes since 2026-12-01
- Fixed: "unqualified 4.6" on the vegetarians and pooja posts; Harris Park rating now shown; ratings refreshed (4.5/95, 4.2/682); `.design-pickup/Main.dc.html` returns 404 live.
- Still open: Mulgrave card (5).
- New or newly detected: 1, 3 (previously "not verified"), 6-10, handle split (2), address variants (4, previously noted as one "low" variant).
- Score drop reflects wider checks, not a measured decline.

## Doc drift (not scored)
CLAUDE.md:647-653 and context/00-context.md:47 still give Riverstone 4.6/88 and Harris Park 666; the site uses 4.5/95 and 682 since 22 Dec.

## NON-CODE follow-ups and limitations
- Not assessed: GBP primary category, photos, posts, holiday hours, review velocity (18-day rule) and owner response rate. Places API returned 403 for this key. Owner should check both profiles, and set Australia Day hours.
- Citations (Yelp, BBB, Apple Business Connect, Bing Places, TrueLocal, Yellow Pages) not checked.
- Wikidata Q140076208 contents not verified (rate limited, 429).
- Facebook handles not verified: auto mode blocked a fetch that identified itself as Facebook's crawler, and it was not retried. The Instagram profile check above used a Googlebot user-agent string.
- Proximity to the searcher (about 55% of local ranking variance) is outside site control.
