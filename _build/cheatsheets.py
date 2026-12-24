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
# ---------- Indicators (lessons in Level 7) ----------
sub = lambda y=74: f'<line class="sep" x1="8" y1="{y}" x2="212" y2="{y}" stroke="#cfc7b6"/>'  # noqa: E731
M = lambda pts: f'<polyline class="k ma" points="{pts}"/>'  # noqa: E731
bar = lambda x, y, h, c, w=9: f'<rect class="{c}" x="{x}" y="{y}" width="{w}" height="{h}"/>'  # noqa: E731
TREND, MOM, SIZE, VOL = ("no", "Trend"), ("no", "Momentum"), ("no", "Movement"), ("no", "Volume")
INDICATORS = [
 ("Moving average", TREND, L("8,104 28,78 42,90 66,56 82,70 106,40 122,54 148,26 164,38 206,10") + M("8,112 40,96 80,74 120,56 160,40 206,26"),
  "The average price of the last few candles.", "price above a rising line is an uptrend.", "flat line? It tells you nothing."),
 ("SMA or EMA", TREND, L("8,34 50,30 90,36 116,30 140,84 206,92") + M("8,36 90,34 118,30 150,33 180,39 206,46") + '<polyline class="k gk" points="8,35 90,35 118,31 150,50 180,62 206,70"/>' + tx(196, 34, "SMA") + tx(196, 60, "EMA") + tx(176, 106, "price"),
  "Two ways to average. EMA favours new candles.", "the EMA turns first.", "faster means more false turns."),
 ("Average crossover", TREND, M("8,58 60,72 104,70 150,52 206,34") + '<polyline class="k gk" points="8,40 50,80 96,82 118,64 150,38 206,12"/>' + dot(114, 67, "k0") + tx(148, 84, "fast crosses above slow"),
  "A fast average crosses a slow one.", "up through it hints at an uptrend.", "it's late, and useless in a range."),
 ("VWAP", VOL, L("8,96 28,66 46,76 70,46 98,64 122,34 146,50 176,22 206,14") + M("8,92 46,80 98,68 146,54 206,38") + tx(190, 58, "VWAP"),
  "Today's average price, weighted by volume.", "above it, buyers are in control.", "on range days price crosses it all day."),
 ("RSI", MOM, zone(8, 14, 204, 18, "zr") + zone(8, 88, 204, 18, "zg") + dash("8,32 212,32") + dash("8,88 212,88") + L("8,70 36,50 60,22 82,44 112,60 140,98 166,72 206,48") + tx(198, 27, "70") + tx(198, 100, "30"),
  "How strong recent moves are, from 0 to 100.", "over 70 is stretched up, under 30 is stretched down.", "it can stay over 70 for a whole trend."),
 ("Divergence", MOM, sub(64) + L("8,56 40,24 66,42 110,12 132,30") + dash("40,24 110,12") + L("8,108 40,76 66,102 110,90 132,110") + dash("40,76 110,90") + tx(172, 20, "higher high") + tx(172, 92, "lower high"),
  "Price makes a higher high but RSI doesn't.", "the move is losing strength.", "wait for structure to break first."),
 ("MACD", MOM, '<line class="ax" x1="8" y1="62" x2="212" y2="62"/>' + "".join(bar(12 + i * 17, 62 - h if h > 0 else 62, abs(h), "gb" if h > 0 else "rb") for i, h in enumerate((-10, -18, -22, -14, -5, 8, 18, 25, 21, 12, 5, -4))) + L("8,84 60,98 102,72 144,30 206,26") + M("8,76 60,86 102,78 144,48 206,28"),
  "Compares a fast average with a slow one.", "the lines crossing means momentum is shifting.", "lots of false crosses in a range."),
 ("One is enough", MOM, L("8,30 44,14 80,32 116,14 152,32 206,14") + L("8,66 44,50 80,68 116,50 152,68 206,50") + L("8,102 44,86 80,104 116,86 152,104 206,86") + tx(24, 48, "RSI") + tx(28, 84, "MACD"),
  "RSI and MACD measure nearly the same thing.", "pick one momentum tool.", "three that agree aren't three reasons."),
 ("Bollinger Bands", SIZE, '<path class="zg" d="M8 40 L70 50 L110 50 L150 22 L206 6 L206 100 L150 90 L110 70 L70 70 L8 80Z"/>' + L("8,60 26,46 44,74 62,56 80,66 100,54 120,48 146,26 170,24 206,12") + tx(88, 90, "squeeze"),
  "An average with a stretchy band each side.", "narrow bands often come before a big move.", "a squeeze doesn't tell you which way."),
 ("ATR", SIZE, cd((28, 52, 62, 46, 68, "g"), (52, 50, 58, 44, 64, "r"), (76, 48, 60, 42, 66, "g"), (124, 34, 78, 22, 90, "r"), (150, 30, 76, 18, 88, "g"), (176, 26, 70, 14, 84, "r")) + tx(52, 100, "small ATR") + tx(150, 110, "big ATR"),
  "How far price normally moves in one candle.", "helps you pick a stop with enough room.", "it says nothing about direction."),
 ("Volume", VOL, dash("8,42 212,42") + L("8,60 30,46 52,62 78,46 100,58 122,44 142,18 206,10") + "".join(bar(10 + i * 18, 114 - h, h, "gb" if i > 5 else "sg", 11) for i, h in enumerate((12, 9, 14, 10, 8, 11, 34, 28, 16, 13, 10))),
  "How much traded in each candle.", "a break on big volume is easier to trust.", "forex volume is only a rough guide."),
 ("Keep it clean", ("up", "Start here"), L("8,100 40,62 62,78 100,40 124,56 160,24 182,36 206,12") + M("8,108 62,84 124,60 206,30") + "".join(bar(10 + i * 18, 116 - h, h, "sg", 11) for i, h in enumerate((6, 9, 5, 8, 12, 6, 7, 11, 6, 5, 9))),
  "One trend tool, one momentum tool, plus volume.", "price comes first. These check your idea.", "they all use old prices, so they lag."),
]

