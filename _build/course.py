"""Builds the free course from data/course.json.

  python3 _build/course.py

Writes learn/index.html (the course page) and learn/<id>.html (one page per lesson).
Add or move lessons in data/course.json, run this, and everything renumbers itself.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page, esc  # noqa: E402
from charts import svg as chart_svg  # noqa: E402


def side_w(spec):
    """Side-by-side charts share the column, so draw each one narrower: the labels then stay readable."""
    return {2: 420, 3: 300}.get(len(spec["panels"])) if spec.get("type") == "panels" else None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, "data/course.json"), encoding="utf-8"))

import math

FX_V = 5  # bump when course-fx.css / course-fx.js change (and in sw.js)
FX_CSS = f'<link rel="stylesheet" href="/course-fx.css?v={FX_V}">'
FX_JS = f'<script src="/course-fx.js?v={FX_V}"></script><script src="/chart-play.js?v=2"></script>'


# ---------- how lesson words look: highlights, coloured words, "Guess first" (texts in _build/course_marks.txt) ----------
MARKS, GUESS = {}, {}
_id = None
for _ln in open(os.path.join(ROOT, "_build/course_marks.txt"), encoding="utf-8"):
    _ln = _ln.rstrip("\n")
    if _ln.startswith("@"):
        _id = _ln[1:].strip()
    elif _ln.startswith("= "):
        MARKS.setdefault(_id, []).append(_ln[2:])
    elif _ln.startswith("? "):
        q_, a_, b_, c_, r_ = _ln[2:].split(" | ")
        GUESS[_id] = {"q": q_, "a": [a_, b_], "c": int(c_) - 1, "r": r_}

# Green means buyers, up and profit. Red means sellers, down and loss. Same colours as the candles, on every page.
_UP = r"higher highs?|higher lows?|uptrends?|buyers|going long|green candles?|take profit|bullish|\+\d[\d.]*R"
_DN = r"lower highs?|lower lows?|downtrends?|sellers|going short|red candles?|stop loss(?:es)?|bearish|[\u2212-]\d[\d.]*R"
_CW = re.compile(rf"(?<![\w+\u2212-])(?:(?P<u>{_UP})|(?P<d>{_DN}))(?!\w)", re.I)


def colour(t, seen=None):
    """Colour each buyer/seller word the first time it turns up in a paragraph (three at most, so it stays calm)."""
    seen = set() if seen is None else seen
    def f(m):
        w = m.group(0)
        if w.lower() in seen or len(seen) >= 3:
            return w
        seen.add(w.lower())
        return f'<b class="{"w-up" if m.group("u") else "w-dn"}">{w}</b>'
    return _CW.sub(f, esc(t))


USED = set()
def rich(t, lid=None):
    """Paragraph text with its highlight (if one of this lesson's phrases is in it) and coloured words."""
    for m in MARKS.get(lid, []):
        if m in t:
            USED.add((lid, m))
            a, b = t.split(m, 1)
            seen = set()
            return colour(a, seen) + f'<mark class="mk-l">{esc(m)}</mark>' + colour(b, seen)
    return colour(t)


# Each level has its own ink, like a set of notebooks: used on its cover, its numbers and its small labels.
INK = {"start-here": "#1f7a4d", "foundations": "#2f5f86", "first-trade": "#a8591a", "risk": "#6b6414", "stay-safe": "#26696d",
       "chart-patterns": "#7a5a12", "indicators": "#3a5590", "price-action": "#8a3b4c", "trading-day": "#a5620f", "news-and-economy": "#2c6785",
       "markets": "#4f6b22", "setups": "#1f6f5c", "psychology": "#8b4a2b", "putting-it-together": "#34527a", "your-numbers": "#2f5f86", "build-a-strategy": "#7d5320", "prop-firms": "#5f4a35",
       "big-picture": "#4a5a8c", "volume-profile": "#86601a", "advanced-smart-money": "#7a3f52"}
def ink(lid):
    return INK.get(lid, "#1f7a4d")


def bars_col(t):
    """Two-column tables that end in a percentage get a small bar, so you can see the difference and not only read it."""
    return len(t["head"]) == 2 and all(re.match(r"\d+(\.\d+)?%", r[1]) for r in t["rows"])


# The first practice question sits in the middle of the lesson, right after the part it's about. Default: after part 2.
TURN_AFTER = {k: 3 for k in ("value-area", "delta-and-absorption", "the-vix", "market-breadth", "internal-and-external-liquidity")}
TURN_AFTER.update({k: 99 for k in ("how-the-market-moves", "volume-and-vwap", "how-drawdown-works", "trading-the-news", "spotting-trading-scams", "what-you-need-to-start",
                              "trading-indices-and-futures", "what-a-trade-really-costs", "prop-firms-vs-live", "interest-rates", "revenge-trading", "atr-and-volatility", "correlation", "trading-styles")})


def pdf_link(lv, n, lesson=False):
    """Download link for the level's PDF (built by _build/pdf.py). Shows the file size when the PDF exists."""
    f = f"pdf/bxtrades-level-{n}-{lv['id']}.pdf"
    path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), f)
    size = f"{max(1, round(os.path.getsize(path) / 1024))} KB · " if os.path.exists(path) else ""
    label = f"Download Level {n} as a PDF" if lesson else "Download as a PDF"
    return (f'<a class="lv-pdf{" l-pdf" if lesson else ""}" href="/{f}" download data-goatcounter-click="pdf-level-{n}">'
            f'<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
            f'{label}<small>{size}read offline or print</small></a>')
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
    le["p"] = le["level"]["lessons"].index(next(x for x in le["level"]["lessons"] if x["id"] == le["id"])) + 1  # its number inside its own level: what visitors see
ids = [le["id"] for le in flat]
assert len(ids) == len(set(ids)), "Two lessons share an id"
TOTAL = len(flat)
os.makedirs(os.path.join(ROOT, "learn"), exist_ok=True)


def thumb(le):
    t = le["thumb"]
    return f'/images/videos/{t}'


def _words(o):
    if isinstance(o, str):
        return len(re.sub(r"<[^>]+>", " ", o).split())
    if isinstance(o, list):
        return sum(_words(x) for x in o)
    if isinstance(o, dict):
        return sum(_words(v) for k, v in o.items() if k not in ("id", "thumb", "pic", "video", "ep", "clip"))
    return 0


def lesson_min(le):
    """Rough time for one lesson: reading at 200 words a minute, plus about 2.5 minutes for the charts, drill and quiz."""
    w = _words({k: v for k, v in le.items() if k not in ("drill", "drills", "quiz", "level", "lnum", "n")})
    return max(3, round(w / 200 + 2.5))


