# Google API findings: indexation, sitemaps, CrUX (2027-01-01 run)
Source: Google API (URL Inspection = live index state, 82 URLs; Sitemaps API; CrUX History API), curl for live. Tier 2 credentials. GSC lag 2-3 days (click data 2026-12-04 to 12-29).

**Indexation score: 70/100** (basis: API). Core pages and top posts are indexed with matching canonicals; marked down for the unpublished merge, /cakes, 5 stuck posts, /indian-sweet schema error, no field CWV.

## Core pages and top posts
"Indexed" = Submitted and indexed, verdict PASS, Google canonical = declared unless noted.

| URL | Coverage | Last crawl | Rich results |
|---|---|---|---|
| / | Indexed | 2027-01-01 | PASS (review snippets) |
| /order | Indexed | 2027-01-01 | PASS (breadcrumbs) |
| /about | Indexed | 12-16 | PASS |
| /indian-sweet | Indexed | 12-17 | **FAIL** (merchant listings) |
| /locations | Indexed | 12-26 | PASS (was FAIL) |
| /blog/ | Indexed | 12-11 | PASS |
| /cakes | Indexed; Google canonical /cakes, declared /order | **09-19** | PASS, product warnings (old page) |
| /blog/eggless-cakes-harris-park | Indexed | 12-31 | PASS |
| /blog/eggless-cakes-riverstone | Indexed | 12-26 | PASS |
| /blog/cake-serving-size-guide-sydney (32 clicks) | Indexed | 2027-01-01 | PASS |
| /blog/eggless-cake-storage-freshness-guide (28) | Indexed | 12-16 | PASS |
| /blog/cake-price-guide-sydney (18) | Indexed | 12-20 | PASS |
| /blog/best-eggless-cake-shops-sydney-2026 (11) | Indexed | 12-29 | PASS |
| /blog/eggless-cake-vs-regular-cake (10) | Indexed | 12-22 | PASS |

Also indexed: christmas (12-15), schofields (12-20), cake-delivery-areas (12-08).

## 46 suburb URLs merged 24 Dec (commit eeec400): NOT LIVE
All 46 return **200** on production (curl), not 301. Google's state, treating them as ordinary pages:
- 21 Submitted and indexed
- 22 Crawled - currently not indexed
- 3 Discovered - currently not indexed (clyde, rydalmere, westmead)

Samples: parramatta crawled-not-indexed (10-31); epping crawled-not-indexed (07-13); villawood indexed (12-30, 49 impressions, 0 clicks). None of the 46 had a click in the 28-day page data.

## 14 URLs merged 12 Nov: resolved
All 14 return 301 live. Google: 12 "URL is unknown to Google", 1 "Page with redirect" (eggless-cake-recipe-vs-bakery-sydney, 12-22, canonical = eggless-cake-vs-regular-cake), 1 still "Crawled - currently not indexed" from a pre-redirect crawl (eggless-cakes-fathers-day-sydney, 06-21). None indexed.

## Sitemaps
| Sitemap | Last submitted | URLs | Errors / warnings |
|---|---|---|---|
| /sitemap.xml | 2026-10-10 | 239 | 0 / 0 |
| /sitemap_index.xml | 2025-10-10 | 239 | 0 / 3 |

Live sitemap.xml has 239 `<loc>`; disk has 193.

## CrUX
`crux_history.py --origin` (all form factors and PHONE): **403** again. Direct `records:queryRecord` also 403, `PERMISSION_DENIED`, reason `ACCESS_DENIED`, service `chromeuxreport.googleapis.com`. No field CWV data from this route; this says nothing about whether CrUX has data for the origin.

## Passed
- All 7 core pages except /cakes: indexed, canonicals match.
- Both shop pages and top 5 posts: indexed, no rich-result errors.
- /locations review rich-result ERROR from last month is gone.
- / crawled the day of this run.
- November merges have dropped out of the index.
- sitemap.xml: 0 errors, 0 warnings; robots.txt points to it; disk sitemap has lastmod on all 193.

## Findings

