/* Where the trading simulator's candles come from (window.BXReplayData).
   NQ      months of real 5-minute and 1-hour candles stored on this site (data/nq)
   Online  Bitcoin, Ether and gold, fetched when needed from Binance's public price feed. Gold is PAXG, a token backed by gold.
   Own     a CSV the visitor picks. It's read in the browser, kept in IndexedDB and never uploaded.
   Every pick() returns { files: { "5m": { sessions: [{ candles }] }, ... }, base, candles, start }:
   `candles` is the stretch to replay, `start` how many are showing at the beginning, `files` everything before it for history. */
(function (root, factory) { var api = factory(root); if (typeof module === "object" && module.exports) module.exports = api; else root.BXReplayData = api; })(typeof self !== "undefined" ? self : this, function (root) {
  "use strict";
  var E = root.BXEngine || (typeof require === "function" ? require("./engine/replay.js") : null), Inst = E.instruments;
  var LEAD = 60, LONG = 1100;
  var ONLINE = {
    BTCUSD: { sym: "BTCUSDT", base: "1m", from: Date.UTC(2022, 0, 3), name: "Bitcoin" },
    ETHUSD: { sym: "ETHUSDT", base: "1m", from: Date.UTC(2022, 0, 3), name: "Ether" },
    SOLUSD: { sym: "SOLUSDT", base: "1m", from: Date.UTC(2022, 0, 3), name: "Solana" },
    XRPUSD: { sym: "XRPUSDT", base: "1m", from: Date.UTC(2022, 0, 3), name: "XRP" },
    BNBUSD: { sym: "BNBUSDT", base: "1m", from: Date.UTC(2022, 0, 3), name: "BNB" },
    DOGEUSD: { sym: "DOGEUSDT", base: "1m", from: Date.UTC(2022, 0, 3), name: "Dogecoin" },
    ADAUSD: { sym: "ADAUSDT", base: "1m", from: Date.UTC(2022, 0, 3), name: "Cardano" },
    LINKUSD: { sym: "LINKUSDT", base: "1m", from: Date.UTC(2022, 0, 3), name: "Chainlink" },
    XAUUSD: { sym: "PAXGUSDT", base: "5m", from: Date.UTC(2025, 6, 1), name: "Gold", note: "PAXG, a token backed by gold", group: "Forex and gold" },
    EURUSD: { sym: "EURUSDT", base: "5m", from: Date.UTC(2023, 0, 2), name: "Euro / US dollar", note: "EUR against the USDT dollar token", group: "Forex and gold" }
  };
  // Gold starts in July 2025: before mid-May 2025 PAXG only moved in whole dollars, and June had spikes real gold didn't.
  var API = "https://data-api.binance.vision/api/v3/klines";
  var fmt = {}; [["ny", "America/New_York"], ["ldn", "Europe/London"]].forEach(function (z) { fmt[z[0]] = new Intl.DateTimeFormat("en-GB", { timeZone: z[1], weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); });
  function isOpen(k, t) { var x = fmt[k].format(new Date(t * 1000)); return x.slice(-5) === (k === "ny" ? "09:30" : "08:00") && !/^S/.test(x); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("the price feed answered " + r.status); return r.json(); }); }
  function wrap(c) { return { sessions: [{ candles: c }] }; }

  /* Bigger candle sizes that divide evenly, for a file with this gap between candles. */
  var STEPS = ["1m", "2m", "3m", "5m", "15m", "30m", "1h", "2h", "4h", "1d"];
  function tfsFrom(base) {
    var b = E.timeframeSeconds(base), want = b <= 60 ? ["1m", "5m", "15m", "1h", "4h"] : b <= 300 ? ["5m", "15m", "30m", "1h", "4h"] : STEPS;
    return want.filter(function (t) { var s = E.timeframeSeconds(t); return s >= b && s % b === 0; }).slice(0, 6);
  }

  /* ---- a long list of candles already in memory ---- */
  function opens(c, sec) {              // index of every weekday London and New York open, found once
    var out = { ny: [], ldn: [] };
    if (sec > 1800) return out;
    c.forEach(function (x, i) { if (x.t % 1800) return; if (isOpen("ny", x.t)) out.ny.push(i); else if (isOpen("ldn", x.t)) out.ldn.push(i); });
    return out;
  }
  function slice(src, want) {
    var c = src.c, o = src.opens || (src.opens = opens(c, src.sec)), room = Math.min(300, Math.floor(c.length / 3));
    var ok = function (i) { return i >= LEAD && i < c.length - room; };
    var pool = (want ? o[want] : o.ny.concat(o.ldn)).filter(ok), i = pool.length ? pool[rnd(pool.length)] : Math.min(LEAD, Math.floor(c.length / 3)) + rnd(Math.max(1, c.length - room - LEAD));
    var a = Math.max(0, i - LEAD);
    return { candles: c.slice(a, a + LONG), start: i - a };
  }

  /* ---- NQ, from this site ---- */
  var nq = null;
  function loadNQ() {
    return nq || (nq = Promise.all(["5m", "1h"].map(function (t) { return getJSON("/data/nq/" + t + ".json"); })).then(function (r) {
      var a = r.map(function (j) { return E.normaliseCandles(j.c); });
      return { c: a[0], sec: 300, files: { "5m": wrap(a[0]), "1h": wrap(a[1]) } };
    }).catch(function (e) { nq = null; throw e; }));
  }

  /* ---- online ---- */
  function klines(sym, tf, start, limit) {
    return getJSON(API + "?symbol=" + sym + "&interval=" + tf + "&startTime=" + start * 1000 + "&limit=" + limit).then(function (r) {
      return E.normaliseCandles(r.map(function (k) { return [k[0], k[1], k[2], k[3], k[4], k[5]]; }));
    });
  }
  function openOn(day, k) {             // unix time of that open on that date, whatever the clocks are doing
    for (var h = 6; h <= 16; h++) for (var m = 0; m < 60; m += 30) { var t = day / 1000 + h * 3600 + m * 60; if (isOpen(k, t)) return t; }
    return null;
  }
  function pickOnline(id, want) {
    var o = ONLINE[id], sec = E.timeframeSeconds(o.base), k = want || (rnd(2) ? "ny" : "ldn"), last = Date.now() - 8 * 864e5, day, at = null;
    while (at == null) { day = o.from + rnd(Math.floor((last - o.from) / 864e5)) * 864e5; at = openOn(day, k); }
    var lead = sec < 300 ? LEAD : 400, first = at - lead * sec, jobs = [klines(o.sym, o.base, first, 1000), klines(o.sym, o.base, first + 1000 * sec, sec < 300 ? 200 : 540), klines(o.sym, "1h", first - 400 * 3600, 400)];
    if (sec < 300) jobs.push(klines(o.sym, "5m", first - 400 * 300, 400));
    return Promise.all(jobs).then(function (r) {
      var c = r[0].concat(r[1]); if (c.length < 200) throw new Error("the price feed had no candles for that day");
      var before = function (x) { return wrap(x.filter(function (y) { return y.t < first; })); }, files = {};
      files[o.base] = wrap(c); files["1h"] = before(r[2]); if (r[3]) files["5m"] = before(r[3]);
      return { files: files, candles: c, start: lead };
    });
  }

  /* ---- your own file ---- */
  /* Reads exports from MetaTrader 4 and 5, NinjaTrader, TradingView and most plain CSVs.
     zone: "UTC", an IANA name, or "broker" (MetaTrader servers usually run 7 hours ahead of New York). */
  function offsetOf(tz) {
    var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }), seen = {};
    return function (sec) {               // seconds this zone is ahead of UTC, worked out once an hour
      var h = Math.floor(sec / 3600); if (seen[h] != null) return seen[h];
      var o = {}; f.formatToParts(new Date(h * 3600e3)).forEach(function (x) { o[x.type] = +x.value; });
      return (seen[h] = Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute) / 1000 - h * 3600);
    };
  }
  function parse(text, zone) {
    var lines = String(text).replace(/^\uFEFF/, "").split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length < 2) throw new Error("That file is empty.");
    var L = lines[0], sep = L.indexOf("\t") >= 0 ? "\t" : L.indexOf(";") >= 0 ? ";" : ",", cut = function (l) { return l.split(sep).map(function (x) { return x.trim().replace(/^["<]+|[">]+$/g, ""); }); };
    var head = cut(L).map(function (x) { return x.toLowerCase(); }), col, from = 1, find = function (re) { return head.findIndex(function (x) { return re.test(x); }); };
    if (find(/^(open|o)$/) >= 0) {
      col = { d: find(/^(date|day|datetime|date ?time|timestamp|time ?\(.*\)|gmt time|local time)$/), t: find(/^time$/), o: find(/^(open|o)$/), h: find(/^(high|h)$/), l: find(/^(low|l)$/), c: find(/^(close|c|last|close\/last)$/), v: find(/^(volume|vol|v|tickvol|tick volume)$/) };
      if (col.d < 0) { col.d = col.t; col.t = -1; }
    } else {
      from = 0; var p0 = cut(L), two = /^\d{1,2}:\d{2}/.test(p0[1] || ""), k = two ? 2 : 1;
      col = { d: 0, t: two ? 1 : -1, o: k, h: k + 1, l: k + 2, c: k + 3, v: k + 4 };
    }
    if ([col.d, col.o, col.h, col.l, col.c].some(function (x) { return x < 0; })) throw new Error("I couldn't find the time, open, high, low and close columns.");
    var rows = lines.slice(from).map(cut), dmy = rows.some(function (r) { var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-]\d{4}/.exec(r[col.d]); return m && +m[1] > 12; });
    var ahead = zone && zone !== "UTC" ? offsetOf(zone === "broker" ? "America/New_York" : zone) : null, bad = 0, out = [];
    function time(r) {
      var s = r[col.d] + (col.t >= 0 ? " " + r[col.t] : ""), m, y, mo, d;
      if (/^\d{9,13}(\.\d+)?$/.test(s)) return s.split(".")[0].length > 11 ? Math.floor(+s / 1000) : +s;
      if (/[zZ]$|[+\-]\d\d:?\d\d$/.test(s) && /T/.test(s)) return Date.parse(s) / 1000;
      if ((m = /^(\d{4})[.\/\-]?(\d{2})[.\/\-]?(\d{2})(.*)$/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
      else if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})(.*)$/.exec(s))) { y = +m[3]; mo = +m[dmy ? 2 : 1]; d = +m[dmy ? 1 : 2]; }
      else return NaN;
      var c = /(\d{1,2}):?(\d{2})(?::?(\d{2}))?[\d.]*\s*([ap]m)?/i.exec(m[4].replace(/^[T\s,]+/, "")), h = c ? +c[1] : 0;
      if (c && c[4]) h = h % 12 + (/p/i.test(c[4]) ? 12 : 0);
      var t = Date.UTC(y, mo - 1, d, h, c ? +c[2] : 0, c && c[3] ? +c[3] : 0) / 1000;
      if (ahead) { if (zone === "broker") t -= 7 * 3600; t -= ahead(t - ahead(t)); }
      return t;
    }
    rows.forEach(function (r) {
      var x = [time(r)].concat([col.o, col.h, col.l, col.c].map(function (i) { return parseFloat(r[i]); }));
      if (!x.every(isFinite) || x[4] <= 0) { bad++; return; }
      x.push(col.v >= 0 ? parseFloat(r[col.v]) || 0 : 0); out.push(x);
    });
    if (out.length < 100) throw new Error(out.length ? "Only " + out.length + " candles were readable. It needs at least 100." : "I couldn't read any candles in that file.");
    if (bad > rows.length * 0.05) throw new Error(bad + " rows couldn't be read, so I haven't used the file.");
    var c = E.normaliseCandles(out), last = null;
    c = c.filter(function (x) { var keep = x.t !== last; last = x.t; return keep; }).slice(-60000);
    var gaps = {}; for (var i = 1; i < c.length; i++) { var g = c[i].t - c[i - 1].t; gaps[g] = (gaps[g] || 0) + 1; }
    var sec = +Object.keys(gaps).sort(function (a, b) { return gaps[b] - gaps[a]; })[0], tf = STEPS.filter(function (t) { return E.timeframeSeconds(t) === sec; })[0];
    if (!tf) throw new Error("Those candles are " + (sec < 60 ? sec + " seconds" : Math.round(sec / 60) + " minutes") + " apart. Use 1, 2, 3, 5, 15 or 30 minute, hourly, 4-hour or daily candles.");
    return { c: c, sec: sec, tf: tf, skipped: bad };
  }
  var own = null;
  function db(mode, fn) {
    return new Promise(function (ok, no) {
      var q = indexedDB.open("bxt-replay", 1); q.onupgradeneeded = function () { q.result.createObjectStore("f"); }; q.onerror = function () { no(q.error); };
      q.onsuccess = function () { var t = q.result.transaction("f", mode), r = fn(t.objectStore("f")); t.oncomplete = function () { q.result.close(); ok(r.result); }; t.onerror = function () { no(t.error); }; };
    });
  }
  function useOwn(o) { own = o; own.files = {}; own.files[o.tf] = wrap(o.c); }

  return {
    parse: parse, tfsFrom: tfsFrom, slice: slice, openOn: openOn, online: ONLINE,
    /* The market list, in the shape the page expects. The visitor's own file comes last. */
    markets: function () {
      var out = ["NQ", "MNQ"].map(function (id) { return { id: id, inst: id, code: id, name: id === "NQ" ? "Nasdaq 100 futures" : "Nasdaq 100 micro futures", note: id === "NQ" ? "$20 a point" : "$2 a point", group: "Futures", type: "future", base: "5m", timeframes: tfsFrom("5m"), tf: "5m" }; });
      Object.keys(ONLINE).forEach(function (id) { var o = ONLINE[id]; out.push({ id: id, inst: id, code: id, name: o.name, note: o.note || "Prices from Binance", group: o.group || "Crypto", type: Inst.get(id).type, base: o.base, timeframes: tfsFrom(o.base), tf: "5m", online: true }); });
      if (own) out.push({ id: "OWN", inst: own.inst, code: own.inst, name: own.name, note: own.c.length.toLocaleString("en-GB") + " candles from your file", group: "My data", type: Inst.get(own.inst).type, base: own.tf, timeframes: tfsFrom(own.tf), tf: own.sec < 300 ? "5m" : own.tf, own: true });
      return out;
    },
    pick: function (id, want) {
      if (ONLINE[id]) return pickOnline(id, want);
      return (id === "OWN" ? Promise.resolve(own) : loadNQ()).then(function (src) { var s = slice(src, want); return { files: src.files, candles: s.candles, start: s.start }; });
    },
    add: function (text, name, inst, zone) {
      var r = parse(text, zone); r.name = name; r.inst = inst; useOwn(r);
      return db("readwrite", function (s) { return s.put({ c: r.c, sec: r.sec, tf: r.tf, name: name, inst: inst }, "own"); }).catch(function () {}).then(function () { return r; });
    },
    restore: function () { return db("readonly", function (s) { return s.get("own"); }).then(function (o) { if (o && o.c && Inst.has(o.inst)) useOwn(o); }).catch(function () {}); },
    remove: function () { own = null; return db("readwrite", function (s) { return s.delete("own"); }).catch(function () {}); }
  };
});
