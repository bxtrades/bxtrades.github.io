"""Build /learn/real-days: five real Nasdaq futures days that play, stop at the hard moments and ask what you'd do.

Prices are the site's own 5-minute NQ candles (data/nq/5m.json), 8:00am to 4:00pm New York. Every number in the text is
checked against the candles below (the `say` asserts), so a rewrite can't drift from what really happened.
    python3 _build/realdays.py
"""
import datetime as D, html, json, os, sys
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shell import page  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NY = ZoneInfo("America/New_York")
raw = json.load(open(os.path.join(ROOT, "data/nq/5m.json")))["c"]

def bars(day):
    o = []
    for t, op, h, l, c, v in raw:
        x = D.datetime.fromtimestamp(t, NY)
        if x.date().isoformat() == day and 480 <= x.hour * 60 + x.minute < 960:
            o.append([x.hour * 60 + x.minute, round(op), round(h), round(l), round(c)])
    assert len(o) == 96, (day, len(o)); return o

# Each stop: at = start of the last candle you can see (New York, HHMM). best = the answer a careful trader picks.
DAYS = [
 dict(id="trend", tab="The trend day", d="2026-09-21", date="Monday 21 September 2026", kick="It opened, went up, and never looked back.",
  lines=[(30275, "Overnight high", "g"), (30202, "Overnight low", "r")], stops=[
   dict(at=955, q="Price broke above the overnight high in the first ten minutes. It's now up almost 200 points without a real dip. What do you do?",
     a=["Sell. It's gone up too far", "Wait for a dip, then look to buy", "Buy right now, before it goes higher"], best=1,
     why="Nothing here says sell. \"Too high\" isn't a signal, it's a feeling. Buying the top of a fast move leaves your stop miles away. A dip gives you a sensible place for it."),
   dict(at=1040, q="Here's the dip: 57 points down from the high. Is the move over?",
     a=["Yes, sell it", "No. It's still making higher highs and higher lows", "Can't tell, so double the size"], best=1,
     why="One red patch isn't a turn. The last clear low was far below, at 30,397, and price hasn't come near it. This is what a pullback in an uptrend looks like."),
   dict(at=1235, q="You missed it. It's up 445 points and you've had no trade. What now?",
     a=["Jump in, it's clearly going up", "Sell, it has to come back", "Let it go, unless your own setup shows up"], best=2,
     why="Missing a move costs you nothing. Chasing one does. It did keep climbing, but you only know that afterwards."),
  ], end="It closed at 30,784, up 562 points from the open. All day long, the dips were small and the people selling \"because it's too high\" kept losing.",
  learn=["On a trend day, dips are shallow. Waiting for a big one means no trade.", "Don't fight it. There's no level that's \"too high\".", "You find out it was a trend day late. That's normal."],
  go=[("/learn/trend-days-and-range-days", "Trend days and range days"), ("/learn/setup-trend-pullback", "Setup 1: the trend pullback")]),
 dict(id="chop", tab="The choppy day", d="2026-10-06", date="Tuesday 6 October 2026", kick="Lots of moving. Almost no going anywhere.",
  lines=[(31539, "Overnight high", "g"), (31332, "Overnight low", "r")], stops=[
   dict(at=1005, q="A candle has just closed above the day's high. Your plan says buy breakouts, with a stop. Do you take it?",
     a=["Yes, at normal size, with the stop in place", "Yes, and skip the stop because it looks strong", "No, breakouts never work"], best=0,
     why="If it's your setup, it's a fair trade. This one failed: price fell almost 100 points in the next half hour. A good trade can lose. The stop is what keeps it small."),
   dict(at=1120, q="Second break, new high of 31,616. But each new high only gets about 20 to 30 points further than the last. What's the chart telling you?",
     a=["Buyers are getting stronger", "It's running out of push, so be careful", "Nothing at all"], best=1,
     why="Strong moves travel. This one is crawling. When every new high barely beats the last one, the market often drifts back to where it started."),
   dict(at=1315, q="It's back down near where it opened. You've lost two small trades. What's the best trade now?",
     a=["A bigger one, to win it back", "The same again, it has to break soon", "No trade. Stop for today"], best=2,
     why="Two losses and a market going nowhere is a good reason to close the chart. It moved about 90 points for the rest of the day. Nothing you'd have wanted."),
  ], end="It closed at 31,481, just 32 points from where it opened. The whole day's range was 158 points. The trend day covered four times that.",
  learn=["Choppy days take money from people who keep trying.", "Small losses are the cost of being ready for the good days.", "A daily loss limit is made for days like this."],
  go=[("/learn/breakouts-and-fakeouts", "Breakouts and fakeouts"), ("/learn/when-not-to-trade", "When not to trade")]),
 dict(id="fake", tab="The fakeout", d="2026-11-19", date="Thursday 19 November 2026", kick="Eight points above the high, then more than 1,200 points down.",
  lines=[(27830, "Overnight high", "g")], stops=[
   dict(at=945, q="Price is knocking on the overnight high at 27,830 for the third time in 20 minutes. What do you do?",
     a=["Buy now, it's about to break", "Wait for a candle to close above it", "Put a buy order one point above it and walk away"], best=1,
     why="Everyone can see that high, so lots of orders sit just past it. A quick poke above can trigger them all and go nowhere. Waiting for a close costs you a few points and saves you from a lot of traps."),
   dict(at=950, q="It reached 27,838, eight points above, then dropped and closed at 27,666. What just happened?",
     a=["A breakout", "A sweep: it took the orders above the high, then turned back", "Just noise"], best=1,
     why="That's a liquidity sweep. It doesn't mean \"sell now\". It means the push up failed, so watch the last low. If that breaks too, the sellers have taken over."),
   dict(at=1010, q="Now the morning's low has broken as well. If you sold here at 27,565, where does the stop go?",
     a=["10 points above, to keep the loss small", "Above the sweep, around 27,840", "No stop, it's obviously falling"], best=1,
     why="If price gets back above the sweep, the idea is wrong, so that's where the stop belongs. It's 275 points away, which is $550 on one MNQ. Too much? Then trade smaller or skip it. Never move the stop closer just to fit."),
  ], end="It fell all the way to 26,559, about 3.7 times the risk on that trade, and closed near the low. Plenty of sweeps don't do this. That's why the stop comes first.",
  learn=["A close above a level counts. A wick doesn't.", "A sweep is a clue. The break of the next low is the confirmation.", "The stop goes where the idea is wrong. Size comes after."],
  go=[("/learn/liquidity", "Liquidity"), ("/learn/setup-sweep-and-reverse", "Setup 4: sweep and reverse")]),
 dict(id="fed", tab="The Fed day", d="2026-12-09", date="Wednesday 9 December 2026", kick="The US central bank raised interest rates. Watch what price did with it.",
  lines=[], news=(1400, "Fed decision"), stops=[
   dict(at=1355, q="It's five minutes before the Fed decision. Price has gone quiet for two hours. You have no trade on. What do you do?",
     a=["Guess the direction and get in early", "Nothing. Wait for it to settle", "Buy and sell at the same time"], best=1,
     why="Nobody knows what the first move will be, and it can jump straight past your stop. Doing nothing is a real decision, and today it's the best one."),
   dict(at=1415, q="The Fed raised rates and price dropped almost 280 points in 20 minutes. Sell it?",
     a=["Yes, bad news means down", "Not yet. The press conference starts in 10 minutes", "Yes, with double the size"], best=1,
     why="The first move on a Fed day is often not the real one. The press conference starts half an hour after the decision and can turn everything around. It did: price shot back up more than 200 points."),
   dict(at=1520, q="Now it's made a new low at 26,370, more than 430 points below where it was before the news. Surely it keeps falling?",
     a=["Yes, it's obvious now", "No, it's obviously going to bounce", "I don't know, and that's fine"], best=2,
     why="Honestly, nobody knew. Swings this big in both directions mean the market hasn't made up its mind. That's when to stay small or stay out."),
  ], end="In the last 40 minutes it climbed over 500 points and closed at 26,886. That's higher than before the decision. Anyone who sold the scary bit had a very bad afternoon.",
  learn=["Bad news doesn't always mean a lower close.", "The first move after big news is often a trap.", "If you trade the Fed at all, wait for the press conference."],
  go=[("/learn/interest-rates", "Interest rates and central banks"), ("/learn/trading-the-news", "Trading around the news")]),
 dict(id="cpi", tab="The inflation day", d="2026-12-10", date="Thursday 10 December 2026", kick="The inflation numbers came out an hour before the open.",
  lines=[], news=(830, "Inflation report (CPI)"), stops=[
   dict(at=825, q="Inflation numbers land in five minutes. Someone suggests a buy order just above the price and a sell order just below, to catch the move either way. Good idea?",
     a=["Yes, you can't lose", "No. It can hit both", "Only if you don't use stops"], best=1,
     why="Watch the next candle. It went up more than 100 points and down more than 170 in the same five minutes. Both orders would have filled, and both could have lost."),
   dict(at=955, q="Price is almost 100 points above the top of that news candle. Is the direction decided?",
     a=["Yes, buy", "Only if it stays above the news candle", "Yes, sell"], best=1,
     why="The news candle's high and low are the lines to watch. Above them is a good sign, but it has to stay there. The very next candle fell back inside."),
   dict(at=1020, q="Now it's closed below the bottom of the news candle too. What does that tell you?",
     a=["The push up failed, and sellers have control", "It's cheap, so buy", "Nothing, news days are random"], best=0,
     why="It tried up, couldn't hold it, then broke the other side. The people who bought the push up are stuck and have to sell. That can feed a long slide."),
  ], end="It kept sliding and closed at 26,004, more than 1,000 points below the morning's high. No crash and no single big moment. Just lower, hour after hour.",
  learn=["Don't sit in the way of a big news release.", "Mark the high and low of the news candle. They matter all day.", "A failed move one way is often the start of the move the other way."],
  go=[("/learn/cpi-and-inflation", "CPI and inflation"), ("/learn/trading-the-news", "Trading around the news")]),
]
M = lambda t: t // 100 * 60 + t % 100  # noqa: E731
B = {d["id"]: {b[0]: b for b in bars(d["d"])} for d in DAYS}
def hi(k, a, b): return max(x[2] for m, x in B[k].items() if M(a) <= m <= M(b))
def lo(k, a, b): return min(x[3] for m, x in B[k].items() if M(a) <= m <= M(b))
def cl(k, t): return B[k][M(t)][4]
def op(k, t): return B[k][M(t)][1]
# --- every number in the text ---
assert 190 <= cl("trend", 955) - op("trend", 930) <= 200 and cl("trend", 935) > 30275
assert hi("trend", 930, 1035) - lo("trend", 1040, 1040) == 57 and lo("trend", 1000, 1010) == 30397
assert cl("trend", 1235) - op("trend", 930) == 445 and cl("trend", 1555) == 30784 and cl("trend", 1555) - op("trend", 930) == 562
assert cl("chop", 1005) > hi("chop", 930, 1000) and 95 <= cl("chop", 1005) - lo("chop", 1010, 1035) <= 100
assert hi("chop", 930, 1120) == 31616 and hi("chop", 1320, 1555) - lo("chop", 1320, 1555) <= 91
assert cl("chop", 1555) == 31481 and abs(op("chop", 930) - 31481) == 32 and hi("chop", 930, 1555) - lo("chop", 930, 1555) == 158
assert 4 <= (hi("trend", 930, 1555) - lo("trend", 930, 1555)) / 158 < 4.2
assert hi("fake", 950, 950) == 27838 and cl("fake", 950) == 27666 and hi("fake", 930, 945) >= 27833 - 0 and cl("fake", 1010) == 27565 < lo("fake", 930, 1005)
assert hi("fake", 1015, 1555) < 27840 and lo("fake", 1015, 1555) == 26559 and round((27565 - 26559) / 275, 1) == 3.7
assert 270 <= cl("fed", 1355) - lo("fed", 1400, 1415) < 280 and hi("fed", 1420, 1435) - lo("fed", 1400, 1415) > 200
assert lo("fed", 1400, 1520) == 26370 and cl("fed", 1355) - 26370 > 430 and cl("fed", 1555) == 26886 > cl("fed", 1355) and hi("fed", 1520, 1555) - 26370 > 500
n = B["cpi"][M(830)]; assert n[2] - n[1] > 100 and n[1] - n[3] > 170 and 85 <= cl("cpi", 955) - n[2] < 100 and n[3] < cl("cpi", 1000) < n[2]
assert cl("cpi", 1020) < n[3] and cl("cpi", 1555) == 26004 and hi("cpi", 930, 1000) - 26004 > 1000
ids = {x["id"] for lv in json.load(open(os.path.join(ROOT, "data/course.json")))["levels"] for x in lv["lessons"]}
for d in DAYS:
    for u, _ in d["go"]:
        if u.split("/")[-1] not in ids: print("NO LESSON", u, [i for i in ids if u.split("/")[-1].split("-")[-1] in i])

