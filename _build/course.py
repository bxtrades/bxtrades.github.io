"""Builds the free course from data/course.json.

  python3 _build/course.py

Writes learn/index.html (the course page) and learn/<id>.html (one page per lesson).
Add or move lessons in data/course.json, run this, and everything renumbers itself.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page, esc  # noqa: E402
from charts import svg as chart_svg  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, "data/course.json"), encoding="utf-8"))

import math
def test_size(lv):
    nq = min(10, sum(len(x.get("quiz", [])) for x in lv["lessons"]))
    return nq, math.ceil(nq * 0.8)

# Flatten into one numbered list
flat = []
for li, lv in enumerate(C["levels"]):
    for le in lv["lessons"]:
        flat.append(dict(le, level=lv, lnum=li + 1))
for i, le in enumerate(flat):
    le["n"] = i + 1
ids = [le["id"] for le in flat]
assert len(ids) == len(set(ids)), "Two lessons share an id"
TOTAL = len(flat)
os.makedirs(os.path.join(ROOT, "learn"), exist_ok=True)


def thumb(le):
    t = le["thumb"]
    return f'/images/videos/{t}'


# ---------- course page ----------
# Level tiles act as tabs: pick a level, see its lessons. Without JavaScript every level shows.
tiles, panels = [], []
for li, lv in enumerate(C["levels"]):
    rows = []
    lv_lessons = [x for x in flat if x["level"] is lv]
    for le in lv_lessons:
        vid = '<span class="ls-v" title="Has a video">▶</span>' if le.get("video") else ""
        rows.append(f'''<li data-id="{le["id"]}" data-title="{esc(le["title"])}"><a href="/learn/{le["id"]}"><span class="ls-n">{le["n"]:02d}</span><span class="ls-t">{esc(le["title"])}<small>{esc(le["idea"][:96].rsplit(" ", 1)[0] + ("…" if len(le["idea"]) > 96 else ""))}</small></span>{vid}<span class="ls-s" aria-hidden="true"></span><span class="sr-only ls-sr"></span></a></li>''')
    n = len(rows)
    tiles.append(f'''<button type="button" class="lt" role="tab" id="lt-{lv["id"]}" aria-controls="lv-{lv["id"]}" aria-selected="false" data-level="{lv["id"]}">
        <span class="lt-k">Level {li + 1}</span><b>{esc(lv["title"])}</b><span class="lt-b">{esc(lv["blurb"])}</span>
        <span class="lt-p"><i style="width:0"></i></span><span class="lt-c mono"><span data-lv-done>0</span>/{n} done</span></button>''')
    panels.append(f'''
    <section class="lv" id="lv-{lv["id"]}" role="tabpanel" aria-labelledby="lt-{lv["id"]}" data-level="{lv["id"]}">
      <header class="lv-head"><p class="lv-k">Level {li + 1} of {len(C["levels"])}</p><h2>{esc(lv["title"])}</h2><p class="lv-b">{esc(lv["blurb"])}</p><p class="lv-p mono"><span data-lv-done>0</span> of {n} done</p></header>
      <ol class="ls">{"".join(rows)}</ol>
      <a class="lv-test" href="/learn/test-{lv["id"]}" data-test="{lv["id"]}"><b>Level {li + 1} test</b><span>{test_size(lv)[0]} questions · get {test_size(lv)[1]} right to pass</span><em data-test-res></em></a>
    </section>''')
levels_html = ['<div class="lts" role="tablist" aria-label="Course levels">' + "".join(tiles) + '</div>'] + panels

hub_main = f'''  <main class="page course" data-total="{TOTAL}" data-ids="{" ".join(ids)}">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Free course</li></ol></nav>
    <p class="kicker">Free course · by Boris</p>
    <h1 class="page-title">Trading Made <span class="hl">Simple</span></h1>
    <p class="lead">{TOTAL} short lessons, from reading a candle to managing risk and your own mindset. Each one has simple explanations with charts, a practice drill and a quick quiz.</p>
    <div class="cprog">
      <div class="cprog-bar" role="progressbar" aria-valuemin="0" aria-valuemax="{TOTAL}" aria-valuenow="0" aria-label="Course progress"><i style="width:0"></i></div>
      <p class="mono"><b data-done>0</b> of {TOTAL} lessons done</p>
      <a class="btn primary" id="c-go" href="/learn/{ids[0]}">Start lesson 1 →</a>
    </div>
    <p class="lts-h mega-h">Pick a level</p>
    {"".join(levels_html)}
    <p class="small muted c-note">Your progress saves in this browser. Use <b>Sign in</b> at the top if you want it on every device.</p>
  </main>'''

SEO_TITLES = {  # lesson titles that don't read well with "explained simply" on the end
    "A full trade, start to finish": "A full trade from start to finish, step by step",
    "How and why the market moves": "Why does the market move? A simple explanation",
    "How to backtest": "How to backtest a trading strategy, step by step",
    "Following a trading plan": "How to make and follow a trading plan",
    "Keeping a trading journal": "How to keep a trading journal that helps",
    "Losing streaks are normal": "Losing streaks in trading: why they're normal",
    "What you can trade": "What can you trade? Forex, stocks, futures, crypto",
    "Where to put your stop loss": "Where to put your stop loss, with charts",
    "AMD: the daily cycle": "AMD (accumulation, manipulation, distribution) explained",
    "RSI: overbought and oversold": "RSI explained: overbought and oversold, with charts",
    "Trading around the news": "How to trade around the news (CPI, NFP, FOMC)",
}

def seo_title(t):
    """Lesson page titles worded the way people search ("fair value gaps explained")."""
    if t in SEO_TITLES:
        return SEO_TITLES[t] + " | BXTrades"
    long = f"{t} explained simply, with charts | BXTrades"
    return long if len(long) <= 62 else f"{t} explained simply | BXTrades"

open(os.path.join(ROOT, "learn/index.html"), "w", encoding="utf-8").write(page(
    "/learn/", "Free trading course: Trading Made Simple | BXTrades",
    f"A free beginner trading course in {TOTAL} short lessons: candlesticks, timeframes, support and resistance, liquidity, fair value gaps, sessions, risk to reward and leverage.",
    hub_main, current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/")],
    scripts='<script src="/learn.js?v=6"></script>'))

# ---------- lesson pages ----------
for i, le in enumerate(flat):
    lv = le["level"]
    prev = flat[i - 1] if i > 0 else None
    nxt = flat[i + 1] if i + 1 < TOTAL else None
    pic = f'<figure class="l-pic"><img src="/images/glossary/{le["pic"]}" alt="Diagram: {esc(le["title"].lower())}" loading="lazy" decoding="async"></figure>' if le.get("pic") and not le.get("sections") else ""
    pts = "".join(f"<li>{esc(p)}</li>" for p in le["points"])
    secs = []
    for sec in le.get("sections", []):
        h = [f'<section class="l-sec"><h2>{esc(sec["h"])}</h2>']
        h += [f"<p>{esc(p)}</p>" for p in sec.get("p", [])]
        if sec.get("chart"):
            cap = f'<figcaption>{esc(sec["cap"])}</figcaption>' if sec.get("cap") else ""
            h.append(f'<figure class="ch">{chart_svg(sec["chart"], sec.get("cap") or sec["h"])}{cap}</figure>')
        if sec.get("table"):
            t = sec["table"]
            h.append('<div class="l-tabwrap"><table class="l-tab"><thead><tr>' + "".join(f"<th>{esc(x)}</th>" for x in t["head"]) + "</tr></thead><tbody>" +
                     "".join("<tr>" + "".join(f"<td>{esc(x)}</td>" for x in r) + "</tr>" for r in t["rows"]) + "</tbody></table></div>")
        if sec.get("after"):
            h.append(f'<p>{esc(sec["after"])}</p>')
        if sec.get("example"):
            h.append('<div class="l-ex"><p class="l-h" style="margin-top:.2rem">Example</p>' + "".join(f"<p>{esc(x)}</p>" for x in sec["example"]) + "</div>")
        h.append("</section>")
        secs.append("".join(h))
    steps_html = ('<section class="l-sec"><h2>Step by step</h2><ol class="l-steps">' + "".join(f"<li>{esc(x)}</li>" for x in le["steps"]) + "</ol></section>") if le.get("steps") else ""
    words_html = ('<section class="l-sec"><h2>Key words</h2><div class="l-words">' + "".join(f"<div><b>{esc(w)}</b><span>{esc(d)}</span></div>" for w, d in le["words"]) + "</div></section>") if le.get("words") else ""
    if le.get("video"):
        vid_html = f'''<a class="l-vid" href="{le["video"]}" target="_blank" rel="noopener" data-goatcounter-click="course-video-{le["id"]}">
        <img src="{thumb(le)}" alt="" width="540" height="960" loading="lazy" decoding="async">
        <span>▶ Watch on TikTok <small>Trading Made Simple #{le["ep"]}</small></span>
      </a>'''
    else:
        vid_html = f'''<div class="l-vid l-novid" aria-hidden="true"><span class="nv-k">Free course</span><span class="nv-n">{le["lnum"]}.{[x["id"] for x in flat if x["level"] is lv].index(le["id"]) + 1}</span><span class="nv-t">{esc(le["title"])}</span><span class="nv-s">Video coming soon</span></div>'''
    # practice drills: the main one plus any extras
    all_dr = ([le["drill"]] if le.get("drill") else []) + le.get("drills", [])
    parts = []
    for di, dr in enumerate(all_dr):
        ans = ",".join(str(a) for a in dr["answer"]) if isinstance(dr["answer"], list) else str(dr["answer"])
        body = ""
        if dr.get("chart"):
            body += f'<figure class="ch dr-ch">{chart_svg(dr["chart"], dr["task"])}</figure>'
        if dr["type"] == "choice":
            body += '<div class="dr-os">' + "".join(f'<button type="button" class="qz-o" data-i="{k}">{esc(o)}</button>' for k, o in enumerate(dr["options"])) + "</div>"
        how = {"candle": "Tap or click a candle on the chart.", "level": "Tap or click a price level on the chart.", "choice": "Pick an answer."}[dr["type"]]
        count = f'<span class="dr-n">{di + 1} of {len(all_dr)}</span>' if len(all_dr) > 1 else ""
        title = "Try it yourself" if di == 0 else "Practice"
        parts.append(f'''<section class="dr{" dr-more" if di else ""}" data-type="{dr["type"]}" data-ans="{ans}" aria-labelledby="dr-h{di}">
      <h2 id="dr-h{di}">{title} {count}</h2>
      <p class="dr-task">{esc(dr["task"])}</p>
      <p class="dr-how muted">{how}</p>
      {body}
      <p class="dr-f" role="status"></p>
      <div class="dr-ex" hidden><p>{esc(dr["explain"])}</p></div>
      <div class="dr-hint" hidden>{esc(dr["hint"])}</div>
      <button type="button" class="dr-show" hidden>Show me the answer</button>
    </section>''')
    drill_html = "\n    ".join(parts)
    why_html = f'<p class="l-why"><b>Why it matters.</b> {esc(le["why"])}</p>' if le.get("why") else ""
    qs = []
    for qi, q in enumerate(le["quiz"]):
        # Mix up the answer order (the same way every build) so the right answer isn't always first
        k = (le["n"] + qi) % len(q["a"])
        order = list(range(len(q["a"])))[k:] + list(range(len(q["a"])))[:k]
        opts = "".join(f'<button type="button" class="qz-o" data-i="{pos}">{esc(q["a"][oi])}</button>' for pos, oi in enumerate(order))
        qs.append(f'<li class="qz-q" data-c="{order.index(q["c"])}"><p class="qz-t">{qi + 1}. {esc(q["q"])}</p><div class="qz-os">{opts}</div><p class="qz-f" role="status"></p></li>')
    steps = "".join(f'<a href="/learn/{x["id"]}" data-id="{x["id"]}" class="st{" here" if x is le else ""}" title="{esc(x["title"])}"{" aria-current=\"page\"" if x is le else ""}><span class="sr-only">Lesson {x["n"]}: {esc(x["title"])}</span></a>' for x in flat)
    nav = '<nav class="l-nav" aria-label="Lessons">'
    nav += f'<a class="l-prev" href="/learn/{prev["id"]}">← <span>{esc(prev["title"])}</span></a>' if prev else '<a class="l-prev" href="/learn/">← <span>All lessons</span></a>'
    nav += f'<a class="l-next btn primary" href="/learn/{nxt["id"]}">Next: {esc(nxt["title"])} →</a>' if nxt else '<a class="l-next btn primary" href="/learn/">Finish the course →</a>'
    nav += "</nav>"
    if not nxt or nxt["level"] is not lv:
        nav = (f'<a class="l-test" href="/learn/test-{lv["id"]}" data-test="{lv["id"]}"><span>You\'ve reached the end of Level {le["lnum"]}</span>'
               f'<b>Take the Level {le["lnum"]} test ›</b><small>{test_size(lv)[0]} questions from this level · get {test_size(lv)[1]} right to pass</small></a>') + nav
    main = f'''  <main class="page lesson" data-id="{le["id"]}" data-total="{TOTAL}" data-ids="{" ".join(ids)}">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">{esc(le["title"])}</li></ol></nav>
    <div class="cdots" aria-label="Course progress">{steps}</div>
    <p class="kicker">Level {le["lnum"]}: {esc(lv["title"])} · Lesson {le["n"]} of {TOTAL}</p>
    <h1 class="page-title">{esc(le["title"])}</h1>
    <div class="l-grid">
      {vid_html}
      <div class="l-body">
        <p class="l-idea">{esc(le["idea"])}</p>
        <div class="l-box"><p class="l-h">Picture it</p><p>{esc(le["picture"])}</p></div>
        {why_html}
        {pic}
        {"".join(secs)}
        {steps_html}
        <div class="l-box warn"><p class="l-h">Watch out</p><p>{esc(le["mistake"])}</p></div>
        {words_html}
        <div class="l-recap"><p class="l-h">Remember</p><ul>{pts}</ul></div>
        <a class="l-try" href="{le["try"][0]}">{esc(le["try"][1])} →</a>
      </div>
    </div>
    {drill_html}
    <section class="qz" aria-labelledby="qz-h">
      <h2 id="qz-h">Quick check</h2>
      <p class="muted">Get all three right and the lesson is ticked off.</p>
      <ol class="qz-list">{"".join(qs)}</ol>
      <p class="qz-done" role="status" hidden>✓ Lesson done. Nice one.</p>
      <button type="button" class="qz-again" hidden>Try again</button>
    </section>
    {nav}
  </main>'''
    open(os.path.join(ROOT, f'learn/{le["id"]}.html'), "w", encoding="utf-8").write(page(
        f'/learn/{le["id"]}', seo_title(le["title"]), le["idea"], main,
        current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), (le["title"], f'/learn/{le["id"]}')],
        scripts='<script src="/learn.js?v=6"></script>'))

# Remove pages for lessons that no longer exist
for f in os.listdir(os.path.join(ROOT, "learn")):
    if f.endswith(".html") and f != "index.html" and not f.startswith("test-") and f[:-5] not in ids:
        os.remove(os.path.join(ROOT, "learn", f))
# ---------- level tests: 10 random questions from the level's lesson quizzes, pass with 8 ----------
TEST_JS = open(os.path.join(os.path.dirname(__file__), "test.js"), encoding="utf-8").read()
for li, lv in enumerate(C["levels"]):
    lv_lessons = [x for x in flat if x["level"] is lv]
    qs = [{"q": q["q"], "a": q["a"], "c": q["c"], "l": x["id"], "t": x["title"]} for x in lv_lessons for q in x.get("quiz", [])]
    nxt_lv = C["levels"][li + 1] if li + 1 < len(C["levels"]) else None
    data = json.dumps({"id": lv["id"], "n": li + 1, "title": lv["title"], "qs": qs, "levels": [x["id"] for x in C["levels"]],
                       "next": ({"id": nxt_lv["id"], "n": li + 2, "title": nxt_lv["title"], "first": [x for x in flat if x["level"] is nxt_lv][0]["id"]} if nxt_lv else None)}, ensure_ascii=False)
    tmain = f'''  <main class="page tst" id="main">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Level {li + 1} test</li></ol></nav>
    <div id="tst" aria-live="polite"></div>
  </main>'''
    open(os.path.join(ROOT, f'learn/test-{lv["id"]}.html'), "w", encoding="utf-8").write(page(
        f'/learn/test-{lv["id"]}', f'Level {li + 1} test: {lv["title"]} | Free trading course | BXTrades',
        f'Test yourself on Level {li + 1} of the free trading course: {lv["title"].lower()}. 10 quick questions, get 8 right to pass.', tmain,
        current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), (f"Level {li + 1} test", f'/learn/test-{lv["id"]}')],
        scripts=f'<script>window.BX_TEST = {data};</script>\n<script>{TEST_JS}</script>'))

print(f"Built the course: {TOTAL} lessons in {len(C['levels'])} levels, plus {len(C['levels'])} level tests")
