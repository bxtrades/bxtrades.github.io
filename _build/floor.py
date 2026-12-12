"""Builds The Floor (bxtrades.com/floor): the question bank, the chart question pool and the page.

  python3 _build/floor.py

Writes:
  data/floor/bank.json         multiple choice + "name one" questions, and how many charts each level has
  data/floor/charts/L{n}/{i}.json   one chart question each (SVG + answer), made by drillgen so the answer
                                    is worked out from the chart itself
  floor.html                   the page (game code is in floor.js, styles in floor.css)
"""
import hashlib, json, os, random, re, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
import charts, drillgen as d  # noqa: E402
from floor_bank import MC, NAME, NUM  # noqa: E402
import shell  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "floor")


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


# ---------- chart pool: (level, maker) ----------
def makers():
    L = {1: [], 2: [], 3: []}
    L[1] += [lambda s: d.long_wick(s, True), lambda s: d.long_wick(s, False), d.biggest_candle, d.trend_choice,
             lambda s: d.level_click(s, "support"), lambda s: d.level_click(s, "resistance"),
             lambda s: d.swing_trend(s, True, "hh"), lambda s: d.swing_trend(s, False, "hl")]
    L[2] += [lambda s: d.bos(s, True), lambda s: d.bos(s, False), lambda s: d.engulf(s, True), lambda s: d.engulf(s, False),
             lambda s: d.limit_order(s, True), lambda s: d.limit_order(s, False), lambda s: d.rr_target(s, 2, True), lambda s: d.rr_target(s, 3, False),
             lambda s: d.premium(s, "discount"), lambda s: d.premium(s, "premium"), d.patient_entry, d.flag_breakout,
             lambda s: d.swing_trend(s, True, "hl"), lambda s: d.swing_trend(s, False, "lh"), lambda s: d.fakeout(s, True), lambda s: d.fakeout(s, False)]
    L[3] += [lambda s: d.sweep(s, "low"), lambda s: d.sweep(s, "high"), lambda s: d.fvg(s, True, "candle"), lambda s: d.fvg(s, False, "level"),
             lambda s: d.fvg(s, True, "level"), lambda s: d.stop_level(s, True), lambda s: d.stop_level(s, False), lambda s: d.neckline(s, True),
             lambda s: d.neckline(s, False), lambda s: d.session_sweep(s, "low"), lambda s: d.session_sweep(s, "high"),
             lambda s: d.inversion(s, True), lambda s: d.inversion(s, False), lambda s: d.amd(s, True), lambda s: d.amd(s, False),
             d.divergence_click, lambda s: d.fib_level(s, 61.8), d.trendline_touch, lambda s: d.ma_cross(s, True), d.macd_cross,
             lambda s: d.rsi_first(s, True), d.bb_squeeze, lambda s: d.rr_target(s, 3, True)]
    return L


def build_charts():
    shutil.rmtree(os.path.join(OUT, "charts"), ignore_errors=True)
    counts = {}
    for lv, fns in makers().items():
        items, seen = [], set()
        for fi, fn in enumerate(fns):
            got = 0
            for seed in range(1, 400):
                if got >= 14:
                    break
                try:
                    dr = fn(seed * 7 + fi * 131 + lv * 1000)
                except Exception:
                    continue
                if dr.get("_reveal_y") is not None:
                    dr = d.with_reveal_level(dr, "Level", "hi")
                svg = charts.svg(dr["chart"], dr["task"])
                h = hashlib.md5(svg.encode()).hexdigest()
                if h in seen:
                    continue
                seen.add(h)
                q = {"t": dr["type"], "a": dr["answer"], "svg": svg, "q": dr["task"], "hint": dr["hint"], "why": dr["explain"]}
                if dr["type"] == "choice":
                    q["o"] = dr["options"]
                items.append(q)
                got += 1
        random.Random(lv * 99).shuffle(items)
        os.makedirs(os.path.join(OUT, "charts", f"L{lv}"), exist_ok=True)
        for i, q in enumerate(items):
            with open(os.path.join(OUT, "charts", f"L{lv}", f"{i}.json"), "w") as f:
                json.dump(q, f, separators=(",", ":"))
        counts[lv] = len(items)
    return counts


def build_bank(counts):
    mc = [{"l": l, "q": q, "o": o, "why": w, "tag": t} for (l, q, o, w, t) in MC]
    nm = []
    for (l, q, ans, why) in NAME:
        A = []
        for tier, disp, al in ans:
            als = sorted({norm(a) for a in al + [disp]})
            A.append({"t": tier, "d": disp, "k": als})
        nm.append({"l": l, "q": q, "a": A, "why": why})
    bank = {"v": 1, "mc": mc, "name": nm, "num": [{"id": i, "l": l} for i, l in NUM], "charts": counts}
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "bank.json"), "w") as f:
        json.dump(bank, f, ensure_ascii=False, separators=(",", ":"))
    return bank


