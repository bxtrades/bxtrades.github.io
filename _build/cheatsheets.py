"""Builds the three cheat sheets: PDFs and previews in /cheatsheets, the two pattern pages, and the cards on /cheatsheet.
BX_FONTS=/path/to/fontsource python3 _build/cheatsheets.py
The basics sheet's words live in cheatsheet.html itself; its PDF is made from them. The patterns live here.
Wording matches lessons 25, 28 and 29: a pattern is only a clue, it counts when a candle closes, and it can fail."""
import asyncio, base64, html, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from pdf import font_css  # noqa: E402
from shell import page  # noqa: E402
from playwright.async_api import async_playwright  # noqa: E402
from PIL import Image  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "cheatsheets")
esc = lambda s: html.escape(s, quote=True)  # noqa: E731

# ---------- Candlestick drawings: each candle is (open, close, high, low), 0 to 100 ----------
DOWN = [(94, 84, 96, 81), (85, 72, 88, 69), (73, 59, 75, 56)]        # the fall before the pattern
flip = lambda cs: [(100 - o, 100 - c, 100 - l, 100 - h) for o, c, h, l in cs]  # noqa: E731
UP, FLAT = flip(DOWN), [(46, 52, 55, 43), (52, 47, 54, 44), (47, 51, 54, 45)]


def candles(before, pat, line=None):
    n = len(before) + len(pat); hi, lo = max(c[2] for c in before + pat), min(c[3] for c in before + pat)
    k_ = 104 / (hi - lo); y = lambda p: 8 + (hi - p) * k_  # noqa: E731  (fill the box)
    gap = 36; x0 = 110 - (n - 1) * gap / 2; out = []
    if line is not None: out.append(f'<line class="d" x1="{x0+len(before)*gap-20:.0f}" y1="{y(line):.1f}" x2="{x0+(n-1)*gap+22:.0f}" y2="{y(line):.1f}"/>')
    for i, (o, c, h, l) in enumerate(before + pat):
        x = x0 + i * gap; top, bot = y(max(o, c)), y(min(o, c)); hgt = max(2.4, bot - top); k = "k0" if abs(o - c) < 2 else "g" if c > o else "r"
        out.append(f'<g{"" if i >= len(before) else " class=faint"}><line class="wk" x1="{x:.0f}" y1="{y(h):.1f}" x2="{x:.0f}" y2="{y(l):.1f}"/><rect class="{k}" x="{x-11:.0f}" y="{top:.1f}" width="22" height="{hgt:.1f}"/></g>')
    return "".join(out)


HAMMER, ENGULF = [(50, 54, 56, 20)], [(58, 47, 61, 44), (44, 65, 68, 41)]
STAR, SOLD = [(60, 34, 63, 31), (29, 32, 36, 23), (34, 57, 60, 32)], [(26, 44, 47, 23), (39, 58, 61, 37), (53, 74, 77, 51)]
U, D, N = ("up", "Could turn up"), ("dn", "Could turn down"), ("no", "Pause")
CANDLES = [
 ("Hammer", U, candles(DOWN, HAMMER), "Small body at the top, long wick underneath.", "Sellers pushed price down and buyers pushed it all the way back."),
 ("Shooting star", D, candles(UP, flip(HAMMER)), "Small body at the bottom, long wick on top.", "Buyers pushed price up and sellers pushed it all the way back."),
 ("Bullish engulfing", U, candles(DOWN[:2], ENGULF), "A green body that covers the whole red body before it.", "Buyers took over in one go."),
 ("Bearish engulfing", D, candles(UP[:2], flip(ENGULF)), "A red body that covers the whole green body before it.", "Sellers took over in one go."),
 ("Morning star", U, candles(DOWN[:2], STAR), "Big red, small candle, then big green.", "Selling ran out of steam, then buyers stepped in."),
 ("Evening star", D, candles(UP[:2], flip(STAR)), "Big green, small candle, then big red.", "Buying ran out of steam, then sellers stepped in."),
 ("Three white soldiers", U, candles(DOWN[1:], SOLD), "Three strong green candles, each closing higher.", "Steady buying, not one lucky spike. By now you may be late."),
 ("Three black crows", D, candles(UP[1:], flip(SOLD)), "Three strong red candles, each closing lower.", "Steady selling, not one quick drop. By now you may be late."),
 ("Tweezer bottom", U, candles(DOWN[:2], [(64, 38, 67, 28), (39, 58, 61, 28)], 28), "Two candles in a row with the same low.", "Price tried to go lower twice and couldn't. A tweezer top is the opposite."),
 ("Doji", N, candles(UP, [(60, 60.8, 78, 43)]), "Almost no body. It looks like a cross.", "Buyers and sellers are level. Wait for the next candle to pick a side."),
 ("Inside bar", N, candles(UP[1:], [(48, 80, 85, 43), (70, 61, 75, 56)]), "Fits completely inside the candle before it.", "The market is taking a breather. Watch which side it breaks."),
 ("Strong candle", ("no", "Strength"), candles(FLAT, [(42, 88, 89.5, 40.5)]), "A big body with almost no wicks.", "One side was in charge from open to close. Also called a marubozu."),
]

