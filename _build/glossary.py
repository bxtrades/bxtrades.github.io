"""Glossary: one list of terms that builds BOTH the /glossary page and data/glossary.json
(which powers tap-a-word definitions inside lessons and the site search).
    python3 _build/glossary.py      (then python3 _build/search_index.py)

To add a term: add a tuple to NEW in the right group:
    (id, "Term shown", "Definition (simple HTML ok)", ["words to match in lessons"], "lesson-id or None")
Existing hand-written terms (with video links) are read from glossary.html itself and kept as they are."""
import html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "glossary.html")

# Words to match in lessons for the existing terms, and their lessons
OLD_EXTRA = {
    "candlestick": (["candlestick", "candlesticks", "candle", "candles"], "candlesticks"),
    "timeframe": (["timeframe", "timeframes"], "timeframes"),
    "trend-range": (["trend", "range", "ranging"], "trends-and-ranges"),
    "support-resistance": (["support", "resistance"], "support-and-resistance"),
    "sessions": (["trading session", "trading sessions", "session"], "trading-sessions"),
    "paper-trading": (["paper trading", "paper account", "paper trade"], None),
    "liquidity": (["liquidity"], "liquidity"),
    "liquidity-sweep": (["liquidity sweep", "sweep", "swept", "stop hunt"], "liquidity"),
    "draw-on-liquidity": (["draw on liquidity"], "liquidity"),
    "bos": (["break of structure", "BOS"], "break-of-structure"),
    "fvg": (["fair value gap", "fair value gaps", "FVG", "FVGs"], "fair-value-gaps"),
    "ifvg": (["inversion FVG", "inversion fair value gap", "iFVG"], "inversion-fvg"),
    "retest": (["retest"], None),
    "smt": (["SMT divergence", "SMT"], "smt-divergence"),
    "amd": (["AMD"], "amd-daily-cycle"),
    "r": (["risk-to-reward", "risk to reward", "1R", "2R", "R multiple"], "risk-to-reward"),
    "prop-firm": (["prop firm", "prop firms", "evaluation", "eval"], "prop-firms-vs-live"),
    "drawdown": (["drawdown", "max drawdown", "trailing drawdown"], None),
    "contracts": (["MNQ", "MES", "NQ", "ES"], None),
}

