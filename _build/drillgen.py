"""Drill generators: each one builds a chart and works out the correct answer from the chart's own data,
so the answer can't drift from what's drawn. Used to write extra practice drills into data/course.json."""
import random, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import charts


def walk(rng, n, start, keys_extra=None, noise=0.5, wick=0.5, seed=1, **kw):
    spec = {"keys": keys_extra, "n": n, "seed": seed, "noise": noise, "wick": wick}
    spec.update(kw)
    return spec


def cs_of(spec):
    return charts.gen_candles(spec)


# ---------- candle shapes ----------
def long_wick(seed, top=True):
    r = random.Random(seed)
    n = 14
    k = r.randint(5, 9)
    up = r.random() < .5
    keys = [[0, 100], [k, 100 + (6 if up else -6) * r.uniform(.8, 1.2)], [n - 1, 100 + r.uniform(-4, 4)]]
    spec = {"keys": keys, "n": n, "seed": seed, "noise": .6, "wick": .5}
    cs = cs_of(spec)
    o, h, l, c = cs[k]
    body_hi, body_lo = max(o, c), min(o, c)
    if top:
        spec["set"] = {str(k): [o, body_hi + 6, body_lo - .3, c]}
    else:
        spec["set"] = {str(k): [o, body_hi + .3, body_lo - 6, c]}
    return {"type": "candle", "answer": [k], "chart": spec,
            "task": "Click the candle with the longest " + ("top" if top else "bottom") + " wick.",
            "hint": "Look for the longest thin line " + ("above" if top else "below") + " a body.",
            "explain": ("Sellers pushed price back down from up there." if top else "Buyers pushed price back up from down there.")}


def biggest_candle(seed):
    r = random.Random(seed)
    n = 18; k = r.randint(8, 13); d = r.choice([1, -1])
    keys = [[0, 100], [k - 1, 100 + r.uniform(-1, 1)], [k, 100 + d * 7], [n - 1, 100 + d * 8]]
    spec = {"keys": keys, "n": n, "seed": seed, "noise": .4, "wick": .4}
    cs = cs_of(spec); o = cs[k][0]; c = cs[k][3]
    spec["set"] = {str(k): [o, max(o, c) + .4, min(o, c) - .4, c]}
    return {"type": "candle", "answer": [k], "chart": spec, "task": "Big news came out during one of these candles. Click it.",
            "hint": "News makes lots of people act at once. Find the candle much bigger than the rest.",
            "explain": "Hours of small candles, then one huge one: that's what a big news release usually looks like."}


# ---------- trends ----------
def swing_trend(seed, up=True, ask="hl"):
    r = random.Random(seed)
    pts, p, i = [], 100, 0
    pts.append([0, p])
    # the last leg moves away from the swing we ask about, so that swing is clearly finished
    legs = (7 if ask == "hl" else 8) if up else (8 if ask == "hl" else 7)
    for leg in range(legs):
        i += r.randint(3, 4)
        big, small = r.uniform(5, 8), r.uniform(3, 5)
        if up:
            p += big if leg % 2 == 0 else -small
        else:
            p += -big if leg % 2 == 0 else small
        pts.append([i, round(p, 2)])
    n = i + 1
    spec = {"keys": pts, "n": n, "seed": seed, "noise": .3, "wick": .3}
    cs = cs_of(spec)
    # swing points are at keys 1..; uptrend: odd keys are highs, even keys (>0) are lows
    lows = [k for j, (k, _) in enumerate(pts) if j > 0 and (j % 2 == 0) == up]
    highs = [k for j, (k, _) in enumerate(pts) if j > 0 and (j % 2 == 1) == up]
    if ask == "hl":
        k = lows[-1] if lows[-1] < n - 1 else lows[-2]
        return {"type": "candle", "answer": [k - 1, k, k + 1], "chart": spec,
                "task": ("This is an uptrend. Click the most recent higher low." if up else "This is a downtrend. Click the most recent lower low."),
                "hint": "Swing lows are the dips. Find the last clear one on the right.", "explain": "That's the last swing low. The trend is healthy while price stays above it." if up else "That's the latest lower low in the downtrend."}
    k = highs[-1] if highs[-1] < n - 1 else highs[-2]
    return {"type": "candle", "answer": [k - 1, k, k + 1], "chart": spec,
            "task": ("This is an uptrend. Click the most recent higher high." if up else "This is a downtrend. Click the most recent lower high."),
            "hint": "Swing highs are the peaks. Find the last clear one.", "explain": "That's the most recent swing high." if up else "That's the latest lower high. If price breaks above it, the downtrend is in trouble."}


