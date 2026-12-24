"""Round 3 merges (2026-12-24): 46 suburb posts with 0 Google clicks in 90 days
(29 in a year) go into the two shop pages. Based on ../2026-11-07/merge_round2.py.
New this round: older redirects are repointed (no chains), topic counts are
recounted, and a link to a merged suburb is NOT repointed in place. That would leave
rows of links opening the same page, so the suburb stays as plain text and each
"Related Posts" list gets one shop card.
Run from the repo root (needs Python 3.11+). `check` as an argument only checks."""
import glob, os, re, subprocess, sys, tomllib

HP, RV = "eggless-cakes-harris-park", "eggless-cakes-riverstone"
HARRIS_PARK = """auburn beecroft birrong bonnyrigg bossley-park carlingford cherrybrook clyde
constitution-hill dundas-valley epping ermington fairfield lalor-park marsfield merrylands-west
newington northmead old-toongabbie parramatta pendle-hill pennant-hills prospect rosehill rydalmere
seven-hills silverwater smithfield villawood wentworth-point west-pennant-hills west-ryde westmead
woodville""".split()
RIVERSTONE = """beaumont-hills box-hill-sydney hassall-grove kings-langley mcgraths-hill minchinbury
mount-druitt north-kellyville northwest-sydney pitt-town richmond tallawong""".split()
MERGES = {f"eggless-cakes-{s}": HP for s in HARRIS_PARK} | {f"eggless-cakes-{s}": RV for s in RIVERSTONE}
assert (len(HARRIS_PARK), len(RIVERSTONE), len(MERGES)) == (34, 12, 46)
CARD_TEXT = {HP: "Eggless Cake Shop in Harris Park", RV: "Eggless Cake Shop in Riverstone"}

slug = lambda u: re.split(r"[?#]", u)[0].rsplit("/", 1)[-1].removesuffix(".html")
read = lambda p: open(p, encoding="utf-8").read()
def write(p, s): open(p, "w", encoding="utf-8").write(s)


def check():
    """Every redirect lands in one hop on a page that exists; nothing links to a merged address."""
    rules = [r for r in tomllib.load(open("netlify.toml", "rb"))["redirects"] if "*" not in r["from"] and ":" not in r["from"]]
    froms = [r["from"] for r in rules if r["status"] in (301, 302) and not r.get("conditions")]
    bad = [f"duplicate from {f}" for f in {f for f in froms if froms.count(f) > 1}]
    for r in rules:
        if r["status"] not in (301, 302):
            continue
        to = re.split(r"[?#]", r["to"])[0]
        if to.startswith("http"):
            continue
        if to in froms and to != r["from"]:
            bad.append(f"chain {r['from']} -> {to}")
        p = to.strip("/")
        if not any(os.path.isfile(x) for x in (p, f"{p}.html", f"{p}/index.html", "index.html" if not p else "")):
            bad.append(f"no page for {r['from']} -> {to}")
    for f, t in MERGES.items():
        for form in (f"/blog/{f}", f"/blog/{f}.html"):
            hit = [r for r in rules if r["from"] == form]
            if len(hit) != 1 or hit[0]["to"] != f"/blog/{t}" or hit[0]["status"] != 301 or not hit[0].get("force"):
                bad.append(f"wrong rule for {form}: {hit}")
    gone = re.compile(r"(?<![a-z0-9-])(%s)(?![a-z0-9-])" % "|".join(sorted(MERGES, key=len, reverse=True)))
    live = subprocess.run(["git", "ls-files", "-z", "-co", "--exclude-standard"], capture_output=True, text=True).stdout.split("\0")
    for p in live:
        if re.match(r"(seo-baseline|SEO|docs|skills|plans|context)/|netlify\.toml|blog/topic-ledger|[^/]*\.md$", p) or not os.path.isfile(p):
            continue
        try:
            s = read(p)
        except UnicodeDecodeError:
            continue
        bad += [f"{p} still names {m}" for m in set(gone.findall(s))]
    print(f"{len(rules)} redirects checked;", "OK" if not bad else "\n".join(bad))
    return not bad


