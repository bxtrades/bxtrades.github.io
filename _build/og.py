"""Share-preview images (1200x630) in the site's soft notebook style, plus the small
share pages that carry them.   python3 _build/og.py      (needs: pip install playwright)

Apps like WhatsApp, Discord and iMessage read a page's preview picture without running
any JavaScript, so every result that gets shared needs its own page with its own picture:
  /style/<name>   -> preview "I'm a Swing Trader", then forwards to /quiz?r=w
  /challenge      -> preview "Can you beat my call?", then forwards to /clash with the same ?vs=... link
"""
import asyncio, base64, html, json, os
from playwright.async_api import async_playwright
_C = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data/course.json"), encoding="utf-8"))
NL, NV = sum(len(lv["lessons"]) for lv in _C["levels"]), len(_C["levels"])

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = "data:image/png;base64," + base64.b64encode(open(os.path.join(ROOT, "images/logo-bx.png"), "rb").read()).decode()

STYLES = {  # key, slug, title, line, mix shown on the card
    "s": ("scalper", "Scalper", "Fast, focused and decisive. Lots of small trades and quick feedback."),
    "d": ("day-trader", "Day Trader", "Wants the day's big move, then done. No trades kept open overnight."),
    "w": ("swing-trader", "Swing Trader", "Patient and planned. Rides moves for days, around a busy life."),
    "p": ("position-trader", "Position Trader", "Big-picture and calm. Gives a strong idea weeks or months."),
}

def font_css():
    """Uses local font files if BX_FONTS points at fontsource packages (offline), else Google Fonts."""
    d = os.environ.get("BX_FONTS")
    if not d:
        return "@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;600&family=Source+Serif+4:wght@400;700&display=swap');"
    out = []
    for fam, pkg, w in [("Source Serif 4", "source-serif-4", 400), ("Source Serif 4", "source-serif-4", 700), ("IBM Plex Sans", "ibm-plex-sans", 400),
                        ("IBM Plex Sans", "ibm-plex-sans", 600), ("IBM Plex Mono", "ibm-plex-mono", 500), ("IBM Plex Mono", "ibm-plex-mono", 600)]:
        import glob
        f = glob.glob(os.path.join(d, "*" + pkg + "*", "package", "files", f"{pkg}-latin-{w}-normal.woff2"))[0]
        out.append(f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f,'rb').read()).decode()}) format('woff2')}}")
    return "".join(out)

BASE_CSS = font_css() + """
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#f3efe6;font-family:'IBM Plex Sans',sans-serif;color:#1d1c1a;
  background-image:linear-gradient(rgba(29,28,26,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(29,28,26,.04) 1px,transparent 1px);background-size:28px 28px}
.card{position:absolute;inset:34px;background:#fbf9f4;border:1px solid rgba(29,28,26,.14);border-radius:28px;
  box-shadow:0 2px 4px rgba(29,28,26,.05),0 18px 44px rgba(29,28,26,.10);padding:54px 64px;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:14px;font:700 30px 'Source Serif 4',serif}
.top img{width:52px;height:52px;border-radius:50%}
.top span{font:500 20px 'IBM Plex Mono',monospace;color:#6a645a;margin-left:4px}
.k{font:600 22px 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:#6a645a;margin-top:auto}
h1{font:700 86px/1.02 'Source Serif 4',serif;letter-spacing:-.02em;margin:14px 0 18px}
.hl{background:linear-gradient(transparent 58%,rgba(246,214,74,.85) 58%,rgba(246,214,74,.85) 92%,transparent 92%)}
p.line{font-size:30px;color:#3b3832;max-width:900px;line-height:1.35}
.foot{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:26px;border-top:1px solid rgba(29,28,26,.12)}
.cta{font:600 26px 'IBM Plex Sans',sans-serif;background:#f6d64a;border-radius:999px;padding:14px 28px}
.url{font:600 24px 'IBM Plex Mono',monospace;color:#3b3832}
"""

def page(inner, extra_css=""):
    return f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{BASE_CSS}{extra_css}</style></head><body><div class='card'>" \
           f"<div class='top'><img src='{LOGO}'>BXTrades<span>by Boris</span></div>{inner}</div></body></html>"

def style_card(name, line):
    return page(f"<p class='k'>What kind of trader are you?</p><h1>I'm a <span class='hl'>{html.escape(name)}</span></h1>"
                f"<p class='line'>{html.escape(line)}</p><div class='foot'><span class='cta'>Find yours in 1 minute ›</span><span class='url'>bxtrades.com/quiz</span></div>")

QUIZ = page("<p class='k'>Free 1-minute quiz</p><h1 style='font-size:76px'>What kind of <span class='hl'>trader</span> are you?</h1>"
            "<p class='line'>Scalper, day trader, swing trader or position trader. Find the style that fits your life.</p>"
            "<div class='foot'><span class='cta'>Take the quiz ›</span><span class='url'>bxtrades.com/quiz</span></div>")

def candles_svg():
    import random
    random.seed(7)
    out, y = [], 230.0
    for i in range(16):
        o = y; c = y + random.uniform(-26, 24); hi = min(o, c) - random.uniform(4, 16); lo = max(o, c) + random.uniform(4, 16)
        x = 14 + i * 22; up = c < o
        col = "#1f7a4d" if up else "#b5392b"
        out.append(f"<line x1='{x+6}' y1='{hi:.0f}' x2='{x+6}' y2='{lo:.0f}' stroke='{col}' stroke-width='2'/>"
                   f"<rect x='{x}' y='{min(o,c):.0f}' width='12' height='{max(3,abs(c-o)):.0f}' rx='2' fill='{col}'/>")
        y = c
    return ("<svg class='ch' viewBox='0 0 470 380' width='400' height='323'><rect x='366' y='20' width='100' height='340' rx='12' fill='rgba(246,214,74,.35)'/>"
            "<text x='416' y='214' text-anchor='middle' font-family='Source Serif 4' font-weight='700' font-size='86' fill='#b9731a'>?</text>"
            + "".join(out) + f"<line x1='0' y1='{y:.0f}' x2='366' y2='{y:.0f}' stroke='#1d1c1a' stroke-dasharray='7 6' stroke-width='1.5'/></svg>")

