#!/usr/bin/env node
// Verifies every blog invariant that has silently broken in the past.
// Run before committing a batch and after resolving a blog-drafts -> main merge.
//   node verify-blog.mjs          # report + exit 1 on failure
//
// Why this exists: these checks used to live as greps scattered through
// HOW-TO-ADD-BLOG-POSTS.md. Two 5am runs skipped them, published .html URLs
// against clean-URL canonicals, and double-listed 5 posts in llms.txt.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const SITE = 'https://numnumsbakery.com.au';
const read = (f) => readFileSync(join(ROOT, f), 'utf8');

const failures = [];
const notes = [];
const fail = (msg) => failures.push(msg);

const sorted = (s) => [...s].sort();
const dupes = (arr) => {
  const seen = new Set(), dup = new Set();
  for (const x of arr) (seen.has(x) ? dup : seen).add(x);
  return sorted(dup);
};
const missing = (a, b) => sorted(a).filter((x) => !b.has(x));

// ---------- 1. Source of truth: post files on disk ----------
const posts = readdirSync(join(ROOT, 'blog'))
  .filter((f) => f.endsWith('.html') && f !== 'index.html')
  .map((f) => f.replace(/\.html$/, ''));
const postSet = new Set(posts);

// ---------- 2. Index cards ----------
const indexHtml = read('blog/index.html');
const cardRe = /class="reveal blog-card-wrap"\s+data-topics="([^"]*)"([\s\S]{0,600}?)href="\/blog\/([a-z0-9-]+)"/g;
const cards = [];
for (const m of indexHtml.matchAll(cardRe)) {
  cards.push({ topics: m[1].trim().split(/\s+/).filter(Boolean), slug: m[3] });
}
const cardSlugs = cards.map((c) => c.slug);
const cardSet = new Set(cardSlugs);

