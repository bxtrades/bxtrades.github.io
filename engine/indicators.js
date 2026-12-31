/* Indicators for the trading simulator (window.BXIndicators). Each takes candles [{t,o,h,l,c,v}] and returns one value (or null) per candle.
   Tests: node --test engine/test/indicators.test.js */
(function (root, factory) { var a = factory(root); if (typeof module === "object" && module.exports) module.exports = a; else root.BXIndicators = a; })(typeof self !== "undefined" ? self : this, function (root) {
  "use strict";
  var Inst = root.BXInstruments || (typeof require === "function" ? require("./instruments.js") : null);
  function ema(c, n) { var k = 2 / (n + 1), sum = 0, e = null; return c.map(function (x, i) { if (i < n) { sum += x.c; if (i < n - 1) return null; return (e = sum / n); } return (e = x.c * k + e * (1 - k)); }); }
  function sma(c, n) { var sum = 0; return c.map(function (x, i) { sum += x.c; if (i >= n) sum -= c[i - n].c; return i >= n - 1 ? sum / n : null; }); }
  /* Which trading day each candle is in. The day can only change on the half hour, so work it out once per half hour. */
  var days = {};
  function dayOf(I, t) { var m = days[I.id] || (days[I.id] = {}), b = Math.floor(t / 1800); return m[b] != null ? m[b] : (m[b] = Inst.tradingDay(I, b * 1800)); }
  /* Volume weighted average price, starting again each trading day. Needs volume. */
  function vwap(c, I) { var d = null, pv = 0, v = 0; return c.map(function (x) { var k = dayOf(I, x.t); if (k !== d) { d = k; pv = v = 0; } pv += (x.h + x.l + x.c) / 3 * (x.v || 0); v += x.v || 0; return v > 0 ? pv / v : null; }); }
  /* The previous trading day's high and low. Blank until a whole day has been seen. */
  function prevDay(c, I) {
    var hi = [], lo = [], d = null, H = null, L = null, ph = null, pl = null, whole = false;
    c.forEach(function (x) { var k = dayOf(I, x.t); if (k !== d) { if (d != null) { if (whole) { ph = H; pl = L; } whole = true; } d = k; H = x.h; L = x.l; } else { H = Math.max(H, x.h); L = Math.min(L, x.l); } hi.push(ph); lo.push(pl); });
    return { high: hi, low: lo };
  }
  var SES = [["Asia", "Asia/Tokyo", 540, 900, "#7d8691"], ["London", "Europe/London", 480, 990, "#2f6fde"], ["New York", "America/New_York", 570, 960, "#d9a62a"]], ses = {};
  function inSession(k, t) { var s = SES[k], key = k + ":" + Math.floor(t / 1800); if (ses[key] != null) return ses[key]; var p = Inst.localParts(Math.floor(t / 1800) * 1800, s[1]); return (ses[key] = p.dow > 0 && p.dow < 6 && p.minutes >= s[2] && p.minutes < s[3]); }
  /* Shaded stretches where Asia, London and New York are open. */
  function sessions(c) {
    var out = [];
    SES.forEach(function (s, k) { var from = null, last = null; c.forEach(function (x) { var on = inSession(k, x.t) && !(last != null && x.t - last > 7200); if (on) { if (from == null) from = x.t; last = x.t; } else { if (from != null) out.push({ a: from, b: last, colour: s[4], label: s[0], row: k === 1 ? 1 : 0 }); from = null; last = null; if (inSession(k, x.t)) from = last = x.t; } }); if (from != null) out.push({ a: from, b: last, colour: s[4], label: s[0], row: k === 1 ? 1 : 0 }); });
    return out;
  }
  return { ema: ema, sma: sma, vwap: vwap, prevDay: prevDay, sessions: sessions };
});