# ---------- Chart pattern drawings: straight lines on a 220 x 120 sheet ----------
def P(main, brk, up, lines="", marks="", fl=False, curve=None):
    """main = the pattern, brk = the break. fl turns the whole thing upside down for its opposite."""
    f = (lambda y: 120 - y) if fl else (lambda y: y)
    pts = lambda s: " ".join(f"{float(a):g},{f(float(b)):g}" for a, b in (p.split(",") for p in s.split()))  # noqa: E731
    o = "".join('<polyline class="d" points="' + pts(x) + '"/>' for x in lines.split("|") if x)
    o += (f'<path class="k" d="{curve}"/>' if curve else "") + (f'<polyline class="k" points="{pts(main)}"/>' if main else "") + f'<polyline class="k {"gk" if up else "rk"}" points="{pts(brk)}"/>'
    for m in marks.split("|"):
        if m:
            x, y, t = m.split(",", 2); y = f(float(y)) + (3 if not fl else 3)
            o += f'<text class="tm" x="{x}" y="{y:g}" text-anchor="middle">{t}</text>'
    return o


DT = ("6,106 40,32 67,70 94,32 121,70", "121,70 146,108", "50,70 200,70", "40,20,1|94,20,2|176,62,neckline")
HS = ("4,108 28,54 48,76 80,24 110,76 134,54 155,76", "155,76 180,110", "36,76 212,76", "28,43,left|80,13,head|134,43,right|192,68,neckline")
TR = ("6,106 40,36 64,86 96,36 118,66 146,36 160,50", "160,50 196,8", "26,36 200,36|50,91.2 178,43.4", "")
FL = ("12,110 60,26 72,48 88,34 100,56 116,42 128,64", "128,64 172,8", "60,26 144,50|72,48 140,67.4", "26,60,pole|108,74,flag")
WE = ("20,108 40,60 66,84 92,42 118,57 144,24", "144,24 190,102", "40,60 166,16.4|20,108 164,33", "")
T = lambda d, up, fl: P(d[0], d[1], up, d[2], d[3], fl)  # noqa: E731
GO = ("no", "Often carries on")
CHARTS = [
 ("Double bottom", U, T(DT, 1, 1), "Two lows at about the same price.", "a close above the neckline", "price closes below the lows"),
 ("Double top", D, T(DT, 0, 0), "Two highs at about the same price.", "a close below the neckline", "price closes above the highs"),
 ("Inverse head and shoulders", U, T(HS, 1, 1), "Three lows, with the middle one lowest.", "a close above the neckline", "price closes below the right shoulder"),
 ("Head and shoulders", D, T(HS, 0, 0), "Three peaks, with the middle one highest.", "a close below the neckline", "price closes above the right shoulder"),
 ("Ascending triangle", ("up", "Often breaks up"), T(TR, 1, 0), "A flat top, with each dip stopping higher.", "a close above the flat top", "price closes below the rising line"),
 ("Descending triangle", ("dn", "Often breaks down"), T(TR, 0, 1), "A flat bottom, with each bounce stopping lower.", "a close below the flat bottom", "price closes above the falling line"),
 ("Bull flag", ("up", "Uptrend resting"), T(FL, 1, 0), "A sharp rise, then a small, tidy drift down.", "a close above the flag", "price closes below the flag"),
 ("Bear flag", ("dn", "Downtrend resting"), T(FL, 0, 1), "A sharp drop, then a small, tidy drift up.", "a close below the flag", "price closes above the flag"),
 ("Falling wedge", U, T(WE, 1, 1), "Two falling lines that squeeze together.", "a close above the top line", "price closes below the last low"),
 ("Rising wedge", D, T(WE, 0, 0), "Two rising lines that squeeze together.", "a close below the bottom line", "price closes above the last high"),
 ("Cup and handle", ("up", "Often breaks up"), P("132,36 146,58 154,50", "154,50 194,6", 1, "8,36 208,36", "70,68,cup|146,74,handle", curve="M8 36C24 118 114 118 132 36"), "A round dip, then a smaller one.", "a close above the rim", "price closes below the handle"),
 ("Symmetrical triangle", ("no", "Either way"), P("6,106 36,22 64,92 96,38 122,76 148,52 164,64", "164,64 200,20", 1, "36,22 186,62.3|64,92 186,58.6") + '<polyline class="k rk" points="164,64 200,108"/>', "Lower highs and higher lows, squeezing in.", "a close outside either line", "price falls straight back inside"),
]
fig = lambda name, d, body: f'<svg class="cs-fig" viewBox="0 0 220 120" role="img" aria-label="{esc(name)}: {esc(body)}">{d}</svg>'  # noqa: E731