def trend_choice(seed):
    r = random.Random(seed); kind = ["up", "down", "range"][seed % 3]
    if kind == "range":
        keys = [[0, 105], [3, 110], [7, 100], [11, 110], [15, 100.5], [19, 109.5], [22, 104]]
    else:
        s = 1 if kind == "up" else -1
        keys = [[0, 100], [4, 100 + 8 * s], [7, 100 + 4 * s], [11, 100 + 14 * s], [14, 100 + 9 * s], [18, 100 + 20 * s], [22, 100 + 17 * s]]
    spec = {"keys": keys, "n": 23, "seed": seed, "noise": .4, "wick": .4}
    opts = ["Uptrend", "Downtrend", "Range"]
    return {"type": "choice", "answer": ["up", "down", "range"].index(kind), "options": opts, "chart": spec,
            "task": "Is this market trending up, trending down, or ranging?", "hint": "Compare the peaks and dips from left to right.",
            "explain": {"up": "Higher highs and higher lows: an uptrend.", "down": "Lower highs and lower lows: a downtrend.", "range": "The same top and bottom over and over: a range."}[kind]}


# ---------- levels ----------
def level_click(seed, kind="support"):
    r = random.Random(seed)
    L = 100 if kind == "support" else 110
    other = 110 if kind == "support" else 100
    touches = [4, 11, 18]
    keys = [[0, (other + L) / 2]]
    for t in touches:
        keys += [[t - 3, other + r.uniform(-1, 1)], [t, L + (0.6 if kind == "support" else -0.6)]]
    keys += [[22, (other + L) / 2]]
    spec = {"keys": keys, "n": 23, "seed": seed, "noise": .4, "wick": .3}
    cs = cs_of(spec)
    for t in touches:
        o, h, l, c = cs[t]
        if kind == "support":
            cs[t] = [o, h, L - r.uniform(0, .3), c]
        else:
            cs[t] = [o, L + r.uniform(0, .3), l, c]
        spec.setdefault("set", {})[str(t)] = cs[t]
    lo, hi = (L - 1.4, L + 1.3) if kind == "support" else (L - 1.3, L + 1.4)
    return {"type": "level", "answer": [lo, hi], "chart": spec,
            "task": "Click on the chart where the " + kind + " level is.",
            "hint": ("Where has price bounced up from more than once?" if kind == "support" else "Where has price turned down from more than once?"),
            "explain": ("Price bounced from the same area three times. That's support." if kind == "support" else "Price turned down from the same area three times. That's resistance."),
            "_reveal_y": L}


def with_reveal_level(d, label, c):
    y = d.pop("_reveal_y")
    d["chart"]["reveal"] = {"zones": [{"y1": y - .7, "y2": y + .7, "c": c, "label": label}]}
    return d


# ---------- liquidity ----------
def sweep(seed, side="low"):
    r = random.Random(seed)
    L = 100 if side == "low" else 110
    mid = 105
    t1, t2, k = 4, 11, r.randint(16, 18)
    keys = [[0, mid + (2 if side == "low" else -2)], [t1, L + (.8 if side == "low" else -.8)], [t1 + 3, mid], [t2, L + (.8 if side == "low" else -.8)],
            [k - 2, mid + (-1 if side == "low" else 1)], [k, L + (1.4 if side == "low" else -1.4)], [k + 6, mid + (5 if side == "low" else -5)]]
    spec = {"keys": keys, "n": k + 7, "seed": seed, "noise": .4, "wick": .3}
    cs = cs_of(spec)
    st = {}
    for t in (t1, t2):
        o, h, l, c = cs[t]
        st[str(t)] = [o, h, L, c] if side == "low" else [o, L, l, c]
    o, h, l, c = cs[k]
    st[str(k)] = [o, h, L - 2.2, c] if side == "low" else [o, L + 2.2, l, c]
    spec["set"] = st
    spec["lines"] = [{"y": L, "from": t1, "to": k, "label": "Equal " + ("lows" if side == "low" else "highs"), "c": "k"}]
    spec["reveal"] = {"notes": [{"i": k, "at": side, "text": "Sweep", "c": "r" if side == "low" else "r", "dy": 8, "arrow": False}]}
    return {"type": "candle", "answer": [k], "chart": spec,
            "task": "Click the candle that swept the stop losses " + ("below the equal lows." if side == "low" else "above the equal highs."),
            "hint": "Look for a wick that pokes past the line, then closes back on the other side.",
            "explain": "It poked past the equal " + ("lows" if side == "low" else "highs") + ", triggered the stops there, and turned around."}


