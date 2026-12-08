"""Builds the printable templates in /templates (A4 PDFs) and their preview images.   BX_FONTS=… python3 _build/templates_pdf.py"""
import asyncio, base64, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from pdf import font_css  # noqa: E402  (same fonts as the course PDFs)
from playwright.async_api import async_playwright  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "templates")
LOGO = "data:image/png;base64," + base64.b64encode(open(os.path.join(ROOT, "images/logo-bx.png"), "rb").read()).decode()

CSS = font_css() + """
@page{size:A4;margin:14mm}
*{box-sizing:border-box}
body{margin:0;font:400 10.5pt/1.45 'IBM Plex Sans',sans-serif;color:#1d1c1a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.top{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #1d1c1a;padding-bottom:3mm;margin-bottom:4mm}
.brand{display:flex;align-items:center;gap:2.5mm;font:700 12pt 'Source Serif 4',serif}
.brand img{width:8mm;height:8mm;border-radius:50%}
.top .meta{font:500 8.5pt 'IBM Plex Mono',monospace;color:#6a645a;text-align:right}
h1{font:700 24pt/1.1 'Source Serif 4',serif;margin:0 0 1.5mm}
.lead{color:#3b3832;margin:0 0 3mm}
h2{font:600 8.5pt 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.1em;color:#6a645a;margin:3.5mm 0 1.5mm}
.fill{display:flex;gap:4mm;margin:0 0 3mm}
.fill label{flex:1;font-size:9pt;color:#6a645a;border-bottom:1px solid #9a9283;padding:4mm 0 1mm}
.tick{list-style:none;margin:0;padding:0}
.tick li{display:flex;gap:3mm;align-items:flex-start;padding:1.5mm 0;border-bottom:1px solid #e2ddd2;break-inside:avoid}
.tick li::before{content:"";flex:none;width:4.5mm;height:4.5mm;border:1.5px solid #1d1c1a;border-radius:1mm;margin-top:.4mm}
.tick b{font-weight:600}
.tick span{color:#6a645a;font-size:9pt;display:block}
.box{border:1px solid #cfc7b6;border-radius:2.5mm;padding:3mm;margin:0 0 3mm;break-inside:avoid}
.box .q{font-weight:600;margin:0 0 1mm}
.box .hint{font-size:8.5pt;color:#6a645a;margin:0}
.lines{height:var(--h,18mm);background:repeating-linear-gradient(transparent 0 6.6mm,#d8d1c2 6.6mm 6.9mm)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
table{width:100%;border-collapse:collapse;font-size:9pt}
th{font:600 7.5pt 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.05em;text-align:left;background:#ece7dc;padding:1.8mm 2mm;border:1px solid #cfc7b6}
td{border:1px solid #cfc7b6;height:7.5mm;padding:0 2mm}
.scale{display:flex;gap:2mm;margin-top:1mm}
.scale span{flex:1;border:1px solid #9a9283;border-radius:1.5mm;text-align:center;font:600 8pt 'IBM Plex Mono',monospace;padding:1.2mm 0;color:#6a645a}
.stop{background:#f6d64a;border-radius:2.5mm;padding:3mm 4mm;font-weight:600;margin-top:3mm;break-inside:avoid}
.foot{position:fixed;bottom:0;left:0;right:0;font:500 7.5pt 'IBM Plex Mono',monospace;color:#6a645a;display:flex;justify-content:space-between}
"""


def page(title, meta, body):
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>{title} | BXTrades</title><style>{CSS}</style></head><body>'
            f'<div class="top"><div class="brand"><img src="{LOGO}" alt="">BXTrades</div><div class="meta">{meta}</div></div>{body}'
            '<div class="foot"><span>Free templates at bxtrades.com/templates</span><span>Education only, not financial advice</span></div></body></html>')


def lines(h=18):
    return f'<div class="lines" style="--h:{h}mm"></div>'


CHECKLIST = page("Pre-market checklist", "Pre-market checklist<br>Print one a day", """
<h1>Pre-market checklist</h1>
<p class="lead">Ten minutes before you trade. Tick every box, or don't trade.</p>
<div class="fill"><label>Date</label><label>Market</label><label>Session</label></div>
<h2>The news</h2>
<ul class="tick">
<li><div><b>Checked the news calendar</b><span>Anything high impact today? Time: ________ (bxtrades.com/calendar)</span></div></li>
<li><div><b>No new trades 5 minutes either side of a big release</b><span>Spreads widen and price whips both ways</span></div></li>
</ul>
<h2>The chart</h2>
<ul class="tick">
<li><div><b>Higher timeframe direction</b><span>Up · Down · Sideways (circle one)</span></div></li>
<li><div><b>Key levels marked</b><span>Yesterday's high and low, session highs and lows, nearby round numbers</span></div></li>
<li><div><b>I know where I'd buy and where I'd sell</b><span>Write it below before the market opens</span></div></li>
</ul>
<div class="box"><p class="q">Today's plan</p><p class="hint">If price does ___, I'll ___. If it does ___ instead, I'll ___.</p>""" + lines(20) + """</div>
<h2>My risk</h2>
<ul class="tick">
<li><div><b>Risk per trade: ______ % = $______</b><span>Never more than your plan says</span></div></li>
<li><div><b>Daily loss limit: $______</b><span>When I hit it, I stop for the day. No exceptions.</span></div></li>
<li><div><b>Position size worked out before I click</b><span>bxtrades.com/risk</span></div></li>
</ul>
<h2>Me</h2>
<ul class="tick">
<li><div><b>How I feel right now</b><div class="scale"><span>Calm</span><span>Focused</span><span>Tired</span><span>Rushed</span><span>Angry</span><span>Chasing a loss</span></div></div></li>
</ul>
<p class="stop">Tired, angry or chasing yesterday's loss? Trade half size, or don't trade today. The market will be here tomorrow.</p>
""")

