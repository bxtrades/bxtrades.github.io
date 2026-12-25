"""Hand-drawn tool pictures: ink lines over one block of colour printed slightly off, like a stamp.
Puts them inline into tools.html and the homepage cards.   python3 _build/art.py   (needs: pip install svgpathtools)

ART: key -> (colour, shapes filled with the colour, ink lines). Draw on a 160 x 100 sheet with plain, straight
paths; wobble() gives them the hand-drawn look, the same way every time. See DESIGN.md, "Drawings"."""
import math, os, re
from svgpathtools import parse_path, Line

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def rr(x, y, w, h, r=5):
    return f"M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z"
def circ(x, y, r):
    return f"M{x-r} {y}A{r} {r} 0 0 1 {x+r} {y}A{r} {r} 0 0 1 {x-r} {y}Z"
def candle(x, top, bot, a, b, w=12):
    return f"M{x} {top}V{a}M{x} {b}V{bot}" + rr(x - w / 2, a, w, b - a, 1.5)
dots = lambda *p: "".join(circ(x, y, 1.6) for x, y in p)

ART = {
 "/today": ("#e3b02e", circ(80, 50, 24), circ(80, 50, 24) + "M80 10V18M80 82V90M40 50H48M112 50H120M52 22L58 28M108 22L102 28M52 78L58 72M108 78L102 72"),
 "/learn/": ("#5a6fae", "M26 24Q54 14 80 30V84Q53 70 26 78Z", "M26 24Q54 14 80 30Q106 14 134 24V78Q106 70 80 84Q53 70 26 78ZM80 30V84M38 40Q52 36 68 42M38 54Q52 50 68 56M92 62L102 50L111 57L122 40"),
 "/plan": ("#3a8a8a", rr(47, 17, 64, 72), rr(47, 17, 64, 72) + "M66 17V10H92V17M57 36L62 41L70 31M78 37H102M57 54L62 59L70 49M78 55H102M57 72L62 77L70 67M78 73H94M118 72L135 36L143 40L126 74L117 80Z"),
 "/risk": ("#d0843a", "M30 62H74Q70 76 52 76T30 62ZM86 70H130Q126 84 108 84T86 70Z", "M80 16V90M58 90H102M52 28L108 40M52 28L34 62M52 28L70 62M30 62H74Q70 76 52 76T30 62ZM108 40L90 70M108 40L126 70M86 70H130Q126 84 108 84T86 70Z" + circ(80, 13, 4)),
 "/calendar": ("#4f7aa8", rr(36, 20, 88, 20, 5) + rr(80, 54, 22, 16, 2), rr(36, 20, 88, 68, 6) + "M36 40H124M56 12V27M104 12V27M58 40V88M80 40V88M102 40V88M36 56H124M36 72H124"),
 "/sessions": ("#c9693f", "M80 50V13A37 37 0 0 1 112 69Z", circ(80, 50, 37) + "M80 50V24M80 50L99 62M80 13V19M80 81V87M43 50H49M111 50H117"),
 "/replay": ("#4a8f6c", rr(52, 30, 12, 32, 1.5) + rr(96, 20, 12, 26, 1.5) + "M122 58L146 72L122 86Z", candle(36, 26, 74, 38, 62) + candle(58, 18, 74, 30, 60) + candle(80, 34, 78, 44, 68) + candle(102, 12, 60, 20, 46) + "M122 58L146 72L122 86ZM30 88H108"),
 "/backtester": ("#7a8f3a", "M28 78L48 58L68 66L94 34L128 16V86H28Z", "M26 12V86H138M28 78L48 58L68 66L94 34L128 16" + circ(48, 58, 3.6) + circ(94, 34, 3.6) + circ(128, 16, 3.6)),
 "/bullrun": ("#3f7fb0", "M14 88L62 20L82 50L96 34L142 88Z", "M14 88L62 20L82 50L96 34L142 88ZM50 37L57 43L63 37L71 42M62 20V4L79 9L62 14"),
 "/journal": ("#3f8f63", rr(43, 14, 66, 74, 4), rr(43, 14, 66, 74, 4) + "M56 14V88M66 32H98M66 44H98M66 56H86M37 28H49M37 44H49M37 60H49M37 76H49M94 78L126 36L134 43L102 85L92 88Z"),
 "/templates": ("#c39a2c", rr(64, 24, 56, 66, 3), rr(40, 12, 56, 66, 3) + "M96 24H120V90H64V78M50 28H86M50 42H86M50 56H72"),
 "/prop-firms": ("#a8506b", "M42 52H62V86H42ZM70 32H90V86H70ZM98 62H118V86H98Z", "M42 52H62V86H42ZM70 32H90V86H70ZM98 62H118V86H98ZM30 86H130M80 6L84 14L93 15L86 21L88 30L80 25L72 30L74 21L67 15L76 14Z"),
 "/tracker": ("#3f8f63", "M20 84Q54 80 70 56T132 22V88H20Z", "M20 84Q54 80 70 56T132 22M20 88H142M132 22V4L113 11L132 17" + circ(70, 56, 4.5)),
 "/prop-calculator": ("#c27a3a", rr(58, 18, 44, 18, 2), rr(48, 8, 64, 84, 7) + rr(58, 18, 44, 18, 2) + "M60 50H66M77 50H83M94 50H100M60 64H66M77 64H83M94 64H100M60 78H66M77 78H83M94 78H100"),
 "/simulator": ("#4f7aa8", rr(28, 24, 44, 44, 7) + rr(88, 42, 44, 44, 7), rr(28, 24, 44, 44, 7) + rr(88, 42, 44, 44, 7) + dots((39, 35), (50, 46), (61, 57), (99, 53), (121, 53), (99, 75), (121, 75))),
 "/glossary": ("#5a6fae", "M28 18H82V64H52L38 78V64H28Z", "M28 18H82V64H52L38 78V64H28ZM92 34H132V74H124V86L112 74H92ZM44 52L55 28L66 52M48 44H62M102 48H122M102 60H114"),
 "progress": ("#3f8f63", rr(30, 58, 20, 28, 2) + rr(62, 42, 20, 44, 2) + rr(94, 24, 20, 62, 2), rr(30, 58, 20, 28, 2) + rr(62, 42, 20, 44, 2) + rr(94, 24, 20, 62, 2) + "M22 88H138M128 10L131 17L139 18L133 23L135 31L128 27L121 31L123 23L117 18L125 17Z"),
 "league": ("#e3b02e", "M56 14H104Q106 54 80 58Q54 54 56 14ZM64 78H96V88H64Z", "M56 14H104Q106 54 80 58Q54 54 56 14ZM80 58V78M64 78H96V88H64ZM56 22Q36 20 42 38Q47 46 58 42M104 22Q124 20 118 38Q113 46 102 42M70 26Q70 38 76 44"),
 "quiz": ("#c9693f", circ(80, 46, 34), circ(80, 46, 34) + "M68 38Q68 26 80 26T92 38Q92 46 80 50V56M80 65V66M58 72L50 92L72 80"),
 "playground": ("#5a6fae", circ(60, 26, 9) + circ(104, 50, 9) + circ(74, 74, 9), "M28 26H51M69 26H132M28 50H95M113 50H132M28 74H65M83 74H132" + circ(60, 26, 9) + circ(104, 50, 9) + circ(74, 74, 9)),
 "videos": ("#c9693f", rr(54, 8, 52, 84, 8), rr(54, 8, 52, 84, 8) + "M72 34L94 48L72 62ZM72 80H88"),
 "about": ("#d0843a", "M44 34H104V64Q104 86 82 86H66Q44 86 44 64Z", "M44 34H104V64Q104 86 82 86H66Q44 86 44 64ZM104 42Q124 40 122 56T102 68M60 26Q54 18 62 12M76 26Q70 18 78 10M92 26Q86 18 94 12M36 92H114"),
 "vote": ("#4f7aa8", rr(36, 48, 88, 42, 4), rr(36, 48, 88, 42, 4) + "M58 48H102M64 48V14H96V48M72 28L78 34L89 21M52 68H108"),
 "review": ("#5a6fae", rr(50, 24, 60, 56, 6), rr(50, 24, 60, 56, 6) + "M62 40H98M62 52H98M62 64H84M118 30A48 44 0 0 1 116 78M116 78L128 74M116 78L112 66M42 74A48 44 0 0 1 44 26M44 26L32 30M44 26L48 38"),
 "media": ("#a8506b", "M40 42L104 18V78L40 58Z", "M40 42L104 18V78L40 58ZM40 42H28V58H40M52 62L58 88H70L64 66M116 34L130 28M118 48H134M116 62L130 68"),
 "backtests": ("#4a8f6c", rr(40, 12, 80, 76, 5), rr(40, 12, 80, 76, 5) + "M52 28H76M52 72L66 58L78 64L92 44L108 36M52 40H66"),
 "week-ahead": ("#4f7aa8", rr(28, 26, 104, 18, 3), rr(28, 26, 104, 58, 5) + "M28 44H132M48 18V32M80 18V32M112 18V32M49 44V84M70 44V84M91 44V84M112 44V84M74 60L79 66L87 54"),
 "lost": ("#cf5a4b", "M46 18H112L126 30L112 42H46ZM112 50H50L36 62L50 74H112Z", "M80 8V18M80 42V50M80 74V94M62 94H98M46 18H112L126 30L112 42H46ZM112 50H50L36 62L50 74H112ZM60 30H98M64 62H100"),
 "certificate": ("#c39a2c", circ(80, 38, 26), circ(80, 38, 26) + "M80 24L84 33L94 34L87 41L89 51L80 46L71 51L73 41L66 34L76 33ZM64 60L56 92L70 84L80 92L90 84L104 92L96 60"),
 "discord": ("#6d78d6", "M36 16H92A6 6 0 0 1 98 22V62A6 6 0 0 1 92 68H58L42 82V68H36A6 6 0 0 1 30 62V22A6 6 0 0 1 36 16Z", "M36 16H92A6 6 0 0 1 98 22V62A6 6 0 0 1 92 68H58L42 82V68H36A6 6 0 0 1 30 62V22A6 6 0 0 1 36 16ZM106 40H128A6 6 0 0 1 134 46V78A6 6 0 0 1 128 84H126V94L114 84H86A6 6 0 0 1 80 78V74M46 36H82M46 49H70"),
 "email": ("#9a8f7c", rr(30, 22, 100, 62, 5), rr(30, 22, 100, 62, 5) + "M32 26L80 60L128 26"),
 "sheet-candles": ("#c9693f", rr(42, 34, 18, 34, 2) + rr(100, 26, 18, 40, 2), candle(51, 18, 86, 34, 68, 18) + candle(80, 14, 70, 22, 34, 18) + candle(109, 12, 84, 26, 66, 18)),
 "sheet-charts": ("#5a6fae", "M44 62L52 44L62 62ZM62 62L80 16L98 62ZM98 62L108 44L116 62Z", "M26 88L52 44L62 62L80 16L98 62L108 44L132 88M34 62H142"),
 "sheet-smc": ("#4a8f6c", rr(88, 46, 52, 18, 2), "M20 30H92M18 74L36 30L50 54L64 30L76 50L88 10L108 76L122 54L142 90" + rr(88, 46, 52, 18, 2)),
 "sheet-orders": ("#a8506b", rr(34, 14, 92, 30, 5), rr(34, 14, 92, 30, 5) + rr(34, 56, 92, 30, 5) + "M52 36V22M46 28L52 22L58 28M72 29H110M52 64V78M46 72L52 78L58 72M72 71H110"),
 "sheet-indicators": ("#3f8f63", rr(24, 62, 112, 26, 2), "M22 50L40 32L52 42L74 18L90 32L114 12L138 22" + rr(24, 62, 112, 26, 2) + "M30 80L46 68L62 82L80 70L98 80L114 68L130 76"),
 "sheet-setups": ("#d0843a", rr(82, 14, 52, 36, 2), "M20 86L52 24L82 58" + rr(82, 14, 52, 36, 2) + rr(82, 50, 52, 18, 2) + "M82 50L102 34L112 40L130 18"),
 "sheet-risk": ("#c27a3a", rr(40, 56, 80, 28, 3), "M80 10L122 24V48Q122 74 80 90Q38 74 38 48V24ZM62 48L75 62L100 34"),
 "sheet-sessions": ("#7a6bb0", rr(22, 36, 44, 16, 3) + rr(60, 56, 78, 16, 3), "M20 84H140M20 84V78M50 84V78M80 84V78M110 84V78M140 84V78" + rr(22, 36, 44, 16, 3) + rr(60, 56, 78, 16, 3) + "M96 12V48M88 40L96 48L104 40"),
 "sheet-markets": ("#a8506b", rr(20, 36, 34, 28, 5) + rr(106, 36, 34, 28, 5), rr(20, 36, 34, 28, 5) + rr(106, 36, 34, 28, 5) + "M54 42Q80 16 106 42M98 40L106 42L108 33M106 58Q80 84 54 58M62 60L54 58L52 67"),
 "sheet-news": ("#4f7aa8", rr(34, 16, 74, 70, 4), rr(34, 16, 74, 70, 4) + "M44 28H98M44 40H68M44 50H68M44 60H68M44 72H98M80 60V44M80 52V48" + rr(76, 42, 20, 20, 1) + "M108 34H124V78Q124 86 116 86H100"),
 "sheet-volume": ("#3a8a8a", rr(58, 40, 80, 12, 1), "M20 60L32 38L44 56L56 34" + rr(110, 12, 28, 12, 1) + rr(84, 26, 54, 12, 1) + rr(58, 40, 80, 12, 1) + rr(78, 54, 60, 12, 1) + rr(104, 68, 34, 12, 1)),
 "sheet-contracts": ("#b98a2f", rr(24, 24, 68, 58, 4), rr(24, 24, 68, 58, 4) + rr(104, 52, 32, 30, 3) + "M66 40Q50 34 50 44Q50 52 58 53Q67 54 67 62Q66 72 49 66M58 32V74M120 60V74"),
 "sheet-evals": ("#5f8f52", "M22 82L22 66L62 66L62 52L100 52L100 38L138 38L138 82Z", "M22 66H62V52H100V38H138M20 48L42 30L56 42L84 16L100 26L132 10M132 10L120 10M132 10L130 22"),
 "sheet-moment": ("#c2573f", rr(34, 14, 92, 56, 8), rr(34, 14, 92, 56, 8) + "M58 70L52 88L78 70M66 34Q66 24 80 24Q94 24 94 34Q94 42 80 46V52M80 60V62"),
 "sheet-slang": ("#4f7aa8", "M30 16H112V60H62L46 78V60H30Z", "M30 16H112V60H62L46 78V60H30ZM44 32H96M44 44H80M120 34H136V74H124V86L112 74H78"),
 "sheet-win": ("#3f8f63", rr(38, 14, 84, 72, 4), rr(38, 14, 84, 72, 4) + "M38 38H122M38 62H122M66 14V86M94 14V86M100 72L106 79L116 66"),
 "sheet-uk": ("#a8506b", "M56 30H104V78H56Z", "M56 88V30Q80 8 104 30V88M48 88H112M56 30H104M56 40H104M68 40V76M80 40V76M92 40V76M56 58H104M56 76H104"),
 "/cheatsheet": ("#e3b02e", rr(44, 10, 72, 80, 3), rr(44, 10, 72, 80, 3) + "M54 22H82" + candle(58, 34, 68, 42, 58, 9) + candle(76, 30, 62, 36, 52, 9) + "M88 60L95 48L100 53L107 38M54 78H104"),
}