# New terms, grouped. Same groups as the page; new groups are added after the existing ones.
NEW = {
    "The basics": [
        ("long-short", "Long and short", "Going <strong>long</strong> means buying because you think price will rise. Going <strong>short</strong> means selling first because you think it will fall, then buying back lower.", ["long", "short", "going long", "going short"], "order-types"),
        ("bid-ask", "Bid and ask", "The <strong>bid</strong> is the best price someone will buy at right now; the <strong>ask</strong> is the best price someone will sell at. You buy at the ask and sell at the bid.", ["bid", "ask", "bid and ask"], "pips-lots-and-spreads"),
        ("volatility", "Volatility", "How much and how fast price is moving. High volatility means big, quick swings, which means bigger wins and bigger losses for the same position size.", ["volatility", "volatile"], None),
        ("bull-bear", "Bullish and bearish", "<strong>Bullish</strong> means expecting price to go up; <strong>bearish</strong> means expecting it to go down. A bull market is a long rise, a bear market a long fall.", ["bullish", "bearish", "bull market", "bear market"], None),
        ("market-structure", "Market structure", "The pattern of highs and lows on a chart. Higher highs and higher lows is an uptrend; lower highs and lower lows is a downtrend.", ["market structure", "higher highs", "higher lows", "lower highs", "lower lows"], "trends-and-ranges"),
        ("wick", "Wick", "The thin lines above and below a candle's body. They show the highest and lowest prices reached before the candle closed.", ["wick", "wicks", "shadow"], "candlesticks"),
    ],
    "Orders and costs": [
        ("market-order", "Market order", "An order to buy or sell straight away at the best price available. Fast, but you might get a slightly worse price in a fast market.", ["market order", "market orders"], "order-types"),
        ("limit-order", "Limit order", "An order to buy or sell only at a price you choose (or better). You might get a better price, but it may never fill.", ["limit order", "limit orders"], "order-types"),
        ("stop-loss", "Stop loss", "An order that closes your trade automatically if price reaches a level you set, so a loss can't grow past what you planned.", ["stop loss", "stop losses", "stop-loss", "stops"], "stop-loss-placement"),
        ("take-profit", "Take profit", "An order that closes your trade automatically at your target price, locking in the profit.", ["take profit", "take-profit", "target"], "risk-to-reward"),
        ("spread", "Spread", "The gap between the bid and ask price. It's a cost you pay on every trade, and it widens when the market is quiet or around big news.", ["spread", "spreads"], "pips-lots-and-spreads"),
        ("pip", "Pip", "The standard small price step in forex. For most pairs it's the fourth decimal place (0.0001); for yen pairs it's the second (0.01).", ["pip", "pips"], "pips-lots-and-spreads"),
        ("lot", "Lot", "The size of a forex trade. A standard lot is 100,000 units, a mini lot 10,000 and a micro lot 1,000.", ["lot size", "micro lot", "standard lot", "mini lot"], "pips-lots-and-spreads"),
        ("slippage", "Slippage", "When your order fills at a worse price than you expected, usually in a fast market or around big news.", ["slippage"], "order-types"),
        ("leverage", "Leverage", "Trading a bigger position than the cash in your account, using money borrowed from your broker. It makes wins and losses bigger.", ["leverage", "leveraged"], "leverage"),
        ("tick", "Tick", "The smallest step a price can move. On NQ and ES a tick is 0.25 of a point, so four ticks make one point.", ["tick size", "ticks"], "how-futures-contracts-work"),
        ("rollover", "Rollover", "Moving from a futures contract that's about to end to the next one. For the Nasdaq and S&amp;P it's usually the Monday before the third Friday of March, June, September and December.", ["rollover", "rolling over"], "how-futures-contracts-work"),
        ("option", "Option", "The right, but not the duty, to buy (a call) or sell (a put) at a set price before a set date. You pay for it up front, and it loses value as time runs out.", ["options contract", "call option", "put option"], "what-are-options"),
        ("trading-bot", "Trading bot", "A program that places trades by following rules someone wrote. It can follow rules perfectly, but it can't tell when they've stopped working.", ["trading bot", "trading bots"], "trading-bots-and-ai"),
        ("cfd", "CFD", "Contract for difference: a contract that pays you the change in price without you owning the thing itself. You lose the difference if it goes against you.", ["CFD", "CFDs"], "ways-to-trade"),
        ("spread-bet", "Spread bet", "A bet of so many pounds per point on which way a price will go. Only offered in the UK and Ireland.", ["spread bet", "spread bets", "spread betting"], "ways-to-trade"),
        ("oco", "OCO order", "One cancels the other: your stop and target are linked, so when one fills the other is removed. Also called a bracket.", ["OCO"], "the-order-ticket"),
        ("short-squeeze", "Short squeeze", "A fast rise caused by lots of short sellers buying to get out at the same time, which pushes the price up even more.", ["short squeeze"], "going-short"),
        ("margin", "Margin", "The cash your broker holds as a deposit while a leveraged trade is open. If losses eat into it, you can get a margin call or be closed out.", ["margin", "margin call"], "leverage"),
    ],
    "Price action ideas": [
        ("consolidation", "Consolidation", "When price moves sideways in a tight area, taking a breather before the next move. Ranges often form during consolidation.", ["consolidation", "consolidating"], "trends-and-ranges"),
        ("breakout", "Breakout and fakeout", "A <strong>breakout</strong> is price moving through a key level with strength. A <strong>fakeout</strong> is a break that fails and snaps back, trapping traders who jumped in.", ["breakout", "breakouts", "fakeout", "fakeouts", "false breakout"], "breakouts-and-fakeouts"),
        ("choch", "Change of character (CHoCH)", "The first sign a trend might be turning: in an uptrend, price breaks below the last higher low (or the opposite in a downtrend).", ["change of character", "CHoCH"], "break-of-structure"),
        ("order-block", "Order block", "The last candle in the opposite direction before a strong move. Some traders watch it as an area price may come back to.", ["order block", "order blocks"], None),
        ("premium-discount", "Premium and discount", "Split a price range in half. The top half is <strong>premium</strong> (expensive, better for selling); the bottom half is <strong>discount</strong> (cheap, better for buying).", ["premium and discount", "premium zone", "discount zone", "equilibrium"], "premium-and-discount"),
        ("engulfing", "Engulfing candle", "A candle whose body completely covers the body of the one before it. A bullish engulfing after a fall can hint at a turn up.", ["engulfing", "bullish engulfing", "bearish engulfing"], "candlestick-patterns"),
        ("doji", "Doji", "A candle that opens and closes at almost the same price, so it has a tiny body. It shows indecision between buyers and sellers.", ["doji"], "candlestick-patterns"),
        ("chart-pattern", "Chart pattern", "A shape that price often makes before a move, like a double top, head and shoulders, triangle or flag.", ["chart pattern", "chart patterns", "double top", "head and shoulders"], "double-tops-and-head-and-shoulders"),
    ],
    "Indicators": [
        ("moving-average", "Moving average (SMA and EMA)", "The average price over the last few candles, drawn as a line. An <strong>EMA</strong> reacts faster than a simple average (<strong>SMA</strong>) because it weights recent candles more.", ["moving average", "moving averages", "EMA", "SMA"], "moving-averages"),
        ("rsi", "RSI", "Relative Strength Index: a line from 0 to 100 showing how strong recent moves have been. Above 70 is often called overbought, below 30 oversold.", ["RSI", "overbought", "oversold"], "rsi"),
        ("macd", "MACD", "An indicator built from two moving averages. When its lines cross, or its bars change direction, it hints that momentum is shifting.", ["MACD"], "macd"),
        ("bollinger", "Bollinger Bands", "Two bands drawn above and below a moving average. They widen when the market gets volatile and squeeze together when it's quiet.", ["Bollinger Bands", "Bollinger"], "bollinger-bands"),
        ("vwap", "VWAP", "Volume-weighted average price: the average price of the day, weighted by how much traded at each price. Many day traders treat it as fair value.", ["VWAP"], "volume-and-vwap"),
        ("volume", "Volume", "How much was traded in a candle. A move on big volume usually has more conviction behind it than one on small volume.", ["volume"], "volume-and-vwap"),
        ("divergence", "Divergence", "When price and an indicator disagree, like price making a higher high while RSI makes a lower high. It can warn that a move is weakening.", ["divergence"], "divergence"),
        ("fibonacci", "Fibonacci retracement", "Levels at 38.2%, 50% and 61.8% of a move, where traders watch for price to pull back to before carrying on.", ["Fibonacci", "fib", "retracement"], "fibonacci"),
        ("atr", "ATR", "Average True Range: how far price typically moves in one candle. Traders use it to place stops that aren't too tight for the market.", ["ATR", "average true range"], None),
    ],
    "News and the economy": [
        ("cpi", "CPI", "Consumer Price Index: the main US inflation number, out monthly. A surprise can move every market within seconds.", ["CPI", "inflation"], "trading-the-news"),
        ("nfp", "NFP (jobs report)", "Non-farm payrolls: how many jobs the US added last month, out on the first Friday of most months. One of the biggest market movers.", ["NFP", "jobs report", "non-farm payrolls"], "trading-the-news"),
        ("fomc", "FOMC", "The US Federal Reserve committee that sets interest rates, eight times a year. The decision and the press conference after it can swing markets hard.", ["FOMC", "Fed", "Federal Reserve", "rate decision"], "interest-rates"),
        ("interest-rates", "Interest rates", "The cost of borrowing money, set by central banks. Higher rates usually strengthen a currency and weigh on stocks; cuts tend to do the opposite.", ["interest rates", "interest rate", "rate hike", "rate cut", "central bank", "central banks"], "interest-rates"),
        ("risk-on-off", "Risk-on and risk-off", "<strong>Risk-on</strong> is when traders feel confident and buy stocks and crypto; <strong>risk-off</strong> is when they get nervous and move into safer things like the dollar, yen and gold.", ["risk-on", "risk-off"], "risk-on-risk-off"),
        ("index", "Index", "A basket of stocks tracked as one number, like the S&P 500 or Nasdaq-100. You can trade it with futures, CFDs or ETFs.", ["index", "indices", "S&P 500", "Nasdaq"], "what-you-can-trade"),
        ("futures", "Futures contract", "An agreement to buy or sell something at a set price on a future date. Traders use them to trade indices, gold and oil without owning the real thing.", ["futures", "futures contract", "contract"], "what-you-can-trade"),
        ("forex-pair", "Forex pair", "Two currencies priced against each other, like EUR/USD. The price tells you how many of the second currency one of the first is worth.", ["forex", "currency pair", "EUR/USD"], "what-you-can-trade"),
    ],
    "Risk and prop firms": [
        ("position-sizing", "Position sizing", "Choosing how big a trade to take so that, if your stop is hit, you only lose the amount you planned. The risk calculator does this for you.", ["position size", "position sizing", "size"], "position-sizing"),
        ("risk-per-trade", "Risk per trade", "How much of your account you're willing to lose on one trade, usually 0.5% to 1%. Keeping it small lets you survive losing streaks.", ["risk per trade", "1%"], "position-sizing"),
        ("win-rate", "Win rate", "The percentage of your trades that win. On its own it means little: a 40% win rate can be profitable if your winners are bigger than your losers.", ["win rate"], "risk-to-reward"),
        ("expectancy", "Expectancy", "What you make on average per trade over many trades, in R. Positive expectancy means your strategy makes money over time.", ["expectancy", "edge"], "how-to-backtest"),
        ("profit-factor", "Profit factor", "Total money won divided by total money lost. Above 1 means you're profitable; above 1.5 is solid.", ["profit factor"], "trading-journal"),
        ("daily-loss-limit", "Daily loss limit", "The most a prop firm (or your own plan) lets you lose in one day. Hit it and you stop trading until tomorrow.", ["daily loss limit", "daily loss"], "prop-firms-vs-live"),
        ("breakeven", "Breakeven stop", "Moving your stop loss to your entry price once a trade is in profit, so the worst case becomes a scratch instead of a loss.", ["breakeven", "break even"], "managing-a-trade"),
        ("trailing-stop", "Trailing stop", "A stop you move behind price as the trade goes your way, for example under each new higher low, to lock in more profit.", ["trailing stop", "trailing stops", "trail"], "managing-a-trade"),
        ("partials", "Partial profits", "Closing part of a trade at a first target and letting the rest run. It banks something on every winner but makes the best wins smaller.", ["partial profit", "partial profits", "partials", "take partials"], "managing-a-trade"),
        ("funded-account", "Funded account and payout", "Once you pass a prop firm evaluation you get a <strong>funded account</strong>. A <strong>payout</strong> is when you withdraw your share of the profits.", ["funded account", "funded", "payout", "payouts"], "prop-firms-vs-live"),
    ],
    "Habits and mindset": [
        ("trading-plan", "Trading plan", "Your written rules: what you trade, when, your setup, your risk per trade and when you stop for the day. It's what keeps emotions out.", ["trading plan", "plan"], "trading-plan"),
        ("top-down", "Top-down analysis", "Starting on a big timeframe like the daily to find the trend and key levels, then zooming into smaller timeframes to time your entry.", ["top-down analysis", "top down analysis", "top-down"], "top-down-analysis"),
        ("journal", "Trading journal", "A record of every trade with why you took it and how it went. Reviewing it is how you find what actually works for you.", ["trading journal", "journal"], "trading-journal"),
        ("backtesting", "Backtesting", "Testing a strategy on past charts to see how it would have done, before risking real money.", ["backtest", "backtesting", "backtested"], "how-to-backtest"),
        ("overtrading", "Overtrading and FOMO", "Taking too many trades, often out of FOMO (fear of missing out) or boredom. It usually turns a good strategy into a losing one.", ["overtrading", "FOMO", "fear of missing out"], "fomo-and-overtrading"),
        ("revenge-trading", "Revenge trading", "Jumping straight back in after a loss to win the money back. It usually means bigger size, worse setups and bigger losses.", ["revenge trading", "revenge trade"], "revenge-trading"),
        ("losing-streak", "Losing streak", "Several losses in a row. Even good strategies have them, which is why risk per trade has to stay small.", ["losing streak", "losing streaks"], "losing-streaks"),
    ],
}

