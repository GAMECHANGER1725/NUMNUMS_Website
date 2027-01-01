# Sitemap integrity audit, 2027-01-01

Score: 86/100. Basis: local file analysis, live crawl of all URLs, git history (full clone in scratchpad, the repo checkout is shallow), GSC Sitemaps API.

Disk = repo HEAD 178fcfd. Live = build of 02fec11 (PR #165): live sitemap.xml and llms.txt are byte-identical to that commit.

## Passed (disk)
- sitemap.xml is well-formed: 193 URLs (171 posts + /blog/ + 5 static + 16 shop), 24,560 bytes, no duplicates, no priority/changefreq.
- 171/171 posts in sitemap.xml. 171/171 in llms.txt "## Blog Posts" (no extras, no duplicates).
- Every loc maps to a file, none is a netlify.toml redirect source, none is noindex, every canonical equals its loc.
- Live: all URLs in the disk + live sitemaps return 200 with no redirect, no noindex (meta or X-Robots-Tag), self canonical (239 checked, 0 bad).
- All 195 site links in llms.txt return 200 live.
- lastmod present on all, valid W3C dates, 64 distinct, 2026-05-20 to 2026-12-24, none later than the file's last commit.
- 46 merged suburbs, disk: 0 files, 0 mentions in sitemap.xml, llms.txt or blog/index.html.
- `node verify-blog.mjs`: exit 0, "all blog invariants hold" (posts 171 | cards 171 | sitemap 171 | llms 171 | redirects 361).
- robots.txt declares the sitemap. /sitemap_index.xml 301s to /sitemap.xml.
- GSC: sitemap.xml 0 errors, 0 warnings.
- Location page gate: 16 suburb posts, under the 30 warning line.

## Findings

### 1. High (live): the 46 suburb merge is not published
- Live sitemap.xml has 239 URLs against 193 on disk. Live sitemap.xml, llms.txt and /blog/ still list all 46.
- `https://numnumsbakery.com.au/blog/eggless-cakes-auburn` returns 200 (should 301 to /blog/eggless-cakes-harris-park). All 46 clean URLs are unredirected; the merge redirects are not live. The `.html` and `/` forms 301 back to the old clean URL.
- Merge commit eeec400 (PR #166, 2026-12-24) is later than the live build.
- The only other sitemap difference is cake-delivery-areas-sydney lastmod (live 2026-11-01, disk 2026-12-24).
- Fix: NON-CODE: publish the latest main deploy in Netlify. Then run `python3 seo-baseline/2026-12-24/merge_round3.py check` and curl the 46 clean URLs for a single 301. GSC will read 193 on its next fetch.

### 2. Medium (disk and live): lastmod understates real changes
- Visible body text (nav, header, footer, script removed) compared between each page's lastmod date and HEAD: 116 URLs changed by 100+ words or 10%+. That is 111 posts plus /, /order, /indian-sweet, /locations, /blog/.
- Static: sitemap.xml lastmod for / (2026-05-20, 693 words changed), /order (05-20, 1,137), /locations (05-20, 101), /indian-sweet (05-25, 1,497), /blog/ (05-20, 6,987). All were last committed 22 or 24 Dec. /about changed only 32 words.
- Posts mostly carry the 22 Dec egg-wording and nut-safety edits without a bump. JSON-LD dateModified was not bumped on most either.
- Some counts include reworked related-link blocks, so treat those near 100 words as borderline.
- Fix: in `sitemap.xml` set lastmod for the URLs below to the date of the real edit (2026-12-22 or 2026-12-24, from `git log -1 --format=%cs -- <file>` on a full clone), and set the same value in each post's JSON-LD `dateModified`. Do not bump untouched pages.

### 3. Low: JSON-LD dateModified newer than sitemap lastmod (4 posts)
- halal-friendly-cakes-eggless-sydney (05-20 vs 09-24), dairy-free-vs-eggless-cakes (06-03 vs 09-17), eggless-chocolate-cake-sydney (06-10 vs 10-15), eggless-cakes-eid-milad-un-nabi-sydney (08-02 vs 09-02).
- Fix: covered by finding 2; lastmod in `sitemap.xml` must not be older than dateModified.

### 4. Low: old sitemap_index.xml still submitted in Search Console
- GSC lists `https://numnumsbakery.com.au/sitemap_index.xml` (submitted 2025-10-10, 3 warnings). It only 301s to sitemap.xml.
- Fix: NON-CODE: remove that entry in Search Console > Sitemaps.

### 5. Low (disk and live): /review/ is indexable and undeclared
- `review/index.html` returns 200, has no robots meta and no canonical, and is not in the sitemap.
- Fix: add `robots: { index: false }` to the metadata in the reviews-app layout and re-export `review/`.

### 6. Info: sitemap.xml layout is untidy
- Post entries sit above the static entries under empty comment headers with blank runs. No effect on parsing.
- Fix: optional; group entries under their comments.

### 7. Info: suburb page uniqueness (for any future additions)
- Share of 5-word sequences not found on the other 15 suburb posts is under 60% on 11 of 16: quakers-hill 24, norwest 31, baulkham-hills 42, mays-hill 45, doonside 51, rhodes 52, winston-hills 52, plumpton 54, kenthurst 57, lidcombe 57, wentworthville 58. The 60% rule only applies from 30 pages.
- Fix: none now. No new suburb posts (already in the blog skill).

## Changed since 2026-12-01 (97/100)
- Disk: 226 URLs to 193 (46 suburbs merged, other posts retired, 16 shop URLs added). Posts 221 to 171.
- /shop and 15 cake pages are now indexable and in the sitemap (closes last month's finding 1). CLAUDE.md and context/00-context.md still say /shop is noindex.
- Newest lastmod 2026-11-07 to 2026-12-24.
- verify-blog.mjs passes with no extra npm install.
- New: publish lag, stale lastmod (last month checked format only, not content), GSC legacy submission. /review/ carried over.

## Tool note
`sitemap_discovery.py` returned "Request failed" for every candidate in this sandbox (not a site fault). Live checks used requests/curl.

## Slugs for finding 2 (under /blog/)

are-eggless-cakes-healthy, autumn-cake-sydney, best-cake-sydney, best-dessert-shop-sydney, birthday-cake-north-west-sydney, cake-design-trends-sydney-2026, cake-for-new-job-promotion-sydney, cake-smash-cakes-sydney, celebration-cake-sydney, christening-naming-day-cakes-sydney, corporate-cake-sydney, custom-cake-sydney, dairy-free-vs-eggless-cakes, eggless-birthday-cakes-every-age-sydney, eggless-cake-bakery-harris-park-riverstone-sydney, eggless-cake-bulk-order-sydney, eggless-cake-buttercream-vs-fondant, eggless-cake-cancellation-policy-sydney, eggless-cake-catering-sydney, eggless-cake-delivery-sydney, eggless-cake-design-ideas-sydney, eggless-cake-egg-substitutes, eggless-cake-flavours, eggless-cake-for-birthday, eggless-cake-for-pooja-sydney, eggless-cake-for-pregnancy-sydney, eggless-cake-for-seniors-sydney, eggless-cake-for-toddlers-sydney, eggless-cake-for-vegetarians-sydney, eggless-cake-gifting-guide-sydney, eggless-cake-gluten-free-sydney, eggless-cake-indian-flavours, eggless-cake-ingredient-labels-sydney, eggless-cake-ingredients-sydney, eggless-cake-lactose-intolerance, eggless-cake-office-birthday-sydney, eggless-cake-school-celebration-sydney, eggless-cake-vs-brownies, eggless-cake-vs-cheesecake-sydney, eggless-cake-vs-cupcakes-sydney, eggless-cake-vs-regular-cake, eggless-cake-vs-supermarket-cake, eggless-cake-vs-tart-sydney, eggless-cake-wholesale-sydney, eggless-cakes-baby-shower-sydney, eggless-cakes-bat-mitzvah-sydney, eggless-cakes-baulkham-hills, eggless-cakes-bridal-shower-sydney, eggless-cakes-christmas-sydney, eggless-cakes-dean-park, eggless-cakes-doonside, eggless-cakes-dussehra-sydney, eggless-cakes-easter-sydney, eggless-cakes-eid-milad-un-nabi-sydney, eggless-cakes-eid-sydney, eggless-cakes-eid-ul-adha-sydney, eggless-cakes-engagement-sydney, eggless-cakes-filipino-debut-sydney, eggless-cakes-first-communion-sydney, eggless-cakes-gender-reveal-sydney, eggless-cakes-holi-sydney, eggless-cakes-karwa-chauth-sydney, eggless-cakes-kenthurst, eggless-cakes-lidcombe, eggless-cakes-lunar-new-year-sydney, eggless-cakes-mays-hill, eggless-cakes-mehendi-sydney, eggless-cakes-mothers-day-sydney, eggless-cakes-navratri-sydney, eggless-cakes-new-year-sydney, eggless-cakes-norwest, eggless-cakes-plumpton, eggless-cakes-quakers-hill, eggless-cakes-quinceanera-sydney, eggless-cakes-raksha-bandhan-sydney, eggless-cakes-ramadan-sydney, eggless-cakes-retirement-sydney, eggless-cakes-rhodes, eggless-cakes-schofields, eggless-cakes-strathfield, eggless-cakes-telopea, eggless-cakes-the-ponds, eggless-cakes-valentines-day-sydney, eggless-cakes-wentworthville, eggless-cakes-winston-hills, eggless-cakes-yalda-night-sydney, eggless-chocolate-cake-sydney, eggless-cupcakes-kids-birthday-party-sydney, eggless-red-velvet-cake-sydney, farewell-cake-sydney, first-birthday-cake-sydney, grand-final-party-cake-sydney, halal-friendly-cakes-eggless-sydney, halloween-cake-sydney, hanukkah-cakes-sydney, how-to-choose-cake-sydney, how-to-design-birthday-cake-sydney, how-to-order-cake-sydney, kids-birthday-cake-sydney, luxury-cake-sydney, milestone-birthday-cake-sydney, naked-cake-sydney, natural-ingredients-eggless-cakes, number-cakes-sydney, photo-cake-sydney, reunion-cake-sydney, sensory-friendly-cake-sydney, theme-cakes-sydney, tiered-cakes-sydney, unique-birthday-cake-ideas-sydney, winter-cake-sydney
