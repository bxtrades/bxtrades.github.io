"""Builds Bull Run (bxtrades.com/bullrun): the question bank, the chart question pool and the page.

  python3 _build/bullrun.py

Writes:
  data/bullrun/bank.json              multiple choice + "name one" questions, and how many charts each level has
  data/bullrun/charts/L{n}/{i}.json   one chart question each (SVG + answer), made by drillgen so the answer
                                      is worked out from the chart itself
  bullrun.html                        the page (the game is drawn by bullrun.js, styles in bullrun.css)
  floor.html                          redirect from the old prototype address
"""
import hashlib, json, os, random, re, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
import charts, drillgen as d  # noqa: E402
from bullrun_bank import MC, MC_GENERAL, MC_GENERAL_FROM_DAY, NAME, NUM, NUMFACT, RELEVEL, RETAG, RETIRE  # noqa: E402
import shell  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "bullrun")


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
    # "d" = the first Daily Charge number a question can appear in (older days keep the same 7 questions)
    # "w" = the level it had before being re-levelled; Daily Charges before day "d" still use it
    mc = []
    for (l, q, o, w, t) in MC:
        r = {"l": RELEVEL.get(q, l), "q": q, "o": o, "why": w, "tag": RETAG.get(q, t)}
        if r["l"] != l:
            r["w"], r["wd"] = l, MC_GENERAL_FROM_DAY
        mc.append(r)
    mc += [{"l": RELEVEL.get(q, l), "q": q, "o": o, "why": w, "tag": RETAG.get(q, t), "d": MC_GENERAL_FROM_DAY} for (l, q, o, w, t) in MC_GENERAL]
    missing = set(RELEVEL) | set(RETAG)
    missing -= {r["q"] for r in mc}
    assert not missing, missing
    # retired questions (general trivia, not trading or investing) stay in the source but leave the game
    mc = [r for r in mc if r["q"] not in RETIRE]
    nm = []
    for (l, q, ans, why) in NAME:
        A = []
        for tier, disp, al in ans:
            als = sorted({norm(a) for a in al + [disp]})
            A.append({"t": tier, "d": disp, "k": als})
        nm.append({"l": l, "q": q, "a": A, "why": why})
    bank = {"v": 1, "mc": mc, "name": nm, "num": [{"id": i, "l": l} for i, l in NUM] + [dict({"l": l, "q": q, "a": a, "unit": u, "why": w, "hint": h}, **x) for l, q, a, u, w, h, x in NUMFACT], "charts": counts}
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "bank.json"), "w") as f:
        json.dump(bank, f, ensure_ascii=False, separators=(",", ":"))
    return bank


def build_page():
    main = '''<main class="br" id="br" aria-live="polite">
  <noscript><p>Bull Run needs JavaScript turned on.</p></noscript>
</main>'''
    head = '<link rel="stylesheet" href="/bullrun.css?v=27">\n  <link rel="preload" href="/data/bullrun/bank.json?v=13" as="fetch" crossorigin>'
    scripts = '<script src="/clash-config.js"></script>\n  <script src="/bullrun-art.js?v=1" defer></script>\n  <script src="/bullrun.js?v=41" defer></script>'
    html = shell.page("/bullrun", "Bull Run: the daily trading game | BXTrades",
                      "Charge up the market and dodge the bears. 7 trading questions a day, a 60-second Blitz, plus live 1v1 duels and group races. Free, no sign-up.",
                      main, current="", crumbs=[("Home", "/"), ("Bull Run", "/bullrun")], head_extra=head, scripts=scripts, body_class="subpage br-page")
    with open(os.path.join(ROOT, "bullrun.html"), "w") as f:
        f.write(html)
    # the old prototype address keeps working (and keeps challenge links)
    with open(os.path.join(ROOT, "floor.html"), "w") as f:
        f.write('''<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Bull Run | BXTrades</title>
<meta name="robots" content="noindex"><link rel="canonical" href="https://bxtrades.com/bullrun">
<script>location.replace("/bullrun" + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=/bullrun"></head><body><p><a href="/bullrun">Bull Run has moved here</a>.</p></body></html>
''')


if __name__ == "__main__":
    c = build_charts()
    b = build_bank(c)
    build_page()
    print("charts", c, "mc", len(b["mc"]), "name", len(b["name"]), "num templates", len(b["num"]))
    print("mc by level", {l: sum(1 for q in b["mc"] if q["l"] == l) for l in (1, 2, 3, 4)})