# ---------- structure ----------
def bos(seed, up=True):
    r = random.Random(seed)
    s = 1 if up else -1
    hi_k, k = 5, r.randint(11, 13)
    H = 100 + 8 * s
    keys = [[0, 100], [hi_k, H - .5 * s], [hi_k + 3, 100 + 4 * s], [k - 1, H - 1.2 * s], [k, H + 1.6 * s], [k + 5, H + 6 * s]]
    spec = {"keys": keys, "n": k + 6, "seed": seed, "noise": .35, "wick": .35}
    cs = cs_of(spec)
    o, h, l, c = cs[hi_k]
    spec["set"] = {str(hi_k): ([o, H, l, c] if up else [o, h, H, c])}
    cs = cs_of(spec)
    first = [i for i in range(hi_k + 1, len(cs)) if (cs[i][3] > H if up else cs[i][3] < H)][0]
    spec["lines"] = [{"y": H, "from": hi_k, "to": k + 5, "label": "Last " + ("high" if up else "low"), "c": "k"}]
    spec["reveal"] = {"notes": [{"i": first, "at": "high" if up else "low", "text": "BOS", "c": "g" if up else "r", "dy": 14}]}
    return {"type": "candle", "answer": [first], "chart": spec,
            "task": "Click the first candle that closes " + ("above the last high." if up else "below the last low."),
            "hint": "Wicks don't count. You need the body to finish past the dashed line.",
            "explain": "That candle closed past the level: a break of structure."}


# ---------- fair value gaps ----------
def fvg(seed, up=True, ask="candle"):
    r = random.Random(seed)
    s = 1 if up else -1
    k = r.randint(6, 9)
    base = 100
    keys = [[0, base - 3 * s], [k - 1, base], [k, base + 7 * s], [k + 1, base + 8 * s], [k + 6, base + 5 * s], [k + 10, base + 12 * s]]
    spec = {"keys": keys, "n": k + 11, "seed": seed, "noise": .35, "wick": .35}
    cs = cs_of(spec)
    a = cs[k - 1]; m = cs[k]; b = cs[k + 1]
    if up:
        a = [a[0], base + .3, a[2], base]; m = [base, base + 7.3, base - .2, base + 7]; b = [base + 7, base + 8.4, base + 3.4, base + 8]
        g1, g2 = base + .3, base + 3.4
    else:
        a = [a[0], a[1], base - .3, base]; m = [base, base + .2, base - 7.3, base - 7]; b = [base - 7, base - 3.4, base - 8.4, base - 8]
        g1, g2 = base - 3.4, base - .3
    spec["set"] = {str(k - 1): a, str(k): m, str(k + 1): b}
    spec["reveal"] = {"zones": [{"y1": g1, "y2": g2, "from": k - 1, "to": k + 10, "c": "hi", "label": "Gap", "lx": k + 3}]}
    if ask == "candle":
        return {"type": "candle", "answer": [k], "chart": spec, "task": "Click the big middle candle that left a fair value gap.",
                "hint": "Find the fastest candle, then check the wicks either side don't overlap.", "explain": "That fast candle left a gap between the candles either side of it."}
    return {"type": "level", "answer": [g1 - .2, g2 + .2], "chart": spec, "task": "Click inside the fair value gap.",
            "hint": "Find the big candle, then the space between the wick of the candle before it and the candle after it.",
            "explain": "The gap sits between candle 1's wick and candle 3's wick. Price often comes back to fill it."}


# ---------- risk ----------
def rr_target(seed, ratio=2, up=True):
    r = random.Random(seed)
    s = 1 if up else -1
    E = 100; risk = r.choice([1.5, 2, 2.5])
    S = E - risk * s; T = E + ratio * risk * s
    keys = [[0, E - 3 * s], [6, E + 1.5 * s], [10, E - .8 * s], [11, E], [20, E + 1.2 * s]]
    spec = {"keys": keys, "n": 21, "seed": seed, "noise": .3, "wick": .3, "ylim": sorted([S - .5 * s, T + .8 * s]),
            "lines": [{"y": E, "from": 11, "to": 20, "label": "Entry", "c": "k"}, {"y": S, "from": 11, "to": 20, "label": "Stop", "c": "r"}],
            "reveal": {"lines": [{"y": T, "from": 11, "to": 20, "label": f"Target 1:{ratio}", "c": "g"}]}}
    tol = risk * .35
    return {"type": "level", "answer": [T - tol, T + tol], "chart": spec,
            "task": f"You're {'buying' if up else 'selling'} at the black line with your stop at the red line. Click where a 1:{ratio} target would go.",
            "hint": f"Measure entry to stop, then go {ratio} times that distance the other way.",
            "explain": f"The stop is {risk:g} away, so a 1:{ratio} target is {ratio * risk:g} away on the other side."}


