/* BXTrades strategy backtester engine. window.BXBacktest (browser) or require() (Node).
 *
 * run(candles, rules, tfSeconds) -> { trades, stats, days }
 * candles: [[unixSeconds, open, high, low, close, volume], ...] sorted by time.
 *
 * How it stays honest:
 * - Signals are checked when a candle CLOSES. The trade fills at the NEXT candle's open, plus slippage.
 * - If a stop and a target are both inside the same candle, we assume the stop was hit first.
 * - One trade at a time. Commission and slippage come off every trade.
 * - A gap in the data (more than 3 hours with no candles) closes any open trade at the last price, marked "data gap".
 * Times in the rules are New York time (the exchange's clock), so the 9:30 open is always 9:30.
 */
(function (root) {
  "use strict";

  var TICK = 0.25;
  var PT_VALUE = { NQ: 20, MNQ: 2 };

  // ---------- New York clock ----------
  // US daylight saving: second Sunday in March 2am to first Sunday in November 2am (local).
  function nthSunday(y, m, n) { var d = new Date(Date.UTC(y, m, 1)); var first = (7 - d.getUTCDay()) % 7; return 1 + first + 7 * (n - 1); }
  var dstCache = {};
  function nyOffsetHours(t) {
    var d = new Date(t * 1000), y = d.getUTCFullYear(), c = dstCache[y];
    if (!c) {
      // DST starts 2am EST = 07:00 UTC, ends 2am EDT = 06:00 UTC
      c = dstCache[y] = [Date.UTC(y, 2, nthSunday(y, 2, 2), 7) / 1000, Date.UTC(y, 10, nthSunday(y, 10, 1), 6) / 1000];
    }
    return t >= c[0] && t < c[1] ? -4 : -5;
  }
  function nyParts(t) {
    var d = new Date((t + nyOffsetHours(t) * 3600) * 1000);
    var dow = d.getUTCDay();
    return { date: d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()), mins: d.getUTCHours() * 60 + d.getUTCMinutes(), dow: dow, hour: d.getUTCHours(), month: d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) };
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function hm(s) { if (!s) return null; var p = String(s).split(":"); return (+p[0]) * 60 + (+p[1] || 0); }

  // ---------- helpers ----------
  function aggregate(c, sec) {
    var out = [], cur = null;
    for (var i = 0; i < c.length; i++) {
      var b = c[i], k = b[0] - (b[0] % sec);
      if (!cur || cur[0] !== k) { cur = [k, b[1], b[2], b[3], b[4], b[5] || 0]; out.push(cur); }
      else { if (b[2] > cur[2]) cur[2] = b[2]; if (b[3] < cur[3]) cur[3] = b[3]; cur[4] = b[4]; cur[5] += b[5] || 0; }
    }
    return out;
  }
  function ema(vals, len) {
    var out = new Array(vals.length), k = 2 / (len + 1), e = null;
    for (var i = 0; i < vals.length; i++) { e = e == null ? vals[i] : vals[i] * k + e * (1 - k); out[i] = i >= len - 1 ? e : null; }
    return out;
  }
  function rsi(vals, len) {
    var out = new Array(vals.length), g = 0, l = 0;
    for (var i = 1; i < vals.length; i++) {
      var ch = vals[i] - vals[i - 1], up = Math.max(ch, 0), dn = Math.max(-ch, 0);
      if (i <= len) { g += up; l += dn; if (i === len) { g /= len; l /= len; out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l); } }
      else { g = (g * (len - 1) + up) / len; l = (l * (len - 1) + dn) / len; out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l); }
    }
    return out;
  }
  function atr(c, len) {
    var out = new Array(c.length), a = null;
    for (var i = 0; i < c.length; i++) {
      var tr = i ? Math.max(c[i][2] - c[i][3], Math.abs(c[i][2] - c[i - 1][4]), Math.abs(c[i][3] - c[i - 1][4])) : c[i][2] - c[i][3];
      a = a == null ? tr : (a * (len - 1) + tr) / len; out[i] = i >= len - 1 ? a : null;
    }
    return out;
  }
  function roundTick(p) { return Math.round(p / TICK) * TICK; }

  var DEFAULTS = {
    dir: "both",
    entry: { type: "orb", mins: 15, level: "pdhl", fast: 9, slow: 21, len: 14, lo: 30, hi: 70, minPts: 5, bars: 20 },
    window: { from: "09:30", to: "11:30" },
    exitAt: "15:55",
    filters: { trend: 0, days: [1, 2, 3, 4, 5], maxPerDay: 1, maxStopPts: 0, minStopPts: 0 },
    stop: { type: "structure", v: 20, mult: 1.5 },
    target: { type: "r", v: 2 },
    be: 0,
    costs: { slipTicks: 1, comm: 4 },
    contract: "NQ"
  };
  function withDefaults(r) {
    r = r || {};
    var o = JSON.parse(JSON.stringify(DEFAULTS));
    ["dir", "exitAt", "be", "contract"].forEach(function (k) { if (r[k] !== undefined) o[k] = r[k]; });
    ["entry", "window", "filters", "stop", "target", "costs"].forEach(function (k) { if (r[k]) for (var j in r[k]) o[k][j] = r[k][j]; });
    return o;
  }

  // ---------- the run ----------
  function run(candles, rulesIn, tfSec) {
    var R = withDefaults(rulesIn), c = candles, n = c.length;
    var closes = c.map(function (b) { return b[4]; });
    var P = c.map(function (b) { return nyParts(b[0]); });
    var e = R.entry, f = R.filters;
    var emaF = e.type === "ema" ? ema(closes, +e.fast || 9) : null, emaS = e.type === "ema" ? ema(closes, +e.slow || 21) : null;
    var rs = e.type === "rsi" ? rsi(closes, +e.len || 14) : null;
    var trendE = f.trend ? ema(closes, +f.trend) : null;
    var at = R.stop.type === "atr" ? atr(c, 14) : null;
    var wFrom = hm(R.window.from), wTo = hm(R.window.to), xAt = hm(R.exitAt);
    if (wFrom == null) wFrom = 0; if (wTo == null) wTo = 24 * 60;
    var ptv = PT_VALUE[R.contract] || 20, slip = (+R.costs.slipTicks || 0) * TICK, commPts = (+R.costs.comm || 0) / ptv;
    var days = f.days && f.days.length ? f.days : [0, 1, 2, 3, 4, 5, 6];
    var gapSec = 3 * 3600;

    // Per-day levels: previous NY regular session high/low, overnight (18:00 to 9:30) high/low, opening range
    var rth = {}, on = {}, prevDate = null, dayOrder = [];
    for (var i = 0; i < n; i++) {
      var p = P[i];
      if (p.mins >= 570 && p.mins < 960) {
        var x = rth[p.date] || (rth[p.date] = { h: -Infinity, l: Infinity });
        if (c[i][2] > x.h) x.h = c[i][2]; if (c[i][3] < x.l) x.l = c[i][3];
      }
      // overnight belongs to the next morning: 18:00 onwards counts for tomorrow, before 9:30 counts for today
      var onKey = p.mins >= 1080 ? nextDate(p.date) : (p.mins < 570 ? p.date : null);
      if (onKey) { var y = on[onKey] || (on[onKey] = { h: -Infinity, l: Infinity }); if (c[i][2] > y.h) y.h = c[i][2]; if (c[i][3] < y.l) y.l = c[i][3]; }
      if (p.date !== prevDate) { dayOrder.push(p.date); prevDate = p.date; }
    }
    var prevRth = {}, last = null;
    dayOrder.forEach(function (d) { prevRth[d] = last; if (rth[d]) last = rth[d]; });

    var trades = [], pos = null, pending = null, perDay = {}, orb = {}, fvgUp = null, fvgDn = null, sweptToday = {};

    function openTrade(i, dir, stopRef, why) {
      var entry = c[i][1] + dir * slip, risk;
      var stop;
      if (R.stop.type === "points") stop = entry - dir * (+R.stop.v || 20);
      else if (R.stop.type === "atr") { var a = at[i - 1] || at[i]; if (!a) return; stop = entry - dir * a * (+R.stop.mult || 1.5); }
      else stop = stopRef - dir * TICK;
      stop = roundTick(stop);
      risk = (entry - stop) * dir;
      if (!(risk > 0)) return;
      if (+f.maxStopPts && risk > +f.maxStopPts) return;
      if (+f.minStopPts && risk < +f.minStopPts) return;
      var target = null;
      if (R.target.type === "r") target = roundTick(entry + dir * risk * (+R.target.v || 2));
      else if (R.target.type === "points") target = roundTick(entry + dir * (+R.target.v || 40));
      pos = { i: i, t: c[i][0], dir: dir, entry: entry, stop: stop, stop0: stop, target: target, risk: risk, why: why, mfe: 0, mae: 0, date: P[i].date };
      perDay[P[i].date] = (perDay[P[i].date] || 0) + 1;
    }
    function closeTrade(i, price, reason, t) {
      var px = price - pos.dir * slip;
      var pts = (px - pos.entry) * pos.dir - commPts;
      pos.exit = px; pos.exitI = i; pos.exitT = t != null ? t : c[i][0]; pos.reason = reason;
      pos.pts = pts; pos.r = pts / pos.risk; pos.usd = pts * ptv;
      pos.mfeR = pos.mfe / pos.risk; pos.maeR = pos.mae / pos.risk;
      trades.push(pos); pos = null;
    }

    for (i = 1; i < n; i++) {
      var b = c[i], pp = P[i];
      // a gap in the data closes the trade at the last known price
      if (pos && b[0] - c[i - 1][0] > gapSec) { closeTrade(i - 1, c[i - 1][4], "data gap"); }
      if (b[0] - c[i - 1][0] > gapSec) pending = null;
      // fill a signal from the previous candle at this candle's open
      if (pending && !pos) { openTrade(i, pending.dir, pending.stopRef, pending.why); }
      pending = null;
      // manage the open trade through this candle
      if (pos) {
        if (xAt != null && (pp.date !== pos.date || pp.mins >= xAt) && i > pos.i) { closeTrade(i, b[1], "time exit"); }
        else {
          var d = pos.dir, hiFav = d > 0 ? b[2] - pos.entry : pos.entry - b[3], loAdv = d > 0 ? pos.entry - b[3] : b[2] - pos.entry;
          var hitStop = d > 0 ? b[3] <= pos.stop : b[2] >= pos.stop;
          var hitTgt = pos.target != null && (d > 0 ? b[2] >= pos.target : b[3] <= pos.target);
          if (hitStop) {
            // gapped through the stop: fill at the open, otherwise at the stop
            var sp = d > 0 ? Math.min(b[1], pos.stop) : Math.max(b[1], pos.stop);
            if (loAdv > pos.mae) pos.mae = loAdv;
            closeTrade(i, sp, pos.stop === pos.stop0 ? "stop" : "breakeven");
          } else if (hitTgt) {
            var tp = d > 0 ? Math.max(b[1], pos.target) : Math.min(b[1], pos.target);
            if (hiFav > pos.mfe) pos.mfe = hiFav;
            closeTrade(i, tp, "target");
          } else {
            if (hiFav > pos.mfe) pos.mfe = hiFav; if (loAdv > pos.mae) pos.mae = loAdv;
            if (+R.be && pos.stop === pos.stop0 && pos.mfe >= pos.risk * +R.be) pos.stop = roundTick(pos.entry + d * (commPts + 2 * slip));
          }
        }
      }

      // ---- look for a new signal on this candle's close ----
      var inWin = pp.mins >= wFrom && pp.mins < wTo && days.indexOf(pp.dow) >= 0;
      // keep the opening range and gaps up to date even outside the window
      if (e.type === "orb") {
        var oStart = wFrom, oEnd = wFrom + (+e.mins || 15), o = orb[pp.date] || (orb[pp.date] = { h: -Infinity, l: Infinity, done: false, fired: false });
        var barEnd = pp.mins + tfSec / 60;
        if (pp.mins >= oStart && barEnd <= oEnd) { if (b[2] > o.h) o.h = b[2]; if (b[3] < o.l) o.l = b[3]; if (barEnd === oEnd) o.done = true; }
      }
      if (e.type === "fvg" && i >= 2) {
        var a2 = c[i - 2], minG = +e.minPts || 0;
        if (b[3] > a2[2] && b[3] - a2[2] >= minG) fvgUp = { top: b[3], bot: a2[2], at: i };
        if (b[2] < a2[3] && a2[3] - b[2] >= minG) fvgDn = { top: a2[3], bot: b[2], at: i };
      }
      if (pos || !inWin) continue;
      if (f.maxPerDay && (perDay[pp.date] || 0) >= +f.maxPerDay) continue;
      var sig = null;
      if (e.type === "orb") {
        o = orb[pp.date];
        if (o && o.done && !o.fired && pp.mins >= wFrom + (+e.mins || 15)) {
          if (b[4] > o.h) sig = { dir: 1, stopRef: o.l, why: "Closed above the " + e.mins + "-min opening range" };
          else if (b[4] < o.l) sig = { dir: -1, stopRef: o.h, why: "Closed below the " + e.mins + "-min opening range" };
          if (sig) o.fired = true;
        }
      } else if (e.type === "sweep") {
        var lv = e.level === "onhl" ? on[pp.date] : prevRth[pp.date];
        var st = sweptToday[pp.date] || (sweptToday[pp.date] = {});
        if (lv && isFinite(lv.h)) {
          var nm = e.level === "onhl" ? "overnight" : "yesterday's";
          if (!st.h && b[2] > lv.h && b[4] < lv.h) { sig = { dir: -1, stopRef: b[2], why: "Swept " + nm + " high and closed back below" }; st.h = 1; }
          else if (!st.l && b[3] < lv.l && b[4] > lv.l) { sig = { dir: 1, stopRef: b[3], why: "Swept " + nm + " low and closed back above" }; st.l = 1; }
        }
      } else if (e.type === "ema") {
        if (emaF[i] != null && emaS[i] != null && emaF[i - 1] != null && emaS[i - 1] != null) {
          if (emaF[i - 1] <= emaS[i - 1] && emaF[i] > emaS[i]) sig = { dir: 1, stopRef: lowest(c, i, 5), why: e.fast + " EMA crossed above the " + e.slow + " EMA" };
          else if (emaF[i - 1] >= emaS[i - 1] && emaF[i] < emaS[i]) sig = { dir: -1, stopRef: highest(c, i, 5), why: e.fast + " EMA crossed below the " + e.slow + " EMA" };
        }
      } else if (e.type === "rsi") {
        if (rs[i] != null && rs[i - 1] != null) {
          if (rs[i - 1] < +e.lo && rs[i] >= +e.lo) sig = { dir: 1, stopRef: lowest(c, i, 5), why: "RSI came back up through " + e.lo };
          else if (rs[i - 1] > +e.hi && rs[i] <= +e.hi) sig = { dir: -1, stopRef: highest(c, i, 5), why: "RSI came back down through " + e.hi };
        }
      } else if (e.type === "fvg") {
        var maxAge = 24;
        if (fvgUp && fvgUp.at < i && i - fvgUp.at <= maxAge && b[3] <= fvgUp.top && b[4] > fvgUp.bot) { sig = { dir: 1, stopRef: fvgUp.bot, why: "Price came back into a bullish gap and held" }; fvgUp = null; }
        else if (fvgDn && fvgDn.at < i && i - fvgDn.at <= maxAge && b[2] >= fvgDn.bot && b[4] < fvgDn.top) { sig = { dir: -1, stopRef: fvgDn.top, why: "Price came back into a bearish gap and held" }; fvgDn = null; }
        if (fvgUp && b[4] < fvgUp.bot) fvgUp = null; if (fvgDn && b[4] > fvgDn.top) fvgDn = null;
      } else if (e.type === "breakout") {
        var N = +e.bars || 20;
        if (i > N) {
          var hh = highest(c, i - 1, N), ll = lowest(c, i - 1, N);
          if (b[4] > hh) sig = { dir: 1, stopRef: b[3], why: "Closed above the last " + N + " candles' high" };
          else if (b[4] < ll) sig = { dir: -1, stopRef: b[2], why: "Closed below the last " + N + " candles' low" };
        }
      }
      if (!sig) continue;
      if (R.dir === "long" && sig.dir < 0) continue;
      if (R.dir === "short" && sig.dir > 0) continue;
      if (trendE && (trendE[i] == null || (sig.dir > 0 ? b[4] <= trendE[i] : b[4] >= trendE[i]))) continue;
      pending = sig;
    }
    // A trade still open when the data runs out has no result yet, so it is left out of the stats
    var open = pos ? { t: pos.t, dir: pos.dir, entry: pos.entry, stop: pos.stop, target: pos.target, why: pos.why } : null;
    trades.forEach(function (t) { t.entryP = nyParts(t.t); t.time = pad(t.entryP.hour) + ":" + pad(t.entryP.mins % 60); });
    return { trades: trades, open: open, stats: stats(trades, ptv), rules: R, days: dayOrder.length, from: c.length ? c[0][0] : null, to: c.length ? c[n - 1][0] : null };
  }
  function nextDate(ds) { var d = new Date(ds + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); }
  function highest(c, i, k) { var h = -Infinity; for (var j = Math.max(0, i - k + 1); j <= i; j++) if (c[j][2] > h) h = c[j][2]; return h; }
  function lowest(c, i, k) { var l = Infinity; for (var j = Math.max(0, i - k + 1); j <= i; j++) if (c[j][3] < l) l = c[j][3]; return l; }

  // ---------- results ----------
  function stats(tr, ptv) {
    var s = { n: tr.length, wins: 0, losses: 0, be: 0, totalR: 0, grossW: 0, grossL: 0, maxDD: 0, streakL: 0, streakW: 0, usd: 0, equity: [0], byDay: {}, byHour: {}, byMonth: {}, byDir: { long: agg0(), short: agg0() }, avgWinR: 0, avgLossR: 0, avgBars: 0 };
    var peak = 0, cum = 0, curL = 0, curW = 0, bars = 0;
    tr.forEach(function (t) {
      var r = t.r;
      if (r > 0.05) { s.wins++; s.grossW += r; curW++; curL = 0; } else if (r < -0.05) { s.losses++; s.grossL += -r; curL++; curW = 0; } else { s.be++; curL = 0; curW = 0; }
      if (curL > s.streakL) s.streakL = curL; if (curW > s.streakW) s.streakW = curW;
      cum += r; s.equity.push(cum); if (cum > peak) peak = cum; if (peak - cum > s.maxDD) s.maxDD = peak - cum;
      s.usd += t.usd; bars += t.exitI - t.i + 1;
      add(s.byDay, ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][t.entryP.dow], r);
      add(s.byHour, pad(t.entryP.hour) + (t.entryP.mins % 60 >= 30 ? ":30" : ":00"), r);
      add(s.byMonth, t.entryP.month, r);
      add(s.byDir, t.dir > 0 ? "long" : "short", r);
    });
    s.totalR = cum;
    s.winRate = s.n ? s.wins / s.n : 0;
    s.avgR = s.n ? cum / s.n : 0;
    s.pf = s.grossL ? s.grossW / s.grossL : (s.grossW ? Infinity : 0);
    s.avgWinR = s.wins ? s.grossW / s.wins : 0;
    s.avgLossR = s.losses ? -s.grossL / s.losses : 0;
    s.avgBars = s.n ? bars / s.n : 0;
    return s;
  }
  function agg0() { return { n: 0, r: 0, w: 0 }; }
  function add(m, k, r) { var a = m[k] || (m[k] = agg0()); a.n++; a.r += r; if (r > 0.05) a.w++; }

  var api = { run: run, aggregate: aggregate, nyParts: nyParts, ema: ema, rsi: rsi, DEFAULTS: DEFAULTS, withDefaults: withDefaults, PT_VALUE: PT_VALUE };
  if (typeof module === "object" && module.exports) module.exports = api; else root.BXBacktest = api;
})(this);