def cells(rows):
    o = []
    for r in rows:
        name, (k, tag), d, look = r[:4]
        rest = f"<p>{r[4]}</p>" if len(r) == 5 else f"<p><b>Counts when:</b> {r[4]}.</p><p><b>Wrong if:</b> {r[5]}.</p>"
        o.append(f'<section>{fig(name, d, look)}<div><h2>{name}</h2><span class="ps-tag {k}">{tag}</span><p class="look">{look}</p>{rest}</div></section>')
    return "".join(o)


SHEETS = {
 "candles": dict(file="bxtrades-candlestick-patterns", path="/candlestick-patterns-cheat-sheet", title="Candlestick patterns", h1="Candlestick patterns cheat sheet",
    lead="12 candle shapes worth knowing, each one drawn. The faded candles show what came before.",
    checks=[("Where is it?", "At a key level it means something. In the middle of nowhere it's noise."), ("Has it closed?", "A candle can change shape until its last second. Wait for the close."), ("What's the bigger picture?", "It works better when the higher timeframe agrees.")],
    rows=CANDLES, card="Hammer, engulfing, doji and nine more, each one drawn.", lessons=[("/learn/candlestick-patterns", "Candlestick patterns")],
    seo="Free candlestick patterns cheat sheet: hammer, shooting star, engulfing, morning star, doji and more, each drawn and explained in plain English. Free one-page PDF."),
 "charts": dict(file="bxtrades-chart-patterns", path="/chart-patterns-cheat-sheet", title="Chart patterns", h1="Chart patterns cheat sheet",
    lead="12 shapes that show up on every market, when each one counts, and when it's wrong.",
    checks=[("Has it broken out?", "Until a candle closes past the line, it's just a shape."), ("What's the trend?", "Patterns that go with the bigger trend work better than ones that fight it."), ("Where am I wrong?", "Know where your stop goes before you get in.")],
    rows=CHARTS, card="Double tops, flags, triangles and more, and when each one is wrong.", lessons=[("/learn/double-tops-and-head-and-shoulders", "Double tops and head and shoulders"), ("/learn/triangles-and-flags", "Triangles and flags")],
    seo="Free chart patterns cheat sheet: double top, head and shoulders, flags, triangles, wedges and more. When each one counts and when it's wrong. Free one-page PDF."),
}
HONEST = "Patterns fail often, even perfect-looking ones. They're clues, not signals, so always use a stop."

