"""How far NQ usually moves in each half hour of the day -> data/nq-hours.json (session clock, "When it moves" tab).
Middle (median) high-to-low range of every half hour, New York time, weekdays, from the site's own 5-minute candles.
Run again after data/nq/5m.json is updated: python3 _build/nq_hours.py"""
import json, os, statistics as st
from collections import defaultdict
from datetime import datetime
from zoneinfo import ZoneInfo
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = json.load(open(os.path.join(ROOT, "data/nq/5m.json")))
NY = ZoneInfo("America/New_York")
b = defaultdict(list)
for t, o, h, l, c, *_ in raw["c"]:
    d = datetime.fromtimestamp(t, NY)
    b[(d.date(), d.hour * 2 + d.minute // 30)].append((h, l))
slot, days = defaultdict(list), set()
for (d, s), x in b.items():
    if len(x) >= 5:  # nearly every candle there, or the range is understated
        slot[s].append(max(h for h, _ in x) - min(l for _, l in x)); days.add(d)
out = {"from": str(min(days)), "to": str(max(days)), "slots": [round(st.median(slot[s]), 1) if len(slot[s]) >= 30 else None for s in range(48)]}
json.dump(out, open(os.path.join(ROOT, "data/nq-hours.json"), "w"), separators=(",", ":"))
print(out["from"], out["to"], [(f"{s//2:02d}:{s%2*30:02d}", out["slots"][s], len(slot[s])) for s in range(48)])
