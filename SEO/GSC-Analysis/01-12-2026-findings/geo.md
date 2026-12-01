# GEO / AI Search Readiness - numnumsbakery.com.au (2026-12-01)

Score: 78/100. Citability 72, Structural 85, Multi-modal 65, Authority 78, Technical 88.

## AI crawler access (live == disk, identical)
Allowed explicitly: GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, anthropic-ai, CCBot, ChatGPT-User, Google-Extended, Applebot-Extended; `*` Allow /. Blocked: none. RSL: `License: https://rsl.ai/1.0/allow-search-only` in robots.txt and llms.txt. Sitemap declared. llms.txt live 200 and byte-identical to disk (312 lines, 221 blog URLs).

## llms.txt accuracy vs ops/catalog.mjs
Correct: 6 sizes/serves/prices, 15 flavours, hours (HP 11-22, Riverstone 9-18:30), pickup only, no delivery, 2 days notice, 4.6 attributed to Riverstone. No out-of-scope products. The 3 "deliver" hits are the no-delivery line plus 2 post titles that say pickup only.

## Findings
1. HIGH, FACTUAL: llms.txt "Ordering" says "does not currently sell online via a self-serve store... deposit may be requested". The /shop Stripe checkout has been live since 2026-10-13 with a 50% deposit. The text is false. Fix: reword to "Shop cakes can be ordered online at /shop (50% deposit; balance at collection); custom cakes via /order". Do not list /shop as an indexable URL while it stays noindex (open item, after 8 Dec).
2. MEDIUM, FACTUAL: llms.txt "Order Online: /order" label. The site calls it "Custom Cakes". Fix: rename the label.
3. MEDIUM, FACTUAL: llms.txt Pages list omits /cakes (correct, it 301s). Founding year says 2019, while elsewhere says 2017 (open item). Leave until Vaidik rules.
4. MEDIUM, STRUCTURAL (defer to after 8 Dec): only 40/220 posts have a table (18%). Convert size/price and comparison content to tables on the top GSC pages.
5. MEDIUM, FACTUAL-safe: only 4/220 posts show a visible `<time>`. All 220 have JSON-LD dateModified (range 2026-04-06 to 2026-11-07; 21 before 1 June 2026; none before 2026). Fix: render the "Updated <date>" text from dateModified (template change, not structural).
6. LOW, STRUCTURAL: of 220 posts, 80 (36%) open with a 25-70 word paragraph straight after the H1. Remaining ~140 start with a longer or non-answer intro. Rewrite openers to answer-first on priority posts.
7. LOW: entity signals. Wikidata Q140076208 is present in the homepage schema (6 mentions on the live homepage) and in sameAs. There is no YouTube or Reddit link in sameAs or on the pages. The brand-mention data says YouTube is the strongest signal; none is evidenced. Action is off-site: a YouTube channel (shop tour, cake making) plus genuine Reddit presence.
8. INFO: Scan for "we deliver / delivery window / dispatch / halal-certified" matched 7 posts. I read the sample matches and they are negations ("not a halal-certified kitchen", "no need to wait for a delivery window"). I did not read every match. No violations confirmed.

## Citability counts (220 posts, excluding index)
- Question-style H2: 1,528 of 1,836 H2s (83%). 219 of 220 posts have at least one.
- FAQPage schema 220/220; Article 220/220; author 220/220; BreadcrumbList 220/220; sameAs 220/220.
- Bullet or numbered lists: 220/220. Definition-style phrasing ("is a/means"): 214/220.
- Stats or prices in text: 220/220. Explicit source attribution ("according to/source:"): 220 by loose regex, so this is overstated; sources are likely thin.
- Passages of 100-190 words: 196 of 6,748 paragraphs over 20 words (3%). The optimal 134-167 passage length is rare. Median post length is 2,490 words (range 1,369-6,378).
- Image alt text: 201/220.

## Platform scores
Google AIO 80, ChatGPT 78 (Bing Webmaster set up 21 Nov; named in 20/20 own-test answers), Perplexity 74, Bing Copilot 72.

## Top actions
1. Fix llms.txt ordering paragraph (FACTUAL, 10 min).
2. Add visible Updated dates from dateModified (template, 1 hr).
3. After 8 Dec: tables on the top 20 posts; answer-first openers on the ~140 posts that lack one.
4. Off-site: YouTube and Reddit presence.
5. After 8 Dec: decide /shop noindex flip, then add to sitemap and llms.txt.