# ---------- The four setups (Level 10): one column each. Row 1 the place, row 2 the trigger, row 3 stop and target ----------
PB = L("8,104 58,30 92,70")
S1, S2, S3 = ("no", "1. The place"), ("no", "2. Get in"), ("no", "3. Get out")
ent = lambda y, stop, tgt, a=100: zone(a, tgt, 106, y - tgt if y > tgt else 0, "zg") + zone(a, y, 106, stop - y, "zr")  # noqa: E731
SETUPS = [
 ("Trend pullback", S1, zone(70, 60, 140, 20) + L("8,110 34,70 50,86 96,24 128,72"),
  "An uptrend dips back to a sensible place.", "higher highs and higher lows.", "old resistance, a moving average, or 50% to 62% of the last move.", "Market", "Place"),
 ("Break and retest", S1, dash("8,56 212,56") + L("8,98 34,58 58,88 86,58 104,76 138,18 166,54") + tx(188, 72, "old ceiling"),
  "A level breaks, then price comes back to it.", "rising, or sitting under a level it has tested before.", "resistance that just broke with a close.", "Market", "Place"),
 ("Range trade", S1, dash("8,24 212,24") + dash("8,94 212,94") + L("8,60 30,26 62,92 98,26 134,92 160,60") + tx(188, 18, "top") + tx(186, 110, "bottom"),
  "Price bounces between two levels.", "sideways, with two touches on each side.", "the bottom of the range.", "Market", "Place"),
 ("Sweep and reverse", S1, dash("40,44 212,44") + L("8,104 42,46 70,82 100,46 124,74 150,18") + tx(182, 58, "equal highs") + tx(176, 16, "stops here"),
  "Price takes the stops, then turns round.", "at a high or low everyone can see.", "just past yesterday's high, or equal highs.", "Market", "Place"),
 ("Pullback: get in", S2, zone(10, 62, 200, 26) + cd((40, 20, 40, 14, 46, "r"), (70, 36, 58, 30, 64, "r"), (100, 54, 74, 48, 82, "r"), (130, 62, 76, 56, 86, "r"), (160, 34, 70, 28, 78, "g")) + dot(182, 34, "k0") + tx(182, 24, "in"),
  "Wait for the dip to stop.", "a candle closes up off the area.", "buying while it's still falling.", "Trigger", "Avoid"),
 ("Retest: get in", S2, dash("8,74 212,74") + cd((36, 24, 48, 18, 52, "g"), (66, 28, 46, 20, 52, "r"), (96, 44, 62, 38, 68, "r"), (126, 60, 70, 54, 80, "r"), (156, 34, 68, 28, 78, "g")) + dot(178, 34, "k0") + tx(178, 24, "in"),
  "Let it come back to you.", "it touches the level and closes up off it.", "chasing the first big candle.", "Trigger", "Avoid"),
 ("Range: get in", S2, dash("8,82 212,82") + cd((46, 18, 40, 12, 46, "r"), (80, 38, 60, 32, 66, "r"), (114, 58, 76, 52, 102, "r"), (148, 46, 74, 40, 80, "g")) + dot(170, 46, "k0") + tx(170, 36, "in"),
  "Buy the bottom, never the middle.", "a wick into support, then a close back up inside.", "trading it after a close outside.", "Trigger", "Avoid"),
 ("Sweep: get in", S2, dash("8,50 130,50") + dash("76,84 212,84") + L("8,92 34,52 58,74 84,52 104,84 126,16 146,58") + L("146,58 176,102", "rk") + dot(164, 84, "k0") + tx(190, 76, "in") + tx(140, 14, "1"),
  "Trade the turn, not the poke.", "it closes back below, then breaks the last low.", "selling the wick straight away.", "Trigger", "Avoid"),
 ("Pullback: get out", S3, ent(64, 88, 24, 92) + L("8,104 56,24 90,76 104,64") + L("104,64 134,40 150,50 184,14", "gk") + tx(180, 82, "stop") + tx(182, 58, "you bought"),
  "Know both before you click.", "just under the low of the dip.", "the last high first, then beyond.", "Stop", "Target"),
 ("Retest: get out", S3, ent(56, 80, 14, 100) + dash("8,62 212,62") + L("8,100 32,64 54,86 80,22 102,60") + L("102,56 134,34 150,42 190,14", "gk") + tx(186, 75, "stop") + tx(186, 50, "you bought"),
  "Back inside means you're wrong.", "under the retest low.", "the next level, or the range height added on top.", "Stop", "Target"),
 ("Range: get out", S3, dash("8,22 212,22") + dash("8,90 212,90") + ent(82, 104, 22, 96) + dash("96,54 212,54") + L("8,54 30,24 62,88 80,50 98,88") + L("98,82 126,54 140,64 176,24", "gk") + tx(188, 50, "middle"),
  "Quick trades, modest targets.", "just outside the range.", "the middle first, then the other side.", "Stop", "Target"),
 ("Sweep: get out", S3, zone(104, 14, 102, 36, "zr") + zone(104, 50, 102, 54, "zg") + L("8,88 34,34 56,64 82,14 104,50") + L("104,50 136,76 150,66 188,104", "rk") + tx(188, 28, "stop") + tx(186, 64, "you sold"),
  "Small risk, but the hardest of the four.", "above the wick.", "the next obvious low.", "Stop", "Target"),
]