# ---------- PDFs: one landscape A4 page each ----------
LOGO = "data:image/png;base64," + base64.b64encode(open(os.path.join(ROOT, "images/logo-bx.png"), "rb").read()).decode()
CSS = font_css() + """
*{box-sizing:border-box}body{margin:0;font:400 8.2pt/1.38 'IBM Plex Sans',sans-serif;color:#1d1c1a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{width:277mm;height:189mm;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:6mm;border-bottom:1.6px solid #1d1c1a;padding-bottom:2.4mm;margin-bottom:2.6mm}
.top img{width:9mm;height:9mm;border-radius:50%;margin-right:-3mm}h1{font:700 19pt/1 'Source Serif 4',serif;margin:0}.top p{margin:0 0 0 auto;color:#3b3832;font-size:9pt}
.chk{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin:0 0 2.6mm}.chk p{margin:0}.chk b{font-weight:600}
.g4{flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;border:1px solid #cfc7b6;border-radius:2.5mm;overflow:hidden}
.g4 section{padding:2.2mm 3mm;border-right:1px solid #cfc7b6;border-bottom:1px solid #cfc7b6;overflow:hidden}.g4 section:nth-child(4n){border-right:0}.g4 section:nth-child(n+9){border-bottom:0}
h2{font:700 10.8pt/1.15 'Source Serif 4',serif;margin:0 0 .5mm}h2 span{font:500 7pt 'IBM Plex Mono',monospace;color:#6a645a;margin-right:1mm}
p,ul{margin:0 0 .7mm}ul{padding-left:3.6mm}strong,b{font-weight:600}.ps-tag{display:inline-block;font-weight:600;font-size:7.4pt;margin:0 0 .6mm}.up{color:#1f7a4d}.dn{color:#b5392b}.no{color:#6a645a}
.cs-fig{display:block;height:var(--f,23mm);width:100%;margin:0 0 1mm;background:#f7f4ec;border-radius:1.5mm;padding:1mm}
.cs-fig .wk{stroke:#1d1c1a;stroke-width:1.6}.cs-fig .lead{stroke:#6a645a;stroke-width:1}.cs-fig .g,.cs-fig .gd{fill:#1f7a4d}.cs-fig .r,.cs-fig .rd{fill:#b5392b}.cs-fig .k0{fill:#1d1c1a}
.cs-fig .k{fill:none;stroke:#1d1c1a;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}.cs-fig .gk{stroke:#1f7a4d}.cs-fig .rk{stroke:#b5392b}.cs-fig .faint{opacity:.3}
.cs-fig .d{fill:none;stroke:#6a645a;stroke-width:1.2;stroke-dasharray:4 3}.cs-fig .t{font:600 9px 'IBM Plex Sans'}.cs-fig .tm{font:500 9px 'IBM Plex Sans';fill:#6a645a}.cs-fig .gt{fill:#1f7a4d}.cs-fig .rt{fill:#b5392b}
.cs-fig .hl{fill:#f6d64a;opacity:.55}.cs-fig .zg{fill:#1f7a4d;opacity:.18}.cs-fig .zr{fill:#b5392b;opacity:.18}.cs-fig .sa{fill:#ece7dc;stroke:#cfc7b6}.cs-fig .sl{fill:#3d6fb6;opacity:.35}.cs-fig .sn{fill:#b5392b;opacity:.3}.cs-fig .ax{stroke:#6a645a}.cs-fig .sep{stroke:#cfc7b6}
.charts{--f:22.8mm}
table{width:100%;border-collapse:collapse;margin:1mm 0}th,td{text-align:left;padding:1mm 0;border-bottom:1px dashed #cfc7b6}th{font-weight:600}
.basics{font-size:7.8pt;line-height:1.34}.basics .cs-fig{height:27mm}.basics section:nth-child(8) .cs-fig{height:18.5mm}.basics h2{font-size:10.4pt}
.end{display:flex;justify-content:space-between;gap:6mm;margin-top:2.4mm;font-size:8pt;color:#3b3832}.end b{background:#f6d64a;padding:.4mm 1.6mm;color:#1d1c1a}
"""


def pdf_html(title, sub, body, checks=None, cls=""):
    c = '<div class="chk">' + "".join(f"<p><b>{i+1}. {q}</b> {a}</p>" for i, (q, a) in enumerate(checks)) + "</div>" if checks else ""
    end = f"<b>{HONEST}</b>" if checks else "<span>Futures trading is risky and most people lose money.</span>"
    return (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title} | BXTrades</title><style>{CSS}</style></head><body><div class="sheet {cls}"><div class="top"><img src="{LOGO}" alt=""><h1>{title}</h1><p>{sub}</p></div>'
            f'{c}<div class="g4">{body}</div><div class="end">{end}<span>More free sheets: bxtrades.com/cheatsheet · Education only, not financial advice</span></div></div></body></html>')


def basics():
    s = open(os.path.join(ROOT, "cheatsheet.html"), encoding="utf-8").read()
    b = re.search(r'<div class="cheat-grid">(.*?)\n    </div>', s, re.S)[1]
    b = re.sub(r'\s*<a href="[^"]*"[^>]*>[^<]*→</a>', "", b)
    assert b.count("<section>") == 12, b.count("<section>")
    return pdf_html("The basics", "Trading Made Simple, on one page", b, cls="basics")


