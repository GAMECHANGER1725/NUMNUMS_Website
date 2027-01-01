# Technical SEO findings - numnumsbakery.com.au - 2027-01-01

**Technical score: 84/100** (live crawl + local file analysis + PSI lab API).

Category scores: Crawlability 90, Indexability 92, Security/headers 85, URL/redirects 95, Mobile 85, Core Web Vitals 92 (lab only), Structured data: see schema report (all blocks parse), JS rendering 98, IndexNow 90 (key live; submissions not verified).

**Live is behind main.** Live sitemap/llms.txt match commit 91dde0d (2026-12-24 22:24 AEDT). Later merges (#166, #167) are not published. Each finding says disk or live.

## Passed
- robots.txt live == disk; allows all, declares sitemap.
- Sitemap HEAD: disk list 193/193 = 200 on live; live list 239/239 = 200; no X-Robots-Tag on any; 0 duplicates. Every indexable disk page is in the sitemap except /review/.
- Redirects (disk netlify.toml): 602 rules, 0 duplicate sources, 0 real chains or loops (the `/indian-sweet/` rules look like a loop to a static parser; live gives one 301 then 200), 0 missing targets. 46 suburb-post merges: targets Harris Park (34) and Riverstone (12) exist.
- Internal links (disk HTML + promo.js + llms.txt): 0 to redirected URLs, 0 dead, 0 `.html`, 0 http/www.
- Canonicals: all indexable pages except review/index.html, all self-referencing, 0 multiples.
- hreflang (en-AU + x-default): 0 errors where present. Absent only on /shop, 15 shop cake pages and /review/ (single language, harmless).
- Titles and descriptions: 0 missing, 0 duplicates, 0 descriptions >160.
- H1: 1 on every page except shop/thank-you.html (0, noindex).
- Viewport on all 206 HTML files, no zoom lock. 0 images without alt. 0 JSON-LD parse errors.
- Single-quoted `style=`/`on*=` attributes (HTML, JS, MJS, TSX): **0**.
- Live headers: HSTS preload, CSP, XFO, nosniff, Referrer-Policy, Permissions-Policy. Live CSP equals netlify.toml.
- http to https, https www to apex, .html and trailing slash: one 301 each. /cakes 301 to /order. Bogus URL 404.
- IndexNow key file live and matches disk.
- JS rendering: content is server HTML (static pages; /shop is a static export).
- PSI mobile lab (live): `/` perf 100, LCP 1.1s, CLS 0, TBT 0; `/order` 100, 1.2s, 0, 30ms; `/shop` 100, 0.9s, 0.003, 0; SEO 100 on all. CrUX field data: none (URL and origin), so INP is unmeasured.

## Findings

### 1. HIGH - 46 merged suburb posts and other 24 Dec work are not live (live)
- All 46 `/blog/eggless-cakes-<suburb>` redirect sources return 200 live; live sitemap has 239 URLs, disk 193.
- Live /blog/cake-delivery-areas-sydney still has the title "Cake Delivery Areas in Sydney" (disk: "Cake Pickup Areas..."), for a pickup-only business.
- Fix: NON-CODE: Vaidik publishes the latest main build in Netlify, then re-HEAD the 46 URLs and run `node indexnow.mjs` on them and the two shop pages.

### 2. HIGH - promo.js and style.css are cached immutable for 1 year with unversioned URLs (disk + live)
- netlify.toml `/*.js` and `/*.css` blocks send `public, max-age=31536000, immutable`; live headers confirm on /promo.js and /style.css. No page uses `?v=`.
- The `/style.css` rule (max-age=86400, must-revalidate) is overridden by `/*.css`.
- Effect: returning visitors keep old cart-pill/popup logic and old CSS after a publish; new blog classes can render unstyled.
- Fix: netlify.toml: delete the `/*.css` block (or move it so it cannot match /style.css) and replace `/*.js` with an explicit `/promo.js` rule of `public, max-age=0, must-revalidate`. Check `/shop/_next/*` keeps long caching (hashed names), adding its own rule if needed. Browsers that already cached the files need a versioned URL once: `/promo.js?v=2`, `/style.css?v=2`.

### 3. MEDIUM - every image under /brand_assets/ is `noindex` (disk + live)
- netlify.toml:3741-3745 sends `X-Robots-Tag: noindex, nofollow` on `/brand_assets/*`; confirmed live on hero-poster.webp and og-home.jpg.
- 397 `<img>`/og:image references in root, blog and shop HTML point there (337 are `../brand_assets/` img srcs), including logo and og images on 15 root/blog pages.
- Effect: these photos cannot appear in Google Images; logo/schema images may be ignored.
- Fix: netlify.toml: remove the X-Robots-Tag line from the `/brand_assets/*` block (keep Cache-Control). If the brand-guide HTML or .md files there must stay hidden, add `for = "/brand_assets/*.html"` and `"/brand_assets/*.md"` noindex blocks.

### 4. MEDIUM - /order accessibility 84 on mobile (live PSI)
- Fails: aria-required-children, aria-valid-attr-value, color-contrast, heading-order, landmark-one-main, label-content-name-mismatch. Color contrast also fails on `/`, `/shop` and a blog post.
- Fix: order.html: wrap content in `<main>`; fix the ARIA roles/ids on the custom dropdowns; correct heading levels; make aria-labels contain the visible text; darken the low-contrast text. Re-run `node scripts/build-inline-css.mjs`.

### 5. LOW - 3 posts still load the Tailwind CDN (disk)
- blog/eggless-cake-for-pooja-sydney.html, blog/luxury-cake-sydney.html, blog/naked-cake-sydney.html.
- Fix: replace the CDN script with `<link rel="stylesheet" href="/style.css">` and rebuild style.css. Then `https://cdn.tailwindcss.com` can leave the CSP.

### 6. LOW - blog LCP 2.7-2.8s in lab (live, 1 post sampled)
- blog/eggless-chocolate-cake-sydney: perf 87-92; LCP element is a body paragraph; render delay 371ms; /style.css is render-blocking (150ms).
- Fix: inline the compiled CSS for blog posts (extend scripts/build-inline-css.mjs) or leave; field data is absent.

### 7. LOW - /review/ is indexable by default with no canonical (disk + live)
- 200, no robots meta, no X-Robots-Tag, no canonical, not in sitemap, 0 internal links.
- Fix: reviews-app layout metadata `robots: { index: false }`, rebuild review/.

### 8. LOW - 36 blog posts have only 1 internal link source (disk)
- e.g. blog/autumn-cake-sydney.html, blog/halloween-cake-sydney.html, blog/eggless-cupcakes-sydney.html.
- Fix: add 1-2 related-post links to each from topically close posts.

### 9. LOW - one title over 60 characters (disk)
- blog/eggless-chocolate-cake-sydney.html (66). Fix: shorten the `<title>`, e.g. drop "Rich, Moist & ".

### 10. LOW - CSP looseness (disk + live)
- `script-src 'unsafe-inline'`, no `frame-ancestors` or `object-src`.
- Fix: netlify.toml `/*` CSP: add `frame-ancestors 'self'; object-src 'none';`.

### 11. LOW - http://www takes two hops (live)
- http://www -> https://www -> https://apex, despite the netlify.toml rule.
- Fix: NON-CODE: none needed (Netlify forces HTTPS first; HSTS preload covers browsers).

### 12. LOW - repo internals served publicly (live)
- /CLAUDE.md, /context/00-context.md, /package.json, /verify-blog.mjs return 200 (with noindex). Already an open item for the owner.
- Fix: netlify.toml forced 404 rules for `/context/*`, `/CLAUDE.md` and the other root .md/.mjs/.json files that pages do not fetch.

## Changed since 2026-12-01
- Score 90 -> 84, mostly from checks not run last month (cache headers, image noindex, PSI) and the publish lag.
- Fixed: YouTube now allowed in frame-src (was High). locations.html title no longer over length.
- Unchanged: Tailwind CDN on the same 3 posts; CSP looseness; one long title; /review/ indexability.
- Changed: sitemap 226 -> 193 on disk (suburb merges); redirects 553 -> 602.
- /shop is now `index, follow` and in the sitemap (live and disk). The audit brief and context/00-context.md still say noindex; verify-blog.mjs (~line 704-733) now enforces indexable, so treated as intended.

## Notes
- `claude-seo` CLI is not installed. sitemap_discovery.py was run directly and returned "robots.txt could not be fetched safely" (its pinned-DNS fetch fails behind the sandbox proxy), so sitemap results come from curl/urllib.
- Commit af9903d (22 Dec) sets Riverstone 4.5 (95) and Harris Park 4.2 (682); the audit brief's 4.6 (88)/666 looks stale. Confirm before any "fix".
- Not checked: mobile touch-target sizes, field INP, live HEAD of non-blog redirect sources.
