"""Builds /review, /certificate and /plan from the shared shell.   python3 _build/extras.py
The logic lives in review.js, certificate.js and plan.js (served as normal files)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402
import html as _html
esc = lambda s: _html.escape(str(s), quote=True)  # noqa: E731

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, "data/course.json"), encoding="utf-8"))
V = {"review": 2, "certificate": 1, "plan": 1, "league": 1, "progress": 2, "templates": 1, "playground": 1}

def wrap(inner, cls="tst"):
    return f'''  <main class="page {cls}" id="main">
{inner}
  </main>'''

# Review my mistakes
open(os.path.join(ROOT, "review.html"), "w", encoding="utf-8").write(page(
    "/review", "Review my mistakes | Free trading course | BXTrades",
    "Questions you got wrong in the free trading course come back here a day later, then a few days after that, until they stick.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Review</li></ol></nav>
    <div id="rv" aria-live="polite"></div>'''),
    current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Review", "/review")],
    scripts=f'<script src="/review.js?v={V["review"]}"></script>'))

# Certificate
cert = {"lessons": sum(len(lv["lessons"]) for lv in C["levels"]), "levels": [{"id": lv["id"], "title": lv["title"]} for lv in C["levels"]]}
open(os.path.join(ROOT, "certificate.html"), "w", encoding="utf-8").write(page(
    "/certificate", "Your course certificate | Trading Made Simple | BXTrades",
    f"Pass all {len(C['levels'])} level tests of the free Trading Made Simple course and download a certificate with your name on it.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Certificate</li></ol></nav>
    <div id="cert" aria-live="polite"></div>'''),
    current="/learn/", og="og-certificate.jpg", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Certificate", "/certificate")],
    scripts=f'<script>window.BX_CERT = {json.dumps(cert, ensure_ascii=False)};</script>\n<script src="/certificate.js?v={V["certificate"]}"></script>'))

# Trading plan builder
open(os.path.join(ROOT, "plan.html"), "w", encoding="utf-8").write(page(
    "/plan", "Free trading plan builder: write your plan in 5 minutes | BXTrades",
    "Build your trading plan step by step: markets, sessions, setup, entry checklist, risk rules and when not to trade. Print it, copy it, or use it as your journal checklist.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li aria-current="page">Trading plan</li></ol></nav>
    <p class="kicker">Free tool · any market</p>
    <h1 class="page-title">Build your trading plan</h1>
    <p class="lead">Your rules, written down before you trade, so emotions don't make the calls. Takes about 5 minutes.</p>
    <div id="plan"></div>''', cls="pl"),
    current="/tools", og="og-plan.jpg", crumbs=[("Home", "/"), ("Tools", "/tools"), ("Trading plan", "/plan")],
    scripts=f'<script src="/plan.js?v={V["plan"]}"></script>'))
# Weekly league
open(os.path.join(ROOT, "league.html"), "w", encoding="utf-8").write(page(
    "/league", "Weekly XP league | BXTrades",
    "A free weekly leaderboard: earn XP from lessons, tests, Candle Clash and your journal, and see who tops the table before it resets on Monday.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/community">Community</a></li><li aria-current="page">Weekly league</li></ol></nav>
    <p class="kicker">Free · resets every Monday</p>
    <h1 class="page-title">Weekly league</h1>
    <p class="lead">Earn XP from lessons, tests, Candle Clash and your journal. Whoever has the most by Sunday night wins the week.</p>
    <div id="lg" aria-live="polite"></div>''', cls="lg"),
    current="/community", crumbs=[("Home", "/"), ("Community", "/community"), ("Weekly league", "/league")],
    scripts=f'<script src="/league.js?v={V["league"]}"></script>'))
# My progress
open(os.path.join(ROOT, "progress.html"), "w", encoding="utf-8").write(page(
    "/progress", "My progress | BXTrades",
    "Your level, streak, course mastery, journal and weekly league in one place. Free, saved on your device.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">My progress</li></ol></nav>
    <h1 class="page-title">My progress</h1>
    <div id="pg" aria-live="polite"></div>''', cls="pg"),
    current="/", crumbs=[("Home", "/"), ("My progress", "/progress")],
    scripts=f'<script src="/progress.js?v={V["progress"]}"></script>'))
# Free templates
TPL = [
    ("bxtrades-trading-journal.xlsx", "bxtrades-trading-journal.png", "Trading journal spreadsheet", "Excel or Google Sheets",
     "Log every trade and it works out your result in R, win rate, profit factor, and how your A, B and C trades and your feelings compare.",
     "In Google Sheets: File, then Import, then Upload."),
    ("bxtrades-pre-market-checklist.pdf", "bxtrades-pre-market-checklist.png", "Pre-market checklist", "Printable PDF, 1 page",
     "Ten minutes before you trade: the news, your levels, your risk and your mood. Tick every box, or don't trade.", "Print one a day."),
    ("bxtrades-weekly-review.pdf", "bxtrades-weekly-review.png", "Weekly review sheet", "Printable PDF, 1 page",
     "Your numbers, your trades and what you'll change next week. Twenty minutes every Friday.", ""),
    ("bxtrades-trading-plan.pdf", "bxtrades-trading-plan.png", "One-page trading plan", "Printable PDF, 1 page",
     "Setup, entry, stop, target and your risk rules on one sheet to keep by your screen.", "Prefer to build it online? Use the plan builder."),
]
def _kb(f):
    pth = os.path.join(ROOT, "templates", f)
    return f"{max(1, round(os.path.getsize(pth) / 1024))} KB" if os.path.exists(pth) else ""
cards = "".join(f'''
      <article class="tp">
        <a class="tp-img" href="/templates/{f}" download data-goatcounter-click="tpl-{f.split('.')[0]}"><img src="/templates/{img}" alt="Preview of the {esc(t)}" loading="lazy" width="320" height="200"{' class="fit"' if f.endswith('.xlsx') else ''}></a>
        <div class="tp-b"><p class="tp-k">{esc(kind)} · {_kb(f)}</p><h2>{esc(t)}</h2><p>{esc(d)}</p>{f'<p class="tp-n">{esc(n)}</p>' if n else ""}
        <a class="btn primary" href="/templates/{f}" download data-goatcounter-click="tpl-{f.split('.')[0]}">Download free</a></div>
      </article>''' for f, img, t, kind, d, n in TPL)
open(os.path.join(ROOT, "templates.html"), "w", encoding="utf-8").write(page(
    "/templates", "Free trading templates: journal spreadsheet, checklist, weekly review | BXTrades",
    "Free trading templates: a trading journal spreadsheet that works out your R and win rate, a printable pre-market checklist, a weekly review sheet and a one-page trading plan.",
    wrap(f'''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li aria-current="page">Templates</li></ol></nav>
    <p class="kicker">Free · no sign-up</p>
    <h1 class="page-title">Free trading templates</h1>
    <p class="lead">Download, print, use. A journal that does the maths, and the three sheets that keep you disciplined.</p>
    <div class="tp-grid">{cards}
    </div>
    <p class="tp-more">Rather keep it all online? The <a href="/journal">free journal</a> does everything the spreadsheet does, plus screenshots, a calendar and share cards.</p>''', cls="tpl"),
    current="/tools", crumbs=[("Home", "/"), ("Tools", "/tools"), ("Templates", "/templates")]))
# Playgrounds
open(os.path.join(ROOT, "playground.html"), "w", encoding="utf-8").write(page(
    "/playground", "Trading playgrounds: see risk, stops and leverage in action | BXTrades",
    "Free interactive trading playgrounds: watch 20 traders take 100 trades at different risk levels, drag a stop loss to see position size change, and compare leverage side by side.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Playgrounds</li></ol></nav>
    <p class="kicker">Free · learn by playing</p>
    <h1 class="page-title">Trading playgrounds</h1>
    <p class="lead">Three things every trader should see, not just read. Slide, drag and watch what happens.</p>
    <h2 class="pgp-h">1. What risk does over 100 trades</h2>
    <p>Twenty traders with exactly the same skill. The only thing you change is how much they risk.</p>
    <div class="pgd" data-pg="ruin"></div>
    <p class="pgp-more">From the lessons <a href="/learn/risk-to-reward">Risk to reward</a> and <a href="/learn/losing-streaks">Losing streaks</a>.</p>
    <h2 class="pgp-h">2. Drag the stop, watch the size</h2>
    <p>Your loss is set by your risk. Your stop only decides how big you trade.</p>
    <div class="pgd" data-pg="stop"></div>
    <p class="pgp-more">From the lessons <a href="/learn/position-sizing">Position sizing</a> and <a href="/learn/stop-loss-placement">Stop loss placement</a>. Size a real trade with the <a href="/risk">risk calculator</a>.</p>
    <h2 class="pgp-h">3. The same move at different leverage</h2>
    <p>One ordinary price move. Four very different outcomes.</p>
    <div class="pgd" data-pg="leverage"></div>
    <p class="pgp-more">From the lesson <a href="/learn/leverage">Leverage</a>.</p>''', cls="pgp"),
    current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Playgrounds", "/playground")],
    scripts=f'<script src="/playground.js?v={V["playground"]}" defer></script>'))
print("review.html, certificate.html, plan.html, league.html, progress.html, templates.html, playground.html written")
