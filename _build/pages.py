"""Builds today.html and risk.html from the shared shell.  python3 _build/pages.py"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TODAY = '''  <main class="page td" id="today">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Today</li></ol></nav>
    <p class="kicker">Today · your daily market brief</p>
    <h1 class="page-title" id="td-date">Today</h1>
    <p class="td-day" id="td-day"><i aria-hidden="true"></i><span>Loading today…</span></p>
    <div class="td-grid">
      <section class="td-card"><h2>News today</h2><div id="td-news"><p class="td-none">Loading…</p></div><a class="more" href="/calendar">Full news calendar →</a></section>
      <section class="td-card"><h2>Markets right now</h2><ul class="td-ss" id="td-sess"></ul><a class="more" href="/sessions">Session clock →</a></section>
      <section class="td-card"><h2 id="td-lesson-k">Today's lesson</h2><div id="td-lesson"></div><a class="more" href="/learn/">Free course →</a></section>
      <section class="td-card"><h2>Today's game</h2><p class="td-none">One real chart. Will the next candles go higher or lower? Keep your streak going.</p><a class="more" href="/clash">Play Candle Clash →</a></section>
      <section class="td-card wide"><h2>Big news this week</h2><div id="td-week"></div></section>
      <section class="td-card wide"><h2>Before you trade</h2>
        <ol class="l-pts">
          <li>Check the news times above. Don't get caught in a trade when big news drops.</li>
          <li>Work out your size with the <a href="/risk">risk calculator</a>.</li>
          <li>Write the trade in your <a href="/journal">journal</a> afterwards, win or lose.</li>
        </ol>
      </section>
    </div>
    <div data-nl="today"></div>
    <p class="small c-note">Times are in your time zone. News is US data from official sources. Not financial advice.</p>
  </main>'''

open(os.path.join(ROOT, "today.html"), "w", encoding="utf-8").write(page(
    "/today", "Today's market brief | BXTrades",
    "Your daily market brief: today's news in your time zone, which markets are open, a 2-minute lesson and the daily Candle Clash.",
    TODAY, current="/today", crumbs=[("Home", "/"), ("Today", "/today")], scripts='<script src="/today.js?v=2"></script><script src="/nl.js?v=1" defer></script>'))

if os.path.exists(os.path.join(os.path.dirname(__file__), "risk_main.html")):
    open(os.path.join(ROOT, "risk.html"), "w", encoding="utf-8").write(page(
        "/risk", "Risk calculator for any market | BXTrades",
        "Free position size calculator for forex, gold, stocks, crypto and futures. Enter your account, risk and stop, and see exactly how big to trade.",
        open(os.path.join(os.path.dirname(__file__), "risk_main.html"), encoding="utf-8").read(),
        current="/tools", og="og-calc.jpg", crumbs=[("Home", "/"), ("Tools", "/tools"), ("Risk calculator", "/risk")],
        scripts='<script src="/risk.js?v=3"></script>'))
print("Built today.html" + (" and risk.html" if os.path.exists(os.path.join(ROOT, "risk.html")) else ""))