# Small drawings for each level (trading shapes, not icons). Keyed by level id; anything new gets the candles.
_C = 'class="g-c"'
# What each level gives you, in one line. Shown on its notebook on /learn/.
GOAL = {
    "start-here": "Know what trading is, what you can trade and what to expect.",
    "foundations": "Read candles, spot a trend and mark key levels.",
    "first-trade": "Set up a practice account, follow a simple plan and place your first trade.",
    "risk": "Set a stop loss and work out how much to risk.",
    "stay-safe": "Spot scams, check a broker and see the real costs.",
    "chart-patterns": "Recognise the common shapes and what they often mean.",
    "indicators": "Use moving averages, RSI and VWAP without the clutter.",
    "price-action": "See where other traders' stops sit, and why price goes there.",
    "trading-day": "Know the busy hours, mark your levels and read the day.",
    "news-and-economy": "Know which news moves markets, and when to stay out.",
    "markets": "See how forex, stocks, gold and crypto each behave.",
    "setups": "Follow four setups with a clear entry, stop and target.",
    "psychology": "Stop revenge trades and stick to your plan.",
    "big-picture": "Check the dollar, bonds and the VIX before you trade.",
    "volume-profile": "Find the busy prices and see who's pushing.",
    "advanced-smart-money": "Use failed zones and pick smarter targets.",
    "putting-it-together": "Plan a full trade, and know when to sit out.",
    "your-numbers": "Tell if your trading really makes money.",
    "build-a-strategy": "Write clear rules, test them and know if they work.",
    "prop-firms": "Understand drawdown and plan for an eval.",
}
# The four stages (Beginner, Intermediate, Advanced, Trading for real) come from "stages" in data/course.json: one shelf each, five notebooks.
STAGES = C["stages"]
assert [x for st in STAGES for x in st["levels"]] == [lv["id"] for lv in C["levels"]], "stages and levels in data/course.json don't match"
STAGE_OF = {x: st for st in STAGES for x in st["levels"]}
ST_COL = {"beginner": "#3f8f63", "intermediate": "#5a6fae", "advanced": "#c9693f", "real": "#3a8a8a"}  # same as the Free course menu (site-extras.js)

GLYPH = {
    "start-here": '<line class="g-dash" x1="2" y1="34" x2="62" y2="34"/><polyline class="g-ln" points="6,30 22,30 22,22 38,22 38,14 54,14"/><circle class="g-dot-up" cx="54" cy="8" r="2.6"/>',
    "first-trade": '<line class="g-dash" x1="2" y1="8" x2="62" y2="8"/><line class="g-dash" x1="2" y1="33" x2="62" y2="33"/><polyline class="g-ln" points="4,14 14,26 24,22 34,27 60,9"/><circle class="g-dot-up" cx="34" cy="27" r="2.6"/>',
    "big-picture": '<path class="g-ln" d="M8 33 A24 24 0 0 1 56 33"/><path class="g-ln g-up-ln" d="M8 33 A24 24 0 0 1 20 12"/><path class="g-ln g-dn-ln" d="M44 12 A24 24 0 0 1 56 33"/><line x1="32" y1="33" x2="45" y2="17"/><circle class="g-dot-dn" cx="32" cy="33" r="2.8"/>',
    "volume-profile": '<rect class="g-up" x="30" y="4" width="10" height="5" rx="1"/><rect class="g-up" x="22" y="11" width="24" height="5" rx="1"/><rect class="g-up" x="10" y="18" width="50" height="5" rx="1"/><rect class="g-up" x="18" y="25" width="32" height="5" rx="1"/><rect class="g-up" x="27" y="32" width="16" height="5" rx="1"/>',
    "advanced-smart-money": '<rect class="g-box" x="14" y="16" width="46" height="8" rx="1.5"/><polyline class="g-ln" points="3,8 14,20 22,6 33,33 45,20 60,36"/><circle class="g-dot-dn" cx="45" cy="20" r="2.6"/>',
    "prop-firms": '<polyline class="g-ln" points="3,24 14,18 22,21 34,12 42,15 60,4"/><polyline class="g-ma" points="3,36 14,32 22,32 34,26 42,26 60,19"/>',
    "foundations": '<line x1="14" y1="8" x2="14" y2="34"/><rect class="g-up" x="10" y="14" width="8" height="14" rx="1.5"/><line x1="32" y1="5" x2="32" y2="30"/><rect class="g-dn" x="28" y="11" width="8" height="13" rx="1.5"/><line x1="50" y1="3" x2="50" y2="27"/><rect class="g-up" x="46" y="7" width="8" height="15" rx="1.5"/>',
    "price-action": '<line class="g-dash" x1="22" y1="13" x2="62" y2="13"/><polyline class="g-ln" points="3,33 14,21 22,27 34,13 41,19 58,4"/><circle class="g-dot-up" cx="45" cy="13" r="2.6"/>',
    "chart-patterns": '<line class="g-dash" x1="2" y1="28" x2="62" y2="28"/><polyline class="g-ln" points="3,35 13,20 20,28 32,7 44,28 51,20 61,35"/>',
    "indicators": '<polyline class="g-ln" points="3,30 9,24 14,27 20,17 26,21 32,12 38,16 44,9 50,14 56,6 61,9"/><path class="g-ma" d="M3 33 C 18 28, 26 22, 34 18 S 52 11, 61 10"/>',
    "news-and-economy": '<polyline class="g-ln" points="3,27 10,25 17,28 24,26 31,27 38,25"/><line x1="48" y1="2" x2="48" y2="38"/><rect class="g-up" x="44" y="7" width="8" height="25" rx="1.5"/><circle class="g-dot-dn" cx="9" cy="9" r="3.2"/>',
    "markets": '<rect class="g-box" x="2" y="2" width="28" height="16" rx="3"/><rect class="g-box" x="34" y="2" width="28" height="16" rx="3"/><rect class="g-box" x="2" y="22" width="28" height="16" rx="3"/><rect class="g-box" x="34" y="22" width="28" height="16" rx="3"/><polyline class="g-ln g-up-ln" points="6,14 12,11 17,12 22,7 27,6"/><polyline class="g-ln g-dn-ln" points="38,6 43,9 48,8 53,13 58,14"/><polyline class="g-ln g-up-ln" points="6,34 11,30 16,32 21,27 27,25"/><polyline class="g-ln" points="38,30 43,27 48,32 53,26 58,29"/>',
    "risk": '<rect class="g-tp" x="6" y="4" width="52" height="16" rx="2"/><rect class="g-sl" x="6" y="20" width="52" height="9" rx="2"/><line x1="6" y1="20" x2="58" y2="20"/><polyline class="g-ln" points="2,34 12,28 20,31 30,22 38,24 48,12 56,7"/>',
    "psychology": '<polyline class="g-ln" points="2,20 6,7 10,33 14,10 18,30 23,14 28,26 34,18 40,22 47,19.5 54,20.5 62,20"/>',
    "stay-safe": '<path class="g-ln" d="M32 4 L48 9 V20 C48 29 41 34 32 37 C23 34 16 29 16 20 V9 Z"/><polyline class="g-ln g-up-ln" points="25,20 30,25 40,14"/>',
    "trading-day": '<rect class="g-box" x="3" y="12" width="18" height="17" rx="2"/><line class="g-dash" x1="21" y1="12" x2="62" y2="12"/><line class="g-dash" x1="21" y1="29" x2="62" y2="29"/><polyline class="g-ln" points="5,20 10,14 15,27 21,19 30,24 38,10 44,14 60,4"/>',
    "setups": '<polyline class="g-ln" points="3,34 18,16 28,25 34,22 60,5"/><circle class="g-dot-up" cx="28" cy="25" r="2.6"/><line class="g-dash" x1="22" y1="32" x2="62" y2="32"/>',
    "your-numbers": '<line x1="3" y1="24" x2="61" y2="24"/><rect class="g-up" x="7" y="8" width="8" height="16" rx="1.5"/><rect class="g-dn" x="20" y="24" width="8" height="9" rx="1.5"/><rect class="g-dn" x="33" y="24" width="8" height="9" rx="1.5"/><rect class="g-up" x="46" y="4" width="8" height="20" rx="1.5"/>',
    "build-a-strategy": '<rect class="g-box" x="4" y="3" width="26" height="34" rx="3"/><polyline class="g-ln g-up-ln" points="9,11 12,14 17,8"/><polyline class="g-ln g-up-ln" points="9,20 12,23 17,17"/><polyline class="g-ln g-up-ln" points="9,29 12,32 17,26"/><line x1="20" y1="12" x2="26" y2="12"/><line x1="20" y1="21" x2="26" y2="21"/><line x1="20" y1="30" x2="26" y2="30"/><polyline class="g-ln" points="37,32 43,24 48,28 61,8"/>',
    "putting-it-together": '<polyline class="g-ln" points="3,34 12,27 18,30 27,21 33,24 44,13 52,15 60,6"/><circle class="g-dot-up" cx="18" cy="30" r="2.6"/><line x1="60" y1="6" x2="60" y2="0"/><path class="g-flag" d="M60 0 L 52 2.5 L 60 5 Z"/>',
}


