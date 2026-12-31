"""Build data/search.json for the site search box.
Run from the repo root after adding pages, lessons or glossary terms:
    python3 _build/search_index.py
Each entry: t = title, d = short description, u = link, k = kind (Tool, Lesson, Glossary, Page)."""
import glob, html, json, re, pathlib

SKIP = {"404.html", "bio-banner.html", "live-banner.html", "new-home.html", "links.html"}
TOOLS = {"terminal", "plan", "review", "certificate", "quiz", "risk", "today", "calendar", "sessions", "replay", "backtester", "journal", "bullrun", "tracker",
         "prop-calculator", "prop-firms", "simulator", "consistency-rule-calculator", "cheatsheet", "candlestick-patterns-cheat-sheet", "chart-patterns-cheat-sheet", "smart-money-cheat-sheet", "order-types-cheat-sheet", "indicators-cheat-sheet", "trading-setups-cheat-sheet", "news-cheat-sheet", "risk-management-cheat-sheet", "trading-sessions-cheat-sheet", "market-correlation-cheat-sheet", "volume-profile-cheat-sheet", "futures-contracts-cheat-sheet", "prop-firm-eval-cheat-sheet", "trading-psychology-cheat-sheet", "trading-slang-cheat-sheet", "win-rate-cheat-sheet", "uk-trading-cheat-sheet", "backtests", "glossary", "tools", "league", "progress", "templates", "playground",
         "forex-position-size-calculator", "gold-lot-size-calculator", "futures-position-size-calculator", "crypto-position-size-calculator", "stock-position-size-calculator"}

def clean(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()

def meta(s, name):
    m = re.search(r'<meta name="%s" content="([^"]*)"' % name, s)
    return clean(m.group(1)) if m else ""

out = []
for f in sorted(glob.glob("*.html") + glob.glob("learn/*.html")):
    if pathlib.Path(f).name in SKIP:
        continue
    s = open(f, encoding="utf-8").read()
    if 'name="robots" content="noindex' in s:
        continue
    t = clean(re.search(r"<title>(.*?)</title>", s, re.S).group(1))
    t = re.split(r"\s+[|·]\s+BXTrades.*$", t)[0].strip() or "BXTrades"
    t = re.sub(r"(:\s*free trading lesson \d+| explained simply.*)$", "", t, flags=re.I)
    stem = f[:-5]
    if stem == "index":
        u, k, t = "/", "Page", "Home"
    elif stem == "learn/index":
        u, k = "/learn/", "Course"
    elif stem == "learn/find-your-level":
        u, k, t = "/" + stem, "Course", "Find your level"
    elif stem.startswith("learn/test-"):
        u, k = "/" + stem, "Test"
    elif stem.startswith("learn/"):
        u, k = "/" + stem, "Lesson"
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)
        if h1: t = clean(h1.group(1))
    else:
        u, k = "/" + stem, "Tool" if stem in TOOLS else "Page"
    out.append({"t": t, "d": meta(s, "description")[:160], "u": u, "k": k})

home = open("index.html", encoding="utf-8").read()
for q, a in re.findall(r"<details><summary>(.*?)</summary><p>(.*?)</p></details>", home, re.S):
    out.append({"t": clean(q), "d": clean(a)[:160], "u": "/#faq", "k": "FAQ"})

g = open("glossary.html", encoding="utf-8").read()
for gid, term, dd in re.findall(r'<div id="([^"]+)"><dt>(.*?)</dt><dd>(.*?)</dd>', g, re.S):
    own = re.search(r'class="term-page" href="([^"]+)"', dd)   # its own /what-is/ page, made by _build/seo.py
    dd = re.sub(r'<a class="(term-page|term-vid|term-lesson)".*?</a>', "", dd)
    out.append({"t": clean(term), "d": clean(dd)[:160], "u": own.group(1) if own else "/glossary#" + gid, "k": "Glossary"})

json.dump(out, open("data/search.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "entries")

# Small ordered lesson list for the XP panel's "next lesson" link (course.json is ~380 KB)
c = json.load(open("data/course.json", encoding="utf-8"))
lessons = [[l["id"], l["title"], lv["id"]] for lv in c["levels"] for l in lv["lessons"]]
json.dump(lessons, open("data/lessons.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(lessons), "lessons in data/lessons.json")