# ---------- News (Level 11). Times are New York; UK is normally five hours ahead ----------
def clock(t, uk, k, every):
    c = {3: "rb", 2: "hb", 1: "sg"}[k]
    dots = "".join(f'<circle class="{c if i < k else "nd"}" cx="{164 + i * 20}" cy="88" r="7"/>' for i in range(3))
    return f'<text class="big" x="6" y="44">{t}</text><text class="tb" x="8" y="62">New York</text><text class="tb" x="8" y="86">usually {uk} UK</text><text class="tb" x="8" y="108">{every}</text>{dots}<text class="tb" x="184" y="108" text-anchor="middle">{["", "can move", "often moves", "big mover"][k]}</text>'
HI3, MID, LOW = ("dn", "Big mover"), ("no", "Often moves things"), ("no", "Worth knowing")
NEWS = [
 ("Fed decision (FOMC)", HI3, clock("2:00pm", "7:00pm", 3, "8 times a year"), "The US central bank sets interest rates.", "stocks often fall and the dollar rises.", "the talk at 2:30pm can move it again."),
 ("CPI", HI3, clock("8:30am", "1:30pm", 3, "monthly"), "How fast US prices are rising.", "stocks often fall and the dollar rises.", "small misses can still cause big moves."),
 ("Jobs report (NFP)", HI3, clock("8:30am", "1:30pm", 3, "usually 1st Friday"), "How many jobs the US added last month.", "the dollar often rises. Stocks vary.", "old numbers get changed too."),
 ("PCE", HI3, clock("8:30am", "1:30pm", 3, "monthly"), "The inflation number the Fed watches most.", "similar to CPI, but often calmer.", "people can partly guess it from CPI."),
 ("PPI", MID, clock("8:30am", "1:30pm", 2, "monthly"), "Prices that businesses get for what they sell.", "hints that shop prices may rise later.", "matters more if it lands before CPI."),
 ("Retail sales", MID, clock("8:30am", "1:30pm", 2, "monthly"), "How much people are spending.", "a strong economy, so the dollar often rises.", "one odd month doesn't make a trend."),
 ("GDP", MID, clock("8:30am", "1:30pm", 2, "every 3 months"), "How much the whole economy grew.", "the dollar often rises.", "the first estimate moves things most."),
 ("ISM surveys (PMI)", MID, clock("10:00am", "3:00pm", 2, "start of the month"), "Asks companies how business is going.", "over 50 is growing, under 50 is shrinking.", "it comes out after stocks have opened.", "Read it"),
 ("Job openings (JOLTS)", LOW, clock("10:00am", "3:00pm", 1, "monthly"), "How many jobs companies are trying to fill.", "the job market still looks strong.", "it's over a month old when it comes out."),
 ("Jobless claims", LOW, clock("8:30am", "1:30pm", 1, "every Thursday"), "New people asking for unemployment pay.", "bad news, more people are losing jobs.", "one week jumps around a lot."),
 ("Oil stocks (EIA)", LOW, clock("10:30am", "3:30pm", 1, "every Wednesday"), "How much oil the US has in storage.", "more oil than expected often pushes oil down.", "holiday weeks move it to a later day."),
 ("Company results", ("no", "For stocks"), clock("4:00pm", "9:00pm", 2, "every 3 months"), "Big companies say how much they made.", "what they expect next often matters more.", "price can jump straight past your stop.", "Watch"),
]

