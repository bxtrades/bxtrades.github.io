"""Draws the lesson charts as inline SVG in the site's notebook style.
Colours come from CSS classes (see .ch in pages.css), so the charts follow light and dark mode.

A chart spec is a dict. Types:
  candles: {"type":"candles", "keys":[[i, price], ...], "n":30, "seed":1, "noise":0.6, "wick":0.8,
            "set":{"12":[o,h,l,c]}, "candles":[[o,h,l,c],...] (instead of keys),
            "lines":[...], "zones":[...], "notes":[...], "bands":[...], "path":[...], "title":"..."}
  line:    {"type":"line", "series":[[x, y], ...], "lines":[...], "notes":[...]}
  bars:    {"type":"bars", "bars":[["label", value, "g|r|ink|hi"], ...], "unit":"£"}
  panels:  {"type":"panels", "panels":[spec, spec, ...]}  (side by side)
Price references: a number, or {"i":5,"at":"high|low|open|close"}.
"""
import random, html

W, H = 640, 300
PAD_L, PAD_R, PAD_T, PAD_B = 14, 84, 22, 26


def esc(s):
    return html.escape(str(s), quote=True)


def gen_candles(spec):
    if "candles" in spec:
        return [list(c) if c else None for c in spec["candles"]] + [None] * spec.get("pad", 0)
    keys = sorted(spec["keys"])
    n = spec.get("n", keys[-1][0] + 1)
    rnd = random.Random(spec.get("seed", 1))
    noise = spec.get("noise", 0.6)
    wick = spec.get("wick", 0.8)
    closes = []
    for i in range(n):
        for (a, pa), (b, pb) in zip(keys, keys[1:]):
            if a <= i <= b:
                t = (i - a) / (b - a) if b != a else 0
                closes.append(pa + (pb - pa) * t)
                break
        else:
            closes.append(keys[-1][1] if i > keys[-1][0] else keys[0][1])
    key_idx = {k[0] for k in keys}
    out = []
    prev = closes[0] - (closes[1] - closes[0] if n > 1 else 0)
    for i, c in enumerate(closes):
        if i not in key_idx:
            c = c + rnd.uniform(-noise, noise)
        o = prev
        hi = max(o, c) + rnd.uniform(0.1, 1) * wick
        lo = min(o, c) - rnd.uniform(0.1, 1) * wick
        out.append([o, hi, lo, c])
        prev = c
    for k, v in spec.get("set", {}).items():
        out[int(k)] = list(v)
    return out + [None] * spec.get("pad", 0)


def ref(v, cs):
    if isinstance(v, dict):
        c = cs[v["i"]]
        return {"open": c[0], "high": c[1], "low": c[2], "close": c[3]}[v.get("at", "close")] + v.get("plus", 0)
    return v


class Frame:
    def __init__(self, x0, y0, w, h, lo, hi, n):
        self.x0, self.y0, self.w, self.h, self.lo, self.hi, self.n = x0, y0, w, h, lo, hi, n

    def x(self, i):
        return self.x0 + (i + 0.5) * self.w / self.n

    def y(self, p):
        return self.y0 + (self.hi - p) / (self.hi - self.lo) * self.h


COLS = {"g": "g", "r": "r", "ink": "k", "k": "k", "hi": "h", "h": "h", "m": "m"}


