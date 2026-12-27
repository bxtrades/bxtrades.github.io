"""Builds today.html and risk.html from the shared shell.  python3 _build/pages.py"""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TODAY = '''  <main class="page td" id="today">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Today</li></ol></nav>
    <p class="kicker">Today · your daily market brief</p>
    <h1 class="page-title" id="td-date">Today</h1>
    <p class="td-day" id="td-day"><i aria-hidden="true"></i><span>Loading today…</span></p>
    <div class="td-grid">
      <section class="td-card wide td-recap" id="recap" hidden><h2>The last Nasdaq session</h2><div id="td-recap"></div><a class="more" href="https://discord.gg/6UCdDEGptX" target="_blank" rel="noopener" data-goatcounter-click="recap-discord">Talk about it in the Discord →</a></section>
      <section class="td-card"><h2>News today</h2><div id="td-news"><p class="td-none">Loading…</p></div><a class="more" href="/calendar">Full news calendar →</a></section>
      <section class="td-card"><h2>Markets right now</h2><ul class="td-ss" id="td-sess"></ul><a class="more" href="/sessions">Session clock →</a></section>
      <section class="td-card"><h2 id="td-lesson-k">Today's lesson</h2><div id="td-lesson"></div><a class="more" href="/learn/">Free course →</a></section>
      <section class="td-card"><h2>Today's game</h2><p class="td-none">Bull Run: today's 7-question Daily Charge, or a 60-second Blitz. Same questions for everyone.</p><a class="more" href="/bullrun">Play Bull Run →</a></section>
      <section class="td-card wide"><h2>Big news this week</h2><div id="td-week"></div><a class="more" href="/week-ahead">The full week ahead →</a></section>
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
    "Your daily market brief: today's news in your time zone, which markets are open, a 2-minute lesson and the daily Bull Run game.",
    TODAY, current="/today", crumbs=[("Home", "/"), ("Today", "/today")], scripts='<script src="/today.js?v=5"></script><script src="/nl.js?v=7" defer></script>'))

if os.path.exists(os.path.join(os.path.dirname(__file__), "risk_main.html")):
    open(os.path.join(ROOT, "risk.html"), "w", encoding="utf-8").write(page(
        "/risk", "Risk calculator for any market | BXTrades",
        "Free position size calculator for forex, gold, stocks, crypto and futures. Enter your account, risk and stop, and see exactly how big to trade.",
        open(os.path.join(os.path.dirname(__file__), "risk_main.html"), encoding="utf-8").read().replace("</main>",
            '<p class="mkp-more">Guides for each market: <a href="/forex-position-size-calculator">Forex lot size</a> · <a href="/gold-lot-size-calculator">Gold lot size</a> · <a href="/futures-position-size-calculator">NQ and ES contracts</a> · <a href="/crypto-position-size-calculator">Crypto</a> · <a href="/stock-position-size-calculator">Stocks</a></p>\n  </main>', 1),
        current="/tools", og="og-calc.jpg", crumbs=[("Home", "/"), ("Tools", "/tools"), ("Risk calculator", "/risk")],
        head_extra='<link rel="stylesheet" href="/pro.css?v=6">', scripts='<script src="/pro-ink.js?v=1"></script><script src="/risk-pro.js?v=2"></script><script src="/risk.js?v=7"></script>'))
print("Built today.html" + (" and risk.html" if os.path.exists(os.path.join(ROOT, "risk.html")) else ""))

# ---------- Market calculator pages (for people searching "gold lot size calculator" etc.) ----------
# Same risk calculator, opened on one market, with a plain-English explanation, a worked example and FAQs.
# Worked examples match risk.js's own maths (checked when written).
import json as _json, html as _html
_RM = open(os.path.join(os.path.dirname(__file__), "risk_main.html"), encoding="utf-8").read() if os.path.exists(os.path.join(os.path.dirname(__file__), "risk_main.html")) else None
MKT = [
  dict(slug="forex-position-size-calculator", m="forex", short="Forex",
       title="Forex position size calculator (lot size and pip value) | BXTrades",
       h1="Forex position size calculator",
       lead="Work out your lot size for any forex pair from your account, your risk and your stop in pips. Free, no sign-up.",
       desc="Free forex lot size calculator. Enter your account size, risk % and stop, and see exactly how many lots to trade on EUR/USD, GBP/USD, USD/JPY and more.",
       how=["Your lot size comes from two things: how much money you're willing to lose on the trade, and how far away your stop is.",
            "Lot size = money at risk ÷ (stop distance × value of one pip). A standard lot (1.00) is 100,000 units, a mini lot is 0.10 and a micro lot is 0.01. On pairs ending in USD, one pip on 1 standard lot is worth about $10."],
       ex=["Account: $10,000. Risk: 1%, so $100.", "Buy EUR/USD at 1.1650 with a stop at 1.1630. That's a 20-pip stop.",
           "$100 ÷ 20 pips = $5 per pip, which is <b>0.50 lots</b> (50,000 euros).", "If the stop is hit you lose about $100, whatever the pair does."],
       faq=[("How much is a pip worth?", "On pairs that end in USD (like EUR/USD), one pip is about $10 per standard lot, $1 per mini lot and $0.10 per micro lot. On other pairs it depends on the exchange rate, which the calculator handles for you."),
            ("What lot size should a beginner use?", "Work it out from your risk, not from a round number. With a small account and 1% risk, that's often 0.01 to 0.10 lots."),
            ("Why does a wider stop mean a smaller lot size?", "Because the money you lose stays the same. A stop twice as far away means half the lot size.")]),
  dict(slug="gold-lot-size-calculator", m="gold", short="Gold",
       title="Gold lot size calculator (XAU/USD) | BXTrades",
       h1="Gold lot size calculator (XAU/USD)",
       lead="How many lots of gold should you trade? Enter your account, your risk and your stop, and get the exact lot size.",
       desc="Free gold (XAU/USD) lot size calculator. See how many lots to trade from your account size, risk % and stop distance in dollars.",
       how=["On most brokers, 1 lot of gold is 100 ounces. So a $1 move in the gold price is worth $100 on 1 lot, $10 on 0.10 lots and $1 on 0.01 lots.",
            "Lot size = money at risk ÷ (stop distance in $ × 100). Some brokers use a different contract size, so check yours."],
       ex=["Account: $10,000. Risk: 1%, so $100.", "Buy gold at 2650.00 with a stop at 2640.00. That's a $10 stop.",
           "$100 ÷ $10 = 10 ounces, which is <b>0.10 lots</b>.", "If the stop is hit, you lose $100."],
       faq=[("How much is 0.01 lots of gold?", "1 ounce. Each $1 move in gold is worth $1 on 0.01 lots, on brokers where 1 lot is 100 ounces."),
            ("Why is gold so easy to over-size?", "Gold often moves $10 to $30 in a few minutes, so stops need to be wider than people expect. A wider stop means a smaller lot size for the same risk."),
            ("Is XAU/USD the same as gold futures (GC)?", "Not quite. GC futures are 100 ounces at $100 per point, and the micro (MGC) is 10 ounces. Use the futures tab for those.")]),
  dict(slug="futures-position-size-calculator", m="futures", short="Futures (NQ, ES)",
       title="NQ and ES futures position size calculator (contracts) | BXTrades",
       h1="Futures position size calculator: NQ, ES and micros",
       lead="How many NQ, MNQ, ES or MES contracts can you trade? Enter your account, your risk and your stop in points.",
       desc="Free futures contract calculator for NQ, MNQ, ES, MES, YM, RTY, gold and oil. See how many contracts to trade from your risk and stop in points. Great for prop firm evals.",
       how=["Every futures contract has a fixed dollar value per point. NQ is $20 a point, MNQ $2, ES $50 and MES $5.",
            "Contracts = money at risk ÷ (stop in points × $ per point), rounded down. If even 1 contract risks too much, use the micro: it's 10× smaller."],
       ex=["Account: $25,000 (for example a prop firm eval). Risk: 1%, so $250.", "Stop: 20 points on the Nasdaq.",
           "1 NQ would lose 20 × $20 = $400. That's more than $250, so <b>0 NQ</b>.", "1 MNQ loses 20 × $2 = $40, so $250 ÷ $40 = <b>6 MNQ</b> (risking $240)."],
       faq=[("How much is 1 point on NQ?", "$20 per contract on NQ and $2 on the micro (MNQ). On ES it's $50, and $5 on MES."),
            ("Should I trade micros or minis?", "Whichever lets you keep your risk small. With a stop of 20+ points and a normal account, micros are usually the only size that fits."),
            ("Does this work for prop firm evals?", "Yes. Use your eval's account size, and keep your risk well inside the daily loss limit. The <a href=\"/prop-calculator\">prop firm calculator</a> builds the firm's rules in.")]),
  dict(slug="crypto-position-size-calculator", m="crypto", short="Crypto",
       title="Crypto position size calculator (Bitcoin and more) | BXTrades",
       h1="Crypto position size calculator",
       lead="How much Bitcoin, Ethereum or any coin should you buy? Enter your account, your risk and your stop.",
       desc="Free crypto position size calculator for Bitcoin, Ethereum and any coin. See how many coins to buy from your risk % and stop loss, and whether you'd need leverage.",
       how=["Crypto moves a lot, so the amount you buy should come from your stop, not from how much you have.",
            "Coins = money at risk ÷ (entry price − stop price). The calculator also shows the position's total value, so you can see if you'd need leverage."],
       ex=["Account: $10,000. Risk: 1%, so $100.", "Buy Bitcoin at $90,000 with a stop at $88,500. That's $1,500 away.",
           "$100 ÷ $1,500 = <b>0.06667 BTC</b>, worth about $6,000.", "If the stop is hit you lose $100, even though you bought $6,000 of Bitcoin."],
       faq=[("Do I need leverage for crypto?", "Not if the position value is less than your account. If the calculator shows a value bigger than your account, you'd need leverage, and leverage makes losses grow just as fast."),
            ("Why not just put 10% of my account in?", "Because that doesn't tell you how much you'd lose. Sizing from your stop means every trade risks the same amount."),
            ("Does it work for any coin?", "Yes. Enter the coin's price and your stop in your account currency.")]),
  dict(slug="stock-position-size-calculator", m="stocks", short="Stocks",
       title="Stock position size calculator (how many shares to buy) | BXTrades",
       h1="Stock position size calculator",
       lead="How many shares should you buy? Enter your account, your risk and your stop, and get the exact number.",
       desc="Free stock position size calculator. See how many shares to buy from your account size, risk % and stop loss, plus the total position value.",
       how=["For shares, the maths is simple: shares = money at risk ÷ (entry price − stop price), rounded down.",
            "The calculator also warns you if the position would cost more than your account."],
       ex=["Account: $10,000. Risk: 1%, so $100.", "Buy at $150 with a stop at $145. That's $5 a share.",
           "$100 ÷ $5 = <b>20 shares</b>, costing $3,000.", "If the stop is hit, you lose $100."],
       faq=[("Is it better to buy a fixed number of shares?", "No. A fixed number risks a different amount on every trade. Sizing from your stop keeps every loss the same size."),
            ("What if the stock is expensive?", "Then you'll buy fewer shares. Some brokers let you buy fractions of a share, so you can get closer to the exact size."),
            ("What about investing for the long term?", "This calculator is for trades with a stop loss. Long-term investing usually works differently.")]),
]
_RISK_HEAD = re.compile(r'<nav class="crumbs".*?<p class="lead">.*?</p>', re.S)
if _RM:
    for mk in MKT:
        others = " · ".join(f'<a href="/{o["slug"]}">{o["short"]}</a>' for o in MKT if o is not mk)
        head = (f'<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li><a href="/risk">Risk calculator</a></li><li aria-current="page">{mk["short"]}</li></ol></nav>\n'
                f'    <p class="kicker">Free calculator · {mk["short"].lower()}</p>\n    <h1 class="page-title">{mk["h1"]}</h1>\n    <p class="lead">{mk["lead"]}</p>')
        body = _RISK_HEAD.sub(lambda m_: head, _RM, count=1)
        body = body.replace('<main class="page rk" id="rk">', f'<main class="page rk mkp" id="rk" data-m="{mk["m"]}"' + (f' data-fut="{mk["fut"]}"' if mk.get("fut") else "") + ">", 1)
        ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub("<[^>]+>", "", a)}} for q, a in mk["faq"]]}
        extra = (f'''
    <section class="mkp-sec"><h2>The maths, in plain English</h2>{"".join(f"<p>{p}</p>" for p in mk["how"])}</section>
    <section class="mkp-sec mkp-ex"><h2>Worked example</h2><ol>{"".join(f"<li>{x}</li>" for x in mk["ex"])}</ol></section>
    <section class="mkp-sec"><h2>Common questions</h2>{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in mk["faq"])}</section>
    <p class="mkp-more">Other markets: {others} · <a href="/risk">All markets</a> · <a href="/learn/position-sizing">Free lesson: position sizing</a></p>
    <p class="small muted">Education only, not financial advice. Contract sizes and pip values can differ between brokers, so check yours.</p>
    <script type="application/ld+json">{_json.dumps(ld)}</script>
  </main>''')
        body = body[:body.rfind("</main>")] + extra.lstrip("\n").replace("  </main>", "") + "  </main>" + body[body.rfind("</main>") + 7:]
        open(os.path.join(ROOT, mk["slug"] + ".html"), "w", encoding="utf-8").write(page(
            "/" + mk["slug"], mk["title"], mk["desc"], body, current="/tools", og="og-calc.jpg",
            crumbs=[("Home", "/"), ("Tools", "/tools"), ("Risk calculator", "/risk"), (mk["short"], "/" + mk["slug"])],
            head_extra='<link rel="stylesheet" href="/pro.css?v=6">', scripts='<script src="/pro-ink.js?v=1"></script><script src="/risk-pro.js?v=2"></script><script src="/risk.js?v=7"></script>'))
    print("Built", len(MKT), "market calculator pages")