REVIEW = page("Weekly review", "Weekly review<br>Every Friday or weekend", """
<h1>Weekly review</h1>
<p class="lead">Twenty minutes, once a week. This is where you actually get better.</p>
<div class="fill"><label>Week of</label><label>Market(s)</label></div>
<h2>The numbers</h2>
<table><tr><th>Trades</th><th>Wins</th><th>Losses</th><th>Win rate</th><th>Total R</th><th>Best trade</th><th>Worst trade</th></tr><tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr></table>
<h2>The trades</h2>
<table><tr><th style="width:12%">Day</th><th style="width:16%">Setup</th><th style="width:10%">Result</th><th style="width:8%">Grade</th><th style="width:14%">Feeling</th><th>Note</th></tr>
""" + "".join("<tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>" for _ in range(7)) + """</table>
<h2>Looking back</h2>
<div class="grid">
<div class="box"><p class="q">What went well?</p>""" + lines(16) + """</div>
<div class="box"><p class="q">What went wrong?</p>""" + lines(16) + """</div>
<div class="box"><p class="q">Did I follow my plan?</p><p class="hint">Rules broken, and on which trades</p>""" + lines(13) + """</div>
<div class="box"><p class="q">Which feeling cost me most?</p><p class="hint">Rushed, FOMO, revenge, bored…</p>""" + lines(13) + """</div>
</div>
<div class="box"><p class="q">One thing I'll do differently next week</p>""" + lines(12) + """</div>
""")

PLAN = page("My trading plan", "My trading plan<br>Keep it by your screen", """
<h1>My trading plan</h1>
<p class="lead">Your rules on one page. If a trade doesn't fit the plan, it isn't a trade.</p>
<div class="fill"><label>Name</label><label>Market(s) I trade</label><label>Sessions I trade</label></div>
<div class="grid">
<div class="box"><p class="q">My setup</p><p class="hint">What has to happen on the chart before I enter</p>""" + lines(30) + """</div>
<div class="box"><p class="q">My entry</p><p class="hint">The exact trigger: candle close, break, retest…</p>""" + lines(30) + """</div>
<div class="box"><p class="q">My stop</p><p class="hint">Where it goes and why. It never moves further away.</p>""" + lines(20) + """</div>
<div class="box"><p class="q">My target</p><p class="hint">Minimum reward to risk: 1:____</p>""" + lines(20) + """</div>
</div>
<h2>Risk rules</h2>
<ul class="tick">
<li><div><b>Risk per trade: ______ %</b></div></li>
<li><div><b>Most trades per day: ______</b></div></li>
<li><div><b>Daily loss limit: ______ . When I hit it, I'm done for the day.</b></div></li>
<li><div><b>No new trades within 5 minutes of high-impact news</b></div></li>
</ul>
<div class="grid">
<div class="box"><p class="q">I don't trade when…</p><p class="hint">Tired, angry, after two losses in a row…</p>""" + lines(18) + """</div>
<div class="box"><p class="q">After every trade I…</p><p class="hint">Journal it, screenshot it, write one lesson</p>""" + lines(18) + """</div>
</div>
<p class="stop">Build yours step by step, free: bxtrades.com/plan</p>
""")

JOBS = [("bxtrades-pre-market-checklist", CHECKLIST), ("bxtrades-weekly-review", REVIEW), ("bxtrades-trading-plan", PLAN)]


async def main():
    async with async_playwright() as p:
        exe = "/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None
        b = await (p.chromium.launch(executable_path=exe, args=["--no-sandbox"]) if exe else p.chromium.launch())
        pg = await b.new_page()
        for name, html in JOBS:
            await pg.set_content(html, wait_until="load"); await pg.evaluate("document.fonts.ready")
            path = os.path.join(OUT, name + ".pdf")
            await pg.pdf(path=path, format="A4", print_background=True, margin={"top": "14mm", "bottom": "14mm", "left": "14mm", "right": "14mm"})
            print(name, os.path.getsize(path) // 1024, "KB")
        await b.close()
    # preview pictures for the templates page (first page, small)
    for name, _ in JOBS:
        subprocess.run(["pdftoppm", "-png", "-r", "60", "-f", "1", "-l", "1", "-singlefile", os.path.join(OUT, name + ".pdf"), os.path.join(OUT, name)], check=True)

asyncio.run(main())
