// Backtesting journal: the maths. No page code in here, so it can be tested on its own (node _build/journal_test.js).
// Results are in R: 1R is the amount risked on the trade.
(function () {
  "use strict";
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var SESSIONS = ["Asia", "London", "New York AM", "New York PM", "After hours"];
  function sum(a) { for (var s = 0, i = 0; i < a.length; i++) s += a[i]; return s; }
  function num(v) { return typeof v === "number" && isFinite(v); }
  function two(n) { return ("0" + n).slice(-2); }
  function quant(a, q) { if (!a.length) return 0; var s = a.slice().sort(function (x, y) { return x - y; }), p = (s.length - 1) * q, l = Math.floor(p); return s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (p - l); }

  // ---------- time zones and sessions ----------
  var fmts = {};
  function parts(ms, tz) {
    var f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }));
    var o = {}; f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = +p.value; }); return o;
  }
  function here() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (e) { return "UTC"; } }
  // A clock time in one place, as a moment in time
  function moment(date, time, tz) {
    var d = String(date).split("-").map(Number), t = String(time).split(":").map(Number), want = Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1] || 0), ms = want;
    if (!isFinite(want)) return null;
    for (var i = 0; i < 2; i++) { var p = parts(ms, tz); ms += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); }
    return ms;
  }
  function clock(date, time, from, to) { var ms = moment(date, time, from); if (ms == null) return null; var p = parts(ms, to); return { h: p.hour, m: p.minute, min: p.hour * 60 + p.minute }; }
  // Each session is read off its own city's clock, so summer time looks after itself
  function sessionAt(date, time, tz) {
    if (!date || !time) return "";
    var ny = clock(date, time, tz, "America/New_York"), ld = clock(date, time, tz, "Europe/London"); if (!ny || !ld) return "";
    if (ny.min >= 570 && ny.min < 720) return "New York AM";
    if (ny.min >= 720 && ny.min < 960) return "New York PM";
    if (ny.min >= 960 && ny.min < 1080) return "After hours";
    if (ld.min >= 480 && ny.min < 570) return "London";
    return "Asia";
  }
  function sessOf(t) { return t.sess || (t.time ? sessionAt(t.date, t.time, t.tz || here()) : ""); }

  // ---------- one trade ----------
  function risk(dir, entry, stop) { var r = dir === "Short" ? stop - entry : entry - stop; return r > 0 ? r : null; }
  function rFrom(dir, entry, stop, price) { var k = risk(dir, entry, stop); return k == null || !num(price) ? null : Math.round((dir === "Short" ? entry - price : price - entry) / k * 100) / 100; }

  function order(list) {
    return list.map(function (t, i) { return { t: t, i: i }; }).sort(function (a, b) {
      var x = a.t, y = b.t; return x.date < y.date ? -1 : x.date > y.date ? 1 : x.time && y.time && x.time !== y.time ? (x.time < y.time ? -1 : 1) : a.i - b.i;
    }).map(function (o) { return o.t; });
  }

  // ---------- the summary. `list` must be in date order ----------
  function stats(list) {
    var o = { n: list.length, wins: 0, losses: 0, be: 0, total: 0, eq: [0], under: [0], dd: 0, ddNow: 0, winRun: 0, lossRun: 0 }, w = 0, l = 0, peak = 0, cw = 0, cl = 0, days = {};
    list.forEach(function (t) {
      var r = t.r; o.total += r; o.eq.push(o.total); if (o.total > peak) peak = o.total; o.under.push(o.total - peak); o.dd = Math.max(o.dd, peak - o.total);
      if (r > 0) { o.wins++; w += r; cw++; cl = 0; } else if (r < 0) { o.losses++; l -= r; cl++; cw = 0; } else { o.be++; cw = cl = 0; }
      o.winRun = Math.max(o.winRun, cw); o.lossRun = Math.max(o.lossRun, cl);
      days[t.date] = (days[t.date] || 0) + r;
      if (!o.best || r > o.best.r) o.best = t; if (!o.worst || r < o.worst.r) o.worst = t;
    });
    var n = o.n, rs = list.map(function (t) { return t.r; });
    o.ddNow = peak - o.total; o.wr = n ? o.wins / n : 0; o.avg = n ? o.total / n : 0;
    o.avgW = o.wins ? w / o.wins : 0; o.avgL = o.losses ? l / o.losses : 0;
    o.pf = l > 0 ? w / l : null; o.pay = o.avgL ? o.avgW / o.avgL : null;
    // Share of decided trades you'd need to win to come out level with these win and loss sizes
    o.need = o.avgW && o.avgL ? o.avgL / (o.avgW + o.avgL) : null; o.wrd = o.wins + o.losses ? o.wins / (o.wins + o.losses) : 0;
    o.sd = n > 1 ? Math.sqrt(sum(rs.map(function (r) { return (r - o.avg) * (r - o.avg); })) / (n - 1)) : 0;
    var e = n > 1 ? 1.96 * o.sd / Math.sqrt(n) : 0; o.lo = o.avg - e; o.hi = o.avg + e;
    var dk = Object.keys(days); o.days = dk.length; o.greenDays = dk.filter(function (d) { return days[d] > 0; }).length;
    function mean(k) { var a = list.filter(function (t) { return num(t[k]); }).map(function (t) { return t[k]; }); return a.length ? sum(a) / a.length : null; }
    o.hold = mean("dur"); o.plan = mean("rr");
    return o;
  }
  // Is it an edge, or could it be luck? Reads the 95% range around the average.
  function verdict(s) {
    if (s.n < 30) return { k: "early", h: "Too early to say", p: "You've logged " + s.n + " trade" + (s.n === 1 ? "" : "s") + ". Get to 30 before you read much into these numbers, and 100 before you trust them." };
    if (s.lo > 0) return s.n < 100 ? { k: "good", h: "Looking promising", p: "Even the cautious end of the range is above zero. Get to 100 trades to be surer." } : { k: "good", h: "Looks like a real edge", p: "After " + s.n + " trades, even the cautious end of the range is above zero. That's hard to do by luck alone." };
    if (s.hi < 0) return { k: "bad", h: "This is losing money", p: "Even the hopeful end of the range is below zero. Change the rules before you test it any further." };
    var need = s.avg > 0 ? Math.ceil(Math.pow(1.96 * s.sd / s.avg, 2)) : 0;
    return { k: "maybe", h: "Not proven yet", p: s.avg > 0 ? "You're up, but it could still be luck." + (need < 2000 ? " If it keeps going like this, about " + need.toLocaleString("en-GB") + " trades in total would settle it." : "") : "These results are too close to zero to call either way." };
  }

  // ---------- breakdowns ----------
  var DIMS = [
    ["setup", "Strategy", function (t) { return t.setup; }], ["sess", "Session", sessOf, SESSIONS],
    ["day", "Day", function (t) { return DAYS[new Date(t.date + "T12:00:00").getDay()]; }, DAYS.slice(1).concat(DAYS[0])],
    ["hour", "Hour", function (t, o) { if (!t.time) return ""; var c = clock(t.date, t.time, t.tz || here(), o.tz || here()); return c ? two(c.h) + ":00" : ""; }, "az"],
    ["inst", "Market", function (t) { return t.inst; }], ["dir", "Long or short", function (t) { return t.dir; }],
    ["tf", "Timeframe", function (t) { return t.tf; }], ["cond", "Market condition", function (t) { return t.cond; }],
    ["tags", "Confluence", function (t) { return t.tags || []; }], ["mist", "Mistake", function (t) { return t.mist || []; }],
    ["grade", "Grade", function (t) { return t.grade ? t.grade + " grade" : ""; }, "az"], ["emo", "Feeling", function (t) { return t.emo; }],
    ["exit", "Exit", function (t) { return t.exit; }], ["plan", "Followed plan", function (t) { return t.aligned === "yes" ? "Yes" : t.aligned === "no" ? "No" : ""; }],
    ["mode", "Backtest or live", function (t) { return { backtest: "Backtest", paper: "Paper", live: "Live / eval" }[t.mode] || t.mode; }],
    ["month", "Month", function (t) { return t.date.slice(0, 7); }, "az"],
    ["date", "Date", function (t) { return t.date; }, "az"]
  ];
  function dim(k) { return DIMS.filter(function (d) { return d[0] === k; })[0]; }
  function keys(t, d, o) { return [].concat(d[2](t, o || {}) || []).filter(Boolean); }
  function by(list, k, o) {
    var d = dim(k), g = {}, out;
    list.forEach(function (t) { keys(t, d, o).forEach(function (x) { (g[x] = g[x] || []).push(t); }); });
    out = Object.keys(g).map(function (x) { return { k: x, s: stats(g[x]) }; });
    var ord = d[3]; return out.sort(function (a, b) { return ord === "az" ? (a.k < b.k ? -1 : 1) : ord ? ord.indexOf(a.k) - ord.indexOf(b.k) : b.s.total - a.s.total; });
  }

  // ---------- what if ----------
  // Leave every trade alone until the target or the full stop. Needs `mfe`: how far it went your way before your stop would have been hit.
  function targets(list) {
    var a = list.filter(function (t) { return num(t.mfe); }).map(function (t) { return Math.max(t.mfe, t.r); }); if (a.length < 10) return { n: a.length };
    var out = [], best = null;
    for (var i = 2; i <= 24; i++) { var x = i / 4, hit = a.filter(function (m) { return m >= x; }).length, o = { x: x, wr: hit / a.length, avg: (hit * x - (a.length - hit)) / a.length }; out.push(o); if (!best || o.avg > best.avg) best = o; }
    var act = list.filter(function (t) { return num(t.mfe); }); return { n: a.length, pts: out, best: best, now: sum(act.map(function (t) { return t.r; })) / act.length };
  }
  // How far winners went against you first
  function heat(list) { var w = list.filter(function (t) { return t.r > 0 && num(t.mae); }).map(function (t) { return Math.abs(t.mae); }); return w.length < 10 ? { n: w.length } : { n: w.length, mid: quant(w, .5), p90: quant(w, .9), max: Math.max.apply(null, w) }; }

  // Draw the next `len` trades at random from the ones already logged, many times over
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function future(rs, len, runs, seed) {
    if (rs.length < 20) return null;
    var rand = rng(seed || 7), paths = [], dds = [], streaks = [], i, j, up = 0;
    for (i = 0; i < runs; i++) {
      var tot = 0, peak = 0, dd = 0, run = 0, mx = 0, p = [0];
      for (j = 0; j < len; j++) { var r = rs[Math.floor(rand() * rs.length)]; tot += r; p.push(tot); if (tot > peak) peak = tot; if (peak - tot > dd) dd = peak - tot; if (r < 0) { run++; if (run > mx) mx = run; } else run = 0; }
      if (tot > 0) up++; paths.push(p); dds.push(dd); streaks.push(mx);
    }
    var band = [.05, .25, .5, .75, .95].map(function () { return []; });
    for (j = 0; j <= len; j++) { var col = paths.map(function (p) { return p[j]; }); [.05, .25, .5, .75, .95].forEach(function (q, k) { band[k].push(quant(col, q)); }); }
    return { band: band, up: up / runs, dd: quant(dds, .5), dd95: quant(dds, .95), streak: Math.round(quant(streaks, .5)), streak95: Math.round(quant(streaks, .95)) };
  }
  function bins(rs) {
    var g = {}, lo = Infinity, hi = -Infinity; rs.forEach(function (r) { var b = r < -3 ? -3.5 : r >= 6 ? 6 : Math.floor(r * 2 + 1e-9) / 2; g[b] = (g[b] || 0) + 1; lo = Math.min(lo, b); hi = Math.max(hi, b); });
    var out = []; for (var x = Math.min(lo, -1); x <= Math.max(hi, 1) + 1e-9; x += .5) out.push({ x: x, n: g[x] || 0 }); return out;
  }

  // ---------- links ----------
  function link(v) { v = String(v || "").trim(); if (!v) return ""; if (!/^https?:\/\//i.test(v)) v = "https://" + v; try { var u = new URL(v); return /^https?:$/.test(u.protocol) && u.hostname.indexOf(".") > 0 ? u.href : ""; } catch (e) { return ""; } }
  function isFxr(v) { try { return /(^|\.)fxreplay\.com$/i.test(new URL(link(v)).hostname); } catch (e) { return false; } }
  // A TradingView snapshot link (tradingview.com/x/AbC123/) has a picture behind it. So does a direct link to an image.
  function picture(v) {
    v = link(v); if (!v) return ""; var u = new URL(v), m;
    if (/(^|\.)tradingview\.com$/i.test(u.hostname) && (m = u.pathname.match(/^\/x\/([A-Za-z0-9]{6,12})\/?$/))) return "https://s3.tradingview.com/snapshots/" + m[1].charAt(0).toLowerCase() + "/" + m[1] + ".png";
    return u.protocol === "https:" && /\.(png|jpe?g|webp|gif)$/i.test(u.pathname) ? v : "";
  }

  var API = { DAYS: DAYS, MONTHS: MONTHS, SESSIONS: SESSIONS, DIMS: DIMS, dim: dim, keys: keys, by: by, stats: stats, verdict: verdict, order: order, targets: targets, heat: heat, future: future, bins: bins, rng: rng, risk: risk, rFrom: rFrom, clock: clock, sessionAt: sessionAt, sessOf: sessOf, here: here, link: link, isFxr: isFxr, picture: picture, num: num, sum: sum, two: two, quant: quant };
  if (typeof module !== "undefined") module.exports = API; else window.BXJ = API;
})();
