"""Share pictures (1200x630): what WhatsApp, Discord, iMessage and TikTok show when somebody posts a link.
    python3 _build/og.py          (needs: pip install playwright)

- CARDS holds one picture per part of the site, saved as images/og/<name>.jpg.
- pick(path) says which one a page uses. shell.py asks it for every generated page, and running this file also
  corrects the tags in every html file, so hand-written pages can't fall out of step.
- When a picture changes, raise V: apps remember the old one by its address.
- /style/<name> and /certified are tiny pages that only carry a picture, then forward to the quiz or the course.
Look: DESIGN.md, "Share pictures".
"""
import asyncio, base64, glob, html, json, os, random, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = 1
_C = json.load(open(os.path.join(ROOT, "data/course.json"), encoding="utf-8"))
NL, NV = sum(len(lv["lessons"]) for lv in _C["levels"]), len(_C["levels"])

STYLES = {  # key, slug, title, line
    "s": ("scalper", "Scalper", "Fast, focused and decisive. Lots of small trades and quick feedback."),
    "d": ("day-trader", "Day Trader", "Wants the day's big move, then done. No trades kept open overnight."),
    "w": ("swing-trader", "Swing Trader", "Patient and planned. Rides moves for days, around a busy life."),
    "p": ("position-trader", "Position Trader", "Big-picture and calm. Gives a strong idea weeks or months."),
}
GREEN = "#0f3d2c"
# name: (title, with *stars* round the underlined words; line; address; picture from images/art; band colour, None = white paper)
CARDS = {
    "home": ("Trade *any market* with a plan.", "A free course, free tools and a trading game.", "bxtrades.com", "candles", None),
    "course": ("Learn to trade *from zero.*", f"{NL} short lessons with charts and quizzes. All free.", "bxtrades.com/learn", "learn", None),
    "glossary": ("Trading words, *made simple.*", "What it means, with a picture and an example.", "bxtrades.com/glossary", "glossary", None),
    "cheatsheets": ("Eighteen free *cheat sheets.*", "One page each. Read them here or save the PDF.", "bxtrades.com/cheatsheet", "cheatsheet", None),
    "tools": ("Free *trading tools.*", "Calculators, a journal, replay and more. No sign-up.", "bxtrades.com/tools", "grid", None),
    "calendar": ("This week's *big news.*", "The events that move the market, in your time.", "bxtrades.com/calendar", "calendar", None),
    "today": ("What's moving *today.*", "The Nasdaq recap, today's news and market hours.", "bxtrades.com/today", "today", None),
    "propfirms": ("Prop firms, *side by side.*", "The rules in plain English, and what they cost.", "bxtrades.com/prop-firms", "prop-firms", None),
    "quiz": ("What kind of *trader* are you?", "Take the free 1-minute quiz.", "bxtrades.com/quiz", "quiz", None),
    "certificate": ("I passed *Trading Made Simple.*", f"{NL} short lessons and {NV} level tests. All free.", "bxtrades.com/learn", "certificate", None),
    "discord": ("Don't trade *on your own.*", "Chart reviews, live streams and Bull Run races. Free Discord.", "bxtrades.com/community", "discord", GREEN),
    "links": ("BXTrades *by Boris.*", "My website, my free Discord and my videos.", "bxtrades.com/links", "candles", None),
    "risk": ("How big should my *trade* be?", "Type your account and your stop. Get your size.", "bxtrades.com/risk", "risk", "#6b4216"),
    "prop-calculator": ("How many *contracts?*", "Your size on a prop account, and the losses you can take.", "bxtrades.com/prop-calculator", "prop-calculator", "#6e2a1c"),
    "journal": ("Log it. *Learn from it.*", "A free trade journal. Your stats build themselves.", "bxtrades.com/journal", "journal", "#17513b"),
    "tracker": ("How close am I to *passing?*", "Track every prop firm account in one place.", "bxtrades.com/tracker", "tracker", "#12474e"),
    "plan": ("Write your *trading plan.*", "Five minutes. Print it, or use it in your journal.", "bxtrades.com/plan", "plan", "#6a2536"),
    "simulator": ("Will I *pass* the eval?", "Your real odds, from 10,000 tries.", "bxtrades.com/simulator", "simulator", "#1f3f66"),
    "backtester": ("Does it *actually* work?", "Test a strategy on real Nasdaq data in seconds.", "bxtrades.com/backtester", "backtester", "#3d4a1c"),
    "sessions": ("Which markets are *open?*", "London, New York and Asia, in your own time.", "bxtrades.com/sessions", "sessions", "#1d3450"),
    "replay": ("Practise on *real charts.*", "Go back in time and trade it candle by candle.", "bxtrades.com/replay", "replay", "#2c434e"),
    "bullrun": None,  # its own layout: the 3D world
}
for _slug, _name, _line in STYLES.values(): CARDS["style-" + _slug] = (f"I'm a *{_name}.*", "What kind of trader are you? Take the 1-minute quiz.", "bxtrades.com/quiz", "quiz", None)