def glyph(lid):
    return (f'<svg class="lt-g" viewBox="0 0 64 40" width="64" height="40" aria-hidden="true" focusable="false">'
            f'{GLYPH.get(lid, GLYPH["foundations"])}</svg>')


TEST_ICON = ('<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">'
             '<circle cx="20" cy="17" r="11" fill="none" stroke="currentColor" stroke-width="1.6"/>'
             '<circle cx="20" cy="17" r="7" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2.2"/>'
             '<path d="M15.8 17.2l2.9 2.9 5.6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
             '<path d="M13.5 26l-3 10 5.2-2.4 3 4.4 2.3-10.8M26.5 26l3 10-5.2-2.4-3 4.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>')


# Previous / next level links inside each level panel (plain #links, so they work without JavaScript too)
LVS = C["levels"]
def lv_arrow(j, kind):
    lab = "Previous level" if kind == "prev" else "Next level"
    if not 0 <= j < len(LVS):
        return f'<span class="lv-arr is-off" aria-hidden="true">{"←" if kind == "prev" else "→"}</span>'
    return f'<a class="lv-arr" href="#{LVS[j]["id"]}" data-lv-jump="{LVS[j]["id"]}" aria-label="{lab}: {esc(LVS[j]["title"])}" title="{lab}">{"←" if kind == "prev" else "→"}</a>'
def lv_card(j, kind):
    if not 0 <= j < len(LVS):
        return '<span class="lv-nc is-off"></span>'
    k = "Previous level" if kind == "prev" else "Next level"
    return f'<a class="lv-nc lv-nc-{kind}" href="#{LVS[j]["id"]}" data-lv-jump="{LVS[j]["id"]}"><span class="lv-nc-k mono">{"← " if kind == "prev" else ""}{k} · {j + 1:02d}{" →" if kind == "next" else ""}</span><b>{esc(LVS[j]["title"])}</b><span class="lv-nc-b">{esc(LVS[j]["blurb"])}</span></a>'

# ---------- course page ----------
# Level tiles act as tabs: pick a level, see its lessons. Without JavaScript every level shows.
tiles, panels, LV_MIN = [], [], {}
for li, lv in enumerate(C["levels"]):
    rows = []
    lv_lessons = [x for x in flat if x["level"] is lv]
    for le in lv_lessons:
        vid = '<span class="ls-v" title="Has a video">▶</span>' if le.get("video") or le.get("clip") else ""
        rows.append(f'''<li data-id="{le["id"]}" data-title="{esc(le["title"])}"><a href="/learn/{le["id"]}"><span class="ls-n">{le["p"]}</span><span class="ls-t">{esc(le["title"])}<small>{esc(le["idea"][:96].rsplit(" ", 1)[0] + ("…" if len(le["idea"]) > 96 else ""))}</small></span>{vid}<span class="ls-s" aria-hidden="true"></span><span class="sr-only ls-sr"></span></a></li>''')
    n = len(rows)
    mins = sum(lesson_min(x) for x in lv_lessons)
    vids = sum(1 for x in lv_lessons if x.get("video") or x.get("clip"))
    LV_MIN[lv["id"]] = mins
    nq, npass = test_size(lv)
    tiles.append(f'''<button type="button" class="lt" role="tab" id="lt-{lv["id"]}" aria-controls="lv-{lv["id"]}" aria-selected="false" data-level="{lv["id"]}" style="--lv:{ink(lv["id"])}">
        <span class="nb-cover" aria-hidden="true"><i></i><svg viewBox="0 0 200 240" preserveAspectRatio="none"><use href="#nb-{"ab"[li % 2]}"/></svg></span><svg class="nb-star" viewBox="0 0 24 24" aria-hidden="true"><use href="#nb-star"/></svg>
        <span class="lt-top"><span class="lt-k">Level {li + 1}</span><span class="lt-tag" data-lt-tag></span></span>
        <b>{esc(lv["title"])}</b><span class="lt-b">{esc(GOAL[lv["id"]])}</span>{glyph(lv["id"])}
        <span class="lt-x" aria-hidden="true">{"<i></i>" * n}</span>
        <span class="lt-c"><span class="lt-done" data-lv-state>Not started</span><span class="lt-min">{n} lessons, {mins} min</span></span></button>''')
    meta = [f"{n} lessons", f"~{mins} min"] + ([f"{vids} video{'s' if vids != 1 else ''}"] if vids else [])
    panels.append(f'''
    <section class="lv" id="lv-{lv["id"]}" role="tabpanel" aria-labelledby="lt-{lv["id"]}" data-level="{lv["id"]}" tabindex="-1" style="--lv:{ink(lv["id"])}">
      <div class="lv-top"><button type="button" class="lv-all" data-lv-all><span aria-hidden="true">↑</span> All levels</button><span class="lv-step mono">Level {li + 1} of {len(C["levels"])}</span><span class="lv-arrows">{lv_arrow(li - 1, "prev")}{lv_arrow(li + 1, "next")}</span></div>
      <header class="lv-head"><span class="lv-n" aria-hidden="true">{li + 1:02d}</span><p class="lv-k">{STAGE_OF[lv["id"]]["title"]} · Level {li + 1} of {len(C["levels"])}</p><h2>{esc(lv["title"])}</h2><p class="lv-goal"><b>By the end you can:</b> {esc(GOAL[lv["id"]][0].lower() + GOAL[lv["id"]][1:])}</p><ul class="lv-meta mono">{"".join(f"<li>{m}</li>" for m in meta)}</ul><p class="lv-p mono"><span data-lv-done>0</span> of {n} done</p><a class="btn primary lv-go" data-lv-go href="/learn/{lv_lessons[0]["id"]}">Start with lesson {lv_lessons[0]["n"]} →</a>{pdf_link(lv, li + 1)}</header>
      <div class="lv-body">
      <ol class="ls">{"".join(rows)}</ol>
      <a class="lv-test" href="/learn/test-{lv["id"]}" data-test="{lv["id"]}"><span class="lv-test-i">{TEST_ICON}</span><span class="lv-test-t"><b>Level {li + 1} test</b><span>{nq} questions · get {npass} right to pass</span><em data-test-res></em></span><span class="lv-test-go">Take the test <span aria-hidden="true">→</span></span></a>
      <nav class="lv-nav" aria-label="Other levels">{lv_card(li - 1, "prev")}{lv_card(li + 1, "next")}</nav>
      </div>
    </section>''')