# ---------- Volume profile and order flow (Level 14) ----------
def vp(ws, x=206, y0=10, h=8, poc=None, va=None):
    return "".join(f'<rect class="{"hb" if i == poc else "gb" if va and va[0] <= i <= va[1] else "sg"}" x="{x - w}" y="{y0 + i * (h + 1)}" width="{w}" height="{h}"/>' for i, w in enumerate(ws))
BELL = (8, 16, 28, 44, 60, 72, 56, 40, 26, 14, 7)
LEVEL, SHAPE, FLOW = ("no", "The levels"), ("no", "The shape"), ("no", "Order flow")
bk = lambda y, w, side, c: f'<rect class="{c}" x="{114 if side else 106 - w}" y="{y}" width="{w}" height="12"/>'  # noqa: E731
VOLUME = [
 ("Volume profile", SHAPE, L("8,70 22,40 38,66 54,46 70,72 86,52 102,66 118,44") + vp(BELL), "How much was traded at each price.", "shows which prices were busy, not when.", "best on futures. Forex volume is partial."),
 ("Point of control (POC)", LEVEL, dash("8,59 212,59") + L("8,64 24,50 42,68 60,18 82,30 104,60 122,54") + vp(BELL, poc=5) + tx(34, 88, "busiest price"), "The price where the most was traded.", "quiet days often come back to it.", "strong trend days leave it behind."),
 ("Value area (VA)", LEVEL, dash("8,36 212,36") + dash("8,82 212,82") + vp(BELL, poc=5, va=(3, 7)) + tx(30, 31, "VAH") + tx(30, 96, "VAL") + tx(66, 63, "about 70%"), "Where about 70% of the volume traded.", "inside is fair. Outside must prove itself.", "platforms can draw it differently."),
 ("Mark it for tomorrow", LEVEL, dash("8,32 212,32") + M("8,58 212,58") + dash("8,86 212,86") + dash("88,8 88,112") + tx(46, 110, "yesterday") + tx(150, 110, "today") + vp((10, 24, 40, 58, 36, 20, 10), x=78, y0=26, h=9, poc=3) + L("96,62 118,36 138,54 160,80 184,60 206,40"), "Yesterday's VAH, POC and VAL are today's map.", "three lines you don't have to guess.", "mark them before the open, not after.", "Gives you"),
 ("Opens inside value", LEVEL, zone(8, 30, 204, 56, "zg") + L("14,60 38,34 64,82 92,38 122,80 152,42 180,72 206,52"), "Today starts in yesterday's fair range.", "a back-and-forth day is more likely.", "it can still break out later."),
 ("Outside, accepted", LEVEL, zone(8, 62, 204, 48, "zg") + L("8,50 34,34 58,50 88,30 112,42 146,18 168,28 206,8", "gk"), "Price leaves value and stays out.", "people are happy with the new price.", "wait for it to hold. One candle isn't enough."),
 ("Outside, rejected", LEVEL, zone(8, 40, 204, 56, "zg") + L("8,34 30,14 54,24 76,56") + L("76,56 104,48 140,78 168,70 200,94", "rk") + tx(180, 34, "back inside"), "Price leaves value, then falls back in.", "the other side of value is a common target.", "wait for a close back inside."),
 ("Busy and empty prices", SHAPE, zone(8, 46, 204, 26) + L("8,24 26,38 44,20 62,40 78,84 96,98 114,84") + vp((36, 52, 60, 44, 10, 6, 9, 46, 62, 50, 30)) + tx(120, 63, "empty"), "Bulges are busy prices. Gaps are empty ones.", "slow at bulges, fast through gaps.", "only use the obvious ones."),
 ("The order book", FLOW, bk(12, 78, 1, "rb") + bk(28, 30, 1, "rb") + bk(44, 42, 1, "rb") + bk(66, 34, 0, "gb") + bk(82, 52, 0, "gb") + bk(98, 40, 0, "gb") + '<line class="ax" x1="8" y1="61" x2="212" y2="61" stroke-dasharray="3 4"/>' + tx(52, 38, "sellers above") + tx(164, 92, "buyers below"), "Limit orders waiting at each price.", "market orders eat through them and move price.", "big orders can vanish in a second."),
 ("Delta", FLOW, '<line class="ax" x1="8" y1="62" x2="212" y2="62"/>' + "".join(bar(14 + i * 20, 62 - h if h > 0 else 62, abs(h), "gb" if h > 0 else "rb", 13) for i, h in enumerate((14, 26, -10, 34, 20, -30, -16, 12, 40, 28))), "Market buys minus market sells.", "shows who's in a hurry.", "needs good data, which can cost money."),
 ("Absorption", FLOW, sub(66) + dash("8,50 212,50") + L("8,10 34,30 58,48 84,42 110,49 136,43 160,48") + L("160,48 190,18", "gk") + L("8,74 58,86 110,98 160,112", "rk") + tx(186, 62, "price holds") + tx(182, 92, "delta falls"), "Sellers push hard but price won't drop.", "a big buyer may be taking it all.", "wait for the turn. The buyer can run out."),
 ("How to use it", ("up", "In this order"), dash("8,84 212,84") + L("8,20 40,50 58,40 96,82 116,74 134,83") + L("134,83 160,48 176,58 206,20", "gk") + tx(110, 102, "1") + tx(134, 102, "2") + tx(166, 42, "3"), "1. Have a level. 2. Check the volume there. 3. Wait for the turn.", "it checks a trade you already like.", "never trade it on its own.", "Remember"),
]
fig = lambda name, d, body: f'<svg class="cs-fig" viewBox="0 0 220 120" role="img" aria-label="{esc(name)}: {esc(re.sub("<[^>]+>", "", body))}">{d}</svg>'  # noqa: E731