def pick(path):
    """The share picture for a page address such as /learn/what-is-trading."""
    p = path.split("?")[0].strip("/")
    if p.startswith("learn"): k = "course"
    elif p.startswith("what-is") or p == "glossary": k = "glossary"
    elif p.startswith("week"): k = "calendar"
    elif p.startswith("style/"): k = "style-" + p.split("/")[1]
    elif p.endswith("cheat-sheet") or p == "cheatsheet": k = "cheatsheets"
    elif p.endswith("-size-calculator") or p == "risk": k = "risk"
    elif p == "prop-calculator": k = p
    elif p in ("prop-firms", "deals", "consistency-rule-calculator") or p.endswith("-rules"): k = "propfirms"
    elif p in ("tools", "templates", "playground"): k = "tools"
    elif p in ("community", "league", "vote"): k = "discord"
    elif p in ("certificate", "certified"): k = "certificate"
    elif p in ("backtester", "backtests"): k = "backtester"
    elif p == "new-york-open-uk-time": k = "sessions"
    elif p in ("progress", "review"): k = "course"
    else: k = p if p in CARDS else "home"
    return f"og/{k}.jpg?v={V}"


def uri(f, kind): return f"data:image/{kind};base64," + base64.b64encode(open(os.path.join(ROOT, f), "rb").read()).decode()

CSS = """@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,400..700&display=swap');
*{box-sizing:border-box;margin:0}
body{--ink:#1d1c1a;width:1200px;height:630px;overflow:hidden;position:relative;background:#f6f6f3;color:var(--ink);font-family:'IBM Plex Sans',sans-serif}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(40,44,36,.075) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(40,44,36,.075) 1.5px,transparent 1.5px),linear-gradient(rgba(40,44,36,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(40,44,36,.03) 1px,transparent 1px);background-size:150px 150px,150px 150px,30px 30px,30px 30px}
.band{color:#fbf5e6;--ink:#fbf5e6;background:radial-gradient(900px 560px at 84% 0,color-mix(in srgb,#fff 17%,var(--b)),transparent 72%),linear-gradient(180deg,var(--b),color-mix(in srgb,#000 26%,var(--b)))}
.band .grid{opacity:.0}
.logo{position:absolute;left:64px;top:52px;display:flex;align-items:center;gap:16px;font:600 34px 'Source Serif 4',serif}
.logo img{width:60px;height:60px;border-radius:50%}.logo span{font-weight:400;opacity:.68;margin-left:-4px}
.say{position:absolute;left:64px;top:134px;bottom:124px;width:690px;display:flex;flex-direction:column;justify-content:center}
h1{font:500 96px/1.05 'Source Serif 4',serif;letter-spacing:-.03em;text-wrap:balance}
h1.m{font-size:84px}h1.s{font-size:74px}
h1 u{text-decoration:none;position:relative;white-space:nowrap;z-index:0}
h1 u svg{position:absolute;z-index:-1;left:-1%;bottom:-.1em;width:102%;height:.22em}
p{font-size:34px;line-height:1.35;margin-top:30px;max-width:640px;opacity:.86;text-wrap:balance}
.has-cd p{max-width:440px}
.url{position:absolute;left:64px;bottom:50px;font-weight:600;font-size:30px}
.pic{position:absolute;right:56px;top:115px;width:400px;height:400px;display:grid;place-items:center}
.pic .art{width:100%;overflow:visible}.art{fill:none}.art-c{fill:var(--c);opacity:.85;transform:translate(3px,3px)}.art-l{stroke:var(--ink);stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
.band .art-c{fill:#fbf5e6;opacity:.2}
.six{position:absolute;right:52px;top:108px;width:410px;display:grid;grid-template-columns:1fr 1fr;gap:18px}
.six div{background:#fff;border:1px solid rgba(62,50,24,.13);border-radius:20px;padding:14px 22px;box-shadow:0 14px 30px -20px rgba(60,46,18,.4)}
.cd{position:absolute;right:0;top:0;width:620px;height:630px}
"""
PEN = "<svg viewBox='0 0 400 24' preserveAspectRatio='none'><path d='M5 16C70 8 150 6 232 8S352 12 395 7' fill='none' stroke='#f0ca4d' stroke-width='11' stroke-linecap='round' vector-effect='non-scaling-stroke'/></svg>"
LOGO = uri("images/logo-bx.png", "png")

