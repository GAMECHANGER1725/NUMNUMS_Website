# Google API findings: indexation + CWV (2026-12-01)
Source: Google API (field data), URL Inspection (live index state), 44 URLs. Tier 1 (service account); GSC lag 2-3 days.

Indexation score: 72/100

## Core pages (7)
All "Submitted and indexed". Last crawl: / 2026-12-01, /order 11-25, /indian-sweet 11-24, /locations 11-21, /about 11-21, /blog/ 11-10.
/cakes: still "Submitted and indexed", last crawl 2026-09-19 (unchanged since last month), googleCanonical /cakes vs userCanonical /order (MISMATCH). Live site returns 301 (curl).

## Blog sample (23: 5 named + 18 seed 1201)
17 indexed, 6 "Crawled - currently not indexed" (26%): eggless-cake-for-pregnancy-sydney, eggless-cakes-eid-ul-adha-sydney, eggless-birthday-cakes-every-age-sydney, eggless-cakes-first-communion-sydney, eggless-cake-seasonal-flavours (last crawls Jun-Jul 2026, i.e. not recrawled in 4-5 months). Plus the 5 named priority posts all indexed (tiered-cakes-sydney last crawl 11-01; best-cake-sydney and eggless-cake-vs-regular-cake 11-29 so the merge additions were picked up). Christmas page crawled 11-18 and indexed.
No other canonical mismatches. Mobile usability: API returns VERDICT_UNSPECIFIED for all (deprecated, no data).

## 14 merged URLs (2026-11-12, commit 967f3eb)
Live 301 confirmed by curl (sample). Google still reports ALL 14 as "Crawled - currently not indexed", last crawl 2026-06-12 to 08-13, i.e. before the redirects existed. Google has not recrawled any of them in 19 days, so none are reported as redirects yet. Not a fault; it is a recrawl lag. They are also not in the index, so no duplicate risk.

## Rich results
- /locations: FAIL (ERROR) "Multiple reviews without aggregateRating object" on the Harris Park node (3 reviews). Consistent with the decision to keep AggregateRating on Riverstone only; it blocks review snippets for Harris Park.
- /indian-sweet: verdict FAIL; Product snippets (Laddoos, Gulab Jamun & Rasgulla, Milk Sweets, Peda, Barfi) flag missing review/aggregateRating (WARNING level; I did not find an ERROR in the truncated output I checked).
- / , /order, /about: PASS.

## Sitemaps
- /sitemap.xml: 226 submitted, 0 errors, 0 warnings. Last submitted 2026-10-10 (before the 12 Nov merges removed 14 URLs, so Google's copy may be stale; resubmit).
- /sitemap_index.xml: last submitted 2025-10-10, 226 submitted, 3 warnings. Stale legacy entry.

## CrUX
Origin History query (numnumsbakery.com.au, --origin): 403 Forbidden again (chromeuxreport.googleapis.com). Likely the Chrome UX Report API not enabled for the API key's project (or key restrictions). No field CWV data available. Fall back to PSI lab data if needed.

## Findings
| Sev | Finding | Evidence | Fix |
|---|---|---|---|
| High | CrUX API 403 two months running | queryHistoryRecord 403 | Enable "Chrome UX Report API" in the key's GCP project; check key restrictions |
| High | /cakes still indexed, Google canonical /cakes vs declared /order | last crawl 09-19 | Vaidik: Request indexing on /cakes in GSC (API cannot); after 8 Dec per hold |
| Medium | 26% of sampled posts crawled-not-indexed, crawls 4-5 months old | 6 of 23 | Recrawl lag/quality; review thin or overlapping posts after 8 Dec read |
| Medium | 14 merged URLs not yet recrawled | all last crawl Jun-Aug | Wait, then recheck; resubmit sitemap and optionally request indexing on the 301 sources |
| Medium | Sitemap last submitted 10-10, stale sitemap_index.xml with warnings | Sitemaps API | Resubmit sitemap.xml; delete sitemap_index.xml in GSC |
| Medium | /locations review rich-result ERROR (Harris Park reviews with no aggregateRating) | rich_results | Add aggregateRating from the sourced Harris Park figure (4.2, 666 reviews) or remove the review markup; factual fix, allowed during the hold |
| Low | /indian-sweet product snippet warnings | rich_results | Optional |