def cells(rows, lab=("Counts when", "Wrong if")):
    o = []
    for r in rows:
        name, (k, tag), d, look = r[:4]
        rest = f"<p>{r[4]}</p>" if len(r) == 5 else f"<p><b>{r[6] if len(r) > 6 else lab[0]}:</b> {r[4]}</p><p><b>{r[7] if len(r) > 7 else lab[1]}:</b> {r[5]}</p>"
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
 "indicators": dict(file="bxtrades-indicators", path="/indicators-cheat-sheet", title="Indicators", h1="Trading indicators cheat sheet",
    lead="What each one measures, what it's good for, and when it lets you down.", lab=("Good to know", "Careful"),
    checks=[("What does price say?", "Read the chart first. Indicators only check your idea."), ("Trending or ranging?", "Trend tools fail in a range. Stretched tools fail in a trend."), ("Is it a new reason?", "Two tools that measure the same thing are one reason.")],
    rows=INDICATORS, card="RSI, MACD, VWAP and more, and when each one lets you down.", lessons=[("/learn/moving-averages", "Moving averages"), ("/learn/rsi", "RSI"), ("/learn/volume-and-vwap", "Volume and VWAP")],
    honest="Every indicator is worked out from old prices, so none of them can see the future. Always use a stop.",
    seo="Free trading indicators cheat sheet: moving averages, RSI, MACD, Bollinger Bands, ATR, VWAP, volume and divergence, drawn in plain English. Free one-page PDF."),
 "setups": dict(file="bxtrades-four-setups", path="/trading-setups-cheat-sheet", title="Four setups", h1="Four trading setups cheat sheet",
    lead="The place, the way in and the way out for each one. Shown as buys, apart from the sweep, which is a sell.", lab=("Trigger", "Avoid"),
    checks=[("Which one is it?", "Name the setup out loud. If you can't, there's no trade."), ("Has it triggered?", "Wait for the candle to close. Nearly doesn't count."), ("Is it worth it?", "Look for a target at least twice as far away as your stop.")],
    rows=SETUPS, card="Where to get in, where your stop goes and where to aim.", lessons=[("/learn/setup-trend-pullback", "Trend pullback"), ("/learn/setup-break-and-retest", "Break and retest"), ("/learn/setup-range-trade", "Range trade"), ("/learn/setup-sweep-and-reverse", "Sweep and reverse")],
    honest="All four lose sometimes. Pick one, practise it, and always use a stop.",
    seo="Free trading setups cheat sheet: trend pullback, break and retest, range trade, and sweep and reverse. Entry, stop and target for each one. Free one-page PDF."),
 "news": dict(file="bxtrades-news", path="/news-cheat-sheet", title="Big news", h1="News that moves markets: cheat sheet",
    lead="Know what's coming out, when, and how much it can move your chart.", lab=("Higher than expected", "Careful"),
    checks=[("Is anything due soon?", "Check the calendar before every session."), ("What do people expect?", "The surprise moves price, not the number."), ("Do I need to be in?", "Most beginners do better waiting until it settles.")],
    rows=NEWS, card="CPI, NFP, the Fed and more: what they are and when they land.", lessons=[("/learn/cpi-and-inflation", "CPI and inflation"), ("/learn/the-jobs-report", "The jobs report"), ("/learn/trading-the-news", "Trading around the news")],
    honest="These are usual reactions, not rules. For a few weeks in March and around late October, UK times are an hour earlier.",
    seo="Free economic news cheat sheet for traders: CPI, NFP, FOMC, PCE, PPI, GDP and more, with New York and UK times and what usually happens. Free one-page PDF."),
 "volume": dict(file="bxtrades-volume-profile", path="/volume-profile-cheat-sheet", title="Volume profile", h1="Volume profile and order flow cheat sheet",
    lead="Which prices were busy, which were empty, and who's pushing right now.", lab=("Means", "Careful"),
    checks=[("Where did it open?", "Inside or outside yesterday's value area?"), ("Accepted or rejected?", "Does price stay at the new level or fall back?"), ("What's ahead?", "Aim across the empty prices, towards the busy ones.")],
    rows=VOLUME, card="POC, value area, the order book and delta, all drawn.", lessons=[("/learn/volume-profile", "Volume profile"), ("/learn/value-area", "The value area"), ("/learn/the-order-book", "The order book")],
    honest="It shows what has already traded, not what happens next. Use it to check a trade, and always use a stop.",
    seo="Free volume profile cheat sheet: point of control, value area high and low, high and low volume nodes, order book, delta and absorption, drawn simply. Free PDF."),
}
HONEST = "Patterns fail often, even perfect-looking ones. They're clues, not signals, so always use a stop."