src = open(PAGE, encoding="utf-8").read()
start = src.index('    <nav class="gl-tabs"') if '<nav class="gl-tabs"' in src else src.index('    <p class="jump small">')
end = src.index("  </main>", start)
body = src[start:end]

# Read the existing groups and terms (keeps their exact wording and video links)
groups = []  # [name, [(id, term_html, def_html)]]
for gname, dl in re.findall(r'<h2 class="gloss-group"[^>]*>(.*?)</h2>\s*<dl class="gloss">(.*?)</dl>', body, re.S):
    items = re.findall(r'<div id="([^"]+)"><dt>(.*?)</dt><dd>(.*?)</dd></div>', dl, re.S)
    groups.append([gname, items])
existing_ids = {i for _, items in groups for i, _, _ in items}

order = ["The basics", "Orders and costs", "Price action ideas", "Indicators", "News and the economy", "Risk and prop firms", "Habits and mindset"]
byname = {g[0]: g for g in groups}
meta = {}  # id -> (aliases, lesson)
for k, v in OLD_EXTRA.items():
    meta[k] = v
for gname, terms in NEW.items():
    g = byname.setdefault(gname, [gname, []])
    for tid, term, d, aliases, lesson in terms:
        if tid in existing_ids:
            meta[tid] = (aliases, lesson)
            continue
        g[1].append((tid, html.escape(term), d))
        meta[tid] = (aliases, lesson)