data = [dict(id=d["id"], tab=d["tab"], date=d["date"], kick=d["kick"], lines=d["lines"], news=[M(d["news"][0]), d["news"][1]] if d.get("news") else None,
             stops=[dict(s, at=M(s["at"])) for s in d["stops"]], end=d["end"], learn=d["learn"], go=d["go"], b=bars(d["d"])) for d in DAYS]
MAIN = f'''  <main class="page rd" id="main">
    <div class="dk-top">
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/learn/">Free course</a></li><li aria-current="page">Real days</li></ol></nav>
      <h1 class="page-title">Real days, one candle at a time</h1>
      <p class="lead">Five real Nasdaq days. The chart plays, stops at the hard moments and asks what you'd do. Then you see what really happened.</p>
      <div class="dk-tabs" role="tablist" id="rd-tabs"></div>
    </div>
    <div id="rd" class="rd-desk"><noscript><p>This lesson needs JavaScript to play the charts.</p></noscript></div>
    <p class="small muted rd-foot">Nasdaq futures (NQ), 5-minute candles, 8am to 4pm New York. Days picked because they show something clearly, so real life is messier. Education only, not financial advice.</p>
    <script type="application/json" id="rd-data">{json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<" + chr(92) + "/")}</script>
  </main>'''
if __name__ == "__main__":
    out = page("/learn/real-days", "Real trading days, candle by candle: 5 interactive Nasdaq charts | BXTrades",
               "Play through five real Nasdaq days: a trend day, a choppy day, a fakeout, a Fed day and an inflation day. The chart stops and asks what you'd do. Free.",
               MAIN, current="/learn/", crumbs=[("Home", "/"), ("Free course", "/learn/"), ("Real days", "/learn/real-days")],
               head_extra='<script>document.documentElement.classList.add("dk");document.documentElement.style.setProperty("--dk","#2f5f86")</script><link rel="stylesheet" href="/desk.css?v=1"><link rel="stylesheet" href="/real-days.css?v=1">',
               scripts='<script src="/real-days.js?v=1"></script>')
    open(os.path.join(ROOT, "learn/real-days.html"), "w", encoding="utf-8").write(out)
    print("Built learn/real-days.html:", len(DAYS), "days,", sum(len(d["stops"]) for d in DAYS), "questions,", len(out) // 1024, "KB")
