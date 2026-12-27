// Import trades from a broker or platform file into the journal or the eval tracker (26 Dec 2026).
// Reads CSV, Excel (.xlsx) and MetaTrader HTML reports in the browser. The file is never uploaded.
// parse(rows) finds the columns by name, so a new broker usually works without changes. If it can't, the visitor picks the columns.
(function () {
  // Dollars per point, only needed for files that list buys and sells without a profit column
  var PV = { MES: 5, ES: 50, MNQ: 2, NQ: 20, MYM: .5, YM: 5, M2K: 5, RTY: 50, MGC: 10, GC: 100, MCL: 100, CL: 1000, SI: 5000, SIL: 1000, NG: 10000, HG: 25000, ZN: 1000, ZB: 1000, "6E": 125000, "6B": 62500, MBT: .1, BTC: 5 };
  var NAMES = {
    pnl: ["pnl", "pl", "netpnl", "netpl", "realizedpnl", "realizedpl", "profit", "netprofit", "grossprofit", "grosspnl", "grosspl", "closedpnl", "closedpl", "profitloss", "tradepnl", "tradepl", "result", "netplusd", "profitusd", "plusd", "pnlusd", "realizedplvalue", "realizedpnlvalue", "gainloss"],
    r: ["resultr", "rmultiple", "r"],
    sym: ["symbol", "contractname", "contract", "instrument", "ticker", "market", "product", "item"],
    dir: ["direction", "marketpos", "marketposition", "side", "type", "buysell", "bs", "longshort", "action"],
    qty: ["qty", "quantity", "size", "volume", "lots", "filledqty", "contracts", "sizeqty", "positionsizeqty", "shares"],
    open: ["enteredat", "entrytime", "opentime", "opendate", "entrydate", "opened", "entrydatetime", "dateopened"],
    close: ["exitedat", "exittime", "closetime", "closedate", "exitdate", "closed", "closingtime", "filltime", "exitdatetime", "dateclosed"],
    when: ["datetime", "dateandtime", "date", "time", "timestamp", "tradeday", "day"],
    clock: ["time"],
    entry: ["entryprice", "openprice", "avgentryprice", "priceopen", "entry"],
    exit: ["exitprice", "closeprice", "avgexitprice", "priceclose", "exit"],
    price: ["fillprice", "avgfillprice", "avgprice", "price", "priceusd"],
    fee: ["fees", "fee", "commission", "commissions", "commissionfee"], swap: ["swap"],
    status: ["status"], sig: ["signal"], bt: ["boughttimestamp"], st: ["soldtimestamp"], bp: ["buyprice"], sp: ["sellprice"], no: ["trade", "tradenumber", "tradeno"]
  };
  function key(h) { return String(h).toLowerCase().replace(/#/g, "").replace(/[^a-z0-9%]/g, ""); }

  function num(v) {
    if (typeof v === "number") return v;
    var s = String(v == null ? "" : v).replace(/[−–]/g, "-").replace(/[\s\u00a0'$£€]|usd|gbp|eur/gi, ""); if (!s) return NaN;
    var neg = /^\(.*\)$/.test(s) || /^-/.test(s) || /-$/.test(s); s = s.replace(/[()+-]/g, "");
    if (/,\d{1,2}$/.test(s) && !/\.\d*$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else s = s.replace(/,/g, "");
    return /^\d*\.?\d+$|^\d+\.$/.test(s) ? (neg ? -1 : 1) * parseFloat(s) : NaN;
  }
  // Text to rows. Works out whether commas, semicolons or tabs split the columns.
  function csv(text) {
    text = text.replace(/^\ufeff/, "");
    var head = text.split(/\r?\n/).slice(0, 12).join("\n"), sep = [",", ";", "\t"].map(function (c) { return [c, head.split(c).length]; }).sort(function (a, b) { return b[1] - a[1]; })[0][0];
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"' && !cell) q = true;
      else if (c === sep) { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.map(function (r) { return r.map(function (x) { return x.trim(); }); }).filter(function (r) { return r.some(Boolean); });
  }

  var two = function (n) { return ("0" + n).slice(-2); };
  // Returns [yyyy-mm-dd, hh:mm:ss] as written in the file. No time zone changes.
  function when(v, dayFirst) {
    if (v == null || v === "") return null;
    if (/^\d{5}(\.\d+)?$/.test(String(v)) && +v > 30000 && +v < 80000) { var x = new Date(Math.round((+v - 25569) * 86400) * 1000).toISOString(); return [x.slice(0, 10), x.slice(11, 19) === "00:00:00" ? "" : x.slice(11, 19), true]; }
    var s = String(v).trim(), t = s.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*([ap]m)?/i), y, m, d, a;
    if ((a = s.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/))) { y = +a[1]; m = +a[2]; d = +a[3]; }
    else if ((a = s.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{2,4})/))) { y = +a[3]; if (y < 100) y += 2000; m = +a[dayFirst ? 2 : 1]; d = +a[dayFirst ? 1 : 2]; }
    else if ((a = s.match(/([a-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})/i)) || (a = s.match(/(\d{1,2})[ -]([a-z]{3})[a-z]*[ -,]+(\d{4})/i))) {
      var w = isNaN(+a[1]) ? a[1] : a[2]; d = isNaN(+a[1]) ? +a[2] : +a[1]; y = +a[3]; m = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(w.toLowerCase()) / 3 + 1;
    }
    if (!(m >= 1 && m <= 12 && m % 1 === 0 && d >= 1 && d <= 31)) return null;
    var h = t ? +t[1] : 0; if (t && t[4]) h = h % 12 + (/p/i.test(t[4]) ? 12 : 0);
    return [y + "-" + two(m) + "-" + two(d), t ? two(h) + ":" + t[2] + ":" + (t[3] || "00") : "", !!(t && t[3])];
  }
  // 03/04/2026: day or month first? Look through the whole column for a number over 12.
  function order(vals) {
    var a = false, b = false, any = false;
    vals.forEach(function (v) { var m = String(v || "").match(/^(\d{1,2})[-./](\d{1,2})[-./]\d{2,4}/); if (m) { any = true; if (+m[1] > 12) a = true; if (+m[2] > 12) b = true; } });
    return { any: any, sure: a !== b, dayFirst: a && !b };
  }
  function symbol(v) {
    var s = String(v || "").trim().toUpperCase(); if (!s) return "";
    var con = s.match(/^CON\.F\.US\.([A-Z0-9]+)\./); if (con) s = con[1];
    s = s.replace(/^.*:/, "").replace(/^\//, "").replace(/\d*!$/, "").replace(/\s+\d{2}-\d{2}$/, "").replace(/\s+[A-Z]{3}\d{2}$/, "");
    var m = s.match(/^([A-Z0-9]{2,3}?)([FGHJKMNQUVXZ])(\d{1,2})$/) || s.match(/^([A-Z0-9]{2,3})([FGHJKMNQUVXZ])(\d{1,2})$/);
    [2, 3].forEach(function (n) { var k = s.match(new RegExp("^([A-Z0-9]{" + n + "})[FGHJKMNQUVXZ]\\d{1,2}$")); if (k && PV[k[1]]) m = k; });
    return m && PV[m[1]] ? m[1] : s;
  }
  function side(v) { v = String(v || "").toLowerCase(); return /short|sell|^s$/.test(v) ? "Short" : /long|buy|^b$/.test(v) ? "Long" : ""; }

  function columns(head) {
    var ks = head.map(key), map = {};
    Object.keys(NAMES).forEach(function (f) { for (var i = 0; i < NAMES[f].length; i++) { var at = ks.indexOf(NAMES[f][i]); if (at > -1) { map[f] = at; return; } } });
    // Names with the currency on the end, like "Net P&L EUR" or "Price USD"
    ks.forEach(function (k, i) { if (map.pnl == null && /^(net|realized)?(pl|pnl|profit)[a-z]{3}$/.test(k)) map.pnl = i; if (map.price == null && /^price[a-z]{3}$/.test(k)) map.price = i; });
    // MetaTrader lists Time and Price twice: the first is the open, the second is the close
    var t2 = ks.indexOf("time", ks.indexOf("time") + 1), p2 = ks.indexOf("price", ks.indexOf("price") + 1);
    if (ks.indexOf("time") > -1 && t2 > 0) { map.open = ks.indexOf("time"); map.close = t2; }
    if (ks.indexOf("price") > -1 && p2 > 0) { map.entry = ks.indexOf("price"); map.exit = p2; }
    return map;
  }
  function headAt(rows) {
    var best = -1, score = 2;
    rows.slice(0, 400).forEach(function (r, i) {
      if (r.length < 3) return; var m = columns(r), n = Object.keys(m).length;
      if (m.pnl == null && m.r == null && !(m.price != null && m.dir != null)) return;
      if (n > score) { score = n; best = i; }
    });
    return best;
  }

  // opt: { dayFirst: true/false, map: {field: column}, head: row number }
  function parse(rows, opt) {
    opt = opt || {};
    var hi = opt.head != null ? opt.head : headAt(rows), out = { trades: [], skipped: 0, joined: 0, fees: 0, head: hi, rows: rows };
    if (hi < 0) { out.need = true; out.head = 0; out.map = columns(rows[0] || []); return out; }
    var m = opt.map || columns(rows[hi]), body = [], raw = [];
    for (var i = hi + 1; i < rows.length; i++) {
      if (rows[i].length < 3 || (rows[i].length < rows[hi].length / 2)) { if (body.length && rows[i].length < 3) break; continue; }
      if (headAt([rows[i]]) === 0) break; // the next table in the same report
      body.push(rows[i]);
    }
    out.map = m;
    var g = function (r, f) { return m[f] == null ? "" : r[m[f]]; }, dates = [];
    ["open", "close", "when", "bt", "st"].forEach(function (f) { if (m[f] != null) body.forEach(function (r) { dates.push(r[m[f]]); }); });
    var od = order(dates); out.askDate = od.any && !od.sure; out.dayFirst = opt.dayFirst != null ? opt.dayFirst : od.dayFirst;
    var W = function (v) { return when(v, out.dayFirst); };

    if (m.no != null && m.dir != null && body.some(function (r) { return /^(entry|exit)/i.test(g(r, "dir")); })) {
      // TradingView strategy tester: an entry row and an exit row for each trade
      out.kind = "TradingView strategy report"; var by = {}, seq = [];
      body.forEach(function (r) { var n = g(r, "no"); if (!by[n]) { by[n] = {}; seq.push(n); } by[n][/^entry/i.test(g(r, "dir")) ? "a" : "b"] = r; });
      seq.forEach(function (n) {
        var a = by[n].a, b = by[n].b, u = b ? num(g(b, "pnl")) : NaN; if (!a || !b || !isFinite(u) || /open/i.test(String(b[m.sig] || ""))) { out.skipped++; return; }
        raw.push({ o: W(g(a, "when")), c: W(g(b, "when")), inst: symbol(g(a, "sym")), dir: side(g(a, "dir")), usd: u, entry: num(g(a, "price")), exit: num(g(b, "price")), qty: num(g(a, "qty")), fee: 0 });
      });
    } else if (m.pnl == null && m.r == null && m.price != null && m.dir != null) {
      out.kind = "list of buys and sells"; out.worked = true;
      raw = pair(body.map(function (r) { return { t: W(g(r, "close") || g(r, "open") || g(r, "when")), inst: symbol(g(r, "sym")), s: side(g(r, "dir")) === "Short" ? -1 : side(g(r, "dir")) ? 1 : 0, q: num(g(r, "qty")), p: num(g(r, "price")), ok: m.status == null || /^\s*fill/i.test(g(r, "status")), fee: Math.abs(num(g(r, "fee"))) || 0 }; }), out);
    } else {
      out.kind = m.bt != null ? "Tradovate performance report" : m.entry != null && key(rows[hi][m.open] || "") === "enteredat" ? "TopstepX trades" : m.swap != null ? "MetaTrader report" : key(rows[hi][m.dir] || "") === "marketpos" ? "NinjaTrader trades" : "trade list";
      body.forEach(function (r) {
        var o, c, d, u = m.pnl == null ? NaN : num(g(r, "pnl")), R = m.r == null ? NaN : num(String(g(r, "r")).replace(/r$/i, "")), en = num(g(r, "entry")), ex = num(g(r, "exit"));
        var act = String(g(r, "dir")), long = act.match(/close (long|short) position for symbol (\S+) at price ([\d.]+)/i);
        if (m.bt != null) {
          var b = W(g(r, "bt")), s = W(g(r, "st")), lng = !s || (b && b.join() <= s.join());
          o = lng ? b : s; c = lng ? s : b; d = lng ? "Long" : "Short"; en = num(g(r, lng ? "bp" : "sp")); ex = num(g(r, lng ? "sp" : "bp"));
        } else {
          var day = W(g(r, "when")); if (day && !day[1] && m.clock != null && m.clock !== m.when) { var ck = String(r[m.clock] || "").match(/^\d{1,2}:\d{2}/); if (ck) day[1] = ("0" + ck[0]).slice(-5) + ":00"; }
          o = W(g(r, "open")) || day; c = W(g(r, "close")) || day || o; o = o || c; d = side(act);
        }
        if (!o || !(isFinite(u) || isFinite(R)) || /balance|deposit|withdraw|credit/i.test(act)) { out.skipped++; return; }
        raw.push({ o: o, c: c || o, inst: symbol(long ? long[2] : g(r, "sym")), dir: long ? side(long[1]) : d, usd: u, r: R, entry: en, exit: long ? +long[3] : ex, qty: num(g(r, "qty")),
          fee: Math.abs(num(g(r, "fee")) || 0) - (m.swap != null ? num(g(r, "swap")) || 0 : 0), setup: rows[hi].map(key).indexOf("setup") > -1 ? r[rows[hi].map(key).indexOf("setup")] : "" });
      });
    }
    if (/^T(radovate|opstepX)/.test(out.kind) && opt.dayFirst == null) out.askDate = false; // always month first
    // One order filled in pieces comes out as several rows with the same entry second: join them back into one trade
    var seen = {}, list = [];
    raw.forEach(function (t) {
      if (!t.o) { out.skipped++; return; }
      var k = t.o[2] && t.c[1] && isFinite(t.usd) && !/strategy/.test(out.kind) ? [t.inst, t.dir, t.o.join()].join("|") : "", p = k && seen[k];
      if (p) { var q0 = p.qty || 1, q1 = t.qty || 1; p.exit = (p.exit * q0 + t.exit * q1) / (q0 + q1); p.entry = (p.entry * q0 + t.entry * q1) / (q0 + q1); p.usd += t.usd; p.fee += t.fee || 0; p.qty = q0 + q1; if (t.c.join() > p.c.join()) p.c = t.c; out.joined++; }
      else { list.push(t); if (k) seen[k] = t; }
    });
    list.sort(function (a, b) { return a.o.join() < b.o.join() ? -1 : a.o.join() > b.o.join() ? 1 : 0; });
    var cnt = {};
    out.trades = list.map(function (t) {
      out.fees += t.fee || 0;
      var k = [t.o[0] + " " + t.o[1], t.inst, t.dir, isFinite(t.usd) ? Math.round(t.usd * 100) / 100 : t.r + "R"].join("|"); cnt[k] = (cnt[k] || 0) + 1;
      return { date: t.o[0], time: t.o[1].slice(0, 5), closed: (t.c || t.o)[0], inst: t.inst, dir: t.dir, usd: isFinite(t.usd) ? t.usd : null, r: isFinite(t.r) ? t.r : null, fee: t.fee || 0,
        entry: isFinite(t.entry) ? +t.entry.toFixed(5) : null, exit: isFinite(t.exit) ? +t.exit.toFixed(5) : null, qty: isFinite(t.qty) ? t.qty : null, setup: t.setup || "", imp: k + (cnt[k] > 1 ? "|" + cnt[k] : "") };
    });
    return out;
  }
  // Buys and sells to finished trades: a trade starts when you leave zero and ends when you're back at zero
  function pair(f, out) {
    var pos = {}, res = []; out.unknown = {};
    f = f.filter(function (x) { if (!x.ok) return false; if (!x.t || !x.s || !(x.q > 0) || !(x.p > 0)) { out.skipped++; return false; } return true; });
    // Files list newest first or oldest first. Same second: keep the file's own direction.
    var rev = f.length > 1 && f[0].t.join() > f[f.length - 1].t.join(); if (rev) f.reverse();
    f.map(function (x, i) { x.i = i; return x; }).sort(function (a, b) { return a.t.join() < b.t.join() ? -1 : a.t.join() > b.t.join() ? 1 : a.i - b.i; }).forEach(function (x) {
      var left = x.q, fee = x.fee;
      while (left > 1e-9) {
        var p = pos[x.inst] || (pos[x.inst] = { n: 0 });
        if (!p.n) { p.s = x.s; p.o = x.t; p.inQ = p.inV = p.outQ = p.outV = p.fee = 0; }
        if (x.s === p.s) { p.n += left; p.inQ += left; p.inV += left * x.p; left = 0; }
        else { var q = Math.min(left, p.n); p.n = p.n - q < 1e-9 ? 0 : p.n - q; p.outQ += q; p.outV += q * x.p; left -= q; }
        p.fee += fee; fee = 0;
        if (!p.n) {
          var pv = PV[x.inst]; if (!pv) { pv = 1; out.unknown[x.inst || "?"] = 1; }
          res.push({ o: p.o, c: x.t, inst: x.inst, dir: p.s > 0 ? "Long" : "Short", usd: (p.outV - p.inV) * p.s * pv, entry: p.inV / p.inQ, exit: p.outV / p.outQ, qty: p.inQ, fee: p.fee });
          pos[x.inst] = { n: 0 };
        }
      }
    });
    out.still = Object.keys(pos).filter(function (k) { return pos[k].n; }).length;
    return res;
  }

  // ----- reading files -----
  function html(text) {
    var doc = new DOMParser().parseFromString(text, "text/html"), rows = [];
    doc.querySelectorAll("tr").forEach(function (tr) { rows.push(Array.prototype.filter.call(tr.children, function (c) { return !c.classList.contains("hidden"); }).map(function (c) { return c.textContent.trim(); })); });
    return rows;
  }
  function inflate(b) { return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text(); }
  // The smallest Excel reader that works: an .xlsx is a zip of XML files
  async function xlsx(buf) {
    var v = new DataView(buf), n = buf.byteLength, e = n - 22, files = {};
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("zip");
    var count = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true);
    for (var i = 0; i < count; i++) {
      var nl = v.getUint16(p + 28, true), name = new TextDecoder().decode(new Uint8Array(buf, p + 46, nl));
      files[name] = { m: v.getUint16(p + 10, true), s: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true) };
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    async function read(nm) { var f = files[nm]; if (!f) return null; var at = f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true), b = new Uint8Array(buf, at, f.s); return new DOMParser().parseFromString(f.m ? await inflate(b) : new TextDecoder().decode(b), "application/xml"); }
    var tag = function (d, t) { return Array.prototype.slice.call(d.getElementsByTagNameNS("*", t)); }, sh = await read("xl/sharedStrings.xml");
    var str = sh ? tag(sh, "si").map(function (s) { return tag(s, "t").map(function (t) { return t.textContent; }).join(""); }) : [], sheets = [];
    for (var nm of Object.keys(files).filter(function (k) { return /^xl\/worksheets\/[^/]+\.xml$/.test(k); }).sort()) {
      var d = await read(nm);
      sheets.push(tag(d, "row").map(function (r) {
        var out = [];
        tag(r, "c").forEach(function (c) {
          var ref = (c.getAttribute("r") || "").replace(/\d/g, ""), col = ref ? ref.split("").reduce(function (a, x) { return a * 26 + x.charCodeAt(0) - 64; }, 0) - 1 : out.length, t = c.getAttribute("t"), x = tag(c, t === "inlineStr" ? "t" : "v")[0], val = x ? x.textContent : "";
          while (out.length < col) out.push(""); out[col] = t === "s" ? str[+val] || "" : val;
        });
        return out;
      }));
    }
    return sheets;
  }
  async function load(file) {
    var buf = await file.arrayBuffer(), b = new Uint8Array(buf), t;
    if (b[0] === 0x50 && b[1] === 0x4b) return xlsx(buf);
    t = new TextDecoder(b[0] === 0xff && b[1] === 0xfe ? "utf-16le" : b[0] === 0xfe && b[1] === 0xff ? "utf-16be" : "utf-8").decode(buf);
    return [/<table|<html/i.test(t.slice(0, 5000)) ? html(t) : csv(t)];
  }
  function best(sheets) { var b = null; sheets.forEach(function (r) { var p = parse(r); if (!b || p.trades.length > b.trades.length) b = p; }); return b; }

  var API = { parse: parse, csv: csv, num: num, when: when, symbol: symbol, best: best, load: typeof window === "undefined" ? null : load };
  if (typeof module !== "undefined") { module.exports = API; return; }
  window.BXImport = API;

  // ----- the window -----
  var app = window.BXTracker ? "tracker" : window.BXJournal ? "journal" : ""; if (!app) return;
  var store = window.BXTracker || window.BXJournal, dlg, P = null, S = {}, added = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function money(n) { return (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", Math.abs(n) < 1000 && Math.abs(n % 1) > .004 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }); }
  function many(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function net(t) { return t.usd == null ? null : t.usd - (S.fees ? t.fee : 0); }
  function R(t) { return t.r != null ? t.r : S.risk > 0 && t.usd != null ? Math.round(net(t) / S.risk * 100) / 100 : null; }
  function fresh() { var have = {}; store.all().forEach(function (t) { if (t.imp) have[t.imp] = 1; }); return P.trades.filter(function (t) { return !have[t.imp] && (app === "journal" || t.usd != null); }); }

  function build() {
    dlg = document.createElement("dialog"); dlg.className = "im"; dlg.setAttribute("aria-labelledby", "im-h");
    dlg.innerHTML = '<div class="im-top"><h2 id="im-h">Import trades from a file</h2><button type="button" class="im-x" aria-label="Close">✕</button></div><div class="im-b" id="im-b"></div>';
    document.body.appendChild(dlg);
    dlg.querySelector(".im-x").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("dragover", function (e) { e.preventDefault(); });
    dlg.addEventListener("drop", function (e) { e.preventDefault(); if (e.dataTransfer.files[0]) take(e.dataTransfer.files[0]); });
    dlg.addEventListener("change", change); dlg.addEventListener("input", function (e) { if (e.target.id === "im-risk") { S.risk = parseFloat(e.target.value) || 0; preview(true); } });
    dlg.addEventListener("click", click);
  }
  function start(err) {
    P = null;
    dlg.querySelector("#im-b").innerHTML = (err ? '<p class="im-err" role="alert">' + err + "</p>" : "") + '<p>Export your trades from your platform and choose the file here. No typing them in one by one.</p>' +
      '<label class="im-drop"><b>Choose a file</b><span>or drop it here: CSV, Excel or a MetaTrader report</span><input type="file" id="im-f" accept=".csv,.txt,.tsv,.xlsx,.htm,.html,text/csv"></label>' +
      '<details class="im-help"><summary>Where do I find my file?</summary><ul><li><b>TopstepX:</b> open the Trades tab at the bottom, then Export.</li><li><b>Tradovate:</b> download the Performance report as CSV.</li><li><b>NinjaTrader:</b> Trade Performance, Trades, then right-click the list and export.</li>' +
      '<li><b>MetaTrader 5:</b> History, right-click, Report, then Excel or HTML.</li><li><b>TradingView:</b> click your broker or Paper Trading name, Export data, then History. Strategy reports work too.</li><li><b>FX Replay:</b> export your session\'s trades as a CSV if your plan includes exports, then pick Backtest on the next step.</li></ul></details>' +
      '<p class="im-s">The file is read on your device. It isn\'t uploaded anywhere.</p>';
  }
  async function take(file) {
    if (file.size > 2e7) return start("That file is over 20MB. Export a shorter date range and try again.");
    try { P = best(await load(file)); } catch (e) { return start("I couldn't open that file. Try exporting it as a CSV instead."); }
    if (!P || !P.rows.length) return start("That file looks empty.");
    setup();
  }
  function setup() {
    var l = P.trades.filter(function (t) { return t.usd < 0; }).map(function (t) { return -t.usd; }).sort(function (a, b) { return a - b; });
    S = { risk: l.length ? Math.round(l[Math.floor(l.length / 2)]) : 0, mode: P.kind === "TradingView strategy report" ? "backtest" : "live", fees: P.kind !== "NinjaTrader trades", both: false };
    if (P.need || !P.trades.length) pick(); else preview();
  }
  // Couldn't work it out: let the visitor point at the columns
  function pick() {
    var h = P.rows[P.head] || [], m = P.map || {}, opts = function (f) { return '<option value="">Not in my file</option>' + h.map(function (x, i) { return '<option value="' + i + '"' + (m[f] === i ? " selected" : "") + ">" + esc(x || "Column " + (i + 1)) + "</option>"; }).join(""); };
    dlg.querySelector("#im-b").innerHTML = "<p><b>I don't recognise this file yet.</b> Tell me which column is which. I need at least the date and the profit or loss.</p>" +
      '<div class="im-map">' + [["when", "Date"], ["pnl", "Profit or loss ($)"], ["sym", "Market"], ["dir", "Buy or sell"], ["qty", "Size"], ["entry", "Entry price"], ["exit", "Exit price"]].map(function (x) { return "<label>" + x[1] + '<select data-map="' + x[0] + '">' + opts(x[0]) + "</select></label>"; }).join("") + "</div>" +
      '<p class="im-err" id="im-e" role="alert" hidden></p><div class="im-act"><button type="button" class="btn primary" data-do="mapped">Read my trades</button><button type="button" class="px-btn" data-do="again">Different file</button></div>';
  }
  function preview(keep) {
    var nw = fresh(), old = P.trades.length - nw.length, us = nw.reduce(function (s, t) { return s + (net(t) || 0); }, 0), hasUsd = P.trades.some(function (t) { return t.usd != null; }), noR = nw.some(function (t) { return R(t) == null; });
    var sum = "<b>" + many(nw.length, "new trade") + "</b>" + (nw.length && hasUsd ? ", " + (us > 0 ? "+" : "") + money(us) + " in total" : "") + ".";
    var tail = '<table><thead><tr><th>Date</th><th>Market</th><th>Side</th><th class="r">Result</th>' + (app === "journal" ? '<th class="r">In R</th>' : "") + "</tr></thead><tbody>" + nw.slice(-6).reverse().map(function (t) {
      var u = net(t), r = R(t); return "<tr><td>" + new Date(t.date + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + "</td><td>" + esc(t.inst || "–") + "</td><td>" + (t.dir || "–") + '</td><td class="r ' + (u > 0 ? "px-up" : u < 0 ? "px-dn" : "") + '">' + (u == null ? "–" : (u > 0 ? "+" : "") + money(u)) + "</td>" + (app === "journal" ? '<td class="r">' + (r == null ? "–" : (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r) + "R") + "</td>" : "") + "</tr>"; }).join("") + "</tbody></table>" + (nw.length > 6 ? '<p class="im-s">Showing the latest 6 of ' + nw.length + ".</p>" : "");
    var go = '<button type="button" class="btn primary" data-do="add"' + (!nw.length || (app === "journal" && noR) ? " disabled" : "") + ">Add " + many(nw.length, "trade") + "</button>";
    if (keep) { dlg.querySelector("#im-t").innerHTML = tail; dlg.querySelector("#im-go").innerHTML = go; dlg.querySelector("#im-sum").innerHTML = sum; return; }
    var info = [];
    if (old) info.push(many(old, "trade") + (old === 1 ? " is" : " are") + " already here, so " + (old === 1 ? "it" : "they") + " won't be added twice.");
    if (P.joined) info.push(many(P.joined, "part-fill") + " joined back into the trade " + (P.joined === 1 ? "it" : "they") + " came from.");
    if (P.still) info.push("One or more positions were still open, so they were left out.");
    if (P.skipped) info.push(many(P.skipped, "row") + " had no finished trade in " + (P.skipped === 1 ? "it" : "them") + " and " + (P.skipped === 1 ? "was" : "were") + " skipped.");
    if (P.worked) info.push("Your file doesn't list profit, so I worked it out from the prices." + (P.unknown && Object.keys(P.unknown).length ? " I counted " + esc(Object.keys(P.unknown).slice(0, 3).join(", ")) + " as $1 per point per unit, so check " + (Object.keys(P.unknown).length === 1 ? "it" : "those") + "." : ""));
    dlg.querySelector("#im-b").innerHTML = '<p class="im-k">Read as: ' + esc(P.kind || "trade list") + '</p><p class="im-sum" id="im-sum" aria-live="polite">' + sum + "</p>" +
      (P.askDate ? '<label class="im-f">How are the dates written?<select id="im-date"><option value="0"' + (P.dayFirst ? "" : " selected") + '>Month first (US)</option><option value="1"' + (P.dayFirst ? " selected" : "") + ">Day first (UK)</option></select></label>" : "") +
      (app === "journal" && hasUsd ? '<label class="im-f">What do you normally risk on one trade? ($)<small>The journal counts results in R, where 1R is your usual risk. ' + (S.risk ? "I've filled in your typical loss." : "") + '</small><input type="number" inputmode="decimal" min="0" step="any" id="im-risk" value="' + (S.risk || "") + '"></label>' : "") +
      (app === "journal" ? '<label class="im-f">What kind of trades are these?<select id="im-mode"><option value="live">Live / eval</option><option value="paper">Paper</option><option value="backtest">Backtest</option></select></label>' : "") +
      (P.fees > 0.005 ? '<label class="im-c"><input type="checkbox" id="im-fees"' + (S.fees ? " checked" : "") + "> Take off the " + money(P.fees) + " of fees listed separately in the file</label>" : "") +
      (app === "journal" && hasUsd ? '<label class="im-c"><input type="checkbox" id="im-both"> Add them to my eval tracker too</label>' : "") +
      '<div class="im-t px" id="im-t">' + tail + "</div>" + (info.length ? '<ul class="im-i"><li>' + info.join("</li><li>") + "</li></ul>" : "") +
      '<div class="im-act"><span id="im-go">' + go + '</span><button type="button" class="px-btn" data-do="again">Different file</button></div>';
    var md = dlg.querySelector("#im-mode"); if (md) md.value = S.mode;
  }
  function change(e) {
    var x = e.target;
    if (x.id === "im-f" && x.files[0]) take(x.files[0]);
    else if (x.id === "im-mode") S.mode = x.value; else if (x.id === "im-both") S.both = x.checked;
    else if (x.id === "im-fees") { S.fees = x.checked; preview(true); }
    else if (x.id === "im-date") { P = parse(P.rows, { head: P.head, map: P.map, dayFirst: x.value === "1" }); preview(true); }
  }
  function row(t, where) {
    var u = net(t), r = R(t), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), px = t.entry && t.exit ? "In at " + t.entry + ", out at " + t.exit : "", q = t.qty ? "size " + t.qty : "";
    if (where === "tracker") return { id: id, date: t.closed, market: t.inst || "–", side: t.dir || "Long", result: Math.round(u * 100) / 100, note: [px, q].filter(Boolean).join(", "), imp: t.imp };
    return { id: id, date: t.date, inst: t.inst || "Other", dir: t.dir || "Long", mode: S.mode, r: r, aligned: "", steps: [], stepNames: [], notes: ["Imported" + (u == null ? "" : ": " + money(u)), px, q].filter(Boolean).join(", "), setup: t.setup || "", link: "", grade: "", emo: "", exit: "", time: t.time, riskp: "", lesson: "", imgs: [], imp: t.imp };
  }
  function click(e) {
    var b = e.target.closest("[data-do]"); if (!b) return; var d = b.dataset.do;
    if (d === "again") start();
    if (d === "mapped") {
      var m = {}; dlg.querySelectorAll("[data-map]").forEach(function (s) { if (s.value !== "") m[s.dataset.map] = +s.value; });
      var er = dlg.querySelector("#im-e"); er.hidden = false;
      if (m.when == null || m.pnl == null) { er.textContent = "Pick the date and the profit or loss column first."; return; }
      var q = parse(P.rows, { head: P.head, map: m }); if (!q.trades.length) { er.textContent = "No finished trades came out of those columns. Check the date and profit ones."; return; }
      P = q; setup();
    }
    if (d === "add") {
      var nw = fresh(), rows = nw.map(function (t) { return row(t, app); }), also = 0; added = { ids: rows.map(function (x) { return x.id; }), t: [] };
      store.add(rows);
      if (S.both) try {
        var K = "bxt-eval-tracker-v1", T = JSON.parse(localStorage.getItem(K) || "null"); if (!T || !T.account || !Array.isArray(T.trades)) T = { account: { start: 50000, target: 3000, maxLoss: 2000 }, rules: [], trades: [] };
        nw.forEach(function (t) { if (t.usd != null && !T.trades.some(function (x) { return x.imp === t.imp; })) { var x = row(t, "tracker"); T.trades.push(x); added.t.push(x.id); also++; } });
        localStorage.setItem(K, JSON.stringify(T));
      } catch (x) {}
      if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "import-" + app, title: "Imported trades from a file", event: true });
      dlg.querySelector("#im-b").innerHTML = '<p class="im-sum" role="status"><b>' + many(rows.length, "trade") + " added.</b>" + (also ? " " + also + " also went to your eval tracker." : "") + "</p><p>" + (app === "journal" ? "Next: open your stats to see which days, times and markets make you the most, and which cost you." : "Next: open Your progress to see your chance of passing from here.") + '</p><div class="im-act"><button type="button" class="btn primary" data-do="see">' + (app === "journal" ? "See my stats" : "See my progress") + '</button><button type="button" class="px-btn" data-do="undo">Undo</button></div>';
    }
    if (d === "undo" && added) {
      store.remove(added.ids);
      if (added.t.length) try { var T2 = JSON.parse(localStorage.getItem("bxt-eval-tracker-v1")); T2.trades = T2.trades.filter(function (x) { return added.t.indexOf(x.id) < 0; }); localStorage.setItem("bxt-eval-tracker-v1", JSON.stringify(T2)); } catch (x) {}
      added = null; start();
    }
    if (d === "see") { dlg.close(); if (app === "journal") window.showTab("stats"); else if (window.BXDesk) { BXDesk.show("progress"); scrollTo({ top: 0 }); } }
  }
  function open() { if (!dlg) build(); start(); dlg.showModal(); }
  API.open = open; API.take = function (f) { if (!dlg) build(); if (!dlg.open) dlg.showModal(); return take(f); };
  function button(text) { var b = document.createElement("button"); b.type = "button"; b.className = "im-btn"; b.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M3.5 13v3.5h13V13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' + text; b.addEventListener("click", open); return b; }
  if (app === "tracker") document.querySelector(".add-trade").appendChild(button("Import trades from a file"));
  else { document.getElementById("jxImport").replaceWith(button("Import trades from a file")); document.getElementById("jxImport2").replaceWith(button("Import from a file")); }
})();