def overlay(sp, cs, f, n, parts):
    """Zones, lines, path, notes and vertical markers for a candle chart."""
    o = []
    if "zones" in parts:
        for z in sp.get("zones", []):
            ya, yb = f.y(ref(z["y1"], cs)), f.y(ref(z["y2"], cs))
            xa = f.x(z.get("from", 0)) - f.w / n / 2
            xb = f.x(z.get("to", n - 1)) + f.w / n / 2
            top, hh = min(ya, yb), abs(yb - ya)
            o.append(f'<rect class="zone {COLS[z.get("c","hi")]}" x="{xa:.1f}" y="{top:.1f}" width="{xb - xa:.1f}" height="{max(hh, 2):.1f}"/>')
            if z.get("label"):
                lx = f.x(z["lx"]) - f.w / n / 2 if "lx" in z else xa
                o.append(f'<text class="zl {COLS[z.get("c","hi")]}" x="{lx + 6:.1f}" y="{top + 14:.1f}">{esc(z["label"])}</text>')
    if "lines" in parts:
        for ln in sp.get("lines", []):
            yy = f.y(ref(ln["y"], cs))
            xa = f.x(ln.get("from", 0)) - f.w / n / 2
            xb = f.x(ln.get("to", n - 1)) + f.w / n / 2
            c = COLS[ln.get("c", "ink")]
            dash = ' stroke-dasharray="7 5"' if ln.get("dash", True) else ""
            o.append(f'<line class="ln {c}" x1="{xa:.1f}" y1="{yy:.1f}" x2="{xb:.1f}" y2="{yy:.1f}"{dash}/>')
            if ln.get("label"):
                o.append(f'<text class="ll {c}" x="{xb + 6:.1f}" y="{yy + 4:.1f}">{esc(ln["label"])}</text>')
    if "path" in parts:
        for pth in sp.get("path", []):
            pts = " ".join(f"{f.x(p['i']):.1f},{f.y(ref(p.get('y', {'i': p['i'], 'at': p.get('at', 'close')}), cs)):.1f}" for p in pth["pts"])
            o.append(f'<polyline class="pth {COLS[pth.get("c","ink")]}" points="{pts}"/>')
    if "notes" in parts:
        for nt in sp.get("notes", []):
            i = nt["i"]
            at = nt.get("at", "high")
            py = f.y(ref(nt.get("y", {"i": i, "at": at}), cs))
            above = nt.get("pos", "above" if at in ("high", "close", "open") else "below") == "above"
            dy = nt.get("dy", 26)
            ty = py - dy if above else py + dy + 10
            x = f.x(i) + nt.get("dx", 0)
            c = COLS[nt.get("c", "ink")]
            if nt.get("arrow", True):
                ay1, ay2 = (ty + 5, py - 5) if above else (ty - 14, py + 5)
                o.append(f'<line class="ar {c}" x1="{x:.1f}" y1="{ay1:.1f}" x2="{f.x(i):.1f}" y2="{ay2:.1f}"/>')
            o.append(f'<text class="nt {c}" x="{x:.1f}" y="{ty:.1f}" text-anchor="{nt.get("anchor", "middle")}">{esc(nt["text"])}</text>')
    if "vlines" in parts:
        for v in sp.get("vlines", []):
            x = f.x(v["i"])
            o.append(f'<line class="vl {COLS[v.get("c","m")]}" x1="{x:.1f}" y1="{f.y0:.1f}" x2="{x:.1f}" y2="{f.y0 + f.h:.1f}" stroke-dasharray="4 4"/>')
            o.append(f'<text class="vt {COLS[v.get("c","m")]}" x="{x + 5:.1f}" y="{f.y0 + 12:.1f}">{esc(v["label"])}</text>')
    return o