from art import wobble, rr  # noqa: E402  hand-drawn outlines, see DESIGN.md "Drawings"
SYMBOLS = ('<svg width="0" height="0" class="nb-defs" aria-hidden="true"><symbol id="nb-a" viewBox="0 0 200 240" preserveAspectRatio="none"><path d="' + wobble(rr(2, 2, 196, 236, 10)) + '"/></symbol>'
           '<symbol id="nb-b" viewBox="0 0 200 240" preserveAspectRatio="none"><path transform="matrix(-1 0 0 -1 200 240)" d="' + wobble(rr(2, 2, 196, 236, 10)) + '"/></symbol>'
           '<symbol id="nb-board" viewBox="0 0 1200 20" preserveAspectRatio="none"><path d="' + wobble("M3 3H1197L1190 17H10Z") + '"/></symbol>'
           '<symbol id="nb-star" viewBox="0 0 24 24"><path d="' + wobble("M12 1.5L15 8.6L22.6 9.3L16.9 14.3L18.6 21.8L12 17.8L5.4 21.8L7.1 14.3L1.4 9.3L9 8.6Z") + '"/></symbol></svg>')
assert all(len(st["levels"]) == 5 for st in STAGES), "each shelf holds five notebooks"
_num = {lv["id"]: i + 1 for i, lv in enumerate(C["levels"])}
_les = lambda st: sum(len(lv["lessons"]) for lv in C["levels"] if lv["id"] in st["levels"])  # noqa: E731
_rng = lambda st: f'Levels {_num[st["levels"][0]]} to {_num[st["levels"][-1]]}'  # noqa: E731
# Stage tabs: learn.js shows one shelf at a time. Without JavaScript they are plain #links and every shelf shows.
STAGE_NAV = '<nav class="stg" aria-label="The four stages">' + "".join(
    f'''<a class="stg-c" href="#stage-{st["id"]}" data-stage="{st["id"]}" data-goatcounter-click="stage-{st["id"]}" style="--c:{ST_COL[st["id"]]}"><b>{st["title"]}</b><span class="stg-n"><span>{_rng(st)}</span><span data-stg></span></span></a>'''
    for st in STAGES) + "</nav>"
levels_html = ['<div class="shelves">' + "".join(
    f'''<section class="shf" id="stage-{st["id"]}" data-stage="{st["id"]}" style="--c:{ST_COL[st["id"]]}"><div class="shf-h"><span class="shf-k" aria-hidden="true">{k + 1}</span><div><h2>{st["title"]}</h2><p><b>{_rng(st)}.</b> By the end: {esc(st["goal"][0].lower() + st["goal"][1:])}</p></div><p class="shf-n" data-shf></p></div><div class="shf-row five" role="tablist" aria-label="{st["title"]}">{"".join(tiles[k * 5:k * 5 + 5])}</div><svg class="shf-board" viewBox="0 0 1200 20" preserveAspectRatio="none" aria-hidden="true"><use href="#nb-board"/></svg></section>'''
    for k, st in enumerate(STAGES)) + '</div>'] + panels
ALL_MIN = sum(LV_MIN.values())
HOURS = f"{ALL_MIN / 60:.1f}".rstrip("0").rstrip(".")
HOURS_R = round(ALL_MIN / 60)
RING_C = 326.7  # 2πr for r=52 in the progress ring

hub_main = f'''  <main class="page course nbk hub" data-total="{TOTAL}" data-ids="{" ".join(ids)}">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Free course</li></ol></nav>
    <div class="c-hero">
      <div class="c-hero-t">
        <h1 class="page-title">Trading Made <span class="hl">Simple</span></h1>
        <p class="lead">{TOTAL} short lessons, in order, from your first chart to your own strategy. All free, about {HOURS_R} hours in total.</p>
        <p class="fl-link" id="fl-hub">Know some already? <a href="/learn/find-your-level">Find your level</a> in 3 minutes.</p>
      </div>
      <div class="cprog">
        <div class="c-ring" aria-hidden="true"><svg viewBox="0 0 120 120" width="120" height="120"><circle class="c-ring-bg" cx="60" cy="60" r="52"/><circle class="c-ring-fg" cx="60" cy="60" r="52" stroke-dasharray="{RING_C}" stroke-dashoffset="{RING_C}"/></svg><span class="c-ring-n mono"><b data-pct>0</b>%</span></div>
        <div class="cprog-bar" role="progressbar" aria-valuemin="0" aria-valuemax="{TOTAL}" aria-valuenow="0" aria-label="Course progress"><i style="width:0"></i></div>
        <p class="mono"><b data-done>0</b> of {TOTAL} lessons done</p>
        <a class="btn primary" id="c-go" href="/learn/{ids[0]}">Start lesson 1 →</a>
      </div>
    </div>
    {SYMBOLS}<div class="lts-head"><h2 class="lts-h">Pick a level</h2>
      <div class="lf" id="lf" data-v="4" role="search">
        <label class="sr-only" for="lf-q">Search the lessons</label>
        <div class="lf-b"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 3.4Q17.6 3.6 17.5 10.4Q17.2 17.3 10.3 17.2Q3.4 16.9 3.6 10Q4 3.5 10.6 3.4M15.7 15.6L21 21.2"/></svg><input id="lf-q" type="search" placeholder="Search lessons, e.g. stop loss" autocomplete="off" spellcheck="false" maxlength="60" role="combobox" aria-expanded="false" aria-controls="lf-r" aria-autocomplete="list"><button type="button" class="lf-x" aria-label="Clear search" hidden>×</button></div>
        <p class="lf-t" hidden></p>
        <div class="lf-p"><p class="lf-n" role="status"></p>
        <ul class="lf-r" id="lf-r" role="listbox" aria-label="Matching lessons" hidden></ul></div>
      </div>
    </div>
    {STAGE_NAV}
    {"".join(levels_html)}
    <section class="c-more" aria-labelledby="c-more-h"><h2 id="c-more-h">Keep it going</h2>
      <section class="sk" data-sk="course" aria-label="Daily streak" hidden></section>
      <div data-path-here></div>
      <p class="fl-link rd-link">Want to practise? <a href="/learn/real-days">Real days</a> plays five real Nasdaq days, one candle at a time.</p>
      <div class="c-mst"></div>
    </section>
    <a class="c-play" href="/playground" data-goatcounter-click="course-playground"><b>Try the playgrounds</b><span>Slide and drag to see what risk, stops and leverage really do. 2 minutes, no reading.</span></a>
    <p class="small muted c-note">Your progress saves in this browser. Use <b>Sign in</b> at the top if you want it on every device.</p>
  </main>'''