LAB = ("Counts when", "Wrong if")
# How the sheets are grouped on /cheatsheet: the same stages as the course
GROUPS = [("beginner", "Beginner", "Start with these three.", ["basics", "candles", "orders"]),
          ("intermediate", "Intermediate", "Once you can read a chart.", ["charts", "indicators", "smc", "setups"]),
          ("advanced", "Advanced", "For when you want the bigger picture.", ["news", "volume"])]
assert sorted(x for g in GROUPS for x in g[3]) == sorted(["basics", *SHEETS])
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
.cs-fig .ma{stroke:#c39a2c}.cs-fig .gb{fill:#1f7a4d;opacity:.6}.cs-fig .rb{fill:#b5392b;opacity:.6}.cs-fig .hb{fill:#d9b02a}.cs-fig .sg{fill:#b9b1a2}.cs-fig .nd{fill:none;stroke:#b9b1a2;stroke-width:1.4}.cs-fig .tb{font:500 12.5px 'IBM Plex Sans';fill:#3b3832}.cs-fig .big{font:700 34px 'Source Serif 4',serif;fill:#1d1c1a}
.indicators,.setups,.volume,.news{--f:19.4mm}.indicators .g4,.setups .g4,.news .g4,.volume .g4{font-size:7.9pt;line-height:1.32}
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
        b = await p.chromium.launch(executable_path=os.environ.get("BX_CHROME")); pg = await b.new_page()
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
            f'<div><h3>{t}</h3><p>{d}</p><div class="cs-go">{dl(f)}<a class="text-link" href="{href}">{read}</a></div></div></article>')