def stop_level(seed, up=True):
    r = random.Random(seed)
    s = 1 if up else -1
    k = r.randint(7, 9)
    sweep_p = 100 - 2 * s
    keys = [[0, 106 * (1 if up else 0) + (94 if not up else 0)], [k - 1, 100], [k, 99.4 if up else 100.6], [k + 1, 102 if up else 98], [k + 2, 103 if up else 97]]
    keys = [[0, 106 if up else 94], [k - 1, 100], [k, 99.4 if up else 100.6], [k + 1, 102 if up else 98], [k + 2, 103 if up else 97]]
    spec = {"keys": keys, "n": k + 3, "pad": 6, "seed": seed, "noise": .4, "wick": .4}
    cs = cs_of(spec)
    o, h, l, c = cs[k]
    spec["set"] = {str(k): ([o, h, sweep_p, c] if up else [o, sweep_p, l, c])}
    E = 103 if up else 97
    lo, hi = (sweep_p - 1.6, sweep_p - .05) if up else (sweep_p + .05, sweep_p + 1.6)
    spec["ylim"] = [sweep_p - 2.5, 106] if up else [94, sweep_p + 2.5]
    spec["lines"] = [{"y": E, "from": k + 2, "to": k + 8, "label": "Entry", "c": "k"}]
    spec["notes"] = [{"i": k, "at": "low" if up else "high", "text": "Sweep", "c": "k", "dx": -40, "dy": 8}]
    spec["reveal"] = {"lines": [{"y": sweep_p - .6 * s, "from": k + 2, "to": k + 8, "label": "Stop", "c": "r"}]}
    return {"type": "level", "answer": [lo, hi], "chart": spec,
            "task": f"You're {'buying' if up else 'selling'} at the black line after a sweep. Click a sensible place for your stop.",
            "hint": "Your idea is wrong if price goes back past the sweep. Go a little beyond it.", "explain": "Just past the sweep, with a small buffer."}


def limit_order(seed, buy=True):
    r = random.Random(seed)
    L = 101.5 if buy else 108.5
    keys = [[0, 108 if buy else 101.5], [4, L], [8, 108 if buy else 101.5], [12, L + (.4 if buy else -.4)], [14, 105]]
    spec = {"keys": keys, "n": 15, "pad": 8, "seed": seed, "noise": .4, "wick": .4,
            "lines": [{"y": 105, "from": 14, "to": 22, "label": "Price now", "c": "m", "dash": False}],
            "reveal": {"lines": [{"y": L, "from": 14, "to": 22, "label": "Buy limit" if buy else "Sell limit", "c": "g" if buy else "r"}]}}
    return {"type": "level", "answer": [L - 1.2, L + 1.2], "chart": spec,
            "task": ("You only want to buy if price dips back to support. Click where your buy limit goes." if buy else "You only want to sell if price rallies back to resistance. Click where your sell limit goes."),
            "hint": ("A buy limit sits below the price, at support." if buy else "A sell limit sits above the price, at resistance."),
            "explain": ("Your buy limit sits at support, where price bounced before." if buy else "Your sell limit sits at resistance, where price turned down before.")}


# ---------- zones ----------
def premium(seed, ask="discount"):
    lo_, hi_ = 100, 120
    keys = [[0, 104], [3, 100.6], [14, 119.6], [20, 113]]
    spec = {"keys": keys, "n": 21, "seed": seed, "noise": .5, "wick": .5, "set": {"3": [101, 101.4, 100, 100.6], "14": [119, 120, 118.6, 119.6]},
            "lines": [{"y": 120, "from": 3, "to": 20, "label": "Swing high", "c": "k"}, {"y": 100, "from": 3, "to": 20, "label": "Swing low", "c": "k"}],
            "reveal": {"zones": [{"y1": 100, "y2": 110, "from": 3, "to": 20, "c": "g", "label": "Discount"}, {"y1": 110, "y2": 120, "from": 3, "to": 20, "c": "r", "label": "Premium"}]}}
    if ask == "discount":
        return {"type": "level", "answer": [100.3, 109.7], "chart": spec, "task": "Click anywhere in the discount zone.", "hint": "Discount is below the halfway point of the move.",
                "explain": "Anything below 110, the 50% level, is discount: the cheap half for buyers."}
    return {"type": "level", "answer": [110.3, 119.7], "chart": spec, "task": "Click anywhere in the premium zone.", "hint": "Premium is above the halfway point of the move.",
            "explain": "Anything above 110, the 50% level, is premium: the expensive half."}