SEO_TITLES = {
    "What is trading?": "What is trading? A simple explanation for beginners",
    "What to expect (the honest version)": "Do most traders lose money? The honest numbers",
    "What you need to get started": "What you need to start trading (it's mostly free)",
    "Your first practice trade": "How to place your first practice trade, step by step",
    "How a trade makes or loses money": "How do you make money trading? A simple explanation",
    "Trading words you'll hear everywhere": "Trading words for beginners, in plain English",
    "Your first look at a chart": "How to read a trading chart for the first time",
    "Mark up your first chart, step by step": "How to mark up a chart, step by step",
    "Open your practice account": "How to open a free paper trading account",
    "The order ticket, box by box": "How to fill in an order ticket, box by box",
    "How big should your first trade be?": "How big should your first trade be? Simple sums",
    "A simple plan for your first trade": "A simple first trading plan for beginners",
    "What to do while your trade is open": "What to do while a trade is open",
    "What to do after your first trade": "What to do after your first trade",
    "Your next 20 practice trades": "Why you should take 20 practice trades first",
    "How drawdown really works": "Prop firm drawdown explained: trailing, EOD, intraday",
    "Daily limits and consistency rules": "Prop firm consistency rule and daily loss limit",
    "Sizing trades for an eval": "How to size trades for a prop firm eval",
    "Your eval game plan": "How to pass a prop firm eval: a simple game plan",
    "After you pass: funded and payouts": "Funded accounts and payouts explained",  # lesson titles that don't read well with "explained simply" on the end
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
    f"A free trading course for complete beginners: {TOTAL} short lessons in order, from what trading is to your first practice trade, risk, strategy and prop firm evals.",
    hub_main, current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/")],
    head_extra=FX_CSS + '\n  <link rel="stylesheet" href="/notebook.css?v=9">', scripts='<script src="/learn.js?v=22"></script><script src="/lesson-find.js?v=2"></script><script src="/level-check.js?v=3"></script>' + FX_JS))

# ---------- lesson search (lesson-find.js): title, idea, headings and key words of every lesson. Raise data-v on #lf when it changes ----------
FIND = []
for _i, _lv in enumerate(C["levels"]):
    for _l in _lv["lessons"]:
        FIND.append({"id": _l["id"], "n": len(FIND) + 1, "t": _l["title"], "v": _i + 1, "l": _lv["title"], "c": ink(_lv["id"]),
                     "d": _l["idea"], "h": [x["h"] for x in _l["sections"]], "w": [w[0] for w in _l["words"]]})