def noise(x, y, s):
    return (math.sin(x * .13 + y * .07 + s) + math.sin(y * .17 - x * .05 + s * 2.3) + .6 * math.sin((x + y) * .31 + s * 1.7)) / 2.6
def jig(p, amt=1.05):
    return (p.real + noise(p.real, p.imag, 1.3) * amt, p.imag + noise(p.real, p.imag, 4.1) * amt)
def wobble(d):
    out, end = [], None
    for sub in parse_path(d).continuous_subpaths():
        first = True
        for seg in sub:
            L = seg.length()
            if L < .01: continue
            n = max(2, round(L / (9 if isinstance(seg, Line) else 4)))
            pts = [jig(seg.point(i / n)) for i in range(n + 1)]
            f = lambda p: f"{p[0]:.1f} {p[1]:.1f}"
            if first: out.append("M" + f(pts[0])); first = False
            for a, b in zip(pts[1:-1], pts[2:]):
                mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) if b is not pts[-1] else b
                out.append("Q" + f(a) + " " + f(mid))
        if sub.isclosed(): out.append("Z")
    return "".join(out)

def svg(k):
    c, fill, ink = ART[k]
    return (f'<svg class="art" style="--c:{c}" viewBox="0 0 160 100" aria-hidden="true"><path class="art-c" d="{wobble(fill)}"/>'
            f'<path class="art-l" d="{wobble(ink)}"/></svg>')