def draw_candles(spec, x0, y0, w, h, label_room=True):
    cs = gen_candles(spec)
    n = len(cs)
    rv = spec.get("reveal", {})
    prices = [p for c in cs if c for p in c[1:3]]
    for sp in (spec, rv):
        for ln in sp.get("lines", []):
            prices.append(ref(ln["y"], cs))
        for z in sp.get("zones", []):
            prices += [ref(z["y1"], cs), ref(z["y2"], cs)]
    lo, hi = min(prices), max(prices)
    if spec.get("ylim"):
        lo, hi = min(lo, spec["ylim"][0]), max(hi, spec["ylim"][1])
    span = (hi - lo) or 1
    lo -= span * 0.12
    hi += span * 0.14
    labs = [len(str(ln.get("label", ""))) for sp in (spec, rv) for ln in sp.get("lines", []) if ln.get("label") and ln.get("to", n - 1) >= n - 2]
    pr = (max(labs) * 7.8 + 16) if labs else 12
    f = Frame(x0 + PAD_L, y0 + PAD_T, w - PAD_L - pr, h - PAD_T - PAD_B, lo, hi, n)
    o = [f'<g class="meta" data-x0="{f.x0:.2f}" data-w="{f.w:.2f}" data-n="{n}" data-y0="{f.y0:.2f}" data-h="{f.h:.2f}" data-lo="{lo:.4f}" data-hi="{hi:.4f}"></g>']
    if spec.get("title"):
        o.append(f'<text class="tt" x="{x0 + PAD_L}" y="{y0 + 15}">{esc(spec["title"])}</text>')
    for b in spec.get("bands", []):
        xa, xb = f.x(b["from"]) - f.w / n / 2, f.x(b["to"]) + f.w / n / 2
        o.append(f'<rect class="band {COLS.get(b.get("c","m"),"m")}" x="{xa:.1f}" y="{f.y0:.1f}" width="{xb - xa:.1f}" height="{f.h:.1f}"/>')
        by = f.y0 + 14 if spec.get("band_top") else f.y0 + f.h + 17
        o.append(f'<text class="bl" x="{(xa + xb) / 2:.1f}" y="{by:.1f}" text-anchor="middle">{esc(b["label"])}</text>')
    o += overlay(spec, cs, f, n, ("zones", "lines"))
    cw = max(2.5, f.w / n * spec.get("cwf", 0.62))
    for i, cnd in enumerate(cs):
        if not cnd:
            continue
        op, hi_, lo_, cl = cnd
        cls = "up" if cl >= op else "dn"
        if str(i) in spec.get("mark", {}):
            cls += " " + spec["mark"][str(i)]
        x = f.x(i)
        top = f.y(max(op, cl))
        bh = max(1.5, abs(f.y(op) - f.y(cl)))
        o.append(f'<g class="{cls}" data-i="{i}"><line x1="{x:.1f}" y1="{f.y(hi_):.1f}" x2="{x:.1f}" y2="{f.y(lo_):.1f}"/><rect x="{x - cw / 2:.1f}" y="{top:.1f}" width="{cw:.1f}" height="{bh:.1f}"/></g>')
    o += overlay(spec, cs, f, n, ("path", "notes", "vlines"))
    if rv:
        o.append('<g class="rv">' + "".join(overlay(rv, cs, f, n, ("zones", "lines", "path", "notes", "vlines"))) + "</g>")
    return o


def draw_line(spec, x0, y0, w, h):
    pts = spec["series"]
    ys = [p[1] for p in pts] + [p[1] for m in spec.get("more", []) for p in m["series"]]
    for ln in spec.get("lines", []):
        ys += [b for a_, b in ln["trail"]] if ln.get("trail") else [ln["y"]]
    lo, hi = min(ys), max(ys)
    span = (hi - lo) or 1
    lo -= span * 0.1
    hi += span * 0.12
    xmax = max(p[0] for p in pts)
    labs = [len(ln["label"]) for ln in spec.get("lines", []) + spec.get("more", []) + [spec] if ln.get("label")]
    pr = (max(labs) * 7.8 + 16) if labs else 16
    f = Frame(x0 + PAD_L, y0 + PAD_T, w - PAD_L - pr, h - PAD_T - PAD_B, lo, hi, 1)
    X = lambda v: f.x0 + v / xmax * f.w
    o = []
    if spec.get("title"):
        o.append(f'<text class="tt" x="{x0 + PAD_L}" y="{y0 + 15}">{esc(spec["title"])}</text>')
    for ln in spec.get("lines", []):
        yy = f.y(ln["y"])
        c = COLS[ln.get("c", "ink")]
        if ln.get("trail"):
            # a line that follows given points (e.g. a trailing drawdown)
            p2 = " ".join(f"{X(a):.1f},{f.y(b):.1f}" for a, b in ln["trail"])
            o.append(f'<polyline class="ln {c}" points="{p2}" stroke-dasharray="7 5" fill="none"/>')
            yy = f.y(ln["trail"][-1][1])
        else:
            o.append(f'<line class="ln {c}" x1="{f.x0:.1f}" y1="{yy:.1f}" x2="{f.x0 + f.w:.1f}" y2="{yy:.1f}" stroke-dasharray="7 5"/>')
        if ln.get("label"):
            o.append(f'<text class="ll {c}" x="{f.x0 + f.w + 6:.1f}" y="{yy + 4:.1f}">{esc(ln["label"])}</text>')
    pl = " ".join(f"{X(a):.1f},{f.y(b):.1f}" for a, b in pts)
    o.append(f'<polyline class="series{" " + COLS[spec["c"]] if spec.get("c") else ""}" points="{pl}"/>')
    if spec.get("label"):
        o.append(f'<text class="ll {COLS.get(spec.get("c","ink"),"k")}" x="{X(pts[-1][0]) + 8:.1f}" y="{f.y(pts[-1][1]) + 4:.1f}">{esc(spec["label"])}</text>')
    for m in spec.get("more", []):
        pl = " ".join(f"{X(a):.1f},{f.y(b):.1f}" for a, b in m["series"])
        o.append(f'<polyline class="series {COLS[m.get("c","ink")]}" points="{pl}"/>')
        if m.get("label"):
            o.append(f'<text class="ll {COLS[m.get("c","ink")]}" x="{X(m["series"][-1][0]) + 8:.1f}" y="{f.y(m["series"][-1][1]) + 4:.1f}">{esc(m["label"])}</text>')
    for nt in spec.get("notes", []):
        a, b = nt["at"]
        x, y = X(a), f.y(b)
        above = nt.get("pos", "above") == "above"
        ty = y - 16 if above else y + 24
        o.append(f'<circle class="dot {COLS[nt.get("c","ink")]}" cx="{x:.1f}" cy="{y:.1f}" r="4.5"/>')
        o.append(f'<text class="nt {COLS[nt.get("c","ink")]}" x="{x:.1f}" y="{ty:.1f}" text-anchor="{nt.get("anchor","middle")}">{esc(nt["text"])}</text>')
    return o