CHALLENGE = page("<div class='row'><div class='txt'><p class='k'>Candle Clash challenge</p><h1>⚔️ Can you beat <span class='hl'>my call?</span></h1>"
                 "<p class='line'>One real NQ chart. Higher or lower? Make your call, then see who was right.</p></div>" + candles_svg() + "</div>"
                 "<div class='foot'><span class='cta'>Make your call ›</span><span class='url'>bxtrades.com/clash</span></div>",
                 ".row{display:flex;gap:30px;align-items:center;margin-top:18px}.card{padding:46px 60px}.txt{flex:1}.row h1{font-size:60px;margin:10px 0 14px}.row p.line{font-size:26px}.row .k{margin-top:0}.ch{flex:none;margin-right:-10px}")

LINKS = page("<p class='k'>All my links</p><h1>BXTrades <span style='font-weight:400;color:#6a645a'>by Boris</span></h1>"
             "<div class='btns'><span>My website</span><span class='dc'>Join my Discord</span><span>Brand deals &amp; collabs</span></div>"
             "<div class='foot'><span class='url'>bxtrades.com</span><span class='url' style='color:#6a645a'>Education only</span></div>",
             ".btns{display:flex;gap:16px;margin-top:6px}.btns span{font:600 26px 'IBM Plex Sans';padding:18px 26px;border-radius:16px;border:1px solid rgba(29,28,26,.16);background:#fff;box-shadow:0 1px 2px rgba(29,28,26,.06),0 6px 16px rgba(29,28,26,.07)}.btns .dc{background:#fbf1c4}")

def share_page(path, title, desc, img, target_js, canonical):
    """Tiny page apps read for the preview; people are forwarded straight on."""
    t, d = html.escape(title), html.escape(desc)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{t}</title>
  <meta name="description" content="{d}">
  <meta name="robots" content="noindex">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="BXTrades">
  <meta property="og:title" content="{t}">
  <meta property="og:description" content="{d}">
  <meta property="og:image" content="https://bxtrades.com/images/{img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="https://bxtrades.com{path}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://bxtrades.com/images/{img}">
  <link rel="canonical" href="https://bxtrades.com{canonical}">
  <script>location.replace({target_js});</script>
  <style>body{{font:16px system-ui,sans-serif;background:#f3efe6;color:#1d1c1a;display:grid;place-items:center;min-height:90vh;margin:0}}a{{color:inherit}}</style>
</head>
<body><p>Opening… <a href="{canonical}">Tap here if nothing happens</a></p></body>
</html>
"""

async def render(jobs):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME", None) or None, args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 1200, "height": 630})
        for out, doc in jobs:
            await pg.set_content(doc, wait_until="networkidle")
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=os.path.join(ROOT, "images", out), type="jpeg", quality=88)
            print("image", out)
        await b.close()

CERT = page("<p class='k'>Free trading course</p><h1 style='font-size:76px'>🎓 I passed <span class='hl'>Trading Made Simple</span></h1>"
            f"<p class='line'>{NL} short lessons and {NV} level tests, from reading a candle to your own trading plan. All free.</p>"
            "<div class='foot'><span class='cta'>Start the course ›</span><span class='url'>bxtrades.com/learn</span></div>")
PLAN = page("<p class='k'>Free tool</p><h1 style='font-size:80px'>Build your <span class='hl'>trading plan</span> in 5 minutes</h1>"
            "<p class='line'>Markets, setup, entry checklist, risk rules and when not to trade. Print it or use it in your journal.</p>"
            "<div class='foot'><span class='cta'>Build mine ›</span><span class='url'>bxtrades.com/plan</span></div>")

jobs = [("og-certificate.jpg", CERT), ("og-plan.jpg", PLAN), ("og-quiz.jpg", QUIZ), ("og-clash-challenge.jpg", CHALLENGE), ("og-links.jpg", LINKS)]
os.makedirs(os.path.join(ROOT, "style"), exist_ok=True)
for k, (slug, name, line) in STYLES.items():
    jobs.append((f"og-style-{slug}.jpg", style_card(name, line)))
    art = "an" if name[0] in "AEIOU" else "a"
    open(os.path.join(ROOT, "style", slug + ".html"), "w", encoding="utf-8").write(share_page(
        f"/style/{slug}", f"I'm {art} {name}. What kind of trader are you?",
        "Take the free 1-minute quiz and find the trading style that fits your life.",
        f"og-style-{slug}.jpg", f'"/quiz?r={k}" + location.search.replace(/^\\?/, "&")', "/quiz"))
open(os.path.join(ROOT, "challenge.html"), "w", encoding="utf-8").write(share_page(
    "/challenge", "⚔️ Candle Clash challenge: can you beat my call?",
    "One real NQ chart a day. Higher or lower? Make your call, then see who was right.",
    "og-clash-challenge.jpg", '"/clash" + location.search', "/clash"))
open(os.path.join(ROOT, "certified.html"), "w", encoding="utf-8").write(share_page(
    "/certified", "🎓 I passed Trading Made Simple, a free trading course",
    f"{NL} short lessons and {NV} level tests, from reading a candle to your own trading plan. All free.",
    "og-certificate.jpg", '"/learn/"', "/learn/"))
asyncio.run(render(jobs))
