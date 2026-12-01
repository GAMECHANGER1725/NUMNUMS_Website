# Sitemap integrity audit, 2026-12-01

Score: 97/100

| Check | Result |
| --- | --- |
| sitemap.xml well-formed | PASS |
| URL count | 226 (221 blog posts + blog index + 4 static); no duplicates |
| Every loc maps to a file on disk | PASS (0 missing) |
| Loc is a netlify.toml redirect source | PASS (only /indian-sweet/ and /indian-sweet.html are sources; the sitemap uses the canonical /indian-sweet) |
| noindex pages in sitemap | PASS (0) |
| Indexable pages on disk missing from sitemap | 1: review/index.html (Low/Info) |
| lastmod | All valid W3C dates, 2026-05-20 to 2026-11-07, 65 distinct values, not all identical. PASS |
| priority/changefreq | None present. PASS |
| Blog posts in llms.txt Blog Posts section | 221/221 PASS |
| llms.txt site links resolve | PASS (0 broken) |
| Live sitemap.xml vs disk | HTTP 200, loc set identical |
| node verify-blog.mjs | PASS: "all blog invariants hold" (needed npm install --no-save stripe @supabase/supabase-js; the one tracked file it changed, node_modules/.package-lock.json, was restored) |

## Findings
1. Info: /shop is noindex and absent from the sitemap and llms.txt. This is a known owner decision, pending after the 8 Dec read. Fix when approved: remove noindex in shop-app/app/layout.tsx, add https://numnumsbakery.com.au/shop to sitemap.xml and llms.txt.
2. Low: review/index.html (the review form export) is indexable but not in the sitemap. Intentional exclusion is likely. Fix: add `<meta name="robots" content="noindex">` in reviews-app so the intent is explicit, or leave it.
3. Info: the newest lastmod is 2026-11-07, so the sitemap has not been touched since the blog routine went idle. This is expected.