# What the menu and /today need from the course: 1 MB of lessons down to a small list
json.dump({"levels": [{"id": lv["id"], "title": lv["title"], "lessons": [{k: x[k] for k in ("id", "title", "idea", "thumb") if x.get(k)} for x in lv["lessons"]]} for lv in C["levels"]]},
          open(os.path.join(ROOT, "data/course-menu.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
json.dump(FIND, open(os.path.join(ROOT, "data/lesson-search.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

# ---------- find your level (questions in level_check.json, page logic in level-check.js) ----------
CHK = json.load(open(os.path.join(ROOT, "_build/level_check.json"), encoding="utf-8"))
_titles = {l["id"]: l["title"] for lv in C["levels"] for l in lv["lessons"]}
_lvof = {l["id"]: lv["id"] for lv in C["levels"] for l in lv["lessons"]}
for g in CHK:
    for q in g["q"]:
        assert _lvof[q["l"]] == g["lv"] and len(set(q["a"])) == 4, q["q"]
CHK_DATA = json.dumps({"q": CHK, "t": {q["l"]: _titles[q["l"]] for g in CHK for q in g["q"]},
    "lv": [{"id": lv["id"], "n": i + 1, "t": lv["title"], "c": ink(lv["id"]), "f": lv["lessons"][0]["id"], "b": GOAL[lv["id"]]} for i, lv in enumerate(C["levels"])]}, ensure_ascii=False).replace("</", "<\\/")
def _tick(d):
    return f'<svg class="px-pen" viewBox="0 0 30 30" aria-hidden="true"><path d="{d}" fill="none" stroke="var(--green)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
_T = _tick("M4 16Q8.600 19.800 11 24Q18 12.500 27 4")
open(os.path.join(ROOT, "learn/find-your-level.html"), "w", encoding="utf-8").write(page(
    "/learn/find-your-level", "Find your trading level: free 3-minute check | BXTrades",
    "Already know some trading basics? Answer a few quick questions and find out which level of the free course to start at.",
    f'''  <main class="page fl-page nbk">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Find your level</li></ol></nav>
    <div class="fl-intro" id="fl-intro">
      <p class="kicker">Free course</p>
      <h1 class="page-title">Find your <span class="hl">level</span></h1>
      <p class="lead">Already know some trading? Skip what you know and start in the right place.</p>
      <ul><li>{_T}<span>Questions start easy and get harder.</span></li><li>{_T}<span>It stops when it finds your level, so it takes 3 minutes at most.</span></li><li>{_T}<span>Not sure? Say so. Guessing only puts you in the wrong place.</span></li></ul>
      <button type="button" class="btn primary" id="fl-start">Start →</button>
      <p class="fl-link">Never traded before? <a href="/learn/{ids[0]}">Go straight to lesson 1</a>.</p>
    </div>
    <div class="fl" id="fl" hidden></div>
    <noscript><p>This check needs JavaScript. You can <a href="/learn/">pick a level yourself</a> instead.</p></noscript>
    <script type="application/json" id="fl-data">{CHK_DATA}</script>
  </main>''',
    current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Find your level", "/learn/find-your-level")],
    head_extra='<link rel="stylesheet" href="/notebook.css?v=9">\n  <link rel="stylesheet" href="/pro.css?v=6">',
    scripts='<script src="/pro-ink.js?v=1"></script><script src="/level-check.js?v=3"></script>'))

# ---------- lesson pages ----------
for i, le in enumerate(flat):
    lv = le["level"]
    prev = flat[i - 1] if i > 0 else None
    nxt = flat[i + 1] if i + 1 < TOTAL else None
    pic = f'<figure class="l-pic"><img src="/images/glossary/{le["pic"]}?v=2" alt="Diagram: {esc(le["title"].lower())}" loading="lazy" decoding="async"></figure>' if le.get("pic") and not le.get("sections") else ""
    pts = "".join(f"<li>{colour(p)}</li>" for p in le["points"])
    secs = []
    toc = []
    for sec in le.get("sections", []):
        sid = re.sub(r"[^a-z0-9]+", "-", sec["h"].lower()).strip("-")
        sid = "steps-on-the-chart" if sid == "step-by-step" else sid  # "step-by-step" is taken by the steps list below
        toc.append((sid, sec["h"]))
        h = [f'<section class="l-sec l-num" id="{sid}"><h2><span class="l-no" aria-hidden="true">{len(toc)}</span>{esc(sec["h"])}</h2>']
        h += [f"<p>{rich(p, le['id'])}</p>" for p in sec.get("p", [])]
        if sec.get("chart"):
            cap = f'<figcaption>{esc(sec["cap"])}</figcaption>' if sec.get("cap") else ""
            alt_ = sec.get("cap") or sec["h"]
            # Two drawings of the same chart: wide for computers, narrower for phones so the labels stay readable
            h.append(f'<figure class="ch"><div class="ch-d">{chart_svg(sec["chart"], alt_, w=side_w(sec["chart"]))}</div><div class="ch-m" aria-hidden="true">{chart_svg(sec["chart"], alt_, w=420)}</div>{cap}</figure>')
        if sec.get("table"):
            t = sec["table"]
            two, bar = len(t["head"]) == 2, bars_col(t)
            cell = lambda ci, x: esc(x) + (f'<i class="l-bar" style="--p:{re.match(r"[0-9.]+", x).group(0)}%" aria-hidden="true"></i>' if bar and ci == 1 else "")
            h.append(f'<div class="l-tabwrap"><table class="l-tab{" two" if two else ""}{" has-bar" if bar else ""}"><thead><tr>' + "".join(f"<th>{esc(x)}</th>" for x in t["head"]) + "</tr></thead><tbody>" +
                     "".join("<tr>" + "".join(f'<td data-label="{esc(t["head"][ci]) if ci < len(t["head"]) else ""}">{cell(ci, x)}</td>' for ci, x in enumerate(r)) + "</tr>" for r in t["rows"]) + "</tbody></table></div>")
        if sec.get("after"):
            h.append(f'<p>{rich(sec["after"], le["id"])}</p>')
        if sec.get("example"):
            h.append('<div class="l-ex"><p class="l-h" style="margin-top:.2rem">Example</p>' + "".join(f"<p>{colour(x)}</p>" for x in sec["example"]) + "</div>")
        h.append("</section>")
        secs.append("".join(h))
    # Playgrounds: hands-on toys (playground.js) for lessons where dragging and sliding teaches more than reading
    PLAY_T = {"ruin": "See what risk does over 100 trades", "stop": "Drag the stop, watch the size", "leverage": "The same move at different leverage",
              "candle": "Build your own candle", "zoom": "Zoom from 5 minutes to daily", "hunt": "Watch a stop hunt happen",
              "bos": "Spot the break, candle by candle", "fvg": "Watch a gap form and fill", "sessions": "Drag through a trading day",
              "avg": "Change the length, watch the line", "rsi": "Change the RSI length", "fib": "Drag the swing, watch the levels"}
    play_html = "".join(f'<section class="l-sec pgd-sec" id="play-{k}"><h2>Play with it: {PLAY_T[k]}</h2><div class="pgd" data-pg="{k}"></div></section>' for k in le.get("play", []))
    steps_html = ('<section class="l-sec" id="step-by-step"><h2>Step by step</h2><ol class="l-steps">' + "".join(f"<li>{colour(x)}</li>" for x in le["steps"]) + "</ol></section>") if le.get("steps") else ""
    words_html = ('<section class="l-sec l-kw" id="key-words"><h2>Key words</h2><p class="l-kw-h">Say what each one means in your head, then tap to check.</p><div class="l-cards">' +
                  "".join(f'<details class="fc"><summary>{esc(w)}</summary><p>{esc(d)}</p></details>' for w, d in le["words"]) + "</div></section>") if le.get("words") else ""
    if le.get("video"):
        vid_html = f'''<a class="l-vid" href="{le["video"]}" target="_blank" rel="noopener" data-goatcounter-click="course-video-{le["id"]}">
        <img src="{thumb(le)}" alt="" width="540" height="960" loading="lazy" decoding="async">
        <span>▶ Watch on TikTok <small>Trading Made Simple #{le["ep"]}</small></span>
      </a>'''
    else:
        vid_html = ""
    # On phones the video is a small button next to the others, not a big card above the lesson
    vid_chip = f'<a class="l-vchip" href="{le["video"]}" target="_blank" rel="noopener" data-goatcounter-click="course-video-{le["id"]}">▶ Video</a>' if le.get("video") else ""
    # practice drills: the main one plus any extras
    all_dr = ([le["drill"]] if le.get("drill") else []) + le.get("drills", [])
    parts = []
    for di, dr in enumerate(all_dr):
        ans = ",".join(str(a) for a in dr["answer"]) if isinstance(dr["answer"], list) else str(dr["answer"])
        body = ""
        if dr.get("chart"):
            body += f'<figure class="ch dr-ch"><div class="ch-d">{chart_svg(dr["chart"], dr["task"])}</div><div class="ch-m">{chart_svg(dr["chart"], dr["task"], w=420)}</div></figure>'
        if dr["type"] == "choice":
            body += '<div class="dr-os">' + "".join(f'<button type="button" class="qz-o" data-i="{k}">{esc(o)}</button>' for k, o in enumerate(dr["options"])) + "</div>"
        how = {"candle": "Tap or click a candle on the chart.", "level": "Tap or click a price level on the chart.", "choice": "Pick an answer."}[dr["type"]]
        count = f'<span class="dr-n">{di + 1} of {len(all_dr)}</span>' if len(all_dr) > 1 else ""
        title = "Your turn" if di == 0 else "Practice"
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
    # The first one goes in the middle of the lesson; the rest come at the end, before the quick check
    turn_at = min(TURN_AFTER.get(le["id"], 2), len(secs)) if parts and secs else 0
    if turn_at:
        secs.insert(turn_at, parts[0])
    drill_html = "\n    ".join(parts[1:] if turn_at else parts)
    # "In this lesson": a contents list in the side column on computers (like the docs on Stripe's site)
    toc_items = [(i_, t_) for i_, t_ in toc]
    if turn_at:
        toc_items.insert(turn_at, ("dr-h0", "Your turn"))
    toc_items = toc_items + ([("step-by-step", "Step by step")] if le.get("steps") else []) + [(f"play-{k}", "Play with it") for k in le.get("play", [])[:1]]
    toc_items += ([("dr-h1", "Practice")] if len(all_dr) > 1 else []) + [("qz-h", "Quick check")]
    toc_html = ('<nav class="l-toc" aria-label="In this lesson"><p>In this lesson</p><ol>' + "".join(f'<li><a href="#{i_}">{esc(t_)}</a></li>' for i_, t_ in toc_items) + "</ol></nav>")
    why_html = f'<p class="l-why"><b>Why it matters.</b> {colour(le["why"])}</p>' if le.get("why") else ""
    qs = []
    for qi, q in enumerate(le["quiz"]):
        # Mix up the answer order (the same way every build) so the right answer isn't always first
        k = (le["n"] + qi) % len(q["a"])
        order = list(range(len(q["a"])))[k:] + list(range(len(q["a"])))[:k]
        opts = "".join(f'<button type="button" class="qz-o" data-i="{pos}">{esc(q["a"][oi])}</button>' for pos, oi in enumerate(order))
        qs.append(f'<li class="qz-q" data-c="{order.index(q["c"])}"{f' data-e="{esc(q["e"])}"' if q.get("e") else ""}><p class="qz-t">{qi + 1}. {esc(q["q"])}</p><div class="qz-os">{opts}</div><p class="qz-f" role="status"></p></li>')
    lv_flat = [x for x in flat if x["level"] is lv]
    pos = lv_flat.index(le) + 1
    steps = "".join(f'<a href="/learn/{x["id"]}" data-id="{x["id"]}" class="st{" here" if x is le else ""}" title="{esc(x["title"])}"{" aria-current=\"page\"" if x is le else ""}><span class="sr-only">Lesson {x["p"]}: {esc(x["title"])}</span></a>' for x in lv_flat)
    ends = not nxt or nxt["level"] is not lv  # last lesson of a level: the test is the one yellow step, the next lesson is quiet
    nav = f'<nav class="l-nav{" after-test" if ends else ""}" aria-label="Lessons">'
    nav += f'<a class="l-prev" href="/learn/{prev["id"]}">← <span>{esc(prev["title"])}</span></a>' if prev else '<a class="l-prev" href="/learn/">← <span>All lessons</span></a>'
    nav += (f'<a class="l-next btn primary" href="/learn/{nxt["id"]}"><span class="l-next-k">Up next · {"" if nxt["level"] is lv else f"Level {nxt['lnum']}, l"}{"L" if nxt["level"] is lv else ""}esson {nxt["p"]}</span><b>{esc(nxt["title"])}</b>{glyph(nxt["level"]["id"])}<span class="l-next-go" aria-hidden="true">→</span></a>'
            if nxt else '<a class="l-next btn primary" href="/learn/"><span class="l-next-k">That\'s every lesson</span><b>Finish the course</b><span class="l-next-go" aria-hidden="true">→</span></a>')
    nav += "</nav>"
    if ends:
        nav = (f'<a class="l-test" href="/learn/test-{lv["id"]}" data-test="{lv["id"]}"><i class="l-test-i">{TEST_ICON}</i><span>You\'ve reached the end of Level {le["lnum"]}</span>'
               f'<b>Take the Level {le["lnum"]} test ›</b><small>{test_size(lv)[0]} questions from this level · get {test_size(lv)[1]} right to pass</small></a>') + nav
    # 60-second version: 4 swipeable cards built from the lesson's own idea, picture, recap and mistake (like Duolingo: no textbook feel)
    charts = [sec for sec in le.get("sections", []) if sec.get("chart")]
    def qpic(k):
        if k < len(charts):
            return f'<figure class="qk-ch">{chart_svg(charts[k]["chart"], charts[k].get("cap") or charts[k]["h"], w=420)}</figure>'
        if k == 0 and le.get("pic"):
            return f'<figure class="qk-ch"><img src="/images/glossary/{le["pic"]}?v=2" alt="" loading="lazy"></figure>'
        return ""
    qcards = [
        ("The idea", f'<p class="qk-big">{esc(le["idea"])}</p>' + qpic(0)),
        ("Picture it", f'<p>{esc(le["picture"])}</p>' + qpic(1)),
        ("Remember", '<ul class="qk-pts">' + "".join(f"<li>{esc(x)}</li>" for x in le["points"]) + "</ul>"),
        ("Watch out", f'<p>{esc(le["mistake"])}</p><div class="qk-end"><a class="btn primary" href="#qz-h" data-qk="quiz">Take the 3-question check</a><button type="button" class="btn" data-qk="full">Read the full lesson</button></div>'),
    ]
    quick_html = ('<section class="qk" aria-label="60-second version"><div class="l-acts"><button type="button" class="qk-open" aria-expanded="false"><b>60-second version</b></button>' + vid_chip + '</div>'
                  '<div class="qk-deck" hidden><div class="qk-bar"><i></i></div><div class="qk-track">' +
                  "".join(f'<article class="qk-card{" warn" if t == "Watch out" else ""}" aria-label="Card {ci + 1} of 4: {t}"><p class="qk-n">{ci + 1} / 4 · {t}</p>{b}</article>' for ci, (t, b) in enumerate(qcards)) +
                  '</div><div class="qk-nav"><button type="button" class="btn qk-prev" aria-label="Previous card">←</button><button type="button" class="btn primary qk-next">Next →</button></div></div></section>')
    clip = le.get("clip")  # our own explainer video (made with _build/video): the first thing on the page, because most visitors come from TikTok
    clip_html = (f'<figure class="lclip" id="watch"><div class="lclip-v"><video src="{clip["src"]}" poster="{clip["poster"]}" width="1280" height="720" preload="none" playsinline controls data-clip="{le["id"]}" aria-label="Video: {esc(le["title"])}"></video><button type="button" class="lclip-b" hidden aria-label="Play the video"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l14-8.5z"/></svg></span></button></div>'
                 f'<figcaption><b>Watch it first</b> {clip["len"]}, with captions. Or read the full lesson below.</figcaption></figure>') if clip else ""
    gs = GUESS.get(le["id"])
    guess_html = (f'<section class="gs" data-c="{gs["c"]}" data-id="{le["id"]}" aria-labelledby="gs-q"><p class="gs-k">Quick guess before you read on <span class="gs-n">No score, just a guess</span></p><p class="gs-q" id="gs-q">{esc(gs["q"])}</p>'
                  '<div class="gs-os">' + "".join(f'<button type="button" data-i="{k}">{esc(a)}</button>' for k, a in enumerate(gs["a"])) + "</div>"
                  f'<p class="gs-a" role="status" data-r="{esc(gs["r"])}"></p></section>') if gs else ""
    n_ch = len([x for x in le.get("sections", []) if x.get("chart")])
    plural = lambda n, w: f"{n} {w}{'' if n == 1 else 's'}"
    chips = "".join(f"<li>{x}</li>" for x in [f"About {lesson_min(le)} min"] + ([plural(n_ch, "chart")] if n_ch else []) + ([plural(len(all_dr), "practice question")] if all_dr else []) + ([f"Something to play with"] if le.get("play") else []))
    main = f'''  <main class="page lesson" style="--lv:{ink(lv["id"])}" data-id="{le["id"]}" data-total="{TOTAL}" data-ids="{" ".join(ids)}">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">{esc(le["title"])}</li></ol></nav>
    <div class="l-grid">
      <aside class="l-side">{vid_html}{toc_html}</aside>
      <div class="l-body">
    <header class="cv">
      <span class="cv-art" aria-hidden="true">{glyph(lv["id"])}</span>
      <div class="l-hero">
        <a class="l-lvl" href="/learn/#{lv["id"]}">{glyph(lv["id"])}<span><small>{STAGE_OF[lv["id"]]["title"]} · Level {le["lnum"]}</small>{esc(lv["title"])}</span></a>
        <div class="l-track"><div class="cdots" aria-label="Lessons in this level">{steps}</div><span class="l-goal-b" aria-hidden="true">{glyph(lv["id"])}</span></div>
        <p class="l-goal" data-lv="{lv["id"]}" data-n="{le["lnum"]}">Finish all {len(lv_flat)} and pass the test to earn your Level {le["lnum"]} badge</p>
      </div>
      <p class="cv-k">Lesson {pos} of {len(lv_flat)}</p>
      <h1 class="page-title">{esc(le["title"])}</h1>
      <ul class="cv-in" aria-label="What's in this lesson">{chips}</ul>
    </header>
    {clip_html}
    <p class="l-idea l-lead">{esc(le["idea"])}</p>
    {quick_html}
        {guess_html}
        {why_html}
        <div class="l-box pic"><p class="l-h">Picture it</p><p>{esc(le["picture"])}</p></div>
        {pic}
        {"".join(secs)}
        {steps_html}
        {play_html}
        <div class="l-box warn"><p class="l-h">Watch out</p><p>{colour(le["mistake"])}</p></div>
        {words_html}
        <div class="l-recap"><p class="l-h">Remember</p><ul>{pts}</ul></div>
    {drill_html}
    <section class="qz" aria-labelledby="qz-h">
      <h2 id="qz-h">Quick check</h2>
      <p class="muted">Get all three right and the lesson is ticked off.</p>
      <ol class="qz-list">{"".join(qs)}</ol>
      <p class="qz-done" role="status" hidden>✓ Lesson done. Nice one.</p>
      <button type="button" class="qz-again" hidden>Try again</button>
    </section>
    {nav}
    <p class="l-edu"><b>Education only, not financial advice.</b> The examples show how things work. They aren't tips to buy or sell, and most people who trade lose money. <a href="/terms">Read the full terms</a></p>
    <div class="l-after">
    <div class="hp" data-hp="{le["id"]}"><b>Was this lesson helpful?</b><div class="hp-btns"><button type="button" data-hp-v="yes" aria-pressed="false">👍 Yes</button><button type="button" data-hp-v="no" aria-pressed="false">👎 Not really</button></div><p class="hp-msg" role="status"></p></div>
    <details class="la"><summary>Stuck on something? Ask in the Discord</summary><div class="ask">
      <p>Ask in <b>❓ questions</b> on my free Discord. No question is too basic. Someone in the server, often me, will help.</p>
      <div class="ask-go">
        <a class="btn primary" href="https://discord.com/channels/1565385965348847718/1565393456099229776" target="_blank" rel="noopener" data-ask="{esc(f'Level {le["lnum"]}, lesson {le["p"]}: {le["title"]}')}" data-goatcounter-click="ask-{le["id"]}">Ask about this lesson ↗</a>
        <a class="ask-join" href="https://discord.gg/6UCdDEGptX" target="_blank" rel="noopener" data-goatcounter-click="ask-join-{le["id"]}">Not in the server yet? Join free first</a>
      </div>
      <p class="ask-tip small">Tip: we copy "<span>{esc(f'Level {le["lnum"]}, lesson {le["p"]}: {le["title"]}')}</span>" for you, so you can paste it as your post title. Pick the <b>Beginner</b> tag.</p>
    </div></details>
    <details class="la"><summary>Get the week ahead by email</summary><div data-nl="lesson"></div></details>
    <div class="la-links">{f'<a class="l-try" href="{le["try"][0]}">{esc(le["try"][1])}</a>' if not (nxt and le["try"][0] == f"/learn/{nxt['id']}") else ""}{pdf_link(lv, le["lnum"], lesson=True)}</div>
    </div>
      </div>
    </div>
  </main>'''
    open(os.path.join(ROOT, f'learn/{le["id"]}.html'), "w", encoding="utf-8").write(page(
        f'/learn/{le["id"]}', seo_title(le["title"]), le["idea"], main,
        current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), (le["title"], f'/learn/{le["id"]}')],
        head_extra=FX_CSS + '\n  <link rel="stylesheet" href="/lesson.css?v=7">', scripts='<script src="/learn.js?v=22"></script>' + FX_JS + '<script src="/nl.js?v=7" defer></script>' + ('<script src="/playground.js?v=5" defer></script>' if le.get("play") else "")))

lost = [(k, m) for k, v in MARKS.items() for m in v if (k, m) not in USED]
assert not lost, f"Highlights that don't match the lesson text any more: {lost}"

# Remove pages for lessons that no longer exist
for f in os.listdir(os.path.join(ROOT, "learn")):
    if f not in ("find-your-level.html", "real-days.html") and f.endswith(".html") and f != "index.html" and not f.startswith("test-") and f[:-5] not in ids:
        os.remove(os.path.join(ROOT, "learn", f))
# ---------- level tests: 10 random questions from the level's lesson quizzes, pass with 8 ----------
TEST_JS = open(os.path.join(os.path.dirname(__file__), "test.js"), encoding="utf-8").read()
for li, lv in enumerate(C["levels"]):
    lv_lessons = [x for x in flat if x["level"] is lv]
    qs = [{"q": q["q"], "a": q["a"], "c": q["c"], "l": x["id"], "t": x["title"]} for x in lv_lessons for q in x.get("quiz", [])]
    nxt_lv = C["levels"][li + 1] if li + 1 < len(C["levels"]) else None
    data = json.dumps({"id": lv["id"], "n": li + 1, "title": lv["title"], "qs": qs, "levels": [x["id"] for x in C["levels"]], "glyph": glyph(lv["id"]), "ink": ink(lv["id"]), "icon": TEST_ICON, "ls": [x["title"] for x in lv_lessons],
                       "next": ({"id": nxt_lv["id"], "n": li + 2, "title": nxt_lv["title"], "first": [x for x in flat if x["level"] is nxt_lv][0]["id"]} if nxt_lv else None)}, ensure_ascii=False)
    tmain = f'''  <main class="page tst" id="main">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Level {li + 1} test</li></ol></nav>
    <div id="tst" aria-live="polite"></div>
  </main>'''
    open(os.path.join(ROOT, f'learn/test-{lv["id"]}.html'), "w", encoding="utf-8").write(page(
        f'/learn/test-{lv["id"]}', f'Level {li + 1} test: {lv["title"]} | BXTrades',
        f'Test yourself on Level {li + 1} of the free trading course: {lv["title"].lower()}. 10 quick questions, get 8 right to pass.', tmain,
        current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), (f"Level {li + 1} test", f'/learn/test-{lv["id"]}')],
        head_extra=FX_CSS, scripts=f'<script>window.BX_TEST = {data};</script>\n<script>{TEST_JS}</script>' + FX_JS))

# Level drawings and inks for the badge shelf on /certificate (read by _build/extras.py)
json.dump([{"id": lv["id"], "title": lv["title"], "ink": ink(lv["id"]), "glyph": glyph(lv["id"])} for lv in C["levels"]],
          open(os.path.join(ROOT, "_build/levels.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"Built the course: {TOTAL} lessons in {len(C['levels'])} levels, plus {len(C['levels'])} level tests")
