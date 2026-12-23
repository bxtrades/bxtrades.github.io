// Strategy backtester page (/backtester). The maths lives in /engine/backtest.js (window.BXBacktest).
// Rules are built from blocks, run on real NQ candles in the browser, and saved in localStorage (bxt-bt-v1).
(function () {
  "use strict";
  var BT = window.BXBacktest, root = document.getElementById("bt");
  if (!BT || !root) return;
  var KEY = "bxt-bt-v1";
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };

  // ---------- templates ----------
  var T = {
    orb: { name: "Opening range breakout", note: "Mark the high and low of the first 15 minutes after the New York open. Trade the first close outside it.", rules: { tf: "5m", dir: "both", entry: { type: "orb", mins: 15 }, window: { from: "09:30", to: "11:30" }, exitAt: "15:55", stop: { type: "structure" }, target: { type: "r", v: 2 }, filters: { maxPerDay: 1, trend: 0, days: [1, 2, 3, 4, 5] } } },
    pdhl: { name: "Yesterday's high/low sweep", note: "Price pokes past yesterday's high or low, then closes back inside. Trade the reversal.", rules: { tf: "5m", dir: "both", entry: { type: "sweep", level: "pdhl" }, window: { from: "09:30", to: "12:00" }, exitAt: "15:55", stop: { type: "structure" }, target: { type: "r", v: 2 }, filters: { maxPerDay: 1, trend: 0, days: [1, 2, 3, 4, 5] } } },
    onhl: { name: "Overnight high/low sweep", note: "Same idea, using the overnight session's high and low (6pm to 9:30am New York).", rules: { tf: "5m", dir: "both", entry: { type: "sweep", level: "onhl" }, window: { from: "09:30", to: "12:00" }, exitAt: "15:55", stop: { type: "structure" }, target: { type: "r", v: 2 }, filters: { maxPerDay: 1, trend: 0, days: [1, 2, 3, 4, 5] } } },
    ema: { name: "EMA crossover", note: "A fast moving average crossing a slow one. A classic trend-following test.", rules: { tf: "15m", dir: "both", entry: { type: "ema", fast: 9, slow: 21 }, window: { from: "09:30", to: "15:00" }, exitAt: "15:55", stop: { type: "atr", mult: 1.5 }, target: { type: "r", v: 2 }, filters: { maxPerDay: 2, trend: 0, days: [1, 2, 3, 4, 5] } } },
    rsi: { name: "RSI bounce", note: "Buy when RSI climbs back above 30, sell when it drops back below 70.", rules: { tf: "5m", dir: "both", entry: { type: "rsi", len: 14, lo: 30, hi: 70 }, window: { from: "09:30", to: "15:00" }, exitAt: "15:55", stop: { type: "structure" }, target: { type: "r", v: 1.5 }, filters: { maxPerDay: 2, trend: 0, days: [1, 2, 3, 4, 5] } } },
    fvg: { name: "Fair value gap retest", note: "A fast move leaves a gap. Trade the first time price comes back into it and holds. The stop is 1.5× ATR, because a stop right at the gap's edge gets knocked out by normal noise (try it).", rules: { tf: "5m", dir: "both", entry: { type: "fvg", minPts: 5 }, window: { from: "09:30", to: "12:00" }, exitAt: "15:55", stop: { type: "atr", mult: 1.5 }, target: { type: "r", v: 2 }, filters: { maxPerDay: 1, trend: 0, days: [1, 2, 3, 4, 5] } } },
    brk: { name: "20-candle breakout", note: "Trade a close above the highest high (or below the lowest low) of the last 20 candles.", rules: { tf: "1h", dir: "both", entry: { type: "breakout", bars: 20 }, window: { from: "00:00", to: "23:59" }, exitAt: "", stop: { type: "atr", mult: 2 }, target: { type: "r", v: 2 }, filters: { maxPerDay: 1, trend: 0, days: [1, 2, 3, 4, 5] } } }
  };
  var ENTRY_NAMES = { orb: "Opening range breakout", sweep: "Liquidity sweep", ema: "EMA crossover", rsi: "RSI bounce", fvg: "Fair value gap retest", breakout: "N-candle breakout" };

  // ---------- state ----------
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var S = load();
  var rules = fromHash() || S.last || clone(T.orb.rules);
  rules.costs = rules.costs || { slipTicks: 1, comm: 4 };
  rules.contract = rules.contract || "NQ";
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fromHash() {
    var m = location.hash.match(/s=([A-Za-z0-9_-]+)/); if (!m) return null;
    try { return JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return null; }
  }
  function toHash(r) { return btoa(unescape(encodeURIComponent(JSON.stringify(r)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }

  // ---------- data ----------
  var DATA = {}, pendingData = {};
  function getData(tf, cb) {
    var base = tf === "1h" ? "1h" : "5m";
    var have = function () {
      if (tf === "15m") { if (!DATA["15m"]) DATA["15m"] = BT.aggregate(DATA["5m"], 900); return cb(DATA["15m"]); }
      cb(DATA[base]);
    };
    if (DATA[base]) return have();
    if (pendingData[base]) { pendingData[base].push(have); return; }
    pendingData[base] = [have];
    status("Loading real NQ candles…");
    fetch("/data/nq/" + base + ".json?v=1").then(function (r) { return r.json(); }).then(function (j) {
      DATA[base] = j.c; DATA["upd_" + base] = j.updated;
      var q = pendingData[base]; pendingData[base] = null; q.forEach(function (f) { f(); });
    }).catch(function () { status("Couldn't load the chart data. Check your connection and refresh."); });
  }
  var TF_SEC = { "5m": 300, "15m": 900, "1h": 3600 };

  // ---------- form <-> rules ----------
  function setVal(name, v) { var el = root.querySelector('[name="' + name + '"]'); if (!el) return; if (el.type === "checkbox") el.checked = !!v; else el.value = v == null ? "" : v; }
  function getVal(name) { var el = root.querySelector('[name="' + name + '"]'); if (!el) return null; return el.type === "checkbox" ? el.checked : el.value; }
  function num(name, d) { var v = parseFloat(getVal(name)); return isFinite(v) ? v : d; }

  function paintForm() {
    var r = rules;
    setVal("tf", r.tf); setVal("contract", r.contract);
    $$('[data-dir]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.dir === (r.dir || "both"))); });
    setVal("etype", r.entry.type);
    setVal("orb_mins", r.entry.mins || 15); setVal("sweep_level", r.entry.level || "pdhl");
    setVal("ema_fast", r.entry.fast || 9); setVal("ema_slow", r.entry.slow || 21);
    setVal("rsi_len", r.entry.len || 14); setVal("rsi_lo", r.entry.lo || 30); setVal("rsi_hi", r.entry.hi || 70);
    setVal("fvg_min", r.entry.minPts != null ? r.entry.minPts : 5); setVal("brk_bars", r.entry.bars || 20);
    setVal("w_from", r.window.from); setVal("w_to", r.window.to);
    setVal("exit_on", !!r.exitAt); setVal("exit_at", r.exitAt || "15:55");
    var days = (r.filters && r.filters.days) || [1, 2, 3, 4, 5];
    $$('[data-day]').forEach(function (b) { b.setAttribute("aria-pressed", String(days.indexOf(+b.dataset.day) >= 0)); });
    setVal("max_day", r.filters && r.filters.maxPerDay != null ? r.filters.maxPerDay : 1);
    setVal("trend", r.filters && r.filters.trend ? r.filters.trend : 0);
    setVal("max_stop", r.filters && r.filters.maxStopPts ? r.filters.maxStopPts : "");
    setVal("stype", r.stop.type); setVal("s_pts", r.stop.v || 20); setVal("s_atr", r.stop.mult || 1.5);
    setVal("ttype", r.target.type); setVal("t_r", r.target.type === "r" ? r.target.v : 2); setVal("t_pts", r.target.type === "points" ? r.target.v : 40);
    setVal("be", r.be || 0);
    setVal("slip", r.costs.slipTicks); setVal("comm", r.costs.comm);
    showParams();
  }
  function readForm() {
    var dirB = $('[data-dir][aria-pressed="true"]');
    var days = $$('[data-day][aria-pressed="true"]').map(function (b) { return +b.dataset.day; });
    var et = getVal("etype"), st = getVal("stype"), tt = getVal("ttype");
    var entry = { type: et };
    if (et === "orb") entry.mins = num("orb_mins", 15);
    if (et === "sweep") entry.level = getVal("sweep_level");
    if (et === "ema") { entry.fast = num("ema_fast", 9); entry.slow = num("ema_slow", 21); }
    if (et === "rsi") { entry.len = num("rsi_len", 14); entry.lo = num("rsi_lo", 30); entry.hi = num("rsi_hi", 70); }
    if (et === "fvg") entry.minPts = num("fvg_min", 5);
    if (et === "breakout") entry.bars = num("brk_bars", 20);
    rules = {
      tf: getVal("tf"), contract: getVal("contract"), dir: dirB ? dirB.dataset.dir : "both", entry: entry,
      window: { from: getVal("w_from") || "00:00", to: getVal("w_to") || "23:59" },
      exitAt: getVal("exit_on") ? (getVal("exit_at") || "15:55") : "",
      filters: { days: days, maxPerDay: num("max_day", 0), trend: num("trend", 0), maxStopPts: num("max_stop", 0) },
      stop: st === "points" ? { type: "points", v: num("s_pts", 20) } : st === "atr" ? { type: "atr", mult: num("s_atr", 1.5) } : { type: "structure" },
      target: tt === "r" ? { type: "r", v: num("t_r", 2) } : tt === "points" ? { type: "points", v: num("t_pts", 40) } : { type: "none" },
      be: num("be", 0),
      costs: { slipTicks: num("slip", 1), comm: num("comm", 4) }
    };
    showParams();
  }
  function showParams() {
    var et = getVal("etype");
    $$("[data-for]").forEach(function (el) { el.hidden = el.dataset.for.split(" ").indexOf(et) < 0; });
    $('[data-s="pts"]').hidden = getVal("stype") !== "points";
    $('[data-s="atr"]').hidden = getVal("stype") !== "atr";
    $('[data-t="r"]').hidden = getVal("ttype") !== "r";
    $('[data-t="pts"]').hidden = getVal("ttype") !== "points";
    $('[data-x]').hidden = !getVal("exit_on");
    var orb1h = et === "orb" && getVal("tf") === "1h";
    $("#bt-orb-note").hidden = !orb1h;
    $("#bt-struct").textContent = { orb: "the other side of the opening range", sweep: "the tip of the sweep candle", ema: "the lowest low (or highest high) of the last 5 candles", rsi: "the lowest low (or highest high) of the last 5 candles", fvg: "the far edge of the gap", breakout: "the signal candle's low (or high)" }[et] || "the setup's own level";
    ukHints();
  }

  // UK time next to the New York window, so people in the UK don't have to do the maths
  function ukDiff() {
    try {
      var d = new Date(), f = function (tz) { var p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d); var h = +p.find(function (x) { return x.type === "hour"; }).value % 24, m = +p.find(function (x) { return x.type === "minute"; }).value; return h * 60 + m; };
      var diff = f("Europe/London") - f("America/New_York"); if (diff < -720) diff += 1440; if (diff > 720) diff -= 1440; return diff;
    } catch (e) { return 300; }
  }
  var UKD = ukDiff();
  function toUK(t) { if (!t) return ""; var p = t.split(":"), m = (+p[0] * 60 + (+p[1] || 0) + UKD + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ukHints() { $$("[data-uk]").forEach(function (el) { var v = getVal(el.dataset.uk); el.textContent = v ? "UK " + toUK(v) : ""; }); }

  // ---------- plain English summary ----------
  function describe(r) {
    var tfName = { "5m": "5-minute", "15m": "15-minute", "1h": "1-hour" }[r.tf], e = r.entry, d = r.dir === "long" ? "Buy" : r.dir === "short" ? "Sell" : "Buy or sell";
    var what = {
      orb: "when a candle closes outside the first " + e.mins + " minutes' range",
      sweep: "when price pokes past " + (e.level === "onhl" ? "the overnight" : "yesterday's") + " high or low and closes back inside (sell the high, buy the low)",
      ema: "when the " + e.fast + " EMA crosses the " + e.slow + " EMA",
      rsi: "when RSI(" + e.len + ") comes back above " + e.lo + " (buy) or below " + e.hi + " (sell)",
      fvg: "when price comes back into a fair value gap of at least " + e.minPts + " points and holds",
      breakout: "when a candle closes past the high or low of the last " + e.bars + " candles"
    }[e.type];
    var stop = r.stop.type === "points" ? r.stop.v + " points away" : r.stop.type === "atr" ? r.stop.mult + "× ATR away" : "past " + $("#bt-struct").textContent;
    var tgt = r.target.type === "r" ? r.target.v + "R (" + r.target.v + "× the risk)" : r.target.type === "points" ? r.target.v + " points" : "no fixed target";
    var t = d + " NQ on the " + tfName + " chart " + what + ", between " + r.window.from + " and " + r.window.to + " New York time (UK " + toUK(r.window.from) + " to " + toUK(r.window.to) + "). ";
    t += "Stop " + stop + ", target " + tgt + ". ";
    if (r.exitAt) t += "Anything still open closes at " + r.exitAt + " New York. ";
    if (r.filters.trend) t += "Only trades with the " + r.filters.trend + " EMA trend. ";
    if (r.filters.maxPerDay) t += "Max " + r.filters.maxPerDay + " trade" + (r.filters.maxPerDay > 1 ? "s" : "") + " a day.";
    return t;
  }

  // ---------- run ----------
  var timer = null, last = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(go, 180); }
  function go() {
    readForm();
    S.last = rules; store(S);
    var tf = rules.tf;
    getData(tf, function (c) {
      var t0 = performance.now();
      var res = BT.run(c, rules, TF_SEC[tf]);
      res.ms = Math.round(performance.now() - t0); res.tf = tf;
      last = res;
      render(res);
      if (window.BXBtPro) BXBtPro(res, BT.withDefaults(rules), c, TF_SEC[tf]);
    });
  }
  function status(t) { var el = $("#bt-status"); if (el) el.textContent = t; }

  // ---------- results ----------
  function fmtR(v, plus) { var s = (Math.round(v * 100) / 100).toFixed(2); return (plus && v > 0 ? "+" : "") + s + "R"; }
  function fmtD(v) { var s = Math.round(Math.abs(v)).toLocaleString("en-GB"); return (v < 0 ? "−$" : "$") + s; }
  function dstr(t) { var p = BT.nyParts(t), d = new Date(p.date + "T12:00:00Z"); return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "2-digit", timeZone: "UTC" }); }

  function render(res) {
    var s = res.stats, R = rules;
    $("#bt-sum").textContent = describe(R);
    var from = res.from ? dstr(res.from) : "", to = res.to ? dstr(res.to) : "";
    status("Tested on " + res.days + " trading days of real NQ " + res.tf + " candles (" + from + " to " + to + ") in " + res.ms + " ms.");
    var v = verdict(s, res);
    $("#bt-verdict").className = "bt-verdict " + v[0]; $("#bt-verdict").innerHTML = v[1];
    var k = [
      ["Total", s.n ? fmtR(s.totalR, true) : "–", s.totalR > 0 ? "up" : s.totalR < 0 ? "dn" : ""],
      ["Trades", s.n, ""],
      ["Win rate", s.n ? Math.round(s.winRate * 100) + "%" : "–", ""],
      ["Avg per trade", s.n ? fmtR(s.avgR, true) : "–", s.avgR > 0 ? "up" : s.avgR < 0 ? "dn" : ""],
      ["Profit factor", s.n ? (isFinite(s.pf) ? s.pf.toFixed(2) : "∞") : "–", ""],
      ["Worst drawdown", s.n ? "−" + s.maxDD.toFixed(1) + "R" : "–", ""],
      ["Most losses in a row", s.n ? s.streakL : "–", ""],
      ["1 " + R.contract + " every trade", s.n ? fmtD(s.usd) : "–", s.usd > 0 ? "up" : s.usd < 0 ? "dn" : ""]
    ];
    $("#bt-kpis").innerHTML = k.map(function (x) { return '<div class="bt-kpi ' + x[2] + '"><span>' + x[0] + '</span><b class="mono">' + x[1] + "</b></div>"; }).join("");
    drawEquity(s.equity);
    bars("#bt-byday", ["Mon", "Tue", "Wed", "Thu", "Fri"].map(function (d) { return [d, s.byDay[d]]; }));
    var hours = Object.keys(s.byHour).sort();
    bars("#bt-byhour", hours.map(function (h) { return [h, s.byHour[h], "UK " + toUK(h)]; }));
    bars("#bt-bydir", [["Longs", s.byDir.long], ["Shorts", s.byDir.short]]);
    var months = Object.keys(s.byMonth).sort();
    bars("#bt-bymonth", months.map(function (m) { var d = new Date(m + "-15T12:00:00Z"); return [d.toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" }), s.byMonth[m]]; }));
    trades(res.trades);
    if (res.open) status($("#bt-status").textContent + " 1 trade is still open at the end of the data, so it isn't counted.");
    var mini = $("#bt-mini");
    if (mini) { mini.classList.toggle("up", s.totalR > 0); mini.classList.toggle("dn", s.totalR < 0); mini.innerHTML = s.n ? "<b class=\"mono\">" + fmtR(s.totalR, true) + "</b> over " + s.n + " trades · " + Math.round(s.winRate * 100) + "% won <span>See results ↓</span>" : "<b>No trades</b> with these rules <span>See why ↓</span>"; }
    var extra = $("#bt-extra");
    extra.innerHTML = s.n ? "Average win <b>" + fmtR(s.avgWinR, true) + "</b> · average loss <b>" + fmtR(s.avgLossR) + "</b> · best winning run <b>" + s.streakW + "</b> · average time in a trade <b>" + Math.round(s.avgBars * (TF_SEC[res.tf] / 60)) + " min</b>" : "";
  }
  function verdict(s, res) {
    if (!s.n) return ["none", "<b>No trades.</b> Nothing matched these rules. Try a wider time window, more days, or a different timeframe." + (rules.entry.type === "orb" && rules.tf === "1h" ? " The opening range needs 5m or 15m candles." : "")];
    var small = s.n < 30 ? " <span>Only " + s.n + " trades, which is too few to trust. Aim for 30 or more (try the 1h timeframe for more history).</span>" : "";
    if (s.avgR > 0.15 && s.pf > 1.3) return ["good", "<b>This made " + fmtR(s.totalR, true) + " over " + s.n + " trades.</b> That's an average of " + fmtR(s.avgR, true) + " a trade. Promising, but test it on other periods and forward-test before trusting it." + small];
    if (s.avgR > 0) return ["meh", "<b>Roughly break-even: " + fmtR(s.totalR, true) + " over " + s.n + " trades.</b> After costs there's barely an edge here. Try one change at a time, like a trend filter or a different window." + small];
    return ["bad", "<b>This lost " + fmtR(-s.totalR) + " over " + s.n + " trades.</b> Good to know before risking money. Losing rules flipped round don't usually win either, so try a different idea." + small];
  }

  function cssv(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888"; }
  function canvasFor(cv, h) {
    var dpr = window.devicePixelRatio || 1, w = cv.clientWidth || cv.parentNode.clientWidth;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + "px";
    var x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); return { x: x, w: w, h: h };
  }
  function drawEquity(eq) {
    var cv = $("#bt-eq"), g = canvasFor(cv, 200), x = g.x, w = g.w, h = g.h, pad = { l: 44, r: 10, t: 12, b: 22 };
    x.clearRect(0, 0, w, h);
    if (eq.length < 2) return;
    var mn = Math.min.apply(null, eq), mx = Math.max.apply(null, eq); if (mx - mn < 2) { mx += 1; mn -= 1; }
    var X = function (i) { return pad.l + (w - pad.l - pad.r) * i / (eq.length - 1); }, Y = function (v) { return pad.t + (h - pad.t - pad.b) * (mx - v) / (mx - mn); };
    x.font = "11px " + (cssv("--mono") || "monospace"); x.fillStyle = cssv("--muted"); x.strokeStyle = cssv("--rule"); x.lineWidth = 1;
    var step = niceStep((mx - mn) / 4);
    for (var v = Math.ceil(mn / step) * step; v <= mx; v += step) { x.globalAlpha = .6; x.beginPath(); x.moveTo(pad.l, Y(v)); x.lineTo(w - pad.r, Y(v)); x.stroke(); x.globalAlpha = 1; x.fillText((v > 0 ? "+" : "") + (Math.round(v * 10) / 10) + "R", 2, Y(v) + 4); }
    x.strokeStyle = cssv("--ink"); x.globalAlpha = .35; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(pad.l, Y(0)); x.lineTo(w - pad.r, Y(0)); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
    var up = eq[eq.length - 1] >= 0, col = up ? cssv("--green") : cssv("--red");
    x.beginPath(); eq.forEach(function (v, i) { if (i) x.lineTo(X(i), Y(v)); else x.moveTo(X(i), Y(v)); });
    x.strokeStyle = col; x.lineWidth = 2; x.lineJoin = "round"; x.stroke();
    x.lineTo(X(eq.length - 1), Y(0)); x.lineTo(X(0), Y(0)); x.closePath(); x.globalAlpha = .12; x.fillStyle = col; x.fill(); x.globalAlpha = 1;
    x.fillStyle = cssv("--muted"); x.fillText("Trade 1", pad.l, h - 6); var lab = "Trade " + (eq.length - 1); x.fillText(lab, w - pad.r - x.measureText(lab).width, h - 6);
  }
  function niceStep(raw) { var p = Math.pow(10, Math.floor(Math.log10(raw || 1))), n = raw / p; return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * p; }
  function bars(sel, rows) {
    var el = $(sel); rows = rows.filter(function (r) { return r[1] && r[1].n; });
    if (!rows.length) { el.innerHTML = '<p class="bt-empty">No trades</p>'; return; }
    var m = Math.max.apply(null, rows.map(function (r) { return Math.abs(r[1].r); })) || 1;
    el.innerHTML = rows.map(function (r) {
      var a = r[1], w = Math.max(2, Math.abs(a.r) / m * 50);
      return '<div class="bt-bar' + (a.r >= 0 ? " up" : " dn") + '"' + (r[2] ? ' title="' + r[2] + '"' : "") + '><span class="bt-bar-k">' + r[0] + '</span><span class="bt-bar-t"><i style="width:' + w + "%;" + (a.r >= 0 ? "left:50%" : "right:50%") + '"></i></span><span class="bt-bar-v mono">' + fmtR(a.r, true) + ' <small>' + a.n + " · " + Math.round(100 * a.w / a.n) + "%</small></span></div>";
    }).join("");
  }
  var shown = 50, curTrades = [];
  function trades(tr) {
    curTrades = tr.slice().reverse(); shown = 50;
    drawTradeList();
    if (curTrades.length) showTrade(0); else { $("#bt-tc-h").textContent = "No trades to show"; var g = canvasFor($("#bt-tc"), 260); g.x.clearRect(0, 0, g.w, g.h); }
  }
  function drawTradeList() {
    var body = $("#bt-trades tbody");
    body.innerHTML = curTrades.slice(0, shown).map(function (t, i) {
      return '<tr data-i="' + i + '" tabindex="0"><td data-l="Date">' + dstr(t.t) + '</td><td data-l="Time (NY)" class="mono">' + t.time + '</td><td data-l="Side"><span class="bt-dir ' + (t.dir > 0 ? "l" : "s") + '">' + (t.dir > 0 ? "Long" : "Short") + '</span></td><td data-l="Entry" class="mono">' + t.entry.toFixed(2) + '</td><td data-l="Exit" class="mono">' + t.exit.toFixed(2) + '</td><td data-l="Why it closed">' + t.reason + '</td><td data-l="Result" class="mono ' + (t.r > 0.05 ? "up" : t.r < -0.05 ? "dn" : "") + '">' + fmtR(t.r, true) + "</td></tr>";
    }).join("");
    var more = $("#bt-more"); more.hidden = curTrades.length <= shown; more.textContent = "Show more (" + (curTrades.length - shown) + " left)";
    $("#bt-tcount").textContent = curTrades.length ? curTrades.length + " trades, newest first" : "";
  }
  function showTrade(i) {
    var t = curTrades[i]; if (!t || !last) return;
    $$("#bt-trades tr.on").forEach(function (r) { r.classList.remove("on"); });
    var row = $('#bt-trades tr[data-i="' + i + '"]'); if (row) row.classList.add("on");
    var c = DATA[last.tf === "15m" ? "15m" : last.tf === "1h" ? "1h" : "5m"];
    var a = Math.max(0, t.i - 30), b = Math.min(c.length - 1, t.exitI + 12), slice = c.slice(a, b + 1);
    $("#bt-tc-h").innerHTML = (t.dir > 0 ? "Long" : "Short") + " · " + dstr(t.t) + " " + t.time + ' NY · <b class="' + (t.r > 0.05 ? "up" : t.r < -0.05 ? "dn" : "") + '">' + fmtR(t.r, true) + "</b>";
    $("#bt-tc-why").textContent = t.why + ". Closed by " + t.reason + ".";
    var g = canvasFor($("#bt-tc"), 260), x = g.x, w = g.w, h = g.h, pd = { l: 8, r: 64, t: 10, b: 10 };
    x.clearRect(0, 0, w, h);
    var hi = -Infinity, lo = Infinity; slice.forEach(function (k) { if (k[2] > hi) hi = k[2]; if (k[3] < lo) lo = k[3]; });
    [t.stop0, t.target, t.entry, t.exit].forEach(function (v) { if (v != null) { if (v > hi) hi = v; if (v < lo) lo = v; } });
    var pad2 = (hi - lo) * .06; hi += pad2; lo -= pad2;
    var cw = (w - pd.l - pd.r) / slice.length, Y = function (v) { return pd.t + (h - pd.t - pd.b) * (hi - v) / (hi - lo); }, X = function (j) { return pd.l + cw * (j + .5); };
    // shade the trade
    x.globalAlpha = .08; x.fillStyle = cssv("--ink"); x.fillRect(X(t.i - a) - cw / 2, pd.t, X(t.exitI - a) - X(t.i - a) + cw, h - pd.t - pd.b); x.globalAlpha = 1;
    slice.forEach(function (k, j) {
      var upC = k[4] >= k[1], col = upC ? cssv("--green") : cssv("--red");
      x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 1;
      x.beginPath(); x.moveTo(X(j), Y(k[2])); x.lineTo(X(j), Y(k[3])); x.stroke();
      var y1 = Y(Math.max(k[1], k[4])), y2 = Y(Math.min(k[1], k[4]));
      x.fillRect(X(j) - Math.max(1, cw * .32), y1, Math.max(2, cw * .64), Math.max(1, y2 - y1));
    });
    function line(v, col, label, dash) {
      if (v == null) return; var y = Y(v);
      x.strokeStyle = col; x.lineWidth = 1.4; x.setLineDash(dash ? [4, 3] : []); x.beginPath(); x.moveTo(X(t.i - a) - cw / 2, y); x.lineTo(w - pd.r + 4, y); x.stroke(); x.setLineDash([]);
      x.fillStyle = col; x.font = "600 11px " + (cssv("--mono") || "monospace"); x.fillText(label, w - pd.r + 8, y + 4);
    }
    line(t.target, cssv("--green"), "Target", true);
    line(t.stop0, cssv("--red"), "Stop", true);
    line(t.entry, cssv("--ink"), "Entry");
    // entry and exit markers
    function dot(j, v, col) { x.beginPath(); x.arc(X(j), Y(v), 4.5, 0, 7); x.fillStyle = col; x.fill(); x.lineWidth = 2; x.strokeStyle = cssv("--card"); x.stroke(); }
    dot(t.i - a, t.entry, cssv("--ink")); dot(t.exitI - a, t.exit, t.r > 0 ? cssv("--green") : cssv("--red"));
  }

  // ---------- saved strategies ----------
  function paintSaved() {
    var list = S.saved || [], el = $("#bt-saved");
    el.hidden = !list.length;
    $("#bt-saved-list").innerHTML = list.map(function (x, i) { return '<li><button type="button" class="bt-chip" data-load="' + i + '">' + esc(x.name) + '</button><button type="button" class="bt-x" data-del="' + i + '" aria-label="Delete ' + esc(x.name) + '">×</button></li>'; }).join("");
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---------- events ----------
  root.addEventListener("input", function (e) { if (e.target.closest(".bt-form")) { if (e.target.name === "etype" || e.target.name === "stype" || e.target.name === "ttype" || e.target.name === "exit_on" || e.target.name === "tf") readForm(); ukHints(); schedule(); } });
  root.addEventListener("change", function (e) { if (e.target.closest(".bt-form")) schedule(); });
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button, tr[data-i]"); if (!b) return;
    if (b.dataset.dir) { $$("[data-dir]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); schedule(); }
    else if (b.dataset.day) { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); schedule(); }
    else if (b.dataset.tpl) { rules = clone(T[b.dataset.tpl].rules); rules.costs = { slipTicks: num("slip", 1), comm: num("comm", 4) }; rules.contract = getVal("contract") || "NQ"; paintForm(); $$("[data-tpl]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); $("#bt-tpl-note").textContent = T[b.dataset.tpl].note; schedule(); count("bt-tpl-" + b.dataset.tpl); }
    else if (b.dataset.load != null) { var sv = (S.saved || [])[+b.dataset.load]; if (sv) { rules = clone(sv.rules); paintForm(); schedule(); } }
    else if (b.dataset.del != null) { S.saved.splice(+b.dataset.del, 1); store(S); paintSaved(); }
    else if (b.id === "bt-save") {
      var name = (prompt("Name this strategy", ENTRY_NAMES[rules.entry.type] + " " + rules.tf) || "").trim(); if (!name) return;
      S.saved = S.saved || []; S.saved.unshift({ name: name.slice(0, 40), rules: clone(rules), at: Date.now() }); S.saved = S.saved.slice(0, 20); store(S); paintSaved(); flash(b, "Saved ✓"); count("bt-save");
    }
    else if (b.id === "bt-share") {
      var url = location.origin + location.pathname + "#s=" + toHash(rules);
      try { history.replaceState(null, "", url); } catch (e2) {}
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { flash(b, "Link copied ✓"); }, function () { flash(b, "Copy the address bar"); }); else flash(b, "Copy the address bar");
      count("bt-share");
    }
    else if (b.id === "bt-more") { shown += 50; drawTradeList(); }
    else if (b.matches("tr[data-i]")) showTrade(+b.dataset.i);
  });
  root.addEventListener("keydown", function (e) { var tr = e.target.closest && e.target.closest("tr[data-i]"); if (tr && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); showTrade(+tr.dataset.i); } });
  function flash(b, t) { var o = b.textContent; b.textContent = t; setTimeout(function () { b.textContent = o; }, 1600); }
  function count(p) { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: p, title: "Backtester", event: true }); }
  var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { if (last) { drawEquity(last.stats.equity); var on = $("#bt-trades tr.on"); showTrade(on ? +on.dataset.i : 0); } }, 150); });
  window.addEventListener("themechange", function () { if (last) { drawEquity(last.stats.equity); var on = $("#bt-trades tr.on"); showTrade(on ? +on.dataset.i : 0); } });

  // Phones: a small bar with the result while the results are off screen
  (function () {
    var mini = $("#bt-mini"), target = $("#bt-verdict"); if (!mini || !("IntersectionObserver" in window)) return;
    var vis = { form: false, res: false };
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[e.target === target ? "res" : "form"] = e.isIntersecting; }); var on = vis.form && !vis.res && window.innerWidth <= 900; mini.classList.toggle("show", on); document.body.classList.toggle("bt-mini-on", on); });
    io.observe($(".bt-form")); io.observe(target);
    mini.addEventListener("click", function () { target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); });
  })();
  paintForm(); paintSaved(); go();
})();