def words(t): return re.sub(r"\*(.+?)\*", lambda m: f"<u>{m[1]}{PEN}</u>", html.escape(t, quote=False))
def art(k): return open(os.path.join(ROOT, "images/art", k + ".svg"), encoding="utf-8").read()

def candles():
    """Hand-drawn candles climbing to the right, like the live chart on the homepage."""
    r = random.Random(11); out = []; y = 470.0
    j = lambda: r.uniform(-1.3, 1.3)
    moves = [-26, 34, -52, -40, 22, -64, 30, 26, -70, -46, 28, -58, -34, 20]
    for i, mv in enumerate(moves):
        x = 76 + i * 37; o, c = y, y + mv; t, b = min(o, c), max(o, c); up = mv < 0; col = "#2f8a65" if up else "#c0584c"; f = min(1, .1 + i * .16)
        out.append(f"<g opacity='{f:.2f}' stroke='#1d1c1a' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' fill='none'>"
                   f"<rect x='{x+3}' y='{t+3:.0f}' width='25' height='{b-t:.0f}' fill='{col}' stroke='none' opacity='.72'/>"
                   f"<path d='M{x+12+j():.1f} {t:.0f}L{x+12+j():.1f} {t-r.uniform(8,30):.0f}M{x+12+j():.1f} {b:.0f}L{x+12+j():.1f} {b+r.uniform(6,24):.0f}'/>"
                   f"<path d='M{x+j():.1f} {t+j():.1f}L{x+25+j():.1f} {t+j():.1f}L{x+25+j():.1f} {b+j():.1f}L{x+j():.1f} {b+j():.1f}Z'/></g>")
        y = c
    return "<svg class='cd' viewBox='0 0 620 630'>" + "".join(out) + f"<path d='M594 {y:.0f}H620' stroke='#17694a' stroke-width='2' stroke-dasharray='6 6'/></svg>"

