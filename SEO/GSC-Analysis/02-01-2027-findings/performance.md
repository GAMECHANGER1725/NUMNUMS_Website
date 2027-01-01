# Performance findings, 2027-01-01

**Score: 85/100** (was 82). Basis: API. PSI v5 lab, Lighthouse 13.9.0, live production, plus local file analysis for causes. No field data, so Core Web Vitals pass/fail on real users is **unknown** (INP not measured at all). Main pages are at 99-100; blog posts, a large share of search clicks, miss lab LCP and some miss CLS.

## Lab results (mobile unless stated)

| URL | Score | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|
| / (3 runs) | 100/100/100 | 1.0-1.1s | 0 | 0-0.002 | 1.0-1.4s |
| /order (3 runs) | 100/100/100 | 1.0-1.1s | 0-7ms | 0-0.015 | 1.1s |
| /about | 100 | 0.9s | 0 | 0 | 0.9s |
| /indian-sweet | 100 | 1.1s | 0 | 0 | 1.1s |
| /locations | 100 | 0.9s | 0 | 0.001 | 1.6s |
| /shop | 100 | 0.9s | 33ms | 0.002 | 1.3s |
| /blog/ (2) | 87/88 | 2.8s | 202-224ms | 0.049 | 2.8s |
| cake-serving-size-guide-sydney (2) | 92/93 | 1.1-2.7s | 48-320ms | 0.005 | 1.3-2.7s |
| eggless-cake-storage-freshness-guide (2) | 80/87 | 2.7-2.8s | 142-304ms | **0.114** | 2.7-2.8s |
| cake-price-guide-sydney (2) | 87/84 | 1.1-2.7s | 174-354ms | **0.136-0.139** | 1.2-2.7s |
| eggless-cake-vs-regular-cake | 90 | 2.7s | 62ms | 0.094 | 2.7s |
| best-eggless-cake-shops-sydney-2026 | 88 | 2.8s | 196ms | 0.033 | 2.8s |
| luxury-cake-sydney (Tailwind CDN) | 70 | **4.9s** | 364ms | 0.024 | 3.2s |
| / desktop (2) | 100/100 | 0.3s | 0 | 0.001-0.004 | 0.6s |

The three "high-traffic" posts are the top three blog URLs by GSC clicks, last 28 days (32, 28, 18).

## Field data
- PSI returned no `loadingExperience` or `originLoadingExperience` metrics in any of 23 runs. Last month it returned origin LCP 859ms, CLS 0.
- Direct CrUX API (`queryRecord` and `queryHistoryRecord`): **403 Forbidden** again, so "no CrUX record" and "dropped below the traffic threshold" cannot be told apart.

## Passed
- `/` and `/order` hold 100 mobile (same as 2026-12-15). `/shop` 100. `/about`, `/indian-sweet`, `/locations` 100. No regression on main pages.
- TTFB subpart 20-70ms on all pages analysed.
- Desktop `/` 100.
- Blog images: 1,039 of 1,042 `<img>` tags have width and height.
- YouTube iframes: all 47 files with one also have `loading="lazy"`.

## Findings

### 1. High: blog article body shifts when web fonts arrive (CLS over 0.1)
- Evidence: CLS 0.114 (storage guide, both runs), 0.136/0.139 (price guide), 0.094 (vs-regular). Lighthouse `cls-culprits-insight`: `body > article` moves, cause "Web font loaded" (Jost and Cormorant woff2 from fonts.gstatic.com). On `/blog/` the shifting node is the hero `h1 > em`. Last month the storage guide was 0.003.
- Cause: 172/172 files in `blog/` name `'Jost Fallback'` but 0 define any fallback `@font-face`, and `style.css` has none. Fonts load async from Google (`media="print" onload`, e.g. `blog/cake-price-guide-sydney.html:43`). `.font-display` (line 51) and `.article-body p` (line 74) have no metric-matched fallback. The main pages do (`index.html:65-70`). What changed since last month was not isolated (commits 9ac2adb and 1b30206, 22 Dec, changed blog fonts).
- Fix: in all `blog/*.html`, replace the Google Fonts links with the preloads and `@font-face` block from `index.html:59-70`, and use `'Cormorant Garamond','Cormorant Fallback',serif` and `'Jost','Jost Fallback',sans-serif` everywhere. Self-hosted Jost is 300-500, so the 600/700 blog styles will render at 500 (matches the brand ceiling). Self-hosted files are latin only: check for symbol characters. Update `skills/blog-write/SKILL.md` so new posts follow. Styling change only, no content or URL change.

### 2. High: analytics load eagerly on every blog page (TBT, LCP)
- Evidence: TBT up to 354ms. Long tasks: Meta `signals/config` 161-255ms, gtag 79-106ms, fbevents 84-86ms, GTM 66-73ms. About 227KB unused JS per post. Third-party scripts are most of the 700-750KB page weight.
- Cause: 172/172 blog files load GTM (head line 4-9), `gtag/js?id=G-WFVK3VJ6F6` (line 12) and `fbevents.js` immediately. The 14 Dec speed pass deferred these on main pages and the shop only.
- Fix: copy the "first interaction or ~5s after load" loader used in `index.html` into all `blog/*.html`. Same trade-off already accepted for main pages: bounced visits go uncounted, and blog GA4 numbers will not be comparable across the change.

### 3. Medium: blog render delay from CSS and fonts (LCP 2.7-2.8s, over 2.5s)
- Evidence: FCP = LCP about 2.7-2.8s on most post runs, against about 1.0s on main pages. `style.css` is render-blocking (150-180ms wasted). LCP element is text, element render delay 140-500ms.
- Fix: inline the CSS as `scripts/build-inline-css.mjs` does for the 7 main pages (extend it to blog). Fixes 1 and 2 should be done first and re-measured.