def draw_bars(spec, x0, y0, w, h):
    bars = spec["bars"]
    mx = max(b[1] for b in bars)
    o = []
    if spec.get("title"):
        o.append(f'<text class="tt" x="{x0 + PAD_L}" y="{y0 + 15}">{esc(spec["title"])}</text>')
    top, bot = y0 + 40, y0 + h - 34
    bw = (w - 2 * PAD_L) / len(bars)
    for k, (lab, val, c) in enumerate(bars):
        bh = max(3, (bot - top) * val / mx)
        x = x0 + PAD_L + k * bw + bw * 0.2
        o.append(f'<rect class="bar {COLS[c]}" x="{x:.1f}" y="{bot - bh:.1f}" width="{bw * 0.6:.1f}" height="{bh:.1f}"/>')
        o.append(f'<text class="bv" x="{x + bw * 0.3:.1f}" y="{bot - bh - 8:.1f}" text-anchor="middle">{esc(spec.get("unit", ""))}{val:,}{esc(spec.get("suffix", ""))}</text>')
        o.append(f'<text class="bl" x="{x + bw * 0.3:.1f}" y="{bot + 20:.1f}" text-anchor="middle">{esc(lab)}</text>')
    o.append(f'<line class="axis" x1="{x0 + PAD_L}" y1="{bot}" x2="{x0 + w - PAD_L}" y2="{bot}"/>')
    return o


def draw(spec, x0, y0, w, h):
    t = spec.get("type", "candles")
    if t == "line":
        return draw_line(spec, x0, y0, w, h)
    if t == "bars":
        return draw_bars(spec, x0, y0, w, h)
    if t == "panels":
        ps = spec["panels"]
        gap = 14
        pw = (w - gap * (len(ps) - 1)) / len(ps)
        o = []
        for k, p in enumerate(ps):
            px = x0 + k * (pw + gap)
            o.append(f'<rect class="pbg" x="{px:.1f}" y="{y0}" width="{pw:.1f}" height="{h}"/>')
            o += draw(dict(p, _panel=True), px, y0, pw, h)
        return o
    return draw_candles(spec, x0, y0, w, h)


def svg(spec, alt):
    h = spec.get("h", H)
    body = "\n".join(draw(spec, 0, 0, W, h))
    bg = "" if spec.get("type") == "panels" else f'<rect class="bg" width="{W}" height="{h}"/>'
    return f'<svg class="chs" viewBox="0 0 {W} {h}" role="img" aria-label="{esc(alt)}" xmlns="http://www.w3.org/2000/svg">{bg}{body}</svg>'