def fib_level(seed, pct=61.8):
    p = pct / 100
    v = 120 - 20 * p
    spec = premium(seed)["chart"]
    spec = dict(spec); spec["reveal"] = {"lines": [{"y": v, "from": 3, "to": 20, "label": f"{pct:g}%", "c": "g"}]}
    return {"type": "level", "answer": [v - .7, v + .7], "chart": spec, "task": f"Click where the {pct:g}% retracement level is.",
            "hint": f"{pct:g}% of the 20-point move is {20 * p:.1f}. Count down from the high.", "explain": f"120 − {20 * p:.2f} = {v:.2f}."}


# ---------- patterns ----------
def engulf(seed, bull=True):
    r = random.Random(seed)
    n = 18; k = r.randint(9, 12)
    s = 1 if bull else -1
    keys = [[0, 100 + 9 * s], [k - 1, 100 + .8 * s], [k, 100 + 3 * s], [n - 1, 100 + 8 * s]]
    spec = {"keys": keys, "n": n, "seed": seed, "noise": .35, "wick": .35}
    cs = cs_of(spec)
    o1 = cs[k - 1][0]
    if bull:
        a = [o1, o1 + .2, 100.2, 100.6]; b = [100.4, 103.5, 100, 103.2]
    else:
        a = [o1, 99.8, o1 - .2, 99.4]; b = [99.6, 100, 96.5, 96.8]
    spec["set"] = {str(k - 1): a, str(k): b}
    spec["lines"] = [{"y": 100 if bull else 100, "label": "Support" if bull else "Resistance", "c": "g" if bull else "r"}]
    return {"type": "candle", "answer": [k], "chart": spec, "task": f"Click the {'bullish' if bull else 'bearish'} engulfing candle.",
            "hint": f"Find a big {'green' if bull else 'red'} candle whose body swallows the candle before it.", "explain": f"Its body completely covers the previous candle's body, at {'support' if bull else 'resistance'}."}


def neckline(seed, top=True):
    s = 1 if top else -1
    keys = [[0, 100], [6, 100 + 9.6 * s], [10, 100 + 4.2 * s], [15, 100 + 9.4 * s], [18, 100 + 5 * s], [19, 100 + 3.2 * s], [24, 100 - 2 * s]]
    spec = {"keys": keys, "n": 25, "seed": seed, "noise": .35, "wick": .35}
    cs = cs_of(spec)
    N = 100 + 3.8 * s
    o, h, l, c = cs[10]
    spec["set"] = {str(10): ([o, h, N, c] if top else [o, N, l, c])}
    o, h, l, c = cs[19]
    spec["set"]["19"] = [100 + 5 * s, max(100 + 5 * s, 100 + 3.2 * s) + .2, min(100 + 5 * s, 100 + 3.2 * s) - .2, 100 + 3.2 * s]
    cs = cs_of(spec)
    first = [i for i in range(11, 25) if (cs[i][3] < N if top else cs[i][3] > N)][0]
    spec["lines"] = [{"y": N, "from": 6, "to": 24, "label": "Neckline", "c": "k"}]
    spec["reveal"] = {"notes": [{"i": first, "at": "low" if top else "high", "text": "Neckline break", "c": "r" if top else "g", "dx": -100, "dy": 50}]}
    return {"type": "candle", "answer": [first], "chart": spec,
            "task": f"Click the first candle that closes {'below' if top else 'above'} the neckline, completing the double {'top' if top else 'bottom'}.",
            "hint": "Bodies, not wicks.", "explain": "That candle closed through the neckline, so the pattern is complete."}


def fakeout(seed, high=True):
    s = 1 if high else -1
    L = 100 + 10 * s
    k = 14
    keys = [[0, 100 + 2 * s], [3, L - .6 * s], [6, 100 + 4 * s], [9, L - .6 * s], [12, 100 + 6 * s], [13, L - 1.4 * s], [k, L - .8 * s], [20, 100 + 1 * s]]
    spec = {"keys": keys, "n": 21, "seed": seed, "noise": .35, "wick": .3}
    cs = cs_of(spec)
    st = {}
    for t in (3, 9):
        o, h, l, c = cs[t]; st[str(t)] = [o, L, l, c] if high else [o, h, L, c]
    o, h, l, c = cs[k]
    st[str(k)] = [o, L + 2 * s, l, c] if high else [o, h, L + 2 * s, c]
    spec["set"] = st
    spec["lines"] = [{"y": L, "from": 3, "to": 20, "label": "Resistance" if high else "Support", "c": "k"}]
    spec["reveal"] = {"notes": [{"i": k, "at": "high" if high else "low", "text": "Fakeout", "c": "r", "dy": 12}]}
    return {"type": "candle", "answer": [k], "chart": spec, "task": f"Click the fakeout: the candle that pokes {'above resistance' if high else 'below support'} but closes back {'below' if high else 'above'} it.",
            "hint": "A long wick through the line, with the body still on the other side.", "explain": "It went through the level, trapped the breakout traders, and closed back inside."}


