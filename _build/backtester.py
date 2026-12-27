"""Builds /backtester (the strategy backtester page).

  python3 _build/backtester.py

The engine is /engine/backtest.js, the page logic /backtester.js, the styles /backtester.css.
Candles live in /data/nq/5m.json and /data/nq/1h.json (15m is built from 5m in the browser).
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = {"css": 1, "js": 2, "engine": 1}

TPL = [("orb", "Opening range breakout"), ("pdhl", "Yesterday's high/low sweep"), ("onhl", "Overnight high/low sweep"),
       ("fvg", "Fair value gap retest"), ("ema", "EMA crossover"), ("rsi", "RSI bounce"), ("brk", "20-candle breakout")]


def sel(name, opts, label, cls=""):
    o = "".join(f'<option value="{v}">{t}</option>' for v, t in opts)
    return f'<label class="bt-f {cls}"><span>{label}</span><select name="{name}">{o}</select></label>'


def inp(name, label, typ="number", extra="", cls="", attrs=""):
    return f'<label class="bt-f {cls}"{attrs}><span>{label}</span><input name="{name}" type="{typ}" {extra}></label>'


form = f'''
      <form class="bt-form" onsubmit="return false" aria-label="Strategy rules">
        <fieldset class="bt-blk">
          <legend><i>1</i>Market</legend>
          <div class="bt-row">
            {sel("tf", [("5m", "5 minute (~3 months)"), ("15m", "15 minute (~3 months)"), ("1h", "1 hour (~2.5 years)")], "Timeframe")}
            {sel("contract", [("NQ", "NQ ($20 a point)"), ("MNQ", "MNQ ($2 a point)")], "Contract")}
          </div>
        </fieldset>
        <fieldset class="bt-blk">
          <legend><i>2</i>Entry</legend>
          {sel("etype", [("orb", "Opening range breakout"), ("sweep", "Liquidity sweep"), ("fvg", "Fair value gap retest"), ("ema", "EMA crossover"), ("rsi", "RSI bounce"), ("breakout", "N-candle breakout")], "Trade when")}
          <div class="bt-row">
            {inp("orb_mins", "Range length (minutes)", extra='min="5" max="120" step="5"', attrs=' data-for="orb"')}
            {sel("sweep_level", [("pdhl", "Yesterday's high and low"), ("onhl", "Overnight high and low")], "Level swept", cls="bt-wide").replace('<label class="bt-f bt-wide">', '<label class="bt-f bt-wide" data-for="sweep">')}
            {inp("ema_fast", "Fast EMA", extra='min="2" max="200"', attrs=' data-for="ema"')}
            {inp("ema_slow", "Slow EMA", extra='min="3" max="400"', attrs=' data-for="ema"')}
            {inp("rsi_len", "RSI length", extra='min="2" max="50"', attrs=' data-for="rsi"')}
            {inp("rsi_lo", "Buy back above", extra='min="1" max="50"', attrs=' data-for="rsi"')}
            {inp("rsi_hi", "Sell back below", extra='min="50" max="99"', attrs=' data-for="rsi"')}
            {inp("fvg_min", "Smallest gap (points)", extra='min="0" max="200" step="0.25"', attrs=' data-for="fvg"')}
            {inp("brk_bars", "Candles to look back", extra='min="2" max="200"', attrs=' data-for="breakout"')}
          </div>
          <p class="bt-note" id="bt-orb-note" hidden>The opening range needs 5m or 15m candles. 1h candles start on the hour, so there's no 9:30 range to mark.</p>
          <div class="bt-seg" role="group" aria-label="Direction"><button type="button" data-dir="both" aria-pressed="true">Both ways</button><button type="button" data-dir="long" aria-pressed="false">Longs only</button><button type="button" data-dir="short" aria-pressed="false">Shorts only</button></div>
        </fieldset>
        <fieldset class="bt-blk">
          <legend><i>3</i>When</legend>
          <div class="bt-row">
            {inp("w_from", "Trade from (New York)", "time", 'step="300"')}<small class="bt-uk" data-uk="w_from"></small>
            {inp("w_to", "Until (New York)", "time", 'step="300"')}<small class="bt-uk" data-uk="w_to"></small>
          </div>
          <div class="bt-days" role="group" aria-label="Days">{"".join(f'<button type="button" data-day="{i}" aria-pressed="true">{d}</button>' for i, d in [(1, "Mon"), (2, "Tue"), (3, "Wed"), (4, "Thu"), (5, "Fri")])}</div>
          <div class="bt-row">
            {inp("max_day", "Max trades a day (0 = no limit)", extra='min="0" max="20"')}
            <label class="bt-f bt-chk"><input type="checkbox" name="exit_on"><span>Close everything at a set time</span></label>
            <span data-x>{inp("exit_at", "Close at (New York)", "time", 'step="300"')}<small class="bt-uk" data-uk="exit_at"></small></span>
          </div>
        </fieldset>
        <fieldset class="bt-blk">
          <legend><i>4</i>Stop and target</legend>
          <div class="bt-row">
            {sel("stype", [("structure", "At the setup's own level"), ("points", "A fixed number of points"), ("atr", "A multiple of ATR")], "Stop loss", cls="bt-wide")}
            {inp("s_pts", "Points", extra='min="1" max="1000" step="0.25"', attrs=' data-s="pts"')}
            {inp("s_atr", "× ATR(14)", extra='min="0.25" max="10" step="0.25"', attrs=' data-s="atr"')}
          </div>
          <p class="bt-note">Setup's own level here means <span id="bt-struct">the other side of the opening range</span>, plus one tick.</p>
          <div class="bt-row">
            {sel("ttype", [("r", "A multiple of the risk (R)"), ("points", "A fixed number of points"), ("none", "No target (stop or time only)")], "Take profit", cls="bt-wide")}
            {inp("t_r", "R", extra='min="0.25" max="20" step="0.25"', attrs=' data-t="r"')}
            {inp("t_pts", "Points", extra='min="1" max="2000" step="0.25"', attrs=' data-t="pts"')}
          </div>
          <div class="bt-row">{inp("be", "Move stop to breakeven at (R, 0 = off)", extra='min="0" max="10" step="0.25"', cls="bt-wide")}</div>
        </fieldset>
        <details class="bt-blk bt-more">
          <summary><i>5</i>Filters and costs</summary>
          <div class="bt-row">
            {sel("trend", [("0", "Off"), ("50", "With the 50 EMA"), ("100", "With the 100 EMA"), ("200", "With the 200 EMA")], "Trend filter")}
            {inp("max_stop", "Skip if stop is bigger than (points)", extra='min="0" step="0.25" placeholder="no limit"')}
          </div>
          <div class="bt-row">
            {inp("slip", "Slippage (ticks each way)", extra='min="0" max="20"')}
            {inp("comm", "Commission ($ round trip)", extra='min="0" max="50" step="0.1"')}
          </div>
        </details>
      </form>'''

main = f'''  <main class="page bt-page" id="bt">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li aria-current="page">Strategy backtester</li></ol></nav>
    <p class="kicker">Free tool · real NQ futures data</p>
    <h1 class="page-title">Strategy <span class="hl">backtester</span></h1>
    <p class="lead">Build a strategy from simple blocks and see how it would have done on real Nasdaq futures candles. Every trade is shown on the chart, so you can check it.</p>
    <div class="bt-tpls"><p class="mega-h">Start from a template</p><div class="bt-chips">{"".join(f'<button type="button" class="bt-chip" data-tpl="{k}" aria-pressed="{"true" if k == "orb" else "false"}">{n}</button>' for k, n in TPL)}</div><p class="bt-tpl-note" id="bt-tpl-note">Mark the high and low of the first 15 minutes after the New York open. Trade the first close outside it.</p>
      <div id="bt-saved" hidden><p class="mega-h">Your saved strategies</p><ul class="bt-saved" id="bt-saved-list"></ul></div></div>
    <div class="bt-grid">
      <aside class="bt-side">{form}
      </aside>
      <section class="bt-res" aria-live="polite" aria-label="Results">
        <div class="bt-card bt-head">
          <p class="bt-k">Your strategy</p>
          <p class="bt-sum" id="bt-sum"></p>
          <p class="bt-status mono" id="bt-status">Loading…</p>
          <div class="bt-acts"><button type="button" class="btn primary" id="bt-save">Save strategy</button><button type="button" class="btn" id="bt-share">Copy share link</button></div>
        </div>
        <div class="bt-verdict" id="bt-verdict"></div>
        <div class="bt-kpis" id="bt-kpis"></div>
        <div class="bt-card"><h2>Equity curve <small>in R, trade by trade</small></h2><canvas id="bt-eq" class="bt-cv" role="img" aria-label="Running total of results in R after each trade"></canvas><p class="bt-extra" id="bt-extra"></p></div>
        <div class="bt-card bt-tc"><h2 id="bt-tc-h">Trade on the chart</h2><p class="bt-tc-why" id="bt-tc-why"></p><canvas id="bt-tc" class="bt-cv" role="img" aria-label="The selected trade on the chart with entry, stop and target"></canvas><p class="bt-small">Tap any trade in the list to see it here.</p></div>
        <div class="bt-split">
          <div class="bt-card"><h2>By day</h2><div id="bt-byday" class="bt-bars"></div></div>
          <div class="bt-card"><h2>Longs vs shorts</h2><div id="bt-bydir" class="bt-bars"></div></div>
        </div>
        <div class="bt-card"><h2>By entry time <small>half-hours, New York time (hover for UK)</small></h2><div id="bt-byhour" class="bt-bars"></div></div>
        <div class="bt-card"><h2>By month</h2><div id="bt-bymonth" class="bt-bars"></div></div>
        <div class="bt-card"><h2>Every trade <small id="bt-tcount"></small></h2>
          <div class="bt-tw"><table id="bt-trades" class="bt-table"><thead><tr><th>Date</th><th>Time (NY)</th><th>Side</th><th>Entry</th><th>Exit</th><th>Why it closed</th><th>Result</th></tr></thead><tbody></tbody></table></div>
          <button type="button" class="btn" id="bt-more" hidden>Show more</button>
        </div>
        <details class="bt-card bt-how"><summary>How the test works</summary>
          <ul>
            <li><b>Real candles.</b> NQ front-month futures from a free public feed: about 3 months of 5-minute candles and about 2.5 years of 1-hour candles. Some early days have gaps; trades never run across a gap.</li>
            <li><b>No peeking.</b> Signals are checked when a candle closes, and the trade fills at the next candle's open.</li>
            <li><b>Worst case.</b> If the stop and the target are both inside the same candle, we count it as a loss.</li>
            <li><b>Costs included.</b> Slippage and commission come off every trade (set them under Filters and costs).</li>
            <li><b>Results in R.</b> 1R is what you risked on that trade, so +2R means you made twice your risk. That treats every trade as the same size. The dollar figure is different: it trades 1 contract every time, so trades with wider stops count for more, and it can disagree with the R total.</li>
            <li><b>One trade at a time,</b> and times are New York time (the exchange's clock), with UK time shown next to them.</li>
          </ul>
          <p>A backtest shows what happened, not what will happen. Use it to rule ideas out, then practise the ones that survive in the <a href="/replay">replay simulator</a> before risking money.</p>
        </details>
        <p class="bt-disc small muted">Education only, not financial advice. Past results don't guarantee future results. Trading futures carries a high risk of loss.</p>
      </section>
    </div>
    <button type="button" class="bt-mini" id="bt-mini" aria-label="Jump to the results"></button>
  </main>'''

open(os.path.join(ROOT, "backtester.html"), "w", encoding="utf-8").write(page(
    "/backtester", "Free NQ strategy backtester on real data | BXTrades",
    "Build a trading strategy from simple blocks and backtest it on real Nasdaq futures (NQ) candles. Opening range breakouts, liquidity sweeps, fair value gaps, EMA and RSI. Free, no sign-up.",
    main, current="/tools", crumbs=[("Home", "/"), ("Tools", "/tools"), ("Strategy backtester", "/backtester")],
    head_extra=f'<link rel="stylesheet" href="/pro.css?v=5"><link rel="stylesheet" href="/backtester.css?v={V["css"]}">',
    scripts=f'<script src="/engine/backtest.js?v={V["engine"]}"></script><script src="/pro-ink.js?v=1"></script><script src="/backtester-pro.js?v=2"></script><script src="/backtester.js?v={V["js"]}"></script>'))
print("Built backtester.html")
