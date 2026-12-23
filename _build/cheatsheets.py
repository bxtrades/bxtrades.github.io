"""Builds the cheat sheets: PDFs and previews in /cheatsheets, a page for each sheet, and the cards on /cheatsheet.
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
 ("Double bottom", U, T(DT, 1, 1), "Two lows at about the same price.", "a close above the neckline.", "price closes below the lows."),
 ("Double top", D, T(DT, 0, 0), "Two highs at about the same price.", "a close below the neckline.", "price closes above the highs."),
 ("Inverse head and shoulders", U, T(HS, 1, 1), "Three lows, with the middle one lowest.", "a close above the neckline.", "price closes below the right shoulder."),
 ("Head and shoulders", D, T(HS, 0, 0), "Three peaks, with the middle one highest.", "a close below the neckline.", "price closes above the right shoulder."),
 ("Ascending triangle", ("up", "Often breaks up"), T(TR, 1, 0), "A flat top, with each dip stopping higher.", "a close above the flat top.", "price closes below the rising line."),
 ("Descending triangle", ("dn", "Often breaks down"), T(TR, 0, 1), "A flat bottom, with each bounce stopping lower.", "a close below the flat bottom.", "price closes above the falling line."),
 ("Bull flag", ("up", "Uptrend resting"), T(FL, 1, 0), "A sharp rise, then a small, tidy drift down.", "a close above the flag.", "price closes below the flag."),
 ("Bear flag", ("dn", "Downtrend resting"), T(FL, 0, 1), "A sharp drop, then a small, tidy drift up.", "a close below the flag.", "price closes above the flag."),
 ("Falling wedge", U, T(WE, 1, 1), "Two falling lines that squeeze together.", "a close above the top line.", "price closes below the last low."),
 ("Rising wedge", D, T(WE, 0, 0), "Two rising lines that squeeze together.", "a close below the bottom line.", "price closes above the last high."),
 ("Cup and handle", ("up", "Often breaks up"), P("132,36 146,58 154,50", "154,50 194,6", 1, "8,36 208,36", "70,68,cup|146,74,handle", curve="M8 36C24 118 114 118 132 36"), "A round dip, then a smaller one.", "a close above the rim.", "price closes below the handle."),
 ("Symmetrical triangle", ("no", "Either way"), P("6,106 36,22 64,92 96,38 122,76 148,52 164,64", "164,64 200,20", 1, "36,22 186,62.3|64,92 186,58.6") + '<polyline class="k rk" points="164,64 200,108"/>', "Lower highs and higher lows, squeezing in.", "a close outside either line.", "price falls straight back inside."),
]

# ---------- Smart money and order drawings: px on the same 220 x 120 sheet ----------
def cd(*cs):
    """Candles as (x, body top, body bottom, wick top, wick bottom, g or r)."""
    return "".join(f'<line class="wk" x1="{x}" y1="{h}" x2="{x}" y2="{l}"/><rect class="{k}" x="{x-8}" y="{a}" width="16" height="{b-a}"/>' for x, a, b, h, l, k in cs)
L = lambda pts, c="": f'<polyline class="k {c}" points="{pts}"/>'  # noqa: E731
dash = lambda pts: f'<polyline class="d" points="{pts}"/>'  # noqa: E731
zone = lambda x, y, w, h, c="hl": f'<rect class="{c}" x="{x}" y="{y}" width="{w}" height="{h}"/>'  # noqa: E731
tx = lambda x, y, t, c="tm": f'<text class="{c}" x="{x}" y="{y}" text-anchor="middle">{t}</text>'  # noqa: E731
dot = lambda x, y, c: f'<circle class="{c}" cx="{x}" cy="{y}" r="4.5"/>'  # noqa: E731
A, B, C_ = ("no", "The map"), ("no", "The signal"), ("no", "The zone")
SMC = [
 ("Liquidity", A, dash("14,36 206,36") + dash("14,84 206,84") + L("8,62 34,38 60,82 88,38 114,82 142,38 168,82 192,56") + tx(110, 26, "stops waiting above") + tx(110, 102, "stops waiting below"),
  "Stop losses piled up past obvious highs and lows.", "big orders can fill there.", "don't put your stop where everyone else does."),
 ("Liquidity sweep", B, dash("30,46 206,46") + L("6,106 38,48 60,78 90,48 112,74") + L("112,74 136,22 154,64 184,108", "rk") + tx(136, 14, "stops taken") + tx(186, 40, "equal highs"),
  "Price pokes past a high or low, then closes back.", "the stops got hit and the move ran out.", "don't sell every new high. Most aren't sweeps."),
 ("Break of structure (BOS)", B, dash("44,52 206,52") + L("8,108 44,52 72,84") + L("72,84 116,22 138,44 178,8", "gk") + tx(178, 64, "last high"),
  "A close past the last high in an uptrend, or the last low in a downtrend.", "the trend is still going.", "wicks. Only a close counts."),
 ("Change of character (CHoCH)", B, dash("112,62 206,62") + L("8,108 36,64 56,86 88,36 112,62 142,24") + L("142,24 180,100", "rk") + tx(190, 54, "last low"),
  "In an uptrend, a close below the last higher low.", "the easy trend may be over.", "it's a warning, not a promise."),
 ("Order block", C_, zone(66, 66, 142, 24) + dash("22,36 206,36") + cd((30, 40, 56, 36, 62, "r"), (52, 54, 72, 48, 78, "r"), (74, 68, 88, 62, 92, "r"), (96, 42, 86, 38, 90, "g"), (118, 18, 44, 13, 48, "g"), (140, 22, 38, 16, 46, "r"), (162, 38, 62, 32, 72, "r"), (184, 26, 60, 20, 70, "g")),
  "The last candle the other way before a strong move that breaks structure.", "a zone price may come back to.", "no break? It's just a candle."),
 ("Fair value gap (FVG)", C_, zone(48, 46, 160, 24) + cd((58, 74, 94, 70, 100, "g"), (86, 26, 80, 22, 86, "g"), (114, 14, 34, 8, 46, "g"), (142, 22, 46, 16, 58, "r"), (170, 16, 44, 10, 50, "g")) + tx(58, 113, "1") + tx(86, 113, "2") + tx(114, 113, "3"),
  "Three candles where the wicks of 1 and 3 don't overlap.", "price may come back to fill it.", "price can slice straight through."),
 ("Inversion FVG", C_, zone(24, 44, 184, 20) + cd((34, 70, 88, 64, 94, "g"), (56, 32, 76, 28, 80, "g"), (78, 18, 36, 12, 44, "g"), (102, 24, 40, 18, 46, "r"), (126, 36, 88, 32, 94, "r"), (150, 72, 86, 56, 92, "g"), (174, 76, 104, 68, 110, "r")),
  "A gap that a candle closes all the way through.", "it can switch jobs, from floor to ceiling or back.", "a wick through it doesn't count."),
 ("Breaker block", C_, zone(48, 52, 160, 20) + cd((32, 34, 50, 28, 56, "r"), (54, 54, 70, 48, 74, "r"), (76, 26, 66, 22, 70, "g"), (98, 14, 30, 9, 34, "g"), (122, 20, 44, 15, 48, "r"), (146, 42, 92, 38, 96, "r"), (168, 76, 88, 58, 94, "g"), (190, 80, 108, 72, 112, "r")),
  "An order block that failed: price closed right through it.", "it can work from the other side.", "wait for price to turn there."),
 ("Premium and discount", A, zone(16, 14, 190, 46, "zr") + zone(16, 60, 190, 46, "zg") + dash("16,60 206,60") + L("22,104 96,16 136,80") + L("136,80 156,38", "gk") + tx(184, 28, "premium") + tx(184, 98, "discount") + tx(190, 56, "50%"),
  "Split the last big move in half. Top is premium, bottom is discount.", "in an uptrend, look to buy the cheap half.", "it's an area, not a magic number."),
 ("AMD (power of three)", A, zone(8, 40, 74, 28, "sa") + L("10,58 22,44 36,64 50,44 64,64 80,48") + L("80,48 102,98", "rk") + L("102,98 138,50 152,60 196,8", "gk") + tx(45, 32, "1 range") + tx(102, 113, "2 fake move") + tx(176, 70, "3 real move"),
  "Quiet range, a fake move one way, then the real move the other way.", "the first breakout is often the trap.", "lots of days don't do this at all."),
 ("SMT divergence", B, L("8,18 46,46 78,20 120,54 150,28") + L("8,74 46,106 78,80 120,94 150,72") + dash("46,46 120,54") + dash("46,106 120,94") + tx(186, 34, "ES: lower low") + tx(186, 84, "NQ: higher low"),
  "Two markets that usually move together disagree.", "the move may be running out of steam.", "it's a clue, not a reason to trade."),
 ("Putting it together", ("up", "All in order"), zone(130, 50, 76, 14) + dash("18,40 124,40") + dash("48,64 206,64") + L("6,70 26,42 48,64 72,42 94,62") + L("94,62 114,20 148,98 170,56 200,112", "rk") + tx(114, 13, "1") + tx(122, 82, "2") + tx(198, 46, "3") + tx(170, 46, "4"),
  "1. Sweep the highs. 2. Close below the last low. 3. Leave a gap. 4. Come back to it.", "four clues agreeing beats one.", "miss a step and there's no trade."),
]
now = L("8,84 32,54 54,76 78,46 100,60") + '<line class="ax" x1="100" y1="60" x2="212" y2="60" stroke-dasharray="2 4"/>' + dot(100, 60, "k0")
FB, ST, EX, KN = ("no", "Your price or better"), ("no", "Fills on a break"), ("no", "Gets you out"), ("no", "Good to know")
ORDERS = [
 ("Buy limit", FB, now + dash("90,90 212,90") + L("100,60 136,90 184,30", "gk") + dot(136, 90, "gd") + tx(186, 103, "buy limit"),
  "Waits <strong>below</strong> the price to buy a dip.", "you want a better price than now.", "price may never come down to it."),
 ("Sell limit", FB, now + dash("90,30 212,30") + L("100,60 136,30 184,90", "rk") + dot(136, 30, "rd") + tx(186, 23, "sell limit"),
  "Waits <strong>above</strong> the price to sell a rally.", "you want to sell higher than now.", "price may never get up to it."),
 ("Buy stop", ST, now + dash("90,30 212,30") + L("100,60 132,30 156,8", "gk") + dot(132, 30, "gd") + tx(188, 43, "buy stop"),
  "Waits <strong>above</strong> the price to buy a breakout.", "you only want in on a break up.", "fakeouts and slippage."),
 ("Sell stop", ST, now + dash("90,90 212,90") + L("100,60 132,90 156,112", "rk") + dot(132, 90, "rd") + tx(188, 83, "sell stop"),
  "Waits <strong>below</strong> the price to sell a breakdown.", "you only want in on a break down.", "fakeouts and slippage."),
 ("Market order", ("no", "Fills now"), now + L("100,60 140,36 170,48", "gk") + dot(100, 60, "gd") + tx(152, 76, "filled straight away"),
  "Buys or sells right now at the best price going.", "being in or out matters most.", "in fast markets the price can jump."),
 ("Stop limit", ("no", "Price control"), now + dash("90,76 212,76") + dash("90,90 212,90") + L("100,60 122,76", "rk") + L("132,106 152,99 168,113", "rk") + tx(196, 72, "stop") + tx(196, 87, "limit") + tx(92, 112, "skipped past"),
  "Like a stop, but it won't fill past the limit you set.", "the exact price matters most.", "price can jump past, so you're still in."),
 ("Stop loss", EX, zone(100, 60, 106, 30, "zr") + now + dash("100,90 212,90") + L("100,60 128,72 140,64 160,90", "rk") + dot(160, 90, "rd") + tx(186, 103, "stop loss") + tx(186, 55, "you bought"),
  "Closes the trade if price goes against you.", "every trade. Set it as you enter.", "never move it further away."),
 ("Take profit", EX, zone(100, 24, 106, 36, "zg") + now + dash("100,24 212,24") + L("100,60 124,42 138,52 162,24", "gk") + dot(162, 24, "gd") + tx(186, 17, "target") + tx(186, 73, "you bought"),
  "Closes the trade when price reaches your target.", "you can't watch the screen.", "price can turn just before it gets there."),
 ("Trailing stop", EX, L("10,100 54,54 76,70 126,18") + L("126,18 156,46", "rk") + dash("10,116 26,116 54,82 76,82 126,46 204,46") + dot(156, 46, "rd") + tx(182, 60, "you're out") + tx(104, 98, "stop follows"),
  "A stop that follows price up, never back down.", "you want to let a winner run.", "too tight, and a normal dip gets you out."),
 ("Bracket (OCO)", EX, zone(100, 26, 106, 34, "zg") + zone(100, 60, 106, 30, "zr") + now + dash("100,26 212,26") + dash("100,90 212,90") + tx(156, 46, "target") + tx(156, 78, "stop"),
  "A stop loss and a target placed together.", "you want one to cancel the other.", "check both are there after you enter."),
 ("Day or GTC", KN, '<line class="ax" x1="14" y1="100" x2="206" y2="100"/>' + dash("104,18 104,106") + zone(14, 30, 90, 20, "sn") + zone(14, 64, 192, 20, "sl") + tx(58, 44, "Day") + tx(156, 78, "GTC") + tx(104, 115, "market closes"),
  "How long your order waits before it's cancelled.", "Day ends today. GTC stays until cancelled.", "don't forget old GTC orders.", "Which"),
 ("Slippage", KN, dash("14,52 206,52") + cd((40, 22, 36, 16, 42, "r"), (70, 30, 46, 24, 49, "r"), (120, 84, 104, 80, 110, "r")) + tx(172, 46, "you asked") + tx(170, 88, "you got"),
  "Filling at a worse price than you asked for.", "big news, the open and quiet hours.", "a stop loss can slip too.", "Happens in"),
]
fig = lambda name, d, body: f'<svg class="cs-fig" viewBox="0 0 220 120" role="img" aria-label="{esc(name)}: {esc(re.sub("<[^>]+>", "", body))}">{d}</svg>'  # noqa: E731


def cells(rows, lab=("Counts when", "Wrong if")):
    o = []
    for r in rows:
        name, (k, tag), d, look = r[:4]
        rest = f"<p>{r[4]}</p>" if len(r) == 5 else f"<p><b>{r[6] if len(r) > 6 else lab[0]}:</b> {r[4]}</p><p><b>{lab[1]}:</b> {r[5]}</p>"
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
 "smc": dict(file="bxtrades-smart-money", path="/smart-money-cheat-sheet", title="Smart money (SMC)", h1="Smart money (SMC) cheat sheet",
    lead="The 11 ideas people mean by smart money, and how they fit together.", lab=("Means", "Careful"),
    checks=[("Where are the stops?", "Find the obvious highs and lows first."), ("Did structure break?", "Wait for a candle to close, not a wick."), ("Where do I get in?", "Wait for price to come back to a zone. Don't chase it.")],
    rows=SMC, card="Sweeps, order blocks, gaps and how they fit together.", lessons=[("/learn/liquidity", "Liquidity"), ("/learn/break-of-structure", "Break of structure"), ("/learn/order-blocks", "Order blocks")],
    honest="This is one way to read a chart, not proof of what big banks are doing. It fails too, so always use a stop.",
    seo="Free smart money concepts (SMC) cheat sheet: liquidity sweeps, BOS, CHoCH, order blocks, fair value gaps, premium and discount, drawn in plain English. Free PDF."),
 "orders": dict(file="bxtrades-order-types", path="/order-types-cheat-sheet", title="Order types", h1="Order types cheat sheet",
    lead="What each order does, drawn. The dot in the middle is where price is now.", lab=("Use it when", "Careful"),
    checks=[("Better price, or a break?", "Limit waits for a better price. Stop waits for a break."), ("Above or below?", "Buying: limit below, stop above. Selling: limit above, stop below."), ("Is the size right?", "Check buy or sell, and how many, before you click.")],
    rows=ORDERS, card="Limit, stop, market and more, so you never press the wrong one.", lessons=[("/learn/order-types", "Order types")],
    honest="A stop loss keeps a loss smaller, but the price isn't guaranteed. Practise on a demo account first.",
    seo="Free order types cheat sheet: buy limit, sell limit, buy stop, sell stop, stop limit, trailing stop, bracket and more, each drawn on a chart. Free one-page PDF."),
}
HONEST = "Patterns fail often, even perfect-looking ones. They're clues, not signals, so always use a stop."

LAB = ("Counts when", "Wrong if")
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
.charts{--f:22.8mm}.smc{--f:20mm}.orders{--f:19mm}.smc .g4{font-size:7.9pt;line-height:1.32}.k0{fill:#1d1c1a}
table{width:100%;border-collapse:collapse;margin:1mm 0}th,td{text-align:left;padding:1mm 0;border-bottom:1px dashed #cfc7b6}th{font-weight:600}
.basics{font-size:7.8pt;line-height:1.34}.basics .cs-fig{height:27mm}.basics section:nth-child(8) .cs-fig{height:18.5mm}.basics h2{font-size:10.4pt}
.end{display:flex;justify-content:space-between;gap:6mm;margin-top:2.4mm;font-size:8pt;color:#3b3832}.end b{background:#f6d64a;padding:.4mm 1.6mm;color:#1d1c1a}
"""