def trendline_touch(seed):
    r = random.Random(seed)
    slope = r.uniform(.35, .55)
    a_i, b_i, t_i = 8, 16, 24
    base = 103
    lowv = lambda i: base + slope * (i - a_i)
    keys = [[0, 100], [5, lowv(5) + 4.5], [a_i, lowv(a_i) + .6], [13, lowv(13) + 6], [b_i, lowv(b_i) + .6], [21, lowv(21) + 6.5], [t_i, lowv(t_i) + .6], [29, lowv(29) + 6]]
    spec = {"keys": keys, "n": 30, "seed": seed, "noise": .35, "wick": .3}
    cs = cs_of(spec)
    st = {}
    for t in (a_i, b_i, t_i):
        o, h, l, c = cs[t]; st[str(t)] = [o, h, lowv(t), c]
    spec["set"] = st
    spec["tlines"] = [{"a": {"i": a_i, "at": "low"}, "b": {"i": b_i, "at": "low"}, "ext": 29, "c": "g", "label": "Trend line"}]
    spec["reveal"] = {"notes": [{"i": t_i, "at": "low", "text": "Touch 3", "c": "g"}]}
    return {"type": "candle", "answer": [t_i - 1, t_i, t_i + 1], "chart": spec, "task": "Click where price touches the trend line for the third time.",
            "hint": "Follow the line to the right.", "explain": "Price came back to the line and bounced: the third touch."}


# ---------- indicators ----------
def ma_cross(seed, down=True):
    r = random.Random(seed)
    s = -1 if down else 1
    keys = [[0, 100], [25, 100 - 18 * s], [32, 100 - 13 * s], [40, 100 - 20 * s], [59, 100 - 2 * s]]
    spec = {"keys": keys, "n": 60, "seed": seed, "noise": .6, "wick": .6, "overlays": [{"type": "sma", "len": 20, "c": "h", "label": "20 MA"}]}
    cs = cs_of(spec); cl = [c[3] for c in cs]; sm = charts.sma(cl, 20)
    first = [i for i in range(41, 60) if (cl[i] < sm[i] if down else cl[i] > sm[i])][0]
    spec["reveal"] = {"notes": [{"i": first, "at": "low" if down else "high", "text": "First close " + ("below" if down else "above"), "c": "r" if down else "g", "dy": 40}]}
    return {"type": "candle", "answer": [first], "chart": spec, "task": f"Click the first candle that closes {'below' if down else 'above'} the 20 MA after the last peak.",
            "hint": "Follow price as it turns. Find the first body that finishes on the other side of the yellow line.",
            "explain": "That close through the moving average was the first sign the trend was turning."}


def rsi_first(seed, over=True):
    s = 1 if over else -1
    keys = [[0, 100], [8, 101], [14, 99.5], [20, 100.5], [30, 100 + 14 * s], [37, 100 + 9 * s], [46, 100 - 2 * s], [55, 100 + 3 * s]]
    spec = {"keys": keys, "n": 56, "seed": seed, "noise": .6, "wick": .5, "sub": {"type": "rsi"}}
    cs = cs_of(spec); rv = charts.rsi([c[3] for c in cs])
    first = [i for i, v in enumerate(rv) if v is not None and (v > 70 if over else v < 30)][0]
    spec["reveal"] = {"vlines": [{"i": first, "label": "RSI " + ("above 70" if over else "below 30"), "c": "r" if over else "g"}]}
    return {"type": "candle", "answer": [first - 1, first, first + 1], "chart": spec,
            "task": f"Click the candle where RSI first goes {'above 70 (overbought)' if over else 'below 30 (oversold)'}.",
            "hint": "Look at the RSI panel underneath, find where the line first crosses the dashed level, then click the candle above it.",
            "explain": "That's where the move first got stretched. It's a warning, not a signal on its own."}


def bb_squeeze(seed):
    keys = [[0, 100], [8, 107], [16, 100.5], [24, 104], [30, 102.6], [38, 103.2], [42, 102.8], [43, 104], [50, 111], [59, 109]]
    spec = {"keys": keys, "n": 60, "seed": seed, "noise": .3, "wick": .3, "overlays": [{"type": "bb", "c": "m"}]}
    cs = cs_of(spec); cl = [c[3] for c in cs]
    mid, up, lo = charts.bands(cl)
    widths = [(u - l) if u is not None else 1e9 for u, l in zip(up, lo)]
    k = min(range(len(widths)), key=lambda i: widths[i])
    spec["reveal"] = {"vlines": [{"i": k, "label": "Tightest squeeze"}]}
    return {"type": "candle", "answer": [k - 2, k - 1, k, k + 1, k + 2], "chart": spec, "task": "Click where the Bollinger Bands are squeezed tightest.",
            "hint": "Find where the top and bottom bands come closest together.", "explain": "The tightest squeeze often comes just before a big move, as it did here."}