groups = [byname[n] for n in order if n in byname] + [g for g in groups if g[0] not in order]

LESSON_TITLES = {l[0]: l[1] for l in json.load(open(os.path.join(ROOT, "data/lessons.json"), encoding="utf-8"))}

def strip_lesson_link(d):
    return re.sub(r'\s*<a class="term-(lesson|page)"[^>]*>.*?</a>', "", d)   # term-page links are re-added by _build/seo.py

out_groups, data = [], []
for gname, items in groups:
    rows = []
    for tid, term, d in sorted(items, key=lambda x: re.sub("<[^>]+>", "", x[1]).lower()):
        aliases, lesson = meta.get(tid, ([re.sub("<[^>]+>", "", html.unescape(term))], None))
        d = strip_lesson_link(d)
        if lesson and lesson in LESSON_TITLES:
            d = d + f' <a class="term-lesson" href="/learn/{lesson}">Lesson: {html.escape(LESSON_TITLES[lesson])} ›</a>'
        rows.append(f'      <div id="{tid}"><dt>{term}</dt><dd>{d}</dd></div>')
        plain = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", strip_lesson_link(re.sub(r'<a class="term-vid".*?</a>', "", d))))).strip()
        data.append({"id": tid, "t": html.unescape(re.sub("<[^>]+>", "", term)), "d": plain, "m": aliases, "l": lesson})
    gid = re.sub("[^a-z]+", "-", gname.lower()).strip("-")
    out_groups.append((gid, gname, len(rows), f'    <h2 class="gloss-group" id="g-{gid}">{gname}</h2>\n    <dl class="gloss">\n' + "\n".join(rows) + "\n    </dl>"))