def pdf_html(title, sub, body, checks=None, cls="", honest=HONEST):
    c = '<div class="chk">' + "".join(f"<p><b>{i+1}. {q}</b> {a}</p>" for i, (q, a) in enumerate(checks)) + "</div>" if checks else ""
    end = f"<b>{honest}</b>" if checks else "<span>Futures trading is risky and most people lose money.</span>"
    return (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{title} | BXTrades</title><style>{CSS}</style></head><body><div class="sheet {cls}"><div class="top"><img src="{LOGO}" alt=""><h1>{title}</h1><p>{sub}</p></div>'
            f'{c}<div class="g4">{body}</div><div class="end">{end}<span>More free sheets: bxtrades.com/cheatsheet · Education only, not financial advice</span></div></div></body></html>')


def basics():
    s = open(os.path.join(ROOT, "cheatsheet.html"), encoding="utf-8").read()
    b = re.search(r'<div class="cheat-grid">(.*?)\n    </div>', s, re.S)[1]
    b = re.sub(r'\s*<a href="[^"]*"[^>]*>[^<]*→</a>', "", b)
    assert b.count("<section>") == 12, b.count("<section>")
    return pdf_html("The basics", "Trading Made Simple, on one page", b, cls="basics")


async def pdfs():
    jobs = [("bxtrades-the-basics", basics())] + [(s["file"], pdf_html(s["title"], s["lead"], cells(s["rows"], s.get("lab", LAB)), s["checks"], cls=k, honest=s.get("honest", HONEST))) for k, s in SHEETS.items()]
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
    cards = card(1, "bxtrades-the-basics", "#basics", "The basics", "New to this? Start here. Candles, trends, support and resistance, sessions, contract values and risk, all on one page.", "Read it here") + "".join(card(i + 2, x["file"], x["path"], x["title"], x["card"], "Read it here") for i, x in enumerate(SHEETS.values()))
    s, n = re.subn(r'(<!--sheets-->).*?(<!--/sheets-->)', lambda m: m[1] + '<div class="cs-cards">' + cards + "</div>" + m[2], s, flags=re.S); assert n == 1
    open(p, "w", encoding="utf-8").write(s)
    for k, x in SHEETS.items():
        ck = "".join(f"<li><b>{q}</b> {a}</li>" for q, a in x["checks"])
        ls = ", ".join(f'<a href="{h}">{t}</a>' for h, t in x["lessons"])
        main = f'''  <main class="page cheat ps" id="main">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/cheatsheet">Cheat sheets</a></li><li aria-current="page">{x["title"]}</li></ol></nav>
    <h1 class="page-title">{x["h1"]}</h1>
    <p class="lead">{x["lead"]}</p>
    <div class="cheat-actions">{dl(x["file"], t="Download PDF")}<a class="text-link" href="/cheatsheet">All five sheets →</a></div>
    <h2 class="ps-h">Three checks first</h2>
    <ol class="ps-chk">{ck}</ol>
    <div class="ps-grid">{cells(x["rows"], x.get("lab", LAB))}</div>
    <p class="ps-honest"><strong>{x.get("honest", HONEST)}</strong> To learn them properly, with practice charts, take the free lesson{"s" if len(x["lessons"]) > 1 else ""}: {ls}.</p>
    <p class="small muted">Education only, not financial advice. Trading is risky and most people who try it lose money.</p>
  </main>'''
        h = page(x["path"], x["h1"] + ", free PDF | BXTrades", x["seo"], main, current="/cheatsheet", crumbs=[("Home", "/"), ("Cheat sheets", "/cheatsheet"), (x["title"], x["path"])], head_extra='<link rel="stylesheet" href="/cheatsheets.css?v=2">')
        open(os.path.join(ROOT, x["path"].strip("/") + ".html"), "w", encoding="utf-8").write(h)
    print("cards and pages written")


if __name__ == "__main__":
    asyncio.run(pdfs()); web()
