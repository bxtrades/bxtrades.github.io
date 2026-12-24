"""Draws the lesson charts as inline SVG in the site's notebook style.
Colours come from CSS classes (see .ch in pages.css), so the charts follow light and dark mode.

A chart spec is a dict. Types:
  candles: {"type":"candles", "keys":[[i, price], ...], "n":30, "seed":1, "noise":0.6, "wick":0.8,
            "set":{"12":[o,h,l,c]}, "candles":[[o,h,l,c],...] (instead of keys),
            "lines":[...], "zones":[...], "notes":[...], "bands":[...], "path":[...], "title":"..."}
  line:    {"type":"line", "series":[[x, y], ...], "lines":[...], "notes":[...]}
  bars:    {"type":"bars", "bars":[["label", value, "g|r|ink|hi"], ...], "unit":"£"}
  candles can also take "profile": {"from":0, "to":40, "va":true, "lines":["poc","vah","val"]} with "pad" for the empty space it's drawn in
  ticket:  {"type":"ticket", "side":"buy", "rows":[["Price", "101.00", "Where you get in"], ...], "button":"Buy 5 at 101.00"}
  book:    {"type":"book", "asks":[[price, size], ...], "bids":[...]}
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


def volumes(spec, cs):
    """Volume per candle: spec["vol"] (list), else bigger bodies get bigger volume, with "spikes": {"i": x} multipliers."""
    if spec.get("vol"):
        return list(spec["vol"]) + [None] * (len(cs) - len(spec["vol"]))
    rnd = random.Random(spec.get("seed", 1) * 7 + 3)
    out = []
    for i, c in enumerate(cs):
        if not c:
            out.append(None); continue
        v = (abs(c[3] - c[0]) + (c[1] - c[2]) * 0.4) * rnd.uniform(0.8, 1.25) + 0.4
        out.append(v * spec.get("spikes", {}).get(str(i), 1))
    return out


def vwap(cs, vols, start=0):
    num = den = 0.0
    out = []
    for i, c in enumerate(cs):
        if not c or i < start or vols[i] is None:
            out.append(None); continue
        tp = (c[1] + c[2] + c[3]) / 3
        num += tp * vols[i]; den += vols[i]
        out.append(num / den)
    return out


def ref(v, cs):
    if isinstance(v, dict):
        c = cs[v["i"]]
        return {"open": c[0], "high": c[1], "low": c[2], "close": c[3]}[v.get("at", "close")] + v.get("plus", 0)
    return v



def sma(v, n):
    out = []
    for i in range(len(v)):
        out.append(sum(v[i - n + 1:i + 1]) / n if i >= n - 1 else None)
    return out


def ema(v, n):
    k, out, e = 2 / (n + 1), [], None
    for i, x in enumerate(v):
        if x is None:
            out.append(None); continue
        e = x if e is None else x * k + e * (1 - k)
        out.append(e)
    return out


def rsi(v, n=14):
    out = [None] * len(v)
    if len(v) <= n:
        return out
    g = [max(0, v[i] - v[i - 1]) for i in range(1, len(v))]
    l = [max(0, v[i - 1] - v[i]) for i in range(1, len(v))]
    ag, al = sum(g[:n]) / n, sum(l[:n]) / n
    for i in range(n, len(v)):
        if i > n:
            ag = (ag * (n - 1) + g[i - 1]) / n
            al = (al * (n - 1) + l[i - 1]) / n
        out[i] = 100 if al == 0 else 100 - 100 / (1 + ag / al)
    return out


def bands(v, n=20, k=2):
    mid = sma(v, n)
    up, lo = [], []
    for i in range(len(v)):
        if mid[i] is None:
            up.append(None); lo.append(None); continue
        w = v[i - n + 1:i + 1]
        sd = (sum((x - mid[i]) ** 2 for x in w) / n) ** 0.5
        up.append(mid[i] + k * sd); lo.append(mid[i] - k * sd)
    return mid, up, lo


def series_pts(f, vals, fy):
    return " ".join(f"{f.x(i):.1f},{fy(v):.1f}" for i, v in enumerate(vals) if v is not None)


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


def vol_profile(spec, cs, bins=22):
    """How much traded at each price: every candle's volume shared across the prices it covered.
    Returns (rows [(low, high, volume)], POC price, value area low, value area high). Value area = 70%, grown out from the POC."""
    p = spec["profile"]
    use = [(i, c) for i, c in enumerate(cs) if c and p.get("from", 0) <= i <= p.get("to", len(cs))]
    vols = volumes(spec, cs)
    lo, hi = min(c[2] for _, c in use), max(c[1] for _, c in use)
    st = (hi - lo) / bins
    v = [0.0] * bins
    for i, c in use:
        a, b = int((c[2] - lo) / st), min(bins - 1, int((c[1] - lo) / st))
        for k in range(a, b + 1):
            v[k] += vols[i] / (b - a + 1)
    v = [(v[max(0, k - 1)] + 2 * v[k] + v[min(bins - 1, k + 1)]) / 4 for k in range(bins)]  # smooth, so it reads as a shape
    k = max(range(bins), key=lambda j: v[j]); a = b = k; got = v[k]
    while got < 0.7 * sum(v):
        up, dn = v[b + 1] if b + 1 < bins else -1, v[a - 1] if a else -1
        if up >= dn: b += 1; got += up
        else: a -= 1; got += dn
    return [(lo + j * st, lo + (j + 1) * st, v[j]) for j in range(bins)], lo + (k + 0.5) * st, lo + a * st, lo + (b + 1) * st


def draw_candles(spec, x0, y0, w, h, label_room=True):
    cs = gen_candles(spec)
    prof = vol_profile(spec, cs) if spec.get("profile") else None
    if prof and spec["profile"].get("lines"):
        L_ = {"poc": ("POC", prof[1], "h"), "vah": ("VAH", prof[3], "k"), "val": ("VAL", prof[2], "k")}
        spec = dict(spec, lines=spec.get("lines", []) + [{"label": L_[k][0], "y": L_[k][1], "c": L_[k][2], "from": spec["profile"].get("lfrom", 0)} for k in spec["profile"]["lines"]])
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
    labs += [len(x["label"]) for x in spec.get("overlays", []) + spec.get("tlines", []) if x.get("label")]
    pr = (max(labs) * 7.8 + 16) if labs else 12
    if spec.get("sub"):
        pr = max(pr, 30)
    sub = spec.get("sub")
    ch_h = (h - PAD_T - PAD_B) * (0.64 if sub else 1)
    closes = [c[3] if c else None for c in cs]
    ovs = []
    for ov in spec.get("overlays", []):
        if ov["type"] in ("sma", "ema"):
            vals = (sma if ov["type"] == "sma" else ema)([c for c in closes if c is not None], ov["len"])
            ovs.append((ov, [vals], None))
        elif ov["type"] == "bb":
            ovs.append((ov, list(bands([c for c in closes if c is not None], ov.get("len", 20), ov.get("k", 2))), "bb"))
        elif ov["type"] == "vwap":
            ovs.append((ov, [vwap(cs, volumes(spec, cs), ov.get("start", 0))], None))
    for ov, vs, kind in ovs:
        for vv in vs:
            prices += [x for x in vv if x is not None]
    lo, hi = min(lo, min(prices) - (max(prices) - min(prices)) * 0.05), max(hi, max(prices) + (max(prices) - min(prices)) * 0.05)
    f = Frame(x0 + PAD_L, y0 + PAD_T, w - PAD_L - pr, ch_h, lo, hi, n)
    o = [f'<g class="meta" data-x0="{f.x0:.2f}" data-w="{f.w:.2f}" data-n="{n}" data-y0="{f.y0:.2f}" data-h="{f.h:.2f}" data-lo="{lo:.4f}" data-hi="{hi:.4f}"></g>']
    if spec.get("title"):
        o.append(f'<text class="tt" x="{x0 + PAD_L}" y="{y0 + 15}">{esc(spec["title"])}</text>')
    for b in spec.get("bands", []):
        xa, xb = f.x(b["from"]) - f.w / n / 2, f.x(b["to"]) + f.w / n / 2
        o.append(f'<rect class="band {COLS.get(b.get("c","m"),"m")}" x="{xa:.1f}" y="{f.y0:.1f}" width="{xb - xa:.1f}" height="{f.h:.1f}"/>')
        by = f.y0 + 14 if spec.get("band_top") else f.y0 + f.h + 17
        o.append(f'<text class="bl" x="{(xa + xb) / 2:.1f}" y="{by:.1f}" text-anchor="middle">{esc(b["label"])}</text>')
    if prof:  # bars grow in from the right edge, in the empty space left by "pad"
        rows, poc, va, vb = prof
        mx = max(x[2] for x in rows); room = f.w * spec["profile"].get("w", 0.24); half = (rows[0][1] - rows[0][0]) / 2
        for a, b, v in rows:
            m = (a + b) / 2
            cl = "vp-poc" if abs(m - poc) < half else "vp-va" if va <= m <= vb and spec["profile"].get("va") else "vp"
            o.append(f'<rect class="{cl}" x="{f.x0 + f.w - v / mx * room:.1f}" y="{f.y(b) + 0.6:.1f}" width="{v / mx * room:.1f}" height="{f.y(a) - f.y(b) - 1.2:.1f}"/>')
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
    for ov, vs, kind in ovs:
        c = COLS[ov.get("c", "k")]
        if kind == "bb":
            mid, up, lw = vs
            pu = [(f.x(i), f.y(v)) for i, v in enumerate(up) if v is not None]
            pl = [(f.x(i), f.y(v)) for i, v in enumerate(lw) if v is not None]
            poly = " ".join(f"{a:.1f},{b:.1f}" for a, b in pu + pl[::-1])
            o.append(f'<polygon class="bbfill" points="{poly}"/>')
            for vv, cl in ((up, c), (mid, "m"), (lw, c)):
                o.append(f'<polyline class="ov {cl}" points="{series_pts(f, vv, f.y)}"/>')
        else:
            o.append(f'<polyline class="ov {c}" points="{series_pts(f, vs[0], f.y)}"/>')
        if ov.get("label"):
            last = [(i, v) for i, v in enumerate(vs[0]) if v is not None][-1]
            o.append(f'<text class="ll {c}" x="{f.x(last[0]) + 8:.1f}" y="{f.y(last[1]) + 4:.1f}">{esc(ov["label"])}</text>')
    for t in spec.get("tlines", []):
        ia, pa = t["a"]["i"], ref(t["a"], cs)
        ib, pb = t["b"]["i"], ref(t["b"], cs)
        ie = t.get("ext", ib)
        pe = pa + (pb - pa) * (ie - ia) / (ib - ia)
        c = COLS[t.get("c", "k")]
        o.append(f'<line class="tl {c}" x1="{f.x(ia):.1f}" y1="{f.y(pa):.1f}" x2="{f.x(ie):.1f}" y2="{f.y(pe):.1f}" stroke="currentColor"/>')
        if t.get("label"):
            o.append(f'<text class="ll {c}" x="{f.x(ie) + 8:.1f}" y="{f.y(pe) + 4:.1f}">{esc(t["label"])}</text>')
    if sub:
        sy0 = f.y0 + ch_h + 14
        sh = (h - PAD_T - PAD_B) - ch_h - 14
        o.append(f'<rect class="subbg" x="{f.x0:.1f}" y="{sy0:.1f}" width="{f.w:.1f}" height="{sh:.1f}"/>')
        cl = [c for c in closes if c is not None]
        if sub["type"] == "volume":
            vols = volumes(spec, cs)
            mx = max(v for v in vols if v is not None) or 1
            bw = f.w / n * 0.6
            for i, v in enumerate(vols):
                if v is None or not cs[i]:
                    continue
                bh = v / mx * (sh - 18)
                up = cs[i][3] >= cs[i][0]
                o.append(f'<rect class="hist {"g" if up else "r"}" x="{f.x(i) - bw / 2:.1f}" y="{sy0 + sh - bh:.1f}" width="{bw:.1f}" height="{bh:.1f}"/>')
            o.append(f'<text class="vt" x="{f.x0 + 6:.1f}" y="{sy0 + 13:.1f}">Volume</text>')
        elif sub["type"] == "rsi":
            vals = rsi(cl, sub.get("len", 14))
            fy = lambda v: sy0 + (100 - v) / 100 * sh
            for lv, lab in ((70, "70"), (30, "30")):
                o.append(f'<line class="ln m" x1="{f.x0:.1f}" y1="{fy(lv):.1f}" x2="{f.x0 + f.w:.1f}" y2="{fy(lv):.1f}" stroke-dasharray="4 4"/>')
                o.append(f'<text class="vt" x="{f.x0 + f.w + 6:.1f}" y="{fy(lv) + 4:.1f}">{lab}</text>')
            o.append(f'<polyline class="ov k" points="{series_pts(f, vals, fy)}"/>')
            o.append(f'<text class="vt" x="{f.x0 + 6:.1f}" y="{sy0 + 13:.1f}">RSI</text>')
        elif sub["type"] == "macd":
            a_, b_, c_ = sub.get("p", [12, 26, 9])
            ef, es = ema(cl, a_), ema(cl, b_)
            m = [x - y for x, y in zip(ef, es)]
            m = [None if i < b_ - 1 else v for i, v in enumerate(m)]
            sg = ema(m, c_)
            sg = [None if (v is None or i < b_ + c_ - 2) else v for i, v in enumerate(sg)]
            allv = [abs(v) for v in m + sg if v is not None] or [1]
            mx = max(allv) * 1.15
            fy = lambda v: sy0 + sh / 2 - v / mx * sh / 2
            bw = f.w / n * 0.5
            for i, (mv, sv) in enumerate(zip(m, sg)):
                if mv is not None and sv is not None:
                    hv = mv - sv
                    o.append(f'<rect class="hist {"g" if hv >= 0 else "r"}" x="{f.x(i) - bw / 2:.1f}" y="{min(fy(hv), fy(0)):.1f}" width="{bw:.1f}" height="{abs(fy(hv) - fy(0)):.1f}"/>')
            o.append(f'<line class="ln m" x1="{f.x0:.1f}" y1="{fy(0):.1f}" x2="{f.x0 + f.w:.1f}" y2="{fy(0):.1f}"/>')
            o.append(f'<polyline class="ov k" points="{series_pts(f, m, fy)}"/>')
            o.append(f'<polyline class="ov h" points="{series_pts(f, sg, fy)}"/>')
            o.append(f'<text class="vt" x="{f.x0 + 6:.1f}" y="{sy0 + 13:.1f}">MACD</text>')
        for nt in sub.get("notes", []):
            o.append(f'<text class="nt {COLS[nt.get("c","ink")]}" x="{f.x(nt["i"]):.1f}" y="{sy0 + nt.get("dy", 14):.1f}" text-anchor="middle">{esc(nt["text"])}</text>')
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
    xmax = max([p[0] for p in pts] + [q[0] for m in spec.get("more", []) for q in m["series"]])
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
    top, bot = y0 + 50, y0 + h - 34
    bw = (w - 2 * PAD_L) / len(bars)
    for k, bar in enumerate(bars):
        lab, val, c = bar[:3]
        shown = bar[3] if len(bar) > 3 else f'{esc(spec.get("unit", ""))}{val:,}{esc(spec.get("suffix", ""))}'
        bh = max(3, (bot - top) * val / mx)
        x = x0 + PAD_L + k * bw + bw * 0.2
        o.append(f'<rect class="bar {COLS[c]}" x="{x:.1f}" y="{bot - bh:.1f}" width="{bw * 0.6:.1f}" height="{bh:.1f}"/>')
        o.append(f'<text class="bv" x="{x + bw * 0.3:.1f}" y="{bot - bh - 8:.1f}" text-anchor="middle">{shown}</text>')
        o.append(f'<text class="bl" x="{x + bw * 0.3:.1f}" y="{bot + 20:.1f}" text-anchor="middle">{esc(lab)}</text>')
    o.append(f'<line class="axis" x1="{x0 + PAD_L}" y1="{bot}" x2="{x0 + w - PAD_L}" y2="{bot}"/>')
    return o


def draw_book(spec, x0, y0, w, h):
    """An order book: {"type":"book", "asks":[[price, size],...], "bids":[...]} (asks lowest first, bids highest first)."""
    asks, bids = spec["asks"][::-1], spec["bids"]
    mx = max(q for _, q in asks + bids); n = len(asks) + len(bids)
    top = y0 + 34; gap = 22; rh = (h - 34 - gap - 12) / n; mid = x0 + w / 2; bw = w / 2 - 52
    o = [f'<text class="tt" x="{mid - 46}" y="{y0 + 20}" text-anchor="end">Buyers waiting (bids)</text>', f'<text class="tt" x="{mid + 46}" y="{y0 + 20}">Sellers waiting (asks)</text>']
    for k, (p, q) in enumerate(asks + bids):
        ask = k < len(asks); y = top + k * rh + (0 if ask else gap); L_ = q / mx * bw * 0.82; x = mid + 42 if ask else mid - 42 - L_
        o.append(f'<rect class="hist {"r" if ask else "g"}" x="{x:.1f}" y="{y + 2:.1f}" width="{L_:.1f}" height="{rh - 4:.1f}"/>')
        o.append(f'<text class="k" x="{mid:.1f}" y="{y + rh / 2 + 4:.1f}" text-anchor="middle">{esc(p)}</text>')
        o.append(f'<text class="bl" x="{x + L_ + 7 if ask else x - 7:.1f}" y="{y + rh / 2 + 4:.1f}" text-anchor="{"start" if ask else "end"}">{q}</text>')
    y = top + len(asks) * rh + gap / 2
    o.append(f'<line class="ln m" x1="{x0 + 14}" y1="{y:.1f}" x2="{mid - 62:.1f}" y2="{y:.1f}" stroke-dasharray="3 5"/><line class="ln m" x1="{mid + 62:.1f}" y1="{y:.1f}" x2="{x0 + w - 14}" y2="{y:.1f}" stroke-dasharray="3 5"/><text class="bl" x="{mid:.1f}" y="{y + 4:.1f}" text-anchor="middle">price now</text>')
    return o


def draw_ticket(spec, x0, y0, w, h):
    """An order ticket: {"type":"ticket", "side":"buy", "rows":[["Price", "101.00", "Where you get in"], ...], "button":"Buy 5 at 101.00"}.
    The third part of a row is the explanation beside it (leave it empty for a ticket without labels)."""
    rows = spec["rows"]; helped = any(r[2] for r in rows); narrow = w < 500
    cw = min(w - 28, 300) if not helped else (200 if narrow else 290)
    x = x0 + 14 if helped else x0 + (w - cw) / 2
    top, buy = y0 + 14, spec.get("side", "buy") == "buy"
    o = [f'<rect class="subbg" x="{x:.1f}" y="{top}" width="{cw}" height="{h - 28}" rx="10"/>']
    hw = (cw - 30) / 2
    for k, (lab, on, c) in enumerate((("Sell", not buy, "r"), ("Buy", buy, "g"))):
        bx = x + 10 + k * (hw + 10)
        o.append(f'<rect class="{"zone " + c if on else "pbg"}" x="{bx:.1f}" y="{top + 10}" width="{hw:.1f}" height="32" rx="7"/>')
        o.append(f'<text class="{c if on else "m"}" x="{bx + hw / 2:.1f}" y="{top + 31}" text-anchor="middle">{lab}</text>')
    if helped:
        o.append(f'<text class="nt k" x="{x + cw + 16:.1f}" y="{top + 31}">Up or down?</text>')
    y1 = top + 54; rh = (h - 28 - 54 - 52) / len(rows)
    for k, (lab, val, tip) in enumerate(rows):
        y = y1 + k * rh; mid = y + rh / 2 + 4
        c = "g" if lab == "Take profit" else "r" if lab == "Stop loss" else "k"
        bw = 78 if narrow else 104
        o.append(f'<text class="bl" x="{x + 12:.1f}" y="{mid:.1f}">{esc(lab)}</text>')
        o.append(f'<rect class="pbg" x="{x + cw - bw - 10:.1f}" y="{y + 4:.1f}" width="{bw}" height="{rh - 8:.1f}" rx="6"/>')
        o.append(f'<text class="{c}" x="{x + cw - 20:.1f}" y="{mid:.1f}" text-anchor="end">{esc(val)}</text>')
        if tip:
            ws, ls = tip.split(), [""]
            for z in ws:  # wrap on phones
                if len(ls[-1]) + len(z) > (21 if narrow else 34): ls.append("")
                ls[-1] = (ls[-1] + " " + z).strip()
            for j, l in enumerate(ls):
                o.append(f'<text class="nt {c}" x="{x + cw + 16:.1f}" y="{mid + (j - (len(ls) - 1) / 2) * 17:.1f}">{esc(l)}</text>')
    by = top + h - 28 - 44
    o.append(f'<rect class="zone {"g" if buy else "r"}" x="{x + 10:.1f}" y="{by}" width="{cw - 20}" height="34" rx="8"/>')
    o.append(f'<text class="{"g" if buy else "r"}" x="{x + cw / 2:.1f}" y="{by + 22}" text-anchor="middle">{esc(spec["button"])}</text>')
    return o


def draw(spec, x0, y0, w, h):
    t = spec.get("type", "candles")
    if t == "ticket":
        return draw_ticket(spec, x0, y0, w, h)
    if t == "line":
        return draw_line(spec, x0, y0, w, h)
    if t == "book":
        return draw_book(spec, x0, y0, w, h)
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


def svg(spec, alt, w=None):
    W = w or globals()["W"]
    # Side-by-side charts are drawn as separate pictures, so phones can stack them full width and keep the text readable
    if spec.get("type") == "panels":
        ps = spec["panels"]; h = spec.get("h", H)
        return f'<div class="chp" style="--n:{len(ps)}" role="img" aria-label="{esc(alt)}">' + "".join(
            f'<svg class="chs" viewBox="0 0 {W} {h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect class="bg" width="{W}" height="{h}"/>' + "\n".join(draw(dict(pp, _panel=True), 0, 0, W, h)) + "</svg>"
            for pp in ps) + "</div>"
    h = spec.get("h", H)
    body = "\n".join(draw(spec, 0, 0, W, h))
    bg = "" if spec.get("type") == "panels" else f'<rect class="bg" width="{W}" height="{h}"/>'
    return f'<svg class="chs" viewBox="0 0 {W} {h}" role="img" aria-label="{esc(alt)}" xmlns="http://www.w3.org/2000/svg">{bg}{body}</svg>'
