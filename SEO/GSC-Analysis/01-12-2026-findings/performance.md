# Performance findings, 2026-12-01

Basis: PSI v5 lab (Lighthouse, mobile, single run each) plus PSI-embedded CrUX field data. Direct CrUX API (queryRecord and queryHistoryRecord) still returns 403 Forbidden (the key is blocked for chromeuxreport.googleapis.com). PSI's embedded field data works.

Mobile lab mean (8 URLs): 81.9 (last month 85, so -3.1). Desktop /: 88.

| URL | Score | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|
| / | 86 | 2.8s | 2.8s | 160ms | 0 |
| /order | 65 | 3.0s | 3.9s | 590ms | 0 |
| /locations | 84 | 2.7s | 3.6s | 140ms | 0.038 |
| /indian-sweet | 88 | 2.7s | 2.7s | 40ms | 0 |
| /about | 74 | 2.8s | 3.6s | 420ms | 0.001 |
| /blog/ | 84 | 2.8s | 3.6s | 140ms | 0.003 |
| /blog/eggless-cake-storage-freshness-guide | 83 | 2.9s | 2.9s | 260ms | 0.003 |
| /blog/best-eggless-cake-shops-sydney-2026 | 91 | 2.8s | 2.8s | 40ms | 0.001 |
| / (desktop) | 88 | 0.3s | 1.0s | 270ms | 0.031 |

Slug note: there is no eggless-cake-storage-guide; the post is eggless-cake-storage-freshness-guide.

## Field (CrUX via PSI, p75, mobile)
- Home URL: LCP 742ms, FCP 700ms, CLS 0.03, TTFB 439ms. All good.
- Origin: LCP 859ms, FCP 803ms, CLS 0, TTFB 510ms. All good.
- /order and /about had no URL-level data; PSI returned the origin figures. INP was not returned by PSI in this run.
- Core Web Vitals pass on the metrics returned (LCP, CLS). INP is unverified.

## Findings
1. MEDIUM, /order lab score 65: LCP 3.9s, TBT 590ms, unused JS about 450ms. Page weight on / is 7.3MB (total-byte-weight score 0.5) versus about 1.1MB on /about. Fix: defer or lazy-load non-critical scripts on /order, trim the inline form JS, and compress or lazy-load the heavy media on /.
2. MEDIUM, /about TBT 420ms and LCP 3.6s (score 74). Forced reflow and a long network dependency chain were flagged. Fix: trace the LCP element, preload it, and cut script chains (GTM, Meta pixel, Tailwind CDN).
3. MEDIUM, sitewide: the Tailwind CDN script (runtime JIT) plus "reduce unused JavaScript" (300-450ms) appears on every URL, and FCP is 2.7-3.0s everywhere. This is the shared floor. Fix: pre-compile CSS (the repo already has `npx tailwindcss -i src/input.css -o style.css`) and link it instead of the CDN. This is the highest-leverage fix, but it touches about 240 pages, so weigh it against the SEO hold until 8 Dec. It is a performance change, not a structural one.
4. LOW, /locations CLS 0.038 (under the 0.1 limit). Reserve space for the map or embed.
5. LOW, the network dependency tree and forced reflow insights fail on every page. Accessibility flags: "no main landmark" on /order and /about, and color-contrast. These are not performance issues, but pass them to the technical team.
6. INFO, field data is far better than lab (LCP 0.7-0.9s versus 2.7-3.9s). The lab runs on throttled slow-4G mobile, so treat the lab score as a regression indicator, not a user experience measure.
7. INFO, CrUX API 403 persists. Fix: in the Cloud project that owns GOOGLE_API_KEY, enable "Chrome UX Report API" and remove the API restrictions that block it. Until then, use PSI-embedded field data.

## Score: 82/100
Lab-based (mobile mean 81.9, single-run variance of a few points). Field metrics are all good, so real-user risk is low. The drop from 85 is within noise, but /order (65) and /about (74) are real outliers.