### 1. HIGH: the 24 Dec suburb merge is on main but not published
- Evidence: 46/46 retired URLs return 200 (e.g. https://numnumsbakery.com.au/blog/eggless-cakes-parramatta; `cache-status: fwd=miss`, so not a stale edge copy). Live sitemap.xml is byte-identical to commit 91dde0de (24 Dec 22:24, before merge eeec400 at 22:55) and still lists all 46. 16 commits follow 91dde0de on main.
- Effect: the merge has had no effect on Google; 25 of the 46 remain unindexed thin pages and the shop pages have not received the redirects.
- Fix: NON-CODE: Vaidik publishes the current main build in Netlify, then spot-check one retired URL returns 301 and live sitemap has 193 URLs. No repo change needed (netlify.toml on disk already has the redirects).

### 2. HIGH: CrUX API 403, third month running
- Evidence: above.
- Fix: NON-CODE: in the Google Cloud project that owns GOOGLE_API_KEY, enable "Chrome UX Report API" and add it to the key's API restrictions.

### 3. HIGH: /cakes still indexed in place of the redirect
- Evidence: last crawl 2026-09-19, Google canonical /cakes vs declared /order; live 301 to /order is correct. 16 clicks, 1,418 impressions in 28 days, against 9 / 1,293 for /order.
- Fix: NON-CODE: GSC URL Inspection on https://numnumsbakery.com.au/cakes, "Request indexing". The 8 Dec hold has passed.

### 4. MEDIUM: sitemap not resubmitted since 10 Oct; legacy sitemap_index.xml still registered
- Evidence: table above; /sitemap_index.xml now returns 301 live.
- Fix: NON-CODE: after finding 1, resubmit sitemap.xml in GSC and remove sitemap_index.xml.

### 5. MEDIUM: 5 posts stuck "Crawled - currently not indexed", crawls unchanged since June-July
- Evidence and inbound links on disk (excluding blog/index.html), all in sitemap:
  - eggless-cake-for-pregnancy-sydney (07-13): 1 (blog/eggless-cakes-lidcombe.html, itself being retired, so 0 after publish)
  - eggless-cakes-first-communion-sydney (07-22): 1 (blog/eggless-cakes-bat-mitzvah-sydney.html)
  - eggless-cakes-eid-ul-adha-sydney (07-13): 3
  - eggless-birthday-cakes-every-age-sydney (06-04): 3
  - eggless-cake-seasonal-flavours (07-13): 5
- Fix: first confirm the lidcombe link on disk points where intended after the merge; add contextual links to blog/eggless-cake-for-pregnancy-sydney.html from blog/eggless-cake-for-egg-allergy.html and blog/are-eggless-cakes-healthy.html, and to the first-communion post from blog/eggless-birthday-cakes-every-age-sydney.html or best-cake-sydney.html. Or merge/301 them if the content audit finds them thin.

### 6. MEDIUM: /indian-sweet merchant listing ERROR
- Evidence: 6 Product items, `Missing field "image"` (ERROR); also missing review, aggregateRating, shippingDetails, return policy (WARNING). Markup is the ItemList at indian-sweet.html:508 onwards; the Product nodes have offers but no image. Live page has the same 6.
- Fix: indian-sweet.html, add `"image"` to each of the 6 Product nodes using a real photo of that sweet. If no real photos exist, replace the Product/Offer nodes with plain ListItem names. Do not add ratings or shipping details to clear the warnings.

## Changed vs 2026-12-01
- Score 72 -> 70.
- Fixed: /locations rich-result ERROR; 14 November merges out of the index (were all "Crawled - not indexed").
- New: 24 Dec merge unpublished; /indian-sweet now reports a merchant-listing ERROR (previously warnings only found).
- Unchanged: CrUX 403; /cakes (same 09-19 crawl); sitemap submit date; the 5 unindexed posts.
- GSC sitemap submitted count 226 -> 239 (matches the current live file).

## Note on disk state
Partway through this run the working tree gained uncommitted edits (181 files, timestamps about 20:40-20:44 UTC), not made by this analysis. "Disk" statements above (line numbers, inbound links, sitemap count) were read while those edits may have been in progress; re-check them before applying fixes. Live and Google API results are unaffected.