def web():
    p = os.path.join(ROOT, "cheatsheet.html"); s = open(p, encoding="utf-8").read()
    one = {"basics": ("bxtrades-the-basics", "#basics", "The basics", "New to this? Start here. Candles, trends, risk and more on one page.")}
    one.update({k: (x["file"], x["path"], x["title"], x["card"]) for k, x in SHEETS.items()})
    cards = "".join(f'<section class="cs-grp" aria-labelledby="g-{g}"><div class="cs-gh"><h2 id="g-{g}">{t}</h2><p>{d}</p></div><div class="cs-cards">' + "".join(card(0, *one[k], "Read it here") for k in ks) + "</div></section>" for g, t, d, ks in GROUPS)
    s, n = re.subn(r'(<!--sheets-->).*?(<!--/sheets-->)', lambda m: m[1] + cards + m[2], s, flags=re.S); assert n == 1
    open(p, "w", encoding="utf-8").write(s)
    for k, x in SHEETS.items():
        ck = "".join(f"<li><b>{q}</b> {a}</li>" for q, a in x["checks"])
        ls = ", ".join(f'<a href="{h}">{t}</a>' for h, t in x["lessons"])
        main = f'''  <main class="page cheat ps" id="main">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/cheatsheet">Cheat sheets</a></li><li aria-current="page">{x["title"]}</li></ol></nav>
    <h1 class="page-title">{x["h1"]}</h1>
    <p class="lead">{x["lead"]}</p>
    <div class="cheat-actions">{dl(x["file"], t="Download PDF")}<a class="text-link" href="/cheatsheet">All the cheat sheets →</a></div>
    <h2 class="ps-h">Three checks first</h2>
    <ol class="ps-chk">{ck}</ol>
    <div class="ps-grid ps-{k}">{cells(x["rows"], x.get("lab", LAB))}</div>
    <p class="ps-honest"><strong>{x.get("honest", HONEST)}</strong> To learn them properly, with practice charts, take the free lesson{"s" if len(x["lessons"]) > 1 else ""}: {ls}.</p>
    <p class="small muted">Education only, not financial advice. Trading is risky and most people who try it lose money.</p>
  </main>'''
        h = page(x["path"], x["h1"] + ", free PDF | BXTrades", x["seo"], main, current="/cheatsheet", crumbs=[("Home", "/"), ("Cheat sheets", "/cheatsheet"), (x["title"], x["path"])], head_extra='<link rel="stylesheet" href="/cheatsheets.css?v=3">')
        open(os.path.join(ROOT, x["path"].strip("/") + ".html"), "w", encoding="utf-8").write(h)
    print("cards and pages written")


if __name__ == "__main__":
    asyncio.run(pdfs()); web()