def macd_cross(seed):
    keys = [[0, 112], [34, 100], [48, 116], [59, 109]]
    spec = {"keys": keys, "n": 60, "seed": seed, "noise": .5, "wick": .5, "sub": {"type": "macd"}}
    cs = cs_of(spec); cl = [c[3] for c in cs]
    ef, es = charts.ema(cl, 12), charts.ema(cl, 26)
    m = [None if i < 25 else a - b for i, (a, b) in enumerate(zip(ef, es))]
    sg = charts.ema(m, 9); sg = [None if (v is None or i < 33) else v for i, v in enumerate(sg)]
    ups = [i for i in range(1, 60) if None not in (m[i], sg[i], m[i - 1], sg[i - 1]) and m[i] > sg[i] and m[i - 1] <= sg[i - 1]]
    if not ups:
        return None
    k = ups[0]
    spec["reveal"] = {"vlines": [{"i": k, "label": "Cross up", "c": "g"}]}
    return {"type": "candle", "answer": [k - 1, k, k + 1], "chart": spec, "task": "Click the candle where the MACD line crosses up through its signal line.",
            "hint": "In the bottom panel, find where the black line moves above the yellow line.", "explain": "That cross up was the shift in momentum, near the start of the rally."}


def divergence_click(seed):
    spec = {"keys": [[0, 100], [16, 114], [22, 108], [34, 115.2], [42, 108], [49, 104]], "n": 50, "seed": 1, "noise": .5, "wick": .5, "sub": {"type": "rsi"}}
    cs = cs_of(spec)
    h2 = max(range(30, 38), key=lambda i: cs[i][1])
    spec["reveal"] = {"path": [{"pts": [{"i": max(range(14, 20), key=lambda i: cs[i][1]), "at": "high"}, {"i": h2, "at": "high"}], "c": "g"}], "notes": [{"i": h2, "at": "high", "text": "Higher high, weaker RSI", "c": "r", "dy": 14}]}
    return {"type": "candle", "answer": [h2 - 1, h2, h2 + 1], "chart": spec, "task": "Click the price high that shows bearish divergence with RSI.",
            "hint": "Find the second peak: higher on the price chart, but lower on the RSI panel.", "explain": "Price made a higher high, but RSI made a lower high. Momentum was fading."}


# ---------- sessions / AMD / inversion ----------
def session_sweep(seed, side="low"):
    hi_ = side == "high"
    base = {"keys": [[0, 101], [3, 102], [6, 100], [8, 101], [9, 98.9 if not hi_ else 103.1], [12, 101.5 if not hi_ else 100.5], [14, 101], [18, 107.5 if not hi_ else 94.5], [23, 107.6 if not hi_ else 94.6]],
            "n": 24, "seed": seed, "noise": .3, "wick": .3}
    base["set"] = {"3": [101.6, 102.5, 101.4, 102], "6": [100.6, 100.8, 99.6, 100], "9": ([100.6, 100.9, 98.6, 99] if not hi_ else [101.6, 103.4, 101.4, 103])}
    base["band_top"] = True
    base["bands"] = [{"from": 0, "to": 7, "label": "Asia", "c": "m"}, {"from": 8, "to": 13, "label": "London", "c": "hi"}, {"from": 14, "to": 20, "label": "New York", "c": "g"}]
    base["lines"] = [{"y": 102.5, "label": "Asia high", "c": "m"}, {"y": 99.6, "label": "Asia low", "c": "m"}]
    base["reveal"] = {"notes": [{"i": 9, "at": side, "text": "Sweep of the Asia " + side, "c": "r", "dx": 60}]}
    return {"type": "candle", "answer": [9], "chart": base, "task": f"Click the candle where London swept the Asia {side}.",
            "hint": f"In the London part of the chart, find the candle that pokes {'above the Asia high' if hi_ else 'below the Asia low'}.",
            "explain": "Early London grabbed the stops beyond the Asia range, then price reversed."}