if __name__ == "__main__":
    p = os.path.join(ROOT, "tools.html"); s = open(p, encoding="utf-8").read(); n = 0
    def tile(m):
        global n
        k = m[1]
        if k not in ART: raise SystemExit(f"No drawing for {k}: add one to ART")
        n += 1
        return f'<a href="{k}" style="--c:{ART[k][0]}">{svg(k)}'
    s = re.sub(r'<a href="([^"]+)"(?: style="--c:[^"]*")?>(?:<img src="/images/tools/shots/[^>]*>|<svg class="art".*?</svg>)', tile, s, flags=re.S)
    open(p, "w", encoding="utf-8").write(s)
    p = os.path.join(ROOT, "index.html"); s = open(p, encoding="utf-8").read(); h = 0
    for k in ("/learn/", "/cheatsheet"):
        s, c = re.subn(r'(<a class="sig-pic[^"]*" href="' + re.escape(k) + r'"[^>]*>)(?:<img [^>]*>|<svg class="art".*?</svg>)', lambda m: m[1].replace('"sig-pic"', '"sig-pic is-art"') + svg(k).replace("#5a6fae", "#3f8f63"), s, flags=re.S); h += c
    assert h == 2, h
    for k in ("/learn/",):   # the card under the headline
        s, c = re.subn(r'(<!--art:' + re.escape(k) + r'-->).*?(<!--/art-->)', lambda m: m[1] + svg(k).replace("#5a6fae", "#3f8f63") + m[2], s, flags=re.S); assert c == 1, k
    open(p, "w", encoding="utf-8").write(s)
    p = os.path.join(ROOT, "links.html"); s = open(p, encoding="utf-8").read(); b = 0
    for k in ("/learn/", "discord", "email"):
        s, c = re.subn(r'(<!--art:' + re.escape(k) + r'-->).*?(<!--/art-->)', lambda m: m[1] + svg(k).replace("#5a6fae", "#3f8f63") + m[2], s, flags=re.S); b += c
    assert b == 3, b
    open(p, "w", encoding="utf-8").write(s)
    # one small file per drawing, for the page titles and "What's next?" cards (site-extras.js)
    os.makedirs(os.path.join(ROOT, "images/art"), exist_ok=True)
    for k in ART: open(os.path.join(ROOT, "images/art", k.strip("/") + ".svg"), "w", encoding="utf-8").write(svg(k).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1))
    print(f"{n} tools and {h} homepage cards drawn")