const totalWraps = (indexHtml.match(/blog-card-wrap"/g) || []).length;
if (totalWraps !== cards.length) {
  fail(`index.html: ${totalWraps} card wrappers but only ${cards.length} parsed with a /blog/ link — a card is malformed or links to a non-clean URL.`);
}

// ---------- 3. sitemap.xml ----------
const sitemap = read('sitemap.xml');
const sitemapSlugs = [...sitemap.matchAll(new RegExp(`<loc>${SITE}/blog/([a-z0-9-]+)</loc>`, 'g'))].map((m) => m[1]);
const sitemapSet = new Set(sitemapSlugs);

// ---------- 4. llms.txt ----------
const llms = read('llms.txt');
const llmsSlugs = [...llms.matchAll(new RegExp(`${SITE}/blog/([a-z0-9-]+)`, 'g'))].map((m) => m[1]);
const llmsSet = new Set(llmsSlugs);

// ---------- 5. netlify.toml redirects ----------
const netlify = read('netlify.toml');
const redirectSlugs = [...netlify.matchAll(/from = "\/blog\/([a-z0-9-]+)\.html"/g)].map((m) => m[1]);
const redirectSet = new Set(redirectSlugs);

// ---------- Cross-checks ----------
const layers = [
  ['index.html cards', cardSlugs, cardSet],
  ['sitemap.xml', sitemapSlugs, sitemapSet],
  ['llms.txt', llmsSlugs, llmsSet],
];

for (const [name, arr, set] of layers) {
  const d = dupes(arr);
  if (d.length) fail(`${name}: duplicate entries → ${d.join(', ')}`);
  const absent = missing(postSet, set);
  if (absent.length) fail(`${name}: missing ${absent.length} post(s) → ${absent.slice(0, 10).join(', ')}`);
  const orphan = missing(set, postSet);
  if (orphan.length) fail(`${name}: ${orphan.length} entr(ies) with no post file → ${orphan.slice(0, 10).join(', ')}`);
}

// Redirects: every post needs one. /blog/index.html -> /blog/ is the one extra.
// A retired/merged slug (Phase 4 consolidation) also keeps its own .html redirect,
// but repointed at the survivor post instead of itself — that's legitimate, not an
// orphan, as long as the target is a different real post. Track those targets so
// the orphan check can tell the two apart.
// Three main pages may also take over a retired post (2026-12-22): /shop owns
// "eggless cakes Sydney", / owns "eggless cake near me", and the shop's
// rasmalai page owns "rasmalai cake".
const PAGE_TARGETS = new Set(['/', '/shop', '/shop/cakes/rasmalai']);
const redirectTargets = new Map(); // from-slug -> to-slug, .html redirects only
for (const block of netlify.split('[[redirects]]')) {
  const f = block.match(/^\s*from = "\/blog\/([a-z0-9-]+)\.html"/m);
  const t = block.match(/^\s*to = "(?:\/blog\/([a-z0-9-]+)|(\/[a-z0-9/-]*))"/m);
  if (f && t) redirectTargets.set(f[1], t[1] ?? t[2]);
}
const mergeRedirectSlugs = new Set(
  [...redirectTargets].filter(([from, to]) => from !== to && (postSet.has(to) || PAGE_TARGETS.has(to))).map(([from]) => from),
);
{
  const d = dupes(redirectSlugs);
  if (d.length) fail(`netlify.toml: duplicate redirects → ${d.join(', ')}`);
  const absent = missing(postSet, redirectSet);
  if (absent.length) fail(`netlify.toml: ${absent.length} post(s) with no .html→clean 301 → ${absent.slice(0, 10).join(', ')}`);
  const orphan = missing(redirectSet, postSet).filter((s) => s !== 'index' && !mergeRedirectSlugs.has(s));
  if (orphan.length) fail(`netlify.toml: redirect(s) with no post file and no valid merge-target → ${orphan.join(', ')}`);
  if (!redirectSet.has('index')) notes.push('netlify.toml: no /blog/index.html → /blog/ redirect (expected but not fatal).');

  // Every merge-redirect's .html form must have a matching clean-URL redirect too
  // (from = "/blog/<slug>" with NO .html, to the same survivor) — Google has the
  // clean URL indexed, not the .html one, so the .html redirect alone isn't enough.
  const cleanRedirectFrom = new Set(
    [...netlify.matchAll(/from = "\/blog\/([a-z0-9-]+)"/g)].map((m) => m[1]),
  );
  const missingCleanRedirect = [...mergeRedirectSlugs].filter((s) => !cleanRedirectFrom.has(s));
  if (missingCleanRedirect.length) {
    fail(`netlify.toml: merged slug(s) missing a clean-URL redirect (from = "/blog/<slug>" with no .html) → ${missingCleanRedirect.join(', ')}`);
  }
}

// ---------- Clean-URL rule ----------
const htmlLocs = (sitemap.match(/<loc>[^<]*\.html<\/loc>/g) || []).length;
if (htmlLocs) fail(`sitemap.xml: ${htmlLocs} <loc> still ends in .html — those are redirect URLs Google won't index.`);

const llmsHtml = (llms.match(new RegExp(`${SITE}/blog/[a-z0-9-]+\\.html`, 'g')) || []).length;
if (llmsHtml) fail(`llms.txt: ${llmsHtml} blog URL(s) still end in .html.`);

const cardHtmlLinks = (indexHtml.match(/href="[a-z0-9-]+\.html"/g) || []).length;
if (cardHtmlLinks) fail(`index.html: ${cardHtmlLinks} card link(s) still use the relative <slug>.html form — each costs a 301 hop.`);

// ---------- Canonicals ----------
for (const slug of posts) {
  const html = read(`blog/${slug}.html`);
  const m = html.match(/<link[^>]+rel="canonical"[^>]*>/i);
  if (!m) { fail(`blog/${slug}.html: no rel="canonical".`); continue; }
  const href = m[0].match(/href="([^"]+)"/i)?.[1];
  const want = `${SITE}/blog/${slug}`;
  if (href !== want) fail(`blog/${slug}.html: canonical is "${href}", expected "${want}".`);
}

// ---------- Topics filter counts ----------
const realCounts = new Map();
for (const c of cards) for (const t of c.topics) realCounts.set(t, (realCounts.get(t) || 0) + 1);

const tagRe = /<label class="tag-item[^"]*" data-tag="([^"]+)"[\s\S]*?<span class="tag-count">(\d+)<\/span>/g;
const declared = new Map();
for (const m of indexHtml.matchAll(tagRe)) declared.set(m[1], Number(m[2]));

if (!declared.size) {
  fail('index.html: could not parse any Topics filter chips.');
} else {
  if (declared.has('all') && declared.get('all') !== cards.length) {
    fail(`Topics filter: "all" says ${declared.get('all')} but there are ${cards.length} cards.`);
  }
  for (const [tag, n] of declared) {
    if (tag === 'all') continue;
    const real = realCounts.get(tag) || 0;
    if (real !== n) fail(`Topics filter: "${tag}" says ${n} but ${real} card(s) carry it.`);
  }
  for (const [tag, real] of realCounts) {
    if (!declared.has(tag)) fail(`Topics filter: tag "${tag}" is used by ${real} card(s) but has no chip.`);
  }
}

// ---------- Workflow files must exist AND be tracked ----------
// A file that exists locally but was never `git add`ed is invisible to the cloud
// routine and never deploys. indexnow.mjs and its IndexNow key sat untracked from
// 2026-07-11 to 2026-08-17: the key 404'd on the live site, so every IndexNow
// submission would have been rejected, silently, for every post.
{
  const INDEXNOW_KEY = '8a811016cc8e6931dbe358599d9112e9';
  const required = ['indexnow.mjs', `${INDEXNOW_KEY}.txt`, 'serve.mjs', 'netlify.toml'];

  let tracked = null;
  try {
    tracked = new Set(
      execFileSync('git', ['ls-files', ...required], { cwd: ROOT, encoding: 'utf8' })
        .split('\n').filter(Boolean),
    );
  } catch {
    notes.push('git not available — skipped the tracked-file check.');
  }

  for (const f of required) {
    if (!existsSync(join(ROOT, f))) { fail(`${f}: required by the routine but missing from the repo.`); continue; }
    if (tracked && !tracked.has(f)) {
      fail(`${f}: exists locally but is NOT tracked by git — the cloud routine won't see it and Netlify won't deploy it. Run: git add ${f}`);
    }
  }

  // The IndexNow key file must contain exactly the key that names it.
  const keyFile = `${INDEXNOW_KEY}.txt`;
  if (existsSync(join(ROOT, keyFile))) {
    const body = read(keyFile).trim();
    if (body !== INDEXNOW_KEY) {
      fail(`${keyFile}: contains "${body}" but must contain exactly "${INDEXNOW_KEY}" — IndexNow verifies ownership by matching the file to its name.`);
    }
  }
}

// ---------- 8. Factual consistency across the corpus ----------
// Structural checks above prove the plumbing works. These prove the site does
// not contradict itself on the four things customers actually ask about, and
// that the entity graph stays consolidated. Every one of these classes has
// silently drifted before: 81 serving-size contradictions, 223 dead /shop/
// URLs in llms.txt, a Harris Park entity split across two @ids.
//
// FACTS is the single source of truth. If the business changes a price or a
// flavour, change it HERE and on /order — nowhere else.
const FACTS = {
  // size -> [serves, price] — canonical chart on /order
  sizes: { 6: ['6-8', '39.99'], 8: ['12-14', '49.99'], 10: ['20-22', '74.99'],
           12: ['25-30', '89.99'], 14: ['40-45', '114.99'], 16: ['50-55', '134.99'] },
  // premium flavour -> size -> surcharge in CENTS. Lived only in order.html's
  // inline script until 2026-09-13, gated by nothing; the web checkout charges
  // off it now, so it is canonical here like every other price.
  surcharge: {
    'Rasmalai':       { 6: 1000, 8: 2000, 10: 2500, 12: 3500, 14: 4000, 16: 4500 },
    'Ferrero Rocher': { 6:  500, 8: 1500, 10: 1500, 12: 2500, 14: 3000, 16: 3500 },
  },
  // the 15 orderable flavours, from the /order dropdown
  flavours: ['Vanilla', 'Chocolate', 'Red Velvet', 'Butterscotch', 'Black Forest',
             'White Forest', 'Strawberry', 'Mango', 'Cookies & Cream', 'Lychee',
             'Pineapple', 'Tiramisu', 'Blueberry', 'Rasmalai', 'Ferrero Rocher'],
  // Flavour names that have appeared on the site but are NOT orderable. Matched
  // case-insensitively, so keep out anything that collides with legitimate
  // ingredient prose: "vanilla beans" and "strawberry cream" are deliberately
  // absent because /blog/halal-friendly-cakes-eggless-sydney explains how vanilla
  // extract is made by steeping vanilla beans in alcohol — that is a correct
  // statement about an ingredient, not a claim that we sell the flavour.
  offMenu: ['Lotus Biscoff', 'Saffron Pistachio', 'Rose Cardamom', 'Coconut Pandan',
            'Mango Passion', 'Mango Chilli', 'Lemon Zest', 'Salted Caramel',
            'Kesar Pista', 'Chocolate Fudge', 'Chocolate Truffle', 'Rose Milk',
            'kirsch'],
  addresses: {
    harrisPark: 'Shop 1, 96–98 Wigram Street',
    riverstone: 'Shop 8, Riverstone Shopping Centre',
  },
  // one @id per shop — a split entity is two businesses to Google and to AI answer engines
  entityIds: ['https://numnumsbakery.com.au/#harrispark',
              'https://numnumsbakery.com.au/#riverstone',
              'https://numnumsbakery.com.au/#organization'],
};

{
  const pages = [...posts.map((s) => `blog/${s}.html`),
    'index.html', 'cakes.html', 'order.html', 'about.html',
    'indian-sweet.html', 'locations.html', 'privacy-policy.html'].filter((f) => existsSync(join(ROOT, f)));

  const DASH = '(?:-|–|&ndash;)';
  const SIZE = '(?:"|&quot;|”|″|-inch|\\s?inch(?:es)?)';
  // Only same-clause assertions: no sentence/clause punctuation between the size
  // and the number, or we match across "an 8-inch works; for 30-40 guests, size up".
  const servesRe = new RegExp(`(6|8|10|12|14|16)\\s*${SIZE}([^.;:,<>\\d]{0,45}?)(\\d{1,2})\\s*(?:${DASH}|\\s+to\\s+)\\s*(\\d{1,2})\\s*(?:guests|people|servings|serves)`, 'gi');
  const priceRe = new RegExp(`(6|8|10|12|14|16)\\s*${SIZE}([^.;:,<>]{0,60}?)\\$(\\d{2,3}\\.\\d{2})`, 'gi');
  // the same claim as a table row: size in the first cell, price in a later one
  const priceRowRe = new RegExp(`<tr[^>]*>\\s*<td[^>]*>\\s*(6|8|10|12|14|16)\\s*${SIZE}((?:(?!</tr>)[\\s\\S])*?)\\$(\\d{2,3}\\.\\d{2})`, 'gi');
  // a square / tiered / sheet cake legitimately serves a different number
  const qualified = /square|tier|sheet|slab|rectangl|plus|\+|build/i;

  const serveBad = [], priceBad = [], offMenuHits = new Map();
  let ldBad = 0, ldTotal = 0;

  for (const f of pages) {
    const h = read(f);

    for (const m of h.matchAll(servesRe)) {
      const want = FACTS.sizes[m[1]]?.[0];
      if (want && `${m[3]}-${m[4]}` !== want && !qualified.test(m[0])) {
        serveBad.push(`${f}: ${m[1]}" serves "${m[3]}-${m[4]}" but /order says ${want}`);
      }
    }
    // a post named after a premium flavour quotes that flavour's prices, not the base ones
    const extra = Object.entries(FACTS.surcharge).find(([n]) => f.startsWith(`blog/${n.toLowerCase().replace(/ /g, '-')}-`))?.[1];
    for (const m of [...h.matchAll(priceRe), ...h.matchAll(priceRowRe)]) {
      const base = FACTS.sizes[m[1]]?.[1];
      const want = base && ((Math.round(base * 100) + (extra?.[m[1]] ?? 0)) / 100).toFixed(2);
      if (want && m[3] !== want) priceBad.push(`${f}: ${m[1]}" priced $${m[3]} but FACTS says $${want}`);
    }
    for (const fl of FACTS.offMenu) {
      const n = (h.match(new RegExp(`\\b${fl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi')) || []).length;
      if (n) offMenuHits.set(fl, (offMenuHits.get(fl) || 0) + n);
    }
    for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      ldTotal++;
      try { JSON.parse(m[1]); } catch { ldBad++; fail(`${f}: JSON-LD block does not parse — rich results will be dropped.`); }
    }
  }

  // Eggless is a claim about our CAKES only (owner, 2026-12): Riverstone also sells
  // croissants, tarts and muffins that contain egg, so a kitchen-wide, menu-wide or
  // "no egg ever" line is false and an egg-allergy risk.
  // ponytail: phrase list, not a parser; add a phrase when a new wording slips through.
  // The bakery comparison post is skipped because it describes other shops' kitchens.
  const eggClaim = new RegExp([
    '(?:eggless|egg-free) (?:kitchen|pantry|premises|facility|production)',
    '100% (?:eggless|egg-free) (?:bakery|shop|menu)',
    'only (?:fully )?(?:dedicated )?(?:100% )?eggless (?:dedicated )?(?:cake )?bakery',
    'no eggs?[.,]? ever\\b', 'no eggs? (?:on|in) (?:the|our) (?:premises|kitchen|building)',
    'eggs? (?:never|are never|are not) (?:enter|brought|used anywhere)',
    '(?:everything|every product|every item) (?:we (?:make|bake|sell) )?(?:is|are) (?:100% )?(?:eggless|egg-free|made without egg)',
    'no (?:egg )?cross-contamination',
    'no shared equipment', 'not (?:in|on) any (?:product|preparation area|equipment)', 'every piece of equipment',
    'never touch(?:es)? eggs?',
    'kitchen-wide', '(?:entire|whole) Num Num.s menu is', 'worry off the table', 'exclusively without eggs?',
    'dedicated,? (?:100% )?(?:fully )?(?:eggless|egg-free) (?:custom )?(?:cake )?(?:bakery|shop|specialist)', 'part of any recipe',
    'safe by design', '(?<!an )eggless bakery(?! cake)',
  ].join('|'), 'i');
  const eggBad = [];
  for (const f of [...pages, 'blog/index.html', 'llms.txt']) {
    if (f === 'blog/best-eggless-cake-shops-sydney-2026.html') continue;
    const hit = read(f).replace(/<\/?(?:strong|em|b|i|a|span)\b[^>]*>/gi, '').replace(/\s+/g, ' ').match(eggClaim);
    if (hit) eggBad.push(`${f}: "${hit[0]}"`);
  }
  if (eggBad.length) fail(`egg claims: ${eggBad.length} page(s) claim more than "every cake is 100% eggless" → ${eggBad.slice(0, 8).join(' | ')}`);

  if (serveBad.length) fail(`serving sizes: ${serveBad.length} assertion(s) contradict the canonical chart on /order → ${serveBad.slice(0, 5).join(' | ')}`);
  if (priceBad.length) fail(`prices: ${priceBad.length} assertion(s) contradict FACTS → ${priceBad.slice(0, 5).join(' | ')}`);

  // HARD FAILURE as of 2026-09-02: the owner confirmed these flavours are not sold.
  // The site previously advertised nine of them with invented supporting detail
  // ("top sellers for Eid", "requested by parents ordering for Year 5-6 classes"),
  // so a customer could order a cake that does not exist. Resolved to zero; this
  // gate keeps it there. Note kirsch is in the list because "Black Forest with
  // kirsch-soaked cherries" contradicted the site's own no-alcohol halal claim.
  if (offMenuHits.size) {
    const top = [...offMenuHits.entries()].sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k}×${v}`).join(', ');
    fail(`off-menu flavours: ${[...offMenuHits.values()].reduce((a, b) => a + b, 0)} mention(s) of ${offMenuHits.size} flavour(s) we do not sell → ${top}. Rewrite to the canonical 15: ${FACTS.flavours.join(', ')}.`);
  }

  // NAP: every page that names a shop street must use the one canonical form.
  const hp = pages.filter((f) => /Wigram Street/.test(read(f)) && !read(f).includes(FACTS.addresses.harrisPark));
  if (hp.length) fail(`NAP: ${hp.length} page(s) reference Wigram Street without the canonical "${FACTS.addresses.harrisPark}" → ${hp.slice(0, 5).join(', ')}`);

  // Entity graph: exactly one @id per shop. A second spelling splits the entity.
  const strayIds = new Set();
  for (const f of pages) {
    for (const m of read(f).matchAll(/"@id"\s*:\s*"(https:\/\/numnumsbakery\.com\.au\/#[a-z-]+)"/g)) {
      if (!FACTS.entityIds.includes(m[1]) && !/#(website|article|breadcrumb|webpage|faq|product|logo)/.test(m[1])) strayIds.add(m[1]);
    }
  }
  if (strayIds.size) fail(`entity graph: non-canonical @id(s) split the business entity → ${[...strayIds].join(', ')}. Canonical: ${FACTS.entityIds.join(', ')}`);

  // Internal links must land directly on a live URL: no 301 hop, no retired target.
  const liveSlugs = new Set(posts);
  const topSlugs = new Set(readdirSync(ROOT).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)));
  const ASSET = /\.(css|js|png|jpe?g|webp|svg|ico|xml|txt|pdf|mp4|webm|json)$/i;
  const linkBad = { relative: 0, htmlHop: 0, retired: 0, broken: 0 };
  const linkEx = [];
  for (const f of pages) {
    for (const m of read(f).matchAll(/<a\b[^>]*href="([^"]*)"/gi)) {
      const raw = m[1];
      if (!raw || /^(https?:|#|mailto:|tel:)/.test(raw)) continue;
      const clean = raw.split('#')[0].split('?')[0];
      if (!clean || ASSET.test(clean)) continue;
      const slug = clean.replace(/\/$/, '').split('/').pop().replace(/\.html$/, '');
      if (!raw.startsWith('/')) { linkBad.relative++; linkEx.push(`${f} → ${raw} (relative)`); continue; }
      if (clean.endsWith('.html')) { linkBad.htmlHop++; linkEx.push(`${f} → ${raw} (.html costs a 301 hop)`); continue; }
      const key = clean.replace(/\/$/, '');
      if (key.startsWith('/blog/') && key !== '/blog' && !liveSlugs.has(slug)) { linkBad.retired++; linkEx.push(`${f} → ${raw} (no such post)`); continue; }
      // A sub-app (review/, shop/) is a real directory of exported pages, so
      // resolve against disk rather than hardcoding its name — that way a dead
      // /shop/whatever is caught too, which an allow-list can never do.
      const subApp = key.split('/')[1];
      const inSubApp = subApp && subApp !== 'blog' && existsSync(join(ROOT, subApp))
        && (existsSync(join(ROOT, `${key.slice(1)}.html`)) || existsSync(join(ROOT, key.slice(1), 'index.html')));
      if (key && !key.startsWith('/blog/') && !topSlugs.has(slug) && !inSubApp && !['blog', ''].includes(slug)) { linkBad.broken++; linkEx.push(`${f} → ${raw} (no such page)`); }
    }
  }
  const linkTotal = Object.values(linkBad).reduce((a, b) => a + b, 0);
  if (linkTotal) {
    fail(`internal links: ${linkTotal} problem(s) — ${JSON.stringify(linkBad)}. Links must be absolute and extensionless. → ${linkEx.slice(0, 5).join(' | ')}`);
  }

  // FAQ parity: Google requires FAQPage markup to reflect the visible page.
  // Paraphrased schema (a real drift found on two posts) risks the rich result
  // being dropped or flagged. Visible questions and schema questions must match
  // exactly, in order.
  const faqBad = [];
  for (const f of pages) {
    const h = read(f);
    const vis = [...h.matchAll(/<p class="faq-q">([\s\S]*?)<\/p>/g)]
      .map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    if (!vis.length) continue;
    const qs = [];
    for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let d; try { d = JSON.parse(m[1]); } catch { continue; }
      (function walk(o) {
        if (Array.isArray(o)) return o.forEach(walk);
        if (o && typeof o === 'object') {
          if (o['@type'] === 'FAQPage' && Array.isArray(o.mainEntity)) {
            for (const q of o.mainEntity) if (q?.name) qs.push(String(q.name).replace(/\s+/g, ' ').trim());
          }
          Object.values(o).forEach(walk);
        }
      })(d);
    }
    if (!qs.length) continue;
    if (vis.length !== qs.length || vis.some((v, i) => v !== qs[i])) {
      faqBad.push(`${f} (visible ${vis.length} vs schema ${qs.length})`);
    }
  }
  if (faqBad.length) fail(`FAQ parity: ${faqBad.length} page(s) whose FAQPage schema does not match the visible FAQ → ${faqBad.slice(0, 5).join(', ')}`);

  // Local assets must exist. A broken <img src> is a visible defect; a broken
  // schema image weakens the entity. Handles ../ prefixes and %20 escapes, both
  // of which have hidden broken paths from earlier greps.
  const missingAssets = new Map();
  for (const f of pages) {
    for (const m of read(f).matchAll(/(?:src|href|content)="([^"]*(?:brand_assets|cake_photos)\/[^"]+)"/g)) {
      const rel = decodeURIComponent(
        m[1].split('?')[0]
          .replace(/^https?:\/\/numnumsbakery\.com\.au/, '')  // absolute site URLs resolve locally
          .replace(/^\.\.\//, '')
          .replace(/^\//, ''),
      );
      if (/^https?:\/\//.test(m[1].replace(/^https?:\/\/numnumsbakery\.com\.au/, ''))) continue;  // off-site, can't check
      if (!existsSync(join(ROOT, rel))) {
        if (!missingAssets.has(m[1])) missingAssets.set(m[1], f);
      }
    }
  }
  if (missingAssets.size) {
    const ex = [...missingAssets.entries()].slice(0, 5).map(([u, f]) => `${u} (${f})`).join(' | ');
    fail(`assets: ${missingAssets.size} referenced file(s) do not exist → ${ex}`);
  }

  notes.push(`facts: ${pages.length} pages · ${ldTotal} JSON-LD blocks (${ldBad} invalid) · serving sizes, prices, NAP, entity @ids and internal links all checked`);
}

// ---------- The money path ----------
// The public shop charges cards off ops/catalog.mjs, a file only the OPS build
// watches — and the two sites deploy independently. So this build gate runs the
// checkout's own tests and re-checks the catalogue against FACTS itself, or a
// price could drift here and be discovered by a customer.
{
  try {
    execFileSync(process.execPath, ['tests/checkout.test.mjs'], { cwd: ROOT, stdio: 'pipe' });
    notes.push('checkout: price table, deposit splitting and the 2-day/DST boundary all hold');
  } catch (e) {
    fail(`checkout tests failed:\n${(e.stdout || '') + (e.stderr || '')}`.trim());
  }

  // Netlify bundles EVERY file in netlify/functions as a deployable function.
  // A test file there is not a mistake you find locally — it fails the deploy,
  // which is exactly how it was found. So the directory holds deployable
  // functions and nothing else; helpers live in netlify/lib/.
  {
    const dir = join(ROOT, 'netlify', 'functions');
    for (const f of readdirSync(dir).filter((n) => /\.m?js$/.test(n))) {
      const src = readFileSync(join(dir, f), 'utf8');
      if (/\.test\.m?js$/.test(f)) {
        fail(`netlify/functions/${f} is a test — Netlify deploys it as a function and the dot in its name fails the build. Move it to tests/.`);
      } else if (!/export\s+(default|const handler|async function handler)|exports\.handler/.test(src)) {
        fail(`netlify/functions/${f} exports no handler, so it would deploy as a broken endpoint. Move helpers to netlify/lib/.`);
      }
    }
  }

  try {
    const out = execFileSync(process.execPath, ['tests/webhook.test.mjs'], { cwd: ROOT, encoding: 'utf8' });
    notes.push(out.trim());
  } catch (e) {
    fail(`webhook signature tests failed:\n${(e.stdout || '') + (e.stderr || '')}`.trim());
  }

  // A v2 function that returns the v1 `{ statusCode, body }` shape is answered
  // with a 502 before its own code runs. Nothing else catches it: the other
  // suites test pure helpers and the one genuinely-v1 function, and the browser
  // only shows a generic "try again" because a 502 body carries no `error`.
  try {
    const out = execFileSync(process.execPath, ['tests/response-shape.test.mjs'], { cwd: ROOT, encoding: 'utf8' });
    notes.push(out.trim());
  } catch (e) {
    fail(`function response-shape tests failed:\n${(e.stdout || '') + (e.stderr || '')}`.trim());
  }

  // The phone assistant's webhooks are a public phone line into the order book:
  // the secret check, the lookup rules and the 2-day rule must hold.
  try {
    const out = execFileSync(process.execPath, ['tests/phone.test.mjs'], { cwd: ROOT, encoding: 'utf8' });
    notes.push(out.trim());
  } catch (e) {
    fail(`phone assistant tests failed:\n${(e.stdout || '') + (e.stderr || '')}`.trim());
  }

  // The unsubscribe signature is what stops one person taking another off the
  // list, and the link host check stops a raw Host header reaching an email.
  try {
    const out = execFileSync(process.execPath, ['tests/email.test.mjs'], { cwd: ROOT, encoding: 'utf8' });
    notes.push(out.trim());
  } catch (e) {
    fail(`email tests failed:\n${(e.stdout || '') + (e.stderr || '')}`.trim());
  }

  // The Supabase auth templates are generated from the shared email shell,
  // so restyling the shell silently leaves them behind. This
  // catches the checked-in copies drifting; nothing can detect that the
  // Supabase DASHBOARD is stale, so re-paste after any change.
  try {
    const before = ['confirm-signup.html', 'reset-password.html']
      .map((f) => readFileSync(join(ROOT, 'supabase-email-templates', f), 'utf8'));
    execFileSync(process.execPath, ['scripts/build-auth-emails.mjs'], { cwd: ROOT, encoding: 'utf8' });
    const after = ['confirm-signup.html', 'reset-password.html']
      .map((f) => readFileSync(join(ROOT, 'supabase-email-templates', f), 'utf8'));
    if (before[0] !== after[0] || before[1] !== after[1]) {
      fail('supabase-email-templates/ is stale — run `node scripts/build-auth-emails.mjs`, '
         + 'commit the result, and re-paste both into the Supabase dashboard.');
    } else {
      notes.push('auth emails: Supabase templates match the shared email shell');
    }
  } catch (e) {
    fail(`auth email templates failed to build:\n${(e.stdout || '') + (e.stderr || e.message || '')}`.trim());
  }

  // catalog.mjs is imported by the shop and by the Netlify functions, so a
  // drifted price here reaches a card before anyone reads a report.
  const cat = await import('./ops/catalog.mjs');
  for (const [size, [, price]] of Object.entries(FACTS.sizes)) {
    const got = cat.basePrice(`${size} inch`);
    if (String(got) !== price) fail(`catalog.mjs: ${size}" is ${got}, FACTS says ${price}`);
  }
  const catFlavours = cat.FLAVOURS.map((f) => f.name);
  if (catFlavours.join('|') !== FACTS.flavours.join('|')) {
    fail(`catalog.mjs flavours differ from FACTS:\n      ${catFlavours.join(', ')}`);
  }
  for (const [flavour, sizes] of Object.entries(FACTS.surcharge)) {
    for (const [size, cents] of Object.entries(sizes)) {
      const got = cat.SURCHARGE[flavour]?.[`${size} inch`];
      if (got !== cents) fail(`catalog.mjs: ${flavour} ${size}" surcharge is ${got}c, FACTS says ${cents}c`);
    }
  }
  // order.html carries two more copies of the price list in its inline script
  // (the starting-price hint and the guest slider). Nothing read them, so a
  // change to catalog.mjs would have left /order quoting the old price.
  {
    const order = read('order.html');
    const obj = (name) => {
      const m = order.match(new RegExp(`var ${name}\\s*=\\s*(\\{[\\s\\S]*?\\n?\\s*\\})\\s*;`));
      return m ? new Function(`return ${m[1]}`)() : null;
    };
    const base = obj('BASE'), flav = obj('FLAVOUR');
    if (!base || !flav) fail('order.html: could not find the BASE / FLAVOUR price tables the /order price hint reads');
    else {
      for (const [size, [, price]] of Object.entries(FACTS.sizes)) {
        if (base[size] !== Math.round(Number(price) * 100)) fail(`order.html: price hint BASE["${size}"] is ${base[size]}c, FACTS says ${price}`);
      }
      for (const [flavour, sizes] of Object.entries(FACTS.surcharge)) {
        for (const [size, cents] of Object.entries(sizes)) {
          if (flav[flavour]?.[size] !== cents) fail(`order.html: price hint FLAVOUR["${flavour}"]["${size}"] is ${flav[flavour]?.[size]}c, FACTS says ${cents}c`);
        }
      }
    }
    const slider = [...order.matchAll(/\{\s*size:'(\d+)"',\s*serves:'[^']*',\s*price:'([\d.]+)'/g)].map((m) => [m[1], m[2]]);
    if (slider.length !== Object.keys(FACTS.sizes).length) fail(`order.html: guest slider CAKE_DATA lists ${slider.length} sizes, FACTS has ${Object.keys(FACTS.sizes).length}`);
    for (const [size, price] of slider) {
      if (FACTS.sizes[size]?.[1] !== price) fail(`order.html: guest slider ${size}" is $${price}, FACTS says $${FACTS.sizes[size]?.[1]}`);
    }
    notes.push('order.html: price hint and guest slider match FACTS');
  }
  // shop-app cannot import across its Turbopack root, so it carries a generated
  // byte-for-byte copy. That copy is what the checkout page prices off, so it
  // has to be the same file — not merely a file that once was.
  const generated = 'shop-app/lib/catalog.generated.mjs';
  if (!existsSync(join(ROOT, generated))) {
    fail(`${generated} is missing — run: cd shop-app && node scripts/sync-catalog.mjs`);
  } else {
    const want = read('ops/catalog.mjs');
    const got = read(generated).replace(/^\/\/ GENERATED[^\n]*\n/, '');
    if (got !== want) fail(`${generated} has drifted from ops/catalog.mjs — run: cd shop-app && node scripts/sync-catalog.mjs`);
  }

  // Days with no online shop collections. The cart reads its copy from the
  // committed build, so a date added to catalog.mjs alone would be refused by
  // the server while the calendar still offered it.
  {
    const js = readdirSync(join(ROOT, 'shop'), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => read(`shop/${f}`)).join('\n');
    for (const day of cat.CLOSED_DATES) {
      const t = new Date(`${day}T00:00:00Z`);
      if (Number.isNaN(+t) || t.toISOString().slice(0, 10) !== day) fail(`catalog.mjs CLOSED_DATES: "${day}" is not a real YYYY-MM-DD date`);
      if (!js.includes(day)) fail(`shop/ was built without closed date ${day} — rebuild it (shop-app/CLAUDE.md)`);
    }
    notes.push(`closed dates (shop orders): ${cat.CLOSED_DATES.join(', ')} in the built shop`);
  }

  // The one number a customer is actually charged, end to end.
  if (cat.listPriceCents('16 inch', 'Rasmalai') !== 17999) fail('listPriceCents drifted: 16" Rasmalai should be 17999c');
  if (cat.listPriceCents('Slice', 'Vanilla') !== null) fail('listPriceCents must return null for a Slice, never NaN');
}

// ---------- No OS controls ----------
// A native <select> or <input type="date"> hands its list to the operating
// system: a grey iOS wheel, an Android system sheet, in somebody else's
// typeface. On a site this deliberately styled it is the one control that
// looks like another app, which is why order.html replaced its own and why
// the shop now does too. This is the gate that stops one creeping back —
// it is a two-line change to make and invisible until somebody taps it.
{
  const NATIVE = [
    [/<select[\s>]/i, '<select> — use NnSelect (shop) or the .nd-* enhancer (static)'],
    [/<input[^>]*type=["']?date["']?/i, 'type="date" — use NnDateField'],
    [/<input[^>]*type=["']?time["']?/i, 'type="time" — use NnSelect for the hour'],
  ];

  // The shop's own source, where the message can name the component.
  const srcDir = join(ROOT, 'shop-app');
  if (existsSync(srcDir)) {
    const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => {
      if (e.name === 'node_modules' || e.name === 'out' || e.name === '.next') return [];
      const full = join(d, e.name);
      return e.isDirectory() ? walk(full) : /\.tsx$/.test(e.name) ? [full] : [];
    });
    for (const f of [...walk(join(srcDir, 'app')), ...walk(join(srcDir, 'components'))]) {
      // Block comments only. These components' own doc comments name the
      // control they replace, and stripping quoted strings instead would trip
      // over an apostrophe inside a template literal — the same trap ops/
      // verify.mjs documents.
      const src = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const [re, why] of NATIVE) {
        if (re.test(src)) fail(`${f.replace(ROOT + '/', '')} uses a native ${why}`);
      }
    }
  }

  // Every static page that offers a choice must ship the enhancer that dresses
  // it. A <select> with no .nd-btn on the page is a native one in production.
  const statics = readdirSync(ROOT).filter((f) => f.endsWith('.html'));
  for (const f of statics) {
    const src = read(f);
    if (/<select[\s>]/i.test(src) && !src.includes('.nd-btn')) {
      fail(`${f} has a <select> but no .nd-* enhancer, so it renders the OS control`);
    }
    // A dropdown that cannot see the viewport opens off the bottom of a phone.
    if (src.includes('.nd-btn') && !/function fit\(/.test(src)) {
      fail(`${f}'s dropdowns have no fit() — the menu will open off-screen near the bottom of the page`);
    }
  }
  notes.push('controls: no native select/date/time anywhere; static menus clamp to the viewport');
}

// ---------- Shop claims ----------
// Urgency and scarcity claims have to be true at the moment a customer sees
// them. The ACCC fined three retailers in June 2025 over misleading sale
// representations and the ceiling is $50m per breach, so a countdown or a
// "selling fast" on a static page — which cannot know either — is not a growth
// tactic, it is an exposure. Badges are in shop-app/lib/badges.ts and every one
// of them is a fact from the order book or an opinion marked as ours.
{
  const BANNED = [
    /selling fast/i, /only \d+ left/i, /\bhurry\b/i, /ends in \d/i,
    /limited time/i, /\d+ (?:people|others) (?:are )?viewing/i, /almost gone/i,
    /last chance/i, /\bwas \$\d/i,
  ];
  const shopDir = join(ROOT, 'shop');
  if (existsSync(shopDir)) {
    const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []);
    const pages = walk(shopDir);
    for (const f of pages) {
      const src = readFileSync(f, 'utf8');
      for (const re of BANNED) {
        if (re.test(src)) {
          fail(`${f.replace(ROOT + '/', '')} contains an urgency claim (${re}) a static page cannot know is true`);
        }
      }
    }
    const board = readFileSync(join(shopDir, 'index.html'), 'utf8');
    // `class="` and not `className\":\"` — the export inlines the RSC payload
    // beside the markup, so every badge otherwise counts twice.
    const claims = (board.match(/class="badge-claim /g) || []).length;
    if (claims === 0) fail('the shop board carries no claim badge at all — see shop-app/lib/badges.ts');
    if (claims > 3) fail(`the shop board carries ${claims} claim badges; badge everything and you have labelled nothing`);
    notes.push(`shop: ${pages.length} pages carry no unprovable urgency claim, board has ${claims} badges`);
    // NEXT_PUBLIC_ values are baked in at build time. Built without
    // shop-app/.env.local, the shop looks normal and nobody can log in: that
    // shipped 2026-12-15. Matched by format, as Netlify has no .env.local.
    const js = readdirSync(join(shopDir, '_next'), { recursive: true })
      .filter((f) => f.endsWith('.js'))
      .map((f) => readFileSync(join(shopDir, '_next', f), 'utf8')).join('\n');
    const absent = Object.entries({
      NEXT_PUBLIC_SUPABASE_URL: /https:\/\/[a-z0-9]{20}\.supabase\.co/,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: /sb_publishable_[\w-]{20,}/,
      NEXT_PUBLIC_GOOGLE_CLIENT_ID: /\d+-[a-z0-9]{20,}\.apps\.googleusercontent\.com/,
    }).filter(([, re]) => !re.test(js)).map(([name]) => name);
    for (const name of absent) {
      fail(`shop/ was built without ${name}, so customer login is broken — copy shop-app/.env.local in from the main checkout, then rebuild shop/ (see shop-app/CLAUDE.md)`);
    }
    if (!absent.length) notes.push('shop: login settings are in the build');
  }
}

// ---------- Print-only stylesheets ----------
// `media="print"` keeps a font link from blocking the first paint, but only an
// onload that sets media makes it apply. 218 pages set rel instead, so
// Cormorant and Jost never showed on them until 2026-12-22.
for (const f of [...readdirSync(ROOT), ...readdirSync(join(ROOT, 'blog')).map((n) => `blog/${n}`)].filter((n) => n.endsWith('.html'))) {
  for (const [tag] of read(f).matchAll(/<link\b[^>]*media="print"[^>]*>/g)) {
    if (/stylesheet/.test(tag) && !/this\.media\s*=/.test(tag)) fail(`${f} has a stylesheet stuck on media="print", so it never applies`);
  }
}

// ---------- The shop is open to Google (2026-12-22) ----------
// It was live for ten weeks behind two noindex blocks, the page setting and a
// netlify.toml header, and nothing said so. Exactly /shop and the 15 cakes are
// indexable; every other shop page (cart, accounts, thank-you, 404) is not.
{
  const cakes = FACTS.flavours.map((name) => [name, name.replace(/&/g, 'and').replace(/ /g, '-').toLowerCase()]);
  const open = new Map([['index.html', '/shop'], ...cakes.map(([, s]) => [`cakes/${s}.html`, `/shop/cakes/${s}`])]);
  const built = readdirSync(join(ROOT, 'shop'), { recursive: true }).filter((f) => f.endsWith('.html'));
  for (const f of open.keys()) if (!built.includes(f)) fail(`shop/${f} is missing from the build`);
  for (const f of built) {
    const h = read(`shop/${f}`);
    const hidden = /<meta name="robots" content="[^"]*noindex/.test(h);
    const path = open.get(f);
    if (!path) { if (!hidden) fail(`shop/${f} is open to Google; only /shop and the cake pages should be`); continue; }
    if (hidden) fail(`shop/${f} is noindex, so Google cannot show it`);
    if (!h.includes(`<link rel="canonical" href="${SITE}${path}"/>`)) fail(`shop/${f} has no canonical to ${path}`);
    if (!sitemap.includes(`<loc>${SITE}${path}</loc>`)) fail(`sitemap.xml is missing ${path}`);
    if (!new RegExp(`${SITE}${path}$`, 'm').test(llms)) fail(`llms.txt is missing ${path}`);
  }
  for (const [name, s] of cakes) {
    if (!built.includes(`cakes/${s}.html`)) continue;
    const ld = read(`shop/cakes/${s}.html`).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    let got = 'no Product data';
    try { got = JSON.parse(ld[1])['@graph'][0].hasVariant.map((v) => `${v.size} ${v.offers.price}`).join(', '); } catch { /* reported below */ }
    const want = Object.entries(FACTS.sizes).map(([n, [, price]]) =>
      `${n} inch ${((Math.round(price * 100) + (FACTS.surcharge[name]?.[n] ?? 0)) / 100).toFixed(2)}`).join(', ');
    if (got !== want) fail(`shop/cakes/${s}.html Product data says "${got}", FACTS says "${want}"`);
  }
  for (const block of netlify.split('[[headers]]').slice(1)) {
    if (/^\s*for = "\/shop(?:\/\*|\/cakes[^"]*)?"/.test(block) && /^\s*X-Robots-Tag\s*=.*noindex/m.test(block)) {
      fail('netlify.toml sends noindex for the shop pages, which overrides the pages themselves');
    }
  }
  notes.push(`shop: ${open.size} pages open to Google with canonicals and catalogue prices, ${built.length - open.size} kept out`);
}

// ---------- The loading overlay ----------
// Every page carries a full-screen skeleton. It used to clear on window
// 'load', which waits for the hero video, GTM and the Meta pixel — and those
// settle at 22-31s on this site, so the 3000ms fallback was doing 100% of the
// work: every visitor waited 3s to see a page that had already painted at
// 240-1168ms. Measured before the fix: overlay cleared at 3475-4369ms against
// an FCP of 240-1168ms.
//
// The rule is simply that no page may gate anything on window 'load' again.
// It is a one-word edit to reintroduce and invisible until somebody profiles
// the site on a phone.
{
  const pages = [...readdirSync(ROOT).filter((f) => f.endsWith('.html')),
    ...readdirSync(join(ROOT, 'blog')).filter((f) => f.endsWith('.html')).map((f) => `blog/${f}`)];
  const OVERLAY = /id="(?:sk-overlay|page-skeleton|skeleton-overlay)"/;
  const LOAD = /window\.addEventListener\(\s*['"]load['"]/;
  const late = [];
  let withOverlay = 0;
  for (const f of pages) {
    const src = read(f);
    if (!OVERLAY.test(src)) continue;
    withOverlay++;
    if (LOAD.test(src)) late.push(f);
  }
  if (late.length) {
    fail(`${late.length} page(s) gate on window 'load' again, which hides an already-painted page for seconds → ${late.slice(0, 5).join(', ')}`);
  }
  notes.push(`overlay: ${withOverlay} pages reveal at DOM readiness, none wait for window 'load'`);
}

// ---------- The custom-cake form ----------
// The form is the conversion event on /order. It used to sit 8,426px down a
// 20,989px page — ten phone screens, behind twelve gallery photos and a pricing
// widget — with no link anywhere on the site pointing at it. Every one of the
// ~1,000 /order links across 240 pages landed on the top of the page instead,
// so moving the form up is what makes all of them work.
{
  const src = read('order.html');
  const form = src.indexOf('<section id="custom-form"');
  const gallery = src.indexOf('<div id="gallery"');
  if (form < 0) fail('order.html has no #custom-form section');
  if (gallery > -1 && form > gallery) {
    fail('order.html: the gallery is above the form again — the form is the conversion event, not the proof');
  }
  // Date and time are ONE control, like the shop's NnWhenField: the calendar
  // is open on the page and a tapped day pops that shop's times. Hour + minute
  // + AM/PM was six taps; a separate date popover and time list made the
  // customer answer half, look away, and answer the rest.
  for (const dead of ['ord-hour', 'ord-min', 'ord-ampm', 'date-trigger', 'cal-popover']) {
    if (src.includes(`id="${dead}"`)) fail(`order.html: ${dead} is back — pickup date and time are one control`);
  }
  if (!src.includes('id="when-card"')) fail('order.html: the #when-card date+time control is missing');
  if (/<select[^>]*id="ord-time"/.test(src)) fail('order.html: pickup time is a separate list again — it belongs in the calendar');
  // The location has to come first: the times depend on which shop.
  if (src.indexOf('name="pickup-location"') > src.indexOf('id="when-card"')) {
    fail('order.html: pickup location is below the calendar — the times cannot know the shop');
  }
  // The lead rule is CALENDAR DAYS counted from Sydney's today (order today,
  // collect the day after tomorrow) — not an hours offset, which lands on the
  // wrong day across DST and in a phone set to another zone.
  if (!/var LEAD_DAYS = 2;/.test(src) || !/timeZone: 'Australia\/Sydney'/.test(src)) {
    fail('order.html: the 2-day Sydney calendar rule is gone — the calendar can offer the wrong first day');
  }
  if (/\* 60 \* 60 \* 1000/.test(src)) fail('order.html: an hours-based lead time is back');
  if (/Most orders need 48 hours notice/.test(src)) {
    fail('order.html: the instant 48h re-check is back, and it contradicts the calendar');
  }
  notes.push('order form: above the gallery, shop before one date+time control, one place enforcing the 2-day rule');
}

// ---------- Navigation ----------
// The site is shop-first: every page's nav opens with Shop, and /order is
// labelled for what it is. That shape lives in 242 hand-written files with a
// dozen whitespace variants, so a page that misses an edit looks completely
// normal — it just quietly keeps sending people to the old door. The pill's
// id is what promo.js paints the cart onto; without it the cart is invisible
// off /shop, which is the whole point of putting it there.
{
  // The canonical nav, in order. Both surfaces have to agree with this: the
  // 242 static files by carrying the labels, and shop-header.tsx by holding
  // exactly this list.
  const NAV = [
    ['/shop', 'Shop Cakes'],
    ['/indian-sweet', 'Indian Sweets'],
    ['/order', 'Custom Cakes'],
    ['/locations', 'Locations'],
    ['/blog/', 'Blog'],
  ];
  const navPages = [...readdirSync(ROOT).filter((f) => f.endsWith('.html')),
    ...posts.map((s) => `blog/${s}.html`), 'blog/index.html']
    // Detected by the nav itself. This used to look for ">Our Cakes<", which
    // after that entry was removed only matched a FOOTER heading — the check
    // went on passing while measuring the wrong thing.
    .filter((f) => /<a href="\/shop"[^>]*class="nav-link/.test(read(f)));
  // Floor follows the real post count (every post + the blog index), not a
  // fixed number: a fixed 230 failed the build the day 14 posts were merged away.
  if (navPages.length < posts.length + 1) fail(`only ${navPages.length} pages carry the nav — expected every post plus the blog index (${posts.length + 1})`);
  // /cakes was folded into /order. An internal link to it costs a redirect hop
  // on every page load, so none should remain.
  //
  // The built shop is scanned too, and that is the whole point: this check used
  // to walk static pages only, so when shop-header.tsx kept its own "Our Cakes"
  // entry pointing at /cakes, the gate stayed green for a week while every
  // /shop page shipped a dead nav item. A check that cannot see half the site
  // is not a check.
  const shopPages = (() => {
    const d = join(ROOT, 'shop');
    if (!existsSync(d)) return [];
    const walk = (x) => readdirSync(x, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(x, e.name)) : e.name.endsWith('.html') ? [join(x, e.name)] : []);
    return walk(d);
  })();
  for (const f of [...navPages, ...shopPages]) {
    const src = f.startsWith(ROOT) ? readFileSync(f, 'utf8') : read(f);
    const name = f.replace(ROOT + '/', '');
    if (/href="\/cakes(?:["#/])/.test(src)) fail(`${name}: links to /cakes, which now 301s to /order`);
  }
  for (const f of navPages) {
    const src = read(f);
    if (!/href="\/shop"/.test(src)) fail(`${f}: nav has no link to /shop`);
    // The door has to say you can buy through it. "Signature Cakes" named the
    // range but not the action, so a customer who wanted to order a flavour had
    // to already know that was the page for it — the reason /cakes and /order
    // kept absorbing shop traffic. Knowingly overrides the earlier call that
    // replaced a bare "Shop" with the range name; "Shop Cakes" is neither the
    // placeholder nor the jargon. Decided 2026-09-21.
    if (!/<a href="\/shop"[^>]*class="nav-link[^>]*>\s*Shop Cakes\s*</.test(src)) {
      fail(`${f}: the /shop nav link is not labelled "Shop Cakes"`);
    }
    if (/<a href="\/order"[^>]*>Order(?: Online)?<\/a>/.test(src)) {
      fail(`${f}: nav still calls /order "Order Online" — it is the custom-cake quote form, not the shop`);
    }
    if (/<a href="\/about"[^>]*class="nav-link/.test(src)) {
      fail(`${f}: About is back in the nav — it belongs in the footer`);
    }
  }
  // The shop re-creates the nav in React so /shop is not a second-looking
  // website. That means two lists of the same thing, and nothing compared them
  // — which is how the shop kept an "Our Cakes" entry the static pages had
  // already dropped. Compare them, in order, or the next divergence is just as
  // silent: the static side is 242 files and the shop side is one array, so
  // they never drift in the same commit.
  {
    const header = read('shop-app/components/ui/shop-header.tsx');
    const block = header.match(/const NAV = \[([\s\S]*?)\n\];/);
    if (!block) {
      fail('shop-app/components/ui/shop-header.tsx: cannot find the NAV array — the parity check is blind');
    } else {
      const got = [...block[1].matchAll(/href:\s*"([^"]+)",\s*label:\s*"([^"]+)"/g)]
        .map((m) => `${m[1]} ${m[2]}`);
      const want = NAV.map(([href, label]) => `${href} ${label}`);
      if (got.join(' | ') !== want.join(' | ')) {
        fail(`shop-header.tsx nav differs from the static nav:\n      shop:   ${got.join(', ') || '(none)'}\n      static: ${want.join(', ')}`);
      }
    }
  }
  const pills = navPages.filter((f) => read(f).includes('id="nav-cart"'));
  if (pills.length !== navPages.length) {
    fail(`only ${pills.length}/${navPages.length} pages carry id="nav-cart", so the cart is invisible on the rest`);
  }
  // The account menu is injected by promo.js rather than written into 243
  // files, so the check is that the code is still there to do it.
  const promo = read('promo.js');
  for (const fn of ['mountAccount', 'paintCart', 'navBreakpointCss']) {
    if (!promo.includes(fn)) fail(`promo.js has lost ${fn}() — every static page loses that behaviour at once`);
  }
  notes.push(`nav: ${navPages.length} pages are shop-first, ${pills.length} carry the cart pill`);
}

// ---------- Inlined critical CSS (speed pass 2026-12-14) ----------
// The main static pages carry their own Tailwind build in <head> instead of
// linking /style.css. Regenerate in memory; a page whose markup gained a class
// its block does not have would render unstyled in that spot.
{
  let inlined;
  try { ({ inlined } = await import('./scripts/build-inline-css.mjs')); } catch (e) {
    fail(`scripts/build-inline-css.mjs failed to load: ${e.message}`);
  }
  if (inlined) {
    const { INLINE_PAGES } = await import('./scripts/build-inline-css.mjs');
    const stale = [];
    for (const p of INLINE_PAGES) {
      const html = read(`${p}.html`);
      if (!html.includes('<!-- inline-css:start')) { fail(`${p}.html links /style.css instead of its inlined block — run node scripts/build-inline-css.mjs`); continue; }
      try { if (inlined(html) !== html) stale.push(`${p}.html`); } catch (e) { fail(`inline CSS for ${p}.html: ${e.message}`); }
    }
    if (stale.length) fail(`stale inlined CSS in ${stale.join(', ')} — run node scripts/build-inline-css.mjs`);
    else notes.push(`inline css: ${INLINE_PAGES.length} pages, blocks current`);
  }
}

// ---------- Report ----------
const n = posts.length;
console.log(`posts ${n} | cards ${cardSlugs.length} | sitemap ${sitemapSlugs.length} | llms ${llmsSlugs.length} | redirects ${redirectSlugs.length} (= posts + 1)`);
// Popup festival calendar: never fails a deploy (a stale calendar is a quiet
// degrade, the panel falls back), but says so before it gets there.
{
  const src = readFileSync('promo.js', 'utf8');
  const dates = [...src.matchAll(/\['[a-z-]+', '[^']+', (\d{4}), (\d{1,2}), (\d{1,2})\]/g)]
    .map((m) => Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const left = dates.length ? Math.round((Math.max(...dates) - Date.now()) / 864e5) : 0;
  notes.push(`popup festivals: ${dates.length} dates, ${left} days of calendar left${left < 150 ? ' — WARNING: add next year\'s dates to FESTIVALS in promo.js' : ''}`);
}
for (const note of notes) console.log(`note: ${note}`);

if (failures.length) {
  console.error(`\n✗ ${failures.length} problem(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('\n✓ all blog invariants hold');
