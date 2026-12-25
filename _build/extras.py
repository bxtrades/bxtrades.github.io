"""Builds /review, /certificate and /plan from the shared shell.   python3 _build/extras.py
The logic lives in review.js, certificate.js and plan.js (served as normal files)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402
import html as _html
esc = lambda s: _html.escape(str(s), quote=True)  # noqa: E731

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, "data/course.json"), encoding="utf-8"))
V = {"review": 3, "certificate": 6, "plan": 3, "league": 1, "progress": 4, "templates": 1, "playground": 5}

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
cert = {"lessons": sum(len(lv["lessons"]) for lv in C["levels"]), "levels": [{"n": i + 1, **lv} for i, lv in enumerate(json.load(open(os.path.join(ROOT, "_build/levels.json"), encoding="utf-8")))]}
open(os.path.join(ROOT, "certificate.html"), "w", encoding="utf-8").write(page(
    "/certificate", "Your badges and certificate | Trading Made Simple | BXTrades",
    f"Pass all {len(C['levels'])} level tests of the free Trading Made Simple course: earn a badge for each one, then a certificate with your name on it.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Certificate</li></ol></nav>
    <div id="cert" aria-live="polite"></div>'''),
    current="/learn/", og="og-certificate.jpg", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Certificate", "/certificate")],
    scripts=f'<script>window.BX_CERT = {json.dumps(cert, ensure_ascii=False)};</script>\n<script src="/certificate.js?v={V["certificate"]}"></script>',
    head_extra='<link rel="stylesheet" href="/notebook.css?v=6">'))

# Trading plan builder
open(os.path.join(ROOT, "plan.html"), "w", encoding="utf-8").write(page(
    "/plan", "Free trading plan builder: write your plan in 5 minutes | BXTrades",
    "Build your trading plan step by step: markets, sessions, setup, entry checklist, risk rules and when not to trade. Print it, copy it, or use it as your journal checklist.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li aria-current="page">Trading plan</li></ol></nav>
    <p class="kicker">Free tool · any market</p>
    <h1 class="page-title">Build your trading plan</h1>
    <p class="lead">Your rules, written down before you trade, so emotions don't make the calls. Takes about 5 minutes. Then check it before every trade.</p>
    <div id="plan"></div>''', cls="pl"),
    current="/tools", og="og-plan.jpg", crumbs=[("Home", "/"), ("Tools", "/tools"), ("Trading plan", "/plan")],
    scripts=f'<script src="/plan.js?v={V["plan"]}"></script>',
    head_extra='<link rel="stylesheet" href="/pro.css?v=3">\n  <link rel="stylesheet" href="/plan.css?v=1">'))
# Weekly league
open(os.path.join(ROOT, "league.html"), "w", encoding="utf-8").write(page(
    "/league", "Weekly XP league | BXTrades",
    "A free weekly leaderboard: earn XP from lessons, tests, Bull Run and your journal, and see who tops the table before it resets on Monday.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/community">Community</a></li><li aria-current="page">Weekly league</li></ol></nav>
    <p class="kicker">Free · resets every Monday</p>
    <h1 class="page-title">Weekly league</h1>
    <p class="lead">Earn XP from lessons, tests, Bull Run and your journal. Whoever has the most by Sunday night wins the week.</p>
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
    "/playground", "Trading playgrounds: build a candle, watch a stop hunt, see risk and leverage in action | BXTrades",
    "Free interactive trading explainers: build your own candle, zoom from 5 minutes to daily, watch a stop hunt, see what risk does over 100 trades, drag a stop loss and compare leverage.",
    wrap('''    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Playgrounds</li></ol></nav>
    <p class="kicker">Free · learn by playing</p>
    <h1 class="page-title">Trading playgrounds</h1>
    <p class="lead">Twelve things every trader should see, not just read. Slide, drag and watch what happens. <a href="#price-action">Price action</a> · <a href="#indicators">Indicators</a> · <a href="#risk">Risk</a></p>
    <h2 class="pgp-h">1. Build your own candle</h2>
    <p>Drag the open, high, low and close and watch the candle (and its name) change.</p>
    <div class="pgd" data-pg="candle"></div>
    <p class="pgp-more">From the lesson <a href="/learn/candlesticks">Candlesticks</a>.</p>
    <h2 class="pgp-h">2. Zoom from 5 minutes to daily</h2>
    <p>One market, one moment. Watch a "crash" turn into a dip in an uptrend as you zoom out.</p>
    <div class="pgd" data-pg="zoom"></div>
    <p class="pgp-more">From the lesson <a href="/learn/timeframes">Timeframes</a>.</p>
    <h2 class="pgp-h">3. Watch a stop hunt happen</h2>
    <p>Stops pile up above an obvious high. Price sweeps them, then reverses.</p>
    <div class="pgd" data-pg="hunt"></div>
    <p class="pgp-more">From the lesson <a href="/learn/liquidity">Liquidity</a>.</p>
    <h2 class="pgp-h" id="price-action">4. Spot the break of structure</h2>
    <p>Higher highs, higher lows, and the close that confirms the trend (or warns it's turning).</p>
    <div class="pgd" data-pg="bos"></div>
    <p class="pgp-more">From the lesson <a href="/learn/break-of-structure">Break of structure</a>.</p>
    <h2 class="pgp-h">5. Watch a fair value gap form and fill</h2>
    <p>Three candles, one gap, and what price often does next.</p>
    <div class="pgd" data-pg="fvg"></div>
    <p class="pgp-more">From the lesson <a href="/learn/fair-value-gaps">Fair value gaps</a>.</p>
    <h2 class="pgp-h">6. Drag through a trading day</h2>
    <p>Asia, London and New York in UK time, and when it's busiest.</p>
    <div class="pgd" data-pg="sessions"></div>
    <p class="pgp-more">From the lesson <a href="/learn/trading-sessions">Trading sessions</a>. For live times, use the <a href="/sessions">session clock</a>.</p>
    <h2 class="pgp-h">7. Drag the Fibonacci swing</h2>
    <p>Pick the swing low and high and see where the pullback stopped.</p>
    <div class="pgd" data-pg="fib"></div>
    <p class="pgp-more">From the lesson <a href="/learn/fibonacci">Fibonacci retracements</a>.</p>
    <h2 class="pgp-h" id="indicators">8. Change a moving average's length</h2>
    <p>Fast and jumpy, or slow and smooth.</p>
    <div class="pgd" data-pg="avg"></div>
    <p class="pgp-more">From the lesson <a href="/learn/moving-averages">Moving averages</a>.</p>
    <h2 class="pgp-h">9. Change the RSI length</h2>
    <p>See how the setting changes how often it shouts "overbought".</p>
    <div class="pgd" data-pg="rsi"></div>
    <p class="pgp-more">From the lesson <a href="/learn/rsi">RSI</a>.</p>
    <h2 class="pgp-h" id="risk">10. What risk does over 100 trades</h2>
    <p>Twenty traders with exactly the same skill. The only thing you change is how much they risk.</p>
    <div class="pgd" data-pg="ruin"></div>
    <p class="pgp-more">From the lessons <a href="/learn/risk-to-reward">Risk to reward</a> and <a href="/learn/losing-streaks">Losing streaks</a>.</p>
    <h2 class="pgp-h">11. Drag the stop, watch the size</h2>
    <p>Your loss is set by your risk. Your stop only decides how big you trade.</p>
    <div class="pgd" data-pg="stop"></div>
    <p class="pgp-more">From the lessons <a href="/learn/position-sizing">Position sizing</a> and <a href="/learn/stop-loss-placement">Stop loss placement</a>. Size a real trade with the <a href="/risk">risk calculator</a>.</p>
    <h2 class="pgp-h">12. The same move at different leverage</h2>
    <p>One ordinary price move. Four very different outcomes.</p>
    <div class="pgd" data-pg="leverage"></div>
    <p class="pgp-more">From the lesson <a href="/learn/leverage">Leverage</a>.</p>''', cls="pgp"),
    current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Playgrounds", "/playground")],
    scripts=f'<script src="/playground.js?v={V["playground"]}" defer></script>'))
print("review.html, certificate.html, plan.html, league.html, progress.html, templates.html, playground.html written")

# ---------- About page (trust): only facts Boris has already published (media kit, FAQ, terms) ----------
ABOUT = '''  <main class="page ab" id="about">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">About</li></ol></nav>
    <p class="kicker">About</p>
    <h1 class="page-title">Who's behind BXTrades?</h1>
    <p class="lead">I'm Boris, or BX. I'm an engineering student learning to trade ES and NQ futures in public, and explaining one idea at a time in plain English.</p>

    <section class="ab-sec"><h2>What this site is</h2>
      <p>Free tools, a free 87-lesson course and a daily chart game, for traders in any market. No sign-up, nothing to buy. Everything you type is saved in your own browser unless you choose to sign in.</p>
    </section>

    <section class="ab-sec"><h2>Where I'm at, honestly</h2>
      <ul class="ab-list">
        <li>I'm <b>not funded yet</b>. I practise on a TradingView paper (simulated) account and I'm working towards passing a 50K evaluation.</li>
        <li>The backtests I share include the losses.</li>
        <li>I make short "Trading Made Simple" videos on <a href="https://www.tiktok.com/@bxtrades_" target="_blank" rel="noopener">TikTok</a> and run a free Discord, <a href="https://discord.gg/6UCdDEGptX" target="_blank" rel="noopener">BX Trading Floor</a>.</li>
      </ul>
    </section>

    <section class="ab-sec ab-not"><h2>What I'm not</h2>
      <ul class="ab-list">
        <li>Not a broker or an investment firm.</li>
        <li>Not a financial adviser. Nothing here is financial advice.</li>
        <li>I never manage anyone's money, I don't sell signals, and I'll never DM you asking you to invest. If someone does that using my name, it isn't me.</li>
      </ul>
    </section>

    <section class="ab-sec"><h2>How the site is paid for</h2>
      <p>It costs very little to run, and right now everything on it is free. The only ways it can earn anything:</p>
      <ul class="ab-list">
        <li>The code <b>BXTRADES</b> for TradersScale and FundedNext is an affiliate code: if you use it, you get a discount and I may earn a commission. Please don't pick a prop firm because of a discount.</li>
        <li>Brand deals, which are always labelled. See the <a href="/media">media kit</a>.</li>
      </ul>
    </section>

    <section class="ab-sec"><h2>Get in touch</h2>
      <p>Questions about trading: ask in <a href="https://discord.gg/6UCdDEGptX" target="_blank" rel="noopener">the Discord</a>. Anything else: <a href="mailto:bxtrades1@gmail.com">bxtrades1@gmail.com</a>. Want to help decide what I build next? <a href="/vote">Vote here</a>.</p>
    </section>
  </main>'''
open(os.path.join(ROOT, "about.html"), "w", encoding="utf-8").write(page(
    "/about", "About BXTrades: who's behind it and how it's free | BXTrades",
    "Who runs BXTrades, what it is and isn't, and how a free trading site is paid for. Not a broker, not financial advice, no signals.",
    ABOUT, crumbs=[("Home", "/"), ("About", "/about")]))

# ---------- "What should I build next?" vote: counted with GoatCounter events (vote-<id>), no database ----------
VOTE_OPTS = [
    ("wrapped", "Your 2026 Wrapped", "A shareable year-in-review card: lessons done, Clash streak, trades logged."),
    ("import", "Import trades into the journal", "Upload your trade history file instead of typing every trade."),
    ("checklist", "\"Ready to trade?\" checklist", "Tick your plan's rules before each trade. All ticked = go."),
    ("flashcards", "Daily 5 flashcards", "Five quick cards a day from lessons you've done, so they stick."),
    ("reality", "Reality-check calculators", "Drawdown recovery, honest compounding, funded payout after split and fees."),
    ("clash-leagues", "Private Clash leagues", "Make a league code and play Candle Clash against your friends."),
]
VOTE = '''  <main class="page vt" id="vote">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Vote</li></ol></nav>
    <p class="kicker">Have your say</p>
    <h1 class="page-title">What should I build next?</h1>
    <p class="lead">Pick up to 3. I build the most-wanted ones first and post the results in the Discord each month.</p>
    <ul class="vt-list" id="vt-list">''' + "".join(
    f'\n      <li><button type="button" class="vt-opt" data-v="{k}" aria-pressed="false"><b>{esc(t)}</b><span>{esc(d)}</span><i aria-hidden="true"></i></button></li>' for k, t, d in VOTE_OPTS) + '''
    </ul>
    <p class="vt-msg" id="vt-msg" role="status"></p>
    <section class="vt-other"><h2>Got a different idea?</h2>
      <p>Tell me in the <a href="https://discord.gg/6UCdDEGptX" target="_blank" rel="noopener">Discord</a> or by <a href="mailto:bxtrades1@gmail.com?subject=Idea%20for%20BXTrades">email</a>. Small ideas are welcome too.</p>
    </section>
  </main>
  <script>
  (function () {
    var KEY = "bxt-vote-v1", MAX = 3, mine = [];
    try { mine = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    var btns = [].slice.call(document.querySelectorAll(".vt-opt")), msg = document.getElementById("vt-msg");
    function paint() {
      btns.forEach(function (b) { var on = mine.indexOf(b.dataset.v) > -1; b.setAttribute("aria-pressed", on); b.classList.toggle("on", on); });
      msg.textContent = mine.length ? "Thanks! You've voted for " + mine.length + " of " + MAX + "." + (mine.length >= MAX ? " That's all your votes." : "") : "";
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.v;
        if (mine.indexOf(k) > -1) { msg.textContent = "You've already voted for that one. Votes can't be taken back, but thank you!"; return; }
        if (mine.length >= MAX) { msg.textContent = "You've used all 3 votes. Thanks!"; return; }
        mine.push(k); try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) {}
        try { window.goatcounter && goatcounter.count({ path: "vote-" + k, title: "Vote: " + b.querySelector("b").textContent, event: true }); } catch (e) {}
        paint();
      });
    });
    paint();
  })();
  </script>'''
open(os.path.join(ROOT, "vote.html"), "w", encoding="utf-8").write(page(
    "/vote", "What should I build next? Vote | BXTrades",
    "Help decide the next free tool on BXTrades. Pick up to 3 ideas, and the most-wanted get built first.",
    VOTE, crumbs=[("Home", "/"), ("Vote", "/vote")]))
print("about.html, vote.html written")