def inversion(seed, bull=True):
    s = 1 if bull else -1
    k = 14
    b = lambda v: 100 + (v - 100) * s
    keys = [[0, b(112)], [3, b(110.6)], [4, b(109.4)], [5, b(103.4)], [6, b(102.6)], [10, b(101)], [13, b(108.6)], [k, b(110.4)], [17, b(111.6)]]
    spec = {"keys": keys, "n": 18, "seed": seed, "noise": .4, "wick": .4}
    sets = {"4": [110.6, 111, 109, 109.4], "5": [109.4, 109.6, 103, 103.4], "6": [103.4, 105.8, 102, 102.6], "13": [107.4, 109.4, 107, 108.6], "14": [108.6, 110.8, 108.2, 110.4]}
    conv = {}
    for kk, (o, h, l, c) in sets.items():
        o, h, l, c = b(o), b(h), b(l), b(c)
        conv[kk] = [o, max(h, l), min(h, l), c]
    spec["set"] = conv
    spec["zones"] = [{"y1": b(105.8), "y2": b(109), "from": 4, "to": 17, "c": "hi", "label": "Bearish gap" if bull else "Bullish gap", "lx": 7}]
    spec["reveal"] = {"notes": [{"i": k, "at": "high" if bull else "low", "text": "Inversion", "c": "g" if bull else "r", "dy": 14}]}
    return {"type": "candle", "answer": [k], "chart": spec, "task": f"Click the first candle that closes {'above' if bull else 'below'} the gap, turning it into an inversion.",
            "hint": "A wick doesn't count. Find the first body that finishes beyond the yellow zone.", "explain": "That close through the gap flipped its role."}


def amd(seed, up=True):
    s = 1 if up else -1
    b = lambda v: 100 + (v - 100) * s
    keys = [[0, b(101)], [3, b(102)], [6, b(100.4)], [8, b(101.2)], [10, b(98.6)], [11, b(99.4)], [13, b(101.8)], [19, b(109)], [23, b(108.6)]]
    spec = {"keys": keys, "n": 24, "seed": seed, "noise": .3, "wick": .3}
    sets = {"3": [101.6, 102.4, 101.3, 102], "6": [100.9, 101.1, 100.2, 100.4], "10": [100.4, 100.6, 98.2, 98.6]}
    spec["set"] = {k: [b(o), max(b(h), b(l)), min(b(h), b(l)), b(c)] for k, (o, h, l, c) in sets.items()}
    spec["lines"] = [{"y": b(102.4), "from": 0, "to": 12, "c": "m"}, {"y": b(100.2), "from": 0, "to": 12, "c": "m"}]
    spec["reveal"] = {"notes": [{"i": 10, "at": "low" if up else "high", "text": "Manipulation", "c": "r", "dx": 30}]}
    return {"type": "candle", "answer": [10], "chart": spec, "task": f"Click the manipulation candle: the fake move {'below' if up else 'above'} the range.",
            "hint": "Find the candle that pokes furthest outside the range, just before the real move the other way.", "explain": "That fake move swept the stops, then the real move went the other way."}


def patient_entry(seed):
    keys = [[0, 100], [5, 106], [8, 103.2], [9, 103], [10, 104], [16, 112], [17, 112.4], [21, 108]]
    spec = {"keys": keys, "n": 22, "seed": seed, "noise": .3, "wick": .3}
    cs = cs_of(spec)
    k = min(range(6, 11), key=lambda i: cs[i][2])
    spec["reveal"] = {"notes": [{"i": k, "at": "low", "text": "Patient entry: the pullback", "c": "g"}, {"i": 17, "at": "high", "text": "FOMO entry", "c": "r"}]}
    return {"type": "candle", "answer": [k - 1, k, k + 1], "chart": spec, "task": "A trader wants to buy this uptrend. Click where a patient trader would buy: on a pullback, not at the top.",
            "hint": "Look for the dip before the big push, not the peak.", "explain": "Buying the pullback gives a better price and a tighter stop. Buying near the top is the FOMO entry."}


def flag_breakout(seed):
    keys = [[0, 100], [6, 112], [7, 111.2], [9, 109.8], [10, 110.6], [12, 109], [13, 109.8], [15, 108.6], [16, 112.4], [22, 120]]
    spec = {"keys": keys, "n": 23, "seed": seed, "noise": .25, "wick": .3}
    cs = cs_of(spec)
    top = max(cs[i][1] for i in range(7, 16))
    first = [i for i in range(16, 23) if cs[i][3] > top][0]
    spec["lines"] = [{"y": top, "from": 7, "to": 22, "label": "Flag high", "c": "k"}]
    spec["reveal"] = {"notes": [{"i": first, "at": "high", "text": "Breakout", "c": "g", "dy": 14}]}
    return {"type": "candle", "answer": [first], "chart": spec, "task": "Click the candle that breaks out of the flag: the first close above the flag's high.",
            "hint": "Find the first body that finishes above the dashed line.", "explain": "That close above the flag confirmed the pause was over."}