# One group per "page": tabs at the top, Previous / Next at the bottom (site-extras.js shows one group at a time)
tabs = '    <nav class="gl-tabs" aria-label="Glossary pages">' + "".join(
    f'<a href="#g-{gid}" data-g="{gid}">{name}<span>{n}</span></a>' for gid, name, n, _ in out_groups) + "</nav>\n"
secs = []
for i, (gid, name, n, block) in enumerate(out_groups):
    prev = out_groups[i - 1] if i else None
    nxt = out_groups[i + 1] if i + 1 < len(out_groups) else None
    pager = '    <nav class="gl-pager" aria-label="More glossary pages">' + \
        (f'<a class="gl-prev" href="#g-{prev[0]}">‹ {prev[1]}</a>' if prev else "<span></span>") + \
        (f'<a class="gl-next" href="#g-{nxt[0]}">{nxt[1]} ›</a>' if nxt else "<span></span>") + "</nav>"
    page_no = f'    <p class="gl-page">Page {i + 1} of {len(out_groups)}</p>'
    secs.append(f'    <section class="gl-grp" data-g="{gid}">\n{block}\n{page_no}\n{pager}\n    </section>')
new_body = tabs + "\n".join(secs) + "\n"
src = src[:start] + new_body + src[end:]
n = len(data)
src = re.sub(r'(<p class="lead">)[^<]*(</p>)', r"\g<1>" + f"{n} trading terms in plain English, from candles to prop firm rules. Where I've made a video on it, there's a link, and every term links to its lesson." + r"\g<2>", src, count=1)
open(PAGE, "w", encoding="utf-8").write(src)
json.dump(data, open(os.path.join(ROOT, "data/glossary.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(n, "terms;", sum(1 for d in data if d["l"]), "linked to lessons")
