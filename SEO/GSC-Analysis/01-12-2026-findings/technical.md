# Technical SEO findings - numnumsbakery.com.au - 2026-12-01 (partial, stopped on coordinator request)

Technical score: 90/100. No repo file other than this report was edited.

## Passed (programmatic, all files)
- robots.txt live == disk. Allows all crawlers and declares the sitemap. Sitemap live == disk.
- Sitemap: 226 unique URLs (5 core pages, blog index, 220 posts; 221 posts on disk, with blog/index.html the 221st file). HEAD on all 226 live: 226 x 200, 0 redirects.
- Redirects: 553 rules in netlify.toml, no duplicate sources, 0 chains, 0 self-loops, 0 missing targets, none of the splat rules (/cakes/*, /portfolio/*, /portfolio_group/*, /category/*) caught by another rule.
- Internal links across 228 pages plus promo.js: 0 to /cakes, 0 to redirected URLs, 0 dead, 0 `.html` hrefs, 0 http:// links.
- Canonicals: 228 of 228 present, https, no `.html`. Only blog/index.html differs, with a trailing slash (/blog/). It is consistent with the sitemap.
- Viewport present on all 228. Titles, meta descriptions and og:title present on all. No page has more than one H1 or none. No duplicate titles. JSON-LD present on all and every block parses.
- Hreflang: en-AU plus x-default, self-referencing, matches the canonical on 228 of 228. No errors.
- Single-quoted `style='` or `on*='` attributes: 0 matches (all repo HTML excluding node_modules). The CRITICAL rule is clean.
- noindex: terms.html and privacy-policy.html only (intended, and absent from the sitemap). /shop and /shop/* send X-Robots-Tag: noindex, nofollow (intended).
- Live security headers on `/`: HSTS (1y, includeSubDomains, preload), CSP, X-Frame-Options SAMEORIGIN, X-Content-Type-Options nosniff, Referrer-Policy, Permissions-Policy.
- http to https and www to apex are one-hop 301s. `/index.html`, `/about.html` and `/about/` each give one 301 to the clean URL. /cakes gives a 301 to /order. A bogus URL returns a real 404. Internal docs (.md, /plans, ...) return 404 with noindex.

## Findings
1. HIGH, FACTUAL. The CSP blocks the YouTube embeds on 76 blog posts.
   - Evidence: netlify.toml:3498 (the /* header) has frame-src limited to accounts.google.com, js.stripe.com, hooks.stripe.com, interfaces.zapier.com, www.google.com and www.googletagmanager.com. 76 posts embed `<iframe src="https://www.youtube.com/embed/...">`, e.g. blog/autumn-cake-sydney.html:686. The live header on /blog/autumn-cake-sydney confirms the same frame-src.
   - Result: the browser refuses the frame, so users see a blank box inside each post. I did not test it in a browser, so this is inferred from the header and the markup.
   - Fix: add `https://www.youtube.com https://www.youtube-nocookie.com` to frame-src. Alternatively remove the embeds and keep the plain link.
2. MEDIUM, FACTUAL. Three pages still load the Tailwind CDN at runtime.
   - Evidence: blog/eggless-cake-for-pooja-sydney.html, blog/luxury-cake-sydney.html, blog/naked-cake-sydney.html. The script has no SRI.
   - Fix: swap to the compiled /style.css, as on index.html and blog/index.html. This removes the render-blocking script and the CSP dependency.
3. LOW, FACTUAL. The CSP is script-src 'unsafe-inline' with no frame-ancestors. It also does not allow `https://www.googletagmanager.com` or `https://stats.g.doubleclick.net` in connect-src.
   - Fix: add frame-ancestors 'self' (XFO already covers this). Check the GTM and GA4 network calls in DevTools before touching connect-src. This last point is not verified.
4. LOW, STRUCTURAL (retitle, so defer to after 8 Dec). Two titles are longer than 65 characters.
   - Evidence: locations.html (68), blog/eggless-chocolate-cake-sydney.html (70).
5. LOW, FACTUAL (informational). /blog gives a 301 to /blog/, which is the only trailing-slash canonical. 0 internal links use /blog, so there is no wasted hop. No action needed.
6. LOW, informational. /review/ returns 200 with no X-Robots-Tag, is not in the sitemap, and its meta robots is unchecked (`noindex, follow` printed only for shop/index.html). Decide whether it should be indexed.

## Not checked
- The sitemap_discovery.py helper was not run. I checked the sitemap manually instead.
- Core Web Vitals, JS rendering and IndexNow were not checked.
- Image alt text and image sizes were not checked.
- Sitemap lastmod accuracy was not checked.
- Mobile touch targets were not checked.
- Redirect chains were checked statically only. I did not curl the 553 sources live.
- Live headers were sampled on a few URLs, not all.
- Whether the 76 YouTube embeds are actually blocked was not tested in a browser.