async def pdfs():
    jobs = [("bxtrades-the-basics", basics())] + [(s["file"], pdf_html(s["title"], s["lead"], cells(s["rows"]), s["checks"], cls=k)) for k, s in SHEETS.items()]
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        for name, h in jobs:
            await pg.set_content(h, wait_until="load"); await pg.evaluate("document.fonts.ready")
            over = await pg.evaluate("[...document.querySelectorAll('.g4 section')].filter(e=>e.scrollHeight>e.clientHeight+1).map(e=>e.querySelector('h2').textContent+' '+(e.scrollHeight-e.clientHeight))")
            path = os.path.join(OUT, name + ".pdf")
            await pg.pdf(path=path, format="A4", landscape=True, print_background=True, margin=dict(top="10mm", bottom="10mm", left="10mm", right="10mm"))
            info = subprocess.run(["pdfinfo", path], capture_output=True, text=True).stdout
            assert "Pages:           1\n" in info and not over, (name, over, info)
            subprocess.run(["pdftoppm", "-png", "-r", "78", "-singlefile", path, path[:-4]], check=True)
            Image.open(path[:-4] + ".png").convert("RGB").save(path[:-4] + ".webp", quality=80); os.remove(path[:-4] + ".png")
            print(name, os.path.getsize(path) // 1024, "KB")
        await b.close()

# ---------- Web pages ----------
def kb(f): return f"{round(os.path.getsize(os.path.join(OUT, f + '.pdf')) / 1024)} KB"
def dl(f, cls="btn primary", t="Download PDF"): return f'<a class="{cls}" href="/cheatsheets/{f}.pdf" download data-goatcounter-click="sheet-{f[9:]}">{t}</a>'


def card(n, f, href, t, d, read):
    return (f'<article class="cs-card"><a class="cs-pre" href="{href}" tabindex="-1" aria-hidden="true"><img src="/cheatsheets/{f}.webp" alt="" width="912" height="645"></a>'
            f'<div><h2>{t}</h2><p>{d}</p><div class="cs-go">{dl(f)}<a class="text-link" href="{href}">{read}</a></div></div></article>')


def web():
    p = os.path.join(ROOT, "cheatsheet.html"); s = open(p, encoding="utf-8").read()
    cards = card(1, "bxtrades-the-basics", "#basics", "The basics", "Candles, trends, sessions, contract values and risk.", "Read it here") + "".join(card(i + 2, x["file"], x["path"], x["title"], x["card"], "Read it here") for i, x in enumerate(SHEETS.values()))
    s, n = re.subn(r'(<!--sheets-->).*?(<!--/sheets-->)', lambda m: m[1] + '<div class="cs-cards">' + cards + "</div>" + m[2], s, flags=re.S); assert n == 1
    open(p, "w", encoding="utf-8").write(s)
    for k, x in SHEETS.items():
        o = [y for j, y in SHEETS.items() if j != k][0]
        ck = "".join(f"<li><b>{q}</b> {a}</li>" for q, a in x["checks"])
        ls = " and ".join(f'<a href="{h}">{t}</a>' for h, t in x["lessons"])
        main = f'''  <main class="page cheat ps" id="main">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/cheatsheet">Cheat sheets</a></li><li aria-current="page">{x["title"]}</li></ol></nav>
    <h1 class="page-title">{x["h1"]}</h1>
    <p class="lead">{x["lead"]}</p>
    <div class="cheat-actions">{dl(x["file"], t="Download PDF")}<a class="text-link" href="{o["path"]}">{o["title"]} sheet →</a></div>
    <h2 class="ps-h">Three checks first</h2>
    <ol class="ps-chk">{ck}</ol>
    <div class="ps-grid">{cells(x["rows"])}</div>
    <p class="ps-honest"><strong>{HONEST}</strong> To learn them properly, with practice charts, take the free lesson{"s" if len(x["lessons"]) > 1 else ""}: {ls}.</p>
    <p class="small muted">Education only, not financial advice. Trading is risky and most people who try it lose money.</p>
  </main>'''
        h = page(x["path"], x["h1"] + ", free PDF | BXTrades", x["seo"], main, current="/cheatsheet", crumbs=[("Home", "/"), ("Cheat sheets", "/cheatsheet"), (x["title"], x["path"])], head_extra='<link rel="stylesheet" href="/cheatsheets.css?v=1">')
        open(os.path.join(ROOT, x["path"].strip("/") + ".html"), "w", encoding="utf-8").write(h)
    print("3 cards and 2 pattern pages written")


if __name__ == "__main__":
    asyncio.run(pdfs()); web()
