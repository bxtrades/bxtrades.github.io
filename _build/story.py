"""Builds the homepage scroll-story "How a trade works" into index.html (between the story markers).
Four drawings of the same chart, each showing a bit more. As you scroll past the steps, the picture changes.
Run: python3 _build/story.py"""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from charts import gen_candles, svg  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDX = os.path.join(ROOT, "index.html")

base = {"keys": [[0, 103], [3, 101.6], [6, 100.1], [9, 102.6], [12, 100.05], [15, 102.2], [17, 99.3], [19, 100.9], [23, 102.4], [26, 101.6], [32, 104.6], [33, 104.4]],
        "n": 34, "seed": 7301, "noise": 0.28, "wick": 0.35,
        "set": {"6": [100.6, 100.8, 100.0, 100.3], "12": [100.5, 100.7, 99.98, 100.2], "17": [100.4, 100.5, 99.1, 100.1], "18": [100.1, 100.9, 99.9, 100.8]}}
full = gen_candles(base)
lo = min(c[2] for c in full) - 0.4
hi = max(c[1] for c in full) + 0.3
N = len(full)

LIQ = {"y": 100.0, "from": 4, "to": N - 1, "label": "Stops below", "c": "m"}
ENTRY = {"y": 100.8, "from": 18, "to": N - 1, "label": "Entry", "c": "k"}
STOP = {"y": 98.8, "from": 18, "to": N - 1, "label": "Stop", "c": "r"}
TARGET = {"y": 104.0, "from": 18, "to": N - 1, "label": "Target 1:2", "c": "g"}

STEPS = [
    (16, {"lines": [LIQ], "notes": [{"i": 6, "at": "low", "text": "Low", "c": "m"}, {"i": 12, "at": "low", "text": "Equal low", "c": "m"}]},
     "1", "Find where the orders are",
     "Two lows at the same price. Lots of traders put their stop losses just below them. That pile of orders is called liquidity."),
    (19, {"lines": [LIQ], "notes": [{"i": 17, "at": "low", "text": "Sweep", "c": "r"}]},
     "2", "Wait for the sweep",
     "Price pokes below the lows, triggers those stops, then snaps straight back. The trap has been sprung, and you didn't fall in it."),
    (21, {"lines": [ENTRY, STOP], "zones": [{"y1": 98.8, "y2": 100.8, "from": 18, "to": N - 1, "c": "r"}]},
     "3", "Plan the trade before you click",
     "Entry once price is back above the lows. Stop below the sweep, where the idea is clearly wrong. You know your risk before you start."),
    (N, {"lines": [ENTRY, STOP, TARGET], "zones": [{"y1": 100.8, "y2": 104.0, "from": 18, "to": N - 1, "c": "g"}],
         "notes": [{"i": 32, "at": "high", "text": "Target hit", "c": "g", "anchor": "end"}]},
     "4", "Let it work",
     "Target at twice the risk. Win this one, and you can lose the next one and still be ahead. That's the whole game: plan, risk, patience."),
]


def drawing(k, extra, w=None):
    spec = dict(candles=full[:k] + [None] * (N - k), ylim=[lo, hi], **extra)
    return svg(spec, "How a trade works", w=w)


pics_d = "".join(f'<div class="st-pic{" on" if i == 0 else ""}" data-s="{i}">{drawing(k, ex)}</div>' for i, (k, ex, *_r) in enumerate(STEPS))
pics_m = "".join(f'<div class="st-pic{" on" if i == 0 else ""}" data-s="{i}">{drawing(k, ex, w=420)}</div>' for i, (k, ex, *_r) in enumerate(STEPS))
steps = "".join(f'<li class="st-step" data-s="{i}"><span class="st-n">{n}</span><h3>{h}</h3><p>{p}</p></li>' for i, (_k, _e, n, h, p) in enumerate(STEPS))

CHART_CSS = "\n".join(ln for ln in open(os.path.join(ROOT, "pages.css"), encoding="utf-8").read().splitlines() if ln.startswith(".chs"))
block = f'''<!-- story:start (built by _build/story.py) -->
  <style>{CHART_CSS}</style>
  <section class="st" aria-labelledby="st-h">
    <p class="k">How a trade works</p>
    <h2 id="st-h">Four steps. One plan.</h2>
    <p class="lead">Scroll through a real-looking trade, the way the free course teaches it.</p>
    <div class="st-wrap">
      <div class="st-stage" aria-hidden="true"><div class="st-d">{pics_d}</div><div class="st-m">{pics_m}</div></div>
      <ol class="st-steps">{steps}</ol>
    </div>
    <div class="go"><a class="pill" href="/learn/liquidity" data-goatcounter-click="nh-story-lesson">Learn this in the course</a><a class="more" href="/replay">Practise in the replay simulator</a></div>
  </section>
<!-- story:end -->'''

s = open(IDX, encoding="utf-8").read()
if "<!-- story:start" in s:
    s = re.sub(r"<!-- story:start.*?<!-- story:end -->", block, s, flags=re.S)
else:
    anchor = "  <!-- 2. FLAGSHIP TOOL: full width -->"
    assert anchor in s
    s = s.replace(anchor, block + "\n\n" + anchor, 1)
open(IDX, "w", encoding="utf-8").write(s)
print("story written:", len(block) // 1024, "KB")