def merge():
    # 1. netlify.toml: both address forms of each post, and every older rule that ended on one
    parts = read("netlify.toml").split("[[redirects]]")
    out, older = [parts[0]], 0
    for b in parts[1:]:
        frm = re.search(r'^\s*from = "([^"]+)"', b, re.M).group(1)
        to = re.search(r'^\s*to = "([^"]+)"', b, re.M).group(1)
        if slug(to) in MERGES:
            new = b.replace(f'to = "{to}"', f'to = "/blog/{MERGES[slug(to)]}"', 1)
            if slug(frm) == slug(to):
                rule = lambda f: f'\n  from = "{f}"\n  to = "/blog/{MERGES[slug(to)]}"\n  status = 301\n  force = true\n\n'
                m = re.match(r'\n  from = "[^"]+"\n  to = "[^"]+"\n  status = 301\n  force = true\n\n?', new)
                assert m, b
                out += [rule(frm), rule(frm.removesuffix(".html")) + new[m.end():]]
                continue
            older += 1
            b = new
        out.append(b)
    write("netlify.toml", "[[redirects]]".join(out))
    print("older redirects repointed:", older)

    # 2. sitemap + llms.txt
    sm = read("sitemap.xml")
    for f in MERGES:
        sm, n = re.subn(r"\s*<url>\s*<loc>https://numnumsbakery\.com\.au/blog/%s</loc>.*?</url>" % f, "", sm, flags=re.S)
        assert n == 1, f
    write("sitemap.xml", sm)
    ll = read("llms.txt").split("\n")
    keep = [l for l in ll if not any(l.startswith(f"- https://numnumsbakery.com.au/blog/{f} ") for f in MERGES)]
    assert len(ll) - len(keep) == 46
    write("llms.txt", "\n".join(keep))

    # 3. blog index: cards out, topic counts recounted
    L = read("blog/index.html").split("\n")
    for f in MERGES:
        i = next(i for i, l in enumerate(L) if f'href="/blog/{f}"' in l)
        start = max(j for j in range(i + 1) if "blog-card-wrap" in L[j])
        end = next(j for j in range(i, len(L)) if L[j] == L[start][: len(L[start]) - len(L[start].lstrip())] + "</div>")
        if "<!-- CARD -->" in L[start - 1]: start -= 1
        if not L[start - 1].strip(): start -= 1
        del L[start : end + 1]
    s = "\n".join(L)
    topics = [t.split() for t in re.findall(r'blog-card-wrap[^>]*data-topics="([^"]*)"', s)]
    def count(m):
        n = len(topics) if m.group(2) == "all" else sum(m.group(2) in t for t in topics)
        return f"{m.group(1)}{n}</span>"
    s = re.sub(r'(<label class="tag-item[^>]*data-tag="([^"]+)"(?:(?!</label>).)*?<span class="tag-count">)\d+</span>', count, s, flags=re.S)
    write("blog/index.html", s)
    print("cards left:", len(topics))

    # 4. delete the posts
    subprocess.run(["git", "rm", "-q", *[f"blog/{f}.html" for f in MERGES]], check=True)

    # 5. links on every other page
    SENTENCES = {  # sentences that only made sense around the old link
        'Read more: <a href="/blog/eggless-cakes-auburn">eggless cakes near Auburn</a>.':
            f'See opening times and directions for <a href="/blog/{HP}">our Harris Park shop</a>.',
        'or browse the <a href="/blog/eggless-cakes-parramatta">eggless cakes near Parramatta</a> post for context on the broader western Sydney coverage area.':
            f'or see <a href="/blog/{HP}">our Harris Park shop</a> for opening times and directions.',
        " For a wider view of this whole region, see our <a href=\"/blog/eggless-cakes-northwest-sydney\">north-west Sydney eggless cakes guide</a>.": "",
        'Wentworthville sits beside our <a href="/blog/eggless-cakes-westmead">Westmead</a> and <a href="/blog/eggless-cakes-merrylands-west">Merrylands</a> catchments, so you\'re in good company.':
            f'You can check opening times and directions for <a href="/blog/{HP}">our Harris Park shop</a> before you leave.',
    }
    CARD = re.compile(r'[ \t]*<a href="/blog/([a-z0-9-]+)" style="[^"]*(?:align-items:flex-start;gap:8px|display:block;text-decoration:none;padding:0\.75rem 0)[^"]*">'
                      r'\s*(?:<span[^>]*>(?:→|&rarr;)</span>|<div[^>]*>)\s*([^<]*?)\s*(</div>\s*(?:<div[^>]*>[^<]*</div>\s*)?)?</a>\n?')
    for p in sorted(glob.glob("*.html") + glob.glob("blog/*.html")):
        s = o = read(p)
        if not any(f in s for f in MERGES):
            continue
        me = os.path.basename(p)[:-5]
        for a, b in SENTENCES.items():
            s = s.replace(a, b)
        have = {m.group(1) for m in CARD.finditer(s)} | {me}
        seen = {me}                          # a card that opens the page it is on goes too
        def card(m):
            t = MERGES.get(m.group(1))
            if t and t not in have:          # first merged card becomes the one shop card
                have.add(t); seen.add(t)
                new = m.group(0).replace(f"/blog/{m.group(1)}", f"/blog/{t}").replace(m.group(2), CARD_TEXT[t])
                return new.replace(m.group(3), "</div>\n          ") if m.group(3) else new
            if t or m.group(1) in seen:      # others go, and so do repeats of the same page
                return ""
            seen.add(m.group(1))
            return m.group(0)
        s = CARD.sub(card, s)
        s = re.sub(r'<a href="/blog/(?:%s)"[^>]*>([^<]*)</a>' % "|".join(sorted(MERGES, key=len, reverse=True)), r"\1", s)
        if s != o:
            write(p, s); print("links:", p)


if __name__ == "__main__":
    if "check" not in sys.argv:
        merge()
    sys.exit(0 if check() else 1)