def build_page():
    main = '''<main class="fl" id="floor">
  <section class="fl-home" id="flHome">
    <p class="k">The Floor · daily game</p>
    <h1>Opening Bell</h1>
    <p class="lead">7 questions. 25 seconds each. Start with a <b>$50k funded account</b> and see how much you finish with.</p>
    <ul class="fl-rules">
      <li><span>🟢</span> Starts easy, ends with a 💀 boss question worth double</li>
      <li><span>🎯</span> Rare answers, exact numbers and fast reads score the most</li>
      <li><span>🔔</span> Same questions for everyone today. New ones at midnight (UK)</li>
    </ul>
    <div class="fl-vs" id="flVs" hidden></div>
    <div class="go"><button class="pill fl-start" id="flStart" type="button">Ring the bell</button></div>
    <p class="fl-sub" id="flSub"></p>
    <p class="fl-alt"><button type="button" class="linkish" id="flPractice">Practice mode</button> · unlimited random questions that don't count for the leaderboard</p>
  </section>

  <section class="fl-play" id="flPlay" hidden aria-live="polite">
    <div class="fl-top">
      <span class="fl-n" id="flN">1 / 7</span>
      <span class="fl-lvl" id="flLvl"></span>
      <span class="fl-bal" id="flBal">$50,000</span>
    </div>
    <div class="fl-timer"><i id="flBar"></i></div>
    <h2 class="fl-q" id="flQ"></h2>
    <button type="button" class="fl-help" id="flHelpBtn" aria-expanded="false">? What does this mean</button>
    <p class="fl-help-t" id="flHelp" hidden></p>
    <div class="fl-body" id="flBody"></div>
    <div class="fl-fb" id="flFb" hidden>
      <p class="fl-tier" id="flTier"></p>
      <p class="fl-why" id="flWhy"></p>
      <button class="pill" id="flNext" type="button">Next</button>
    </div>
  </section>

  <section class="fl-end" id="flEnd" hidden>
    <p class="k" id="flEndK">Closing bell</p>
    <p class="fl-final" id="flFinal">$0</p>
    <p class="fl-grid" id="flGrid"></p>
    <p class="fl-rank" id="flRank"></p>
    <div class="fl-cmp" id="flCmp" hidden></div>
    <div class="go">
      <button class="pill" id="flShare" type="button">Share result</button>
      <button class="pill ghost" id="flChallenge" type="button">Challenge a friend</button>
    </div>
    <p class="fl-copied" id="flCopied" role="status"></p>
    <div class="fl-nick" id="flNickBox">
      <label for="flNick">Your name on the leaderboard</label>
      <div class="fl-nick-row"><input id="flNick" maxlength="24" autocomplete="nickname" placeholder="Nickname"><button class="pill ghost" id="flNickSave" type="button">Save</button></div>
    </div>
    <h2 class="fl-lb-h">Today's top traders</h2>
    <ol class="fl-lb" id="flLb"><li class="muted">Loading…</li></ol>
    <p class="fl-next">Next Opening Bell in <b id="flCount">--:--:--</b> · <button type="button" class="linkish" id="flPractice2">Keep practising</button></p>
  </section>
</main>'''
    head = '<link rel="stylesheet" href="/floor.css?v=1">'
    scripts = '<script src="/clash-config.js"></script>\n  <script src="/floor.js?v=1" defer></script>'
    html = shell.page("/floor", "Opening Bell: the daily trading game | BXTrades",
                      "7 trading questions a day, 25 seconds each. Charts, numbers and rare answers. Start with a $50k account and see what you finish with.",
                      main, current="", crumbs=[("Home", "/"), ("Opening Bell", "/floor")], head_extra=head, scripts=scripts)
    if "{scripts}" not in html and scripts not in html:
        html = html.replace("</body>", scripts + "\n</body>")
    with open(os.path.join(ROOT, "floor.html"), "w") as f:
        f.write(html)


if __name__ == "__main__":
    c = build_charts()
    b = build_bank(c)
    build_page()
    print("charts", c, "mc", len(b["mc"]), "name", len(b["name"]), "num templates", len(b["num"]))
    print("mc by level", {l: sum(1 for q in b["mc"] if q["l"] == l) for l in (1, 2, 3, 4)})