def card(k):
    if k == "bullrun":
        return f"""<!DOCTYPE html><meta charset='utf-8'><style>{CSS}
body{{background:#3f86c9 url({uri('_build/og-bullrun-scene.jpg','jpeg')}) center/cover;color:#fff}}
.logo{{text-shadow:0 2px 10px rgba(10,40,80,.45)}}h1{{position:absolute;left:58px;top:118px;font:700 158px/1 'IBM Plex Sans';letter-spacing:-.06em;text-shadow:0 6px 26px rgba(10,40,80,.4)}}h1 b{{color:#ffd95a}}
.bull{{position:absolute;left:10px;bottom:-26px;width:480px}}.t{{position:absolute;right:52px;bottom:46px;background:#0f3d2c;color:#fbf5e6;border-radius:22px;padding:22px 32px;font-size:31px;line-height:1.35;box-shadow:0 20px 40px -16px rgba(0,30,20,.7)}}.t b{{font-weight:600;color:#f0ca4d}}</style>
<div class='logo'><img src='{LOGO}'>BXTrades</div><h1>Bull <b>Run</b></h1><img class='bull' src='{uri('images/obj/bullrun.webp','webp')}'>
<div class='t'>The daily trading quiz game<br><b>bxtrades.com/bullrun</b></div>"""
    title, line, url, pic, band = CARDS[k]
    n = len(title); size = "" if n < 27 else "m" if n < 32 else "s"
    if k == "certificate": size = "s"
    side = candles() if pic == "candles" else "<div class='six'>" + "".join(f"<div>{art(a)}</div>" for a in ("risk", "journal", "replay", "sessions", "calendar", "tracker")) + "</div>" if pic == "grid" else f"<div class='pic'>{art(pic)}</div>"
    return (f"<!DOCTYPE html><meta charset='utf-8'><style>{CSS}</style><body class='{'band' if band else ''}{'has-cd' if pic == 'candles' else ''}' style='--b:{band or GREEN}'><div class='grid'></div>{side}"
            f"<div class='logo'><img src='{LOGO}'>BXTrades <span>by Boris</span></div><div class='say'><h1 class='{size}'>{words(title)}</h1><p>{html.escape(line, quote=False).replace('1-minute', '1\u2011minute')}</p></div><div class='url'>{url}</div></body>")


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
  <meta property="og:image" content="https://bxtrades.com/images/og/{img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="https://bxtrades.com{path}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://bxtrades.com/images/og/{img}">
  <link rel="canonical" href="https://bxtrades.com{canonical}">
  <script>location.replace({target_js});</script>
  <style>body{{font:16px system-ui,sans-serif;background:#f6f6f3;color:#1d1c1a;display:grid;place-items:center;min-height:90vh;margin:0}}a{{color:inherit}}</style>
</head>
<body><p>Opening… <a href="{canonical}">Tap here if nothing happens</a></p></body>
</html>
"""

async def render(names):
    from playwright.async_api import async_playwright
    os.makedirs(os.path.join(ROOT, "images/og"), exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 1200, "height": 630})
        for k in names:
            await pg.set_content(card(k), wait_until="networkidle")
            await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(150)
            await pg.screenshot(path=os.path.join(ROOT, "images/og", k + ".jpg"), type="jpeg", quality=88)
        await b.close()
    print(len(names), "pictures")


def tags():
    """Points every page's share tags at its picture."""
    n = 0
    for f in glob.glob(os.path.join(ROOT, "**/*.html"), recursive=True):
        rel = os.path.relpath(f, ROOT)
        if rel.startswith("_"): continue
        s = open(f, encoding="utf-8").read()
        path = re.sub(r"(^|/)index$", r"\1", rel[:-5])
        t = re.sub(r'((?:property="og:image"|name="twitter:image") content="https://bxtrades\.com/images/)[^"]*', lambda m: m[1] + pick(path), s)
        if t != s: open(f, "w", encoding="utf-8").write(t); n += 1
    print(n, "pages updated")


if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "style"), exist_ok=True)
    for k, (slug, name, line) in STYLES.items():
        open(os.path.join(ROOT, "style", slug + ".html"), "w", encoding="utf-8").write(share_page(
            f"/style/{slug}", f"I'm a {name}. What kind of trader are you?",
            "Take the free 1-minute quiz and find the trading style that fits your life.",
            f"style-{slug}.jpg?v={V}", f'"/quiz?r={k}" + location.search.replace(/^\\?/, "&")', "/quiz"))
    open(os.path.join(ROOT, "certified.html"), "w", encoding="utf-8").write(share_page(
        "/certified", "I passed Trading Made Simple, a free trading course",
        f"{NL} short lessons and {NV} level tests, from knowing nothing to your own trading plan. All free.",
        f"certificate.jpg?v={V}", '"/learn/"', "/learn/"))
    asyncio.run(render(list(CARDS)))
    tags()