### 4. Medium: three posts still run the Tailwind CDN JIT
- Files: `blog/luxury-cake-sydney.html`, `blog/naked-cake-sydney.html`, `blog/eggless-cake-for-pooja-sydney.html`.
- Evidence: luxury: score 70, LCP 4.9s, TBT 364ms, 127KB `cdn.tailwindcss.com/3.4.17` script (single run; the other two not measured).
- Fix: remove the CDN script and inline config, link `/style.css` (or inline it), then check layout.

### 5. Medium: hero videos are 4K
- Evidence: `ffprobe`: `Hero_Section.webm` VP9 3840x2160, 1.90MB; `Hero_Section_compressed.mp4` H.264 3840x2160, 3.27MB. Desktop `/` transferred **both** in both runs (total 6.6MB; 206 responses). Why both are fetched was not established; it may be a headless-Chrome artifact.
- Fix: re-encode both to 1920x1080 (`ffmpeg -vf scale=1920:-2`), then check desktop DevTools for the double fetch. Poster is unaffected. No score change expected; it is a bandwidth saving.

### 6. Medium: review photos on `/` are downloaded up front, oversized
- Evidence: mobile `/` fetches about 730KB of 1.34MB from `brand_assets/review_photos/`: `Nilesh_Mango.jpg` 279KB, `Sivasankar_Racing.png` 175KB, `Vijit_Marble.jpeg` 166KB, `Surbhi_Jungle.png` 63KB, `Naina_Designer.png` 47KB.
- Cause: inline `style="background-image:url(...)"` on `.ts-thumb-btn` (`index.html:1392, 1426, 1494` and siblings); CSS backgrounds cannot lazy-load.
- Fix: make WebP thumbnails about 600px wide and use those in `background-image` (or `<img loading="lazy">`); keep the originals in `data-src` for the lightbox.

### 7. Low: oversized images
- `cake_photos/Baby Shower/Baby_Shower_4.jpg` 163KB (148KB saveable, `index.html:1191`); `cake_photos/Kids Cakes/Pink_1.webp` 75KB (68KB, `index.html:1169`). Total mobile saving on `/` reported as 235KB, desktop 492KB (includes item 6).
- `brand_assets/num_nums_HPphoto.jpeg` on `about.html:317`: 50KB saveable.
- Fix: resize to display size, WebP, add `width`/`height`.

### 8. Low: unused Material Symbols stylesheet
- Evidence: 163 blog files request the Material Symbols Google Fonts CSS; 0 of 172 use a `material-symbols` class.
- Fix: delete both lines (e.g. `blog/cake-price-guide-sydney.html:45-46`).

### 9. Low: forced reflow on `/order` and `/blog/`
- 91ms on `/order`, 36ms on `/blog/`. Score unaffected. Fix only if `/order` TBT rises: batch layout reads before writes in the inline script.

### 10. Low: no field data and CrUX API 403
- NON-CODE: enable "Chrome UX Report API" for the Cloud project that owns `GOOGLE_API_KEY` and add it to the key's API restrictions. Also check the CWV report in Search Console, and Netlify's Real User Monitoring dashboard (live pages carry the `netlify-rum-container` script with a CWV token), which may already hold field data.

## Publish lag
- Live `/blog/` (709KB, 217 unique post links) differs from disk `blog/index.html` (571KB, 171): production does not have the latest index, so `/blog/` numbers are for the older build. The price-guide and storage posts match disk apart from the injected Netlify RUM script, so findings 1-4 apply to live and disk alike.

## Changed since 2026-12-01
- `/` 86 to 100, `/order` 65 to 100, `/about` 74 to 100, `/indian-sweet` 88 to 100, `/locations` 84 to 100, desktop `/` 88 to 100: last month's findings 1, 2, 4 are resolved. Its finding 3 (Tailwind CDN) is resolved except 3 posts.
- `/blog/` 84 to 87/88 (CLS 0.003 to 0.049). Storage guide 83 to 80/87 (CLS 0.003 to 0.114: **regression**).
- Field data present last month, absent now.
- CrUX 403 unchanged.

## Structured findings
```json
{"category":"performance","score":85,"basis":"PSI v5 lab + local files; no field data",
 "findings":[
 {"id":1,"severity":"High","title":"Blog CLS from web font swap","files":"blog/*.html"},
 {"id":2,"severity":"High","title":"Eager analytics on blog","files":"blog/*.html"},
 {"id":3,"severity":"Medium","title":"Blog LCP render delay","files":"blog/*.html, scripts/build-inline-css.mjs"},
 {"id":4,"severity":"Medium","title":"Tailwind CDN on 3 posts","files":"blog/luxury-cake-sydney.html, naked-cake-sydney.html, eggless-cake-for-pooja-sydney.html"},
 {"id":5,"severity":"Medium","title":"4K hero videos","files":"Hero_Section.webm, Hero_Section_compressed.mp4"},
 {"id":6,"severity":"Medium","title":"Eager oversized review photos","files":"index.html, brand_assets/review_photos/"},
 {"id":7,"severity":"Low","title":"Oversized images","files":"index.html, about.html"},
 {"id":8,"severity":"Low","title":"Unused Material Symbols CSS","files":"blog/*.html"},
 {"id":9,"severity":"Low","title":"Forced reflow","files":"order.html, blog/index.html"},
 {"id":10,"severity":"Low","title":"No CrUX data / API 403","files":"NON-CODE"}
]}
```
