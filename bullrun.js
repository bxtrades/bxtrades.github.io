// Bull Run: the BXTrades trading game. Three modes:
//   🐂 Daily Charge   solo, 7 questions a day, the same for everyone (leaderboard: Supabase floor_scores)
//   🐂🆚🐻 Bulls vs Bears  live 1v1 room (or an async "beat my score" link)
//   🏁 Stampede       live group race, 2 to 20 players
// Questions: /data/bullrun/bank.json (multiple choice + "name one"), /data/bullrun/charts/L{n}/{i}.json (chart
// questions, answers worked out from the chart), and number questions made below with fresh numbers.
// Live rooms use Supabase Realtime (broadcast + presence). The room creator runs the clock.
(function () {
  "use strict";
  var root = document.getElementById("br"); if (!root) return;
  var START = 50000, KEY = "bxt-floor-v1", EPOCH = Date.UTC(2026, 11, 12);
  var STEP = { miss: -2000, close: 500, ok: 2000, fast: 3500, top: 5000 };
  var EMO = { miss: "❌", close: "🟡", ok: "✅", fast: "⚡", top: "🎯" };
  var NAMES = { miss: "Bear swipe", close: "Close", ok: "Clean read", fast: "Sharp", top: "Sniper" };
  var LV = { 1: "🟢 Easy", 2: "🔵 Medium", 3: "⚫ Hard", 4: "💀 Boss · double stakes" };
  var TIME = { mc: 25, name: 25, chart: 30, num: 40 };
  var RANKS = [[0, "🐻", "Mauled"], [46000, "🌱", "Greenhorn"], [50000, "🐂", "Calf"], [58000, "🐃", "Bull"], [66000, "🏔️", "Summit"], [76000, "👑", "Raging Bull"]];
  var CFG = window.CLASH_CFG || {};

  // ---------- helpers ----------
  var $ = function (s, el) { return (el || root).querySelector(s); };
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || { days: {} }; } catch (e) { return { days: {} }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function ukParts(d) { var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(d || new Date()).forEach(function (x) { p[x.type] = x.value; }); return p; }
  function ukDate() { var p = ukParts(); return p.year + "-" + p.month + "-" + p.day; }
  function dayNum(iso) { var a = iso.split("-").map(Number); return Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - EPOCH) / 864e5) + 1; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function perm(n, seed) { var r = rng(seed), a = []; for (var i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-GB"); }
  function kfmt(n) { return "$" + (Math.round(n / 100) / 10).toLocaleString("en-GB") + "k"; }
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ev(n) { try { window.goatcounter && goatcounter.count({ path: n, title: "Bull Run", event: true }); } catch (e) {} }
  function fmt(n, dp) { return Number(n).toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
  function rank(b) { var r = RANKS[0]; RANKS.forEach(function (x) { if (b >= x[0]) r = x; }); return r; }
  function reduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }

  var INST = [["NQ", 20], ["ES", 50], ["MNQ", 2], ["MES", 5]];
  var NUMQ = {
    ticks: function (r) { var p = pick(r, [3, 5, 7.5, 12, 18.25, 25, 40]); return { q: "NQ moves " + p + " points. How many ticks is that?", a: p * 4, unit: "ticks", int: true, hint: "A tick on NQ is a quarter of a point.", why: p + " points × 4 ticks per point = " + p * 4 + " ticks." }; },
    pctmove: function (r) { var a = pick(r, [80, 120, 150, 200, 250, 400]), up = r() < .6, ch = pick(r, [5, 8, 12.5, 15, 20, 25, 30]) * (up ? 1 : -1), b = Math.round(a * (1 + ch / 100) * 100) / 100; var res = (b - a) / a * 100; return { q: "A stock goes from $" + a + " to $" + fmt(b, 2) + ". What's the % change?", a: Math.round(res * 10) / 10, unit: "%", dp: 1, hint: "(new − old) ÷ old × 100. A drop is a negative number.", why: "(" + fmt(b, 2) + " − " + a + ") ÷ " + a + " × 100 = " + fmt(res, 1) + "%." }; },
    contracts: function (r) { var i = pick(r, INST), risk = pick(r, [200, 250, 300, 400, 500, 600, 750, 1000, 1500]), st = pick(r, i[1] >= 20 ? [5, 8, 10, 12, 15, 20] : [10, 12, 15, 20, 25, 40]); var per = st * i[1], n = Math.floor(risk / per); if (n < 1) { risk = per * pick(r, [2, 3, 4]); n = Math.floor(risk / per); } return { q: "You want to risk $" + risk.toLocaleString("en-GB") + " with a " + st + "-point stop on " + i[0] + ". How many contracts can you trade?", a: n, unit: "contracts", int: true, hint: i[0] + " is $" + i[1] + " a point. Work out the risk per contract first, then round down.", why: "Each contract risks " + st + " × $" + i[1] + " = $" + per + ". $" + risk + " ÷ $" + per + " = " + fmt(risk / per, 2) + ", so " + n + " (always round down)." }; },
    riskusd: function (r) { var i = pick(r, INST), n = pick(r, [1, 2, 3, 4, 5, 10]), st = pick(r, [4, 6, 8, 10, 12.5, 15, 20]), a = n * st * i[1]; return { q: "You buy " + n + " " + i[0] + " contract" + (n > 1 ? "s" : "") + " with a " + st + "-point stop. How much do you lose if you're stopped out?", a: a, unit: "$", int: true, hint: i[0] + " is $" + i[1] + " a point.", why: n + " × " + st + " points × $" + i[1] + " = $" + a.toLocaleString("en-GB") + "." }; },
    rrtarget: function (r) { var long = r() < .5, e = 21000 + Math.floor(r() * 900) + pick(r, [0, .25, .5, .75]), s = pick(r, [8, 10, 12, 15, 20]), k = pick(r, [2, 3]), t = long ? e + k * s : e - k * s; return { q: "You " + (long ? "buy" : "sell") + " NQ at " + fmt(e, 2) + " with your stop at " + fmt(long ? e - s : e + s, 2) + ". What price is a 1:" + k + " target?", a: t, unit: "price", dp: 2, exact: .26, hint: "Measure entry to stop, then go " + k + " times that distance the other way.", why: "The stop is " + s + " points away, so the target is " + k * s + " points " + (long ? "above" : "below") + " entry: " + fmt(t, 2) + "." }; },
    breakeven: function (r) { var k = pick(r, [1.5, 2, 2.5, 3, 4, 5]), a = 100 / (1 + k); return { q: "You risk 1R to make " + k + "R on every trade. What win rate do you need just to break even?", a: Math.round(a * 10) / 10, unit: "%", dp: 1, hint: "Break-even win rate = 1 ÷ (1 + reward).", why: "1 ÷ (1 + " + k + ") = " + fmt(a, 1) + "%." }; },
    expectancy: function (r) { var w = pick(r, [35, 40, 45, 50, 55, 60]), a = pick(r, [1.5, 2, 2.5, 3]), x = w / 100 * a - (1 - w / 100); return { q: "Your win rate is " + w + "%. Wins average " + a + "R, losses are 1R. What's your expectancy per trade (in R)?", a: Math.round(x * 100) / 100, unit: "R", dp: 2, abs: .02, hint: "(win rate × average win) − (loss rate × 1R).", why: w / 100 + " × " + a + " − " + fmt(1 - w / 100, 2) + " × 1 = " + fmt(x, 2) + "R per trade." }; },
    recovery: function (r) { var l = pick(r, [10, 15, 20, 30, 40, 60, 75]), a = l / (100 - l) * 100; return { q: "Your account is down " + l + "%. What % gain do you need to get back to even?", a: Math.round(a * 10) / 10, unit: "%", dp: 1, hint: "You're growing a smaller account, so it takes more than " + l + "%.", why: l + " ÷ (100 − " + l + ") × 100 = " + fmt(a, 1) + "%." }; },
    fxlots: function (r) { var risk = pick(r, [100, 150, 200, 250, 300, 500]), p = pick(r, [10, 15, 20, 25, 40, 50]), a = risk / (p * 10); return { q: "EUR/USD: you want to risk $" + risk + " with a " + p + "-pip stop. How many standard lots?", a: Math.round(a * 100) / 100, unit: "lots", dp: 2, abs: .011, hint: "One standard lot on EUR/USD is about $10 a pip.", why: "$" + risk + " ÷ (" + p + " pips × $10) = " + fmt(a, 2) + " lots." }; },
    fxrisk: function (r) { var lots = pick(r, [.25, .5, 1, 1.5, 2, 3]), p = pick(r, [12, 15, 20, 30, 35, 50]), a = lots * p * 10; return { q: "You trade " + lots + " standard lots of EUR/USD with a " + p + "-pip stop. How much do you risk?", a: a, unit: "$", dp: 0, hint: "One standard lot on EUR/USD is about $10 a pip.", why: lots + " lots × " + p + " pips × $10 = $" + fmt(a, 0) + "." }; },
    goldrisk: function (r) { var micro = r() < .5, n = pick(r, [1, 2, 3, 5]), m = pick(r, [2, 3, 4.5, 6, 8, 10]), v = micro ? 10 : 100, a = n * m * v; return { q: "You hold " + n + " " + (micro ? "micro gold (MGC)" : "gold (GC)") + " contract" + (n > 1 ? "s" : "") + ". Gold drops $" + m + ". How much do you lose?", a: a, unit: "$", dp: 0, hint: (micro ? "MGC is 10 ounces" : "GC is 100 ounces") + ", so each $1 move is $" + v + " a contract.", why: n + " × $" + m + " × $" + v + " = $" + a.toLocaleString("en-GB") + "." }; },
    compound: function (r) { var n = pick(r, [3, 4, 5, 6, 8]), p = pick(r, [1, 2, 3]), a = (1 - Math.pow(1 - p / 100, n)) * 100; return { q: "You lose " + n + " trades in a row, risking " + p + "% of your CURRENT balance each time. What's your total drawdown?", a: Math.round(a * 100) / 100, unit: "%", dp: 2, abs: .06, hint: "Each loss is " + p + "% of a smaller balance, so it's a bit less than " + n * p + "%.", why: "1 − " + fmt(1 - p / 100, 2) + "^" + n + " = " + fmt(a, 2) + "%." }; },
    trailing: function (r) { var dd = pick(r, [2000, 2500, 3000]), peak = pick(r, [800, 1200, 1500, 1800]), g = pick(r, [300, 500, 700]); var room = dd - g, fl = peak - dd; return { q: "Prop firm account with a $" + dd.toLocaleString("en-GB") + " trailing drawdown. You get to +$" + peak.toLocaleString("en-GB") + " profit, then give back $" + g.toLocaleString("en-GB") + ". How much room is left before you fail?", a: room, unit: "$", int: true, hint: "The floor follows your highest point: peak minus the drawdown.", why: "The floor trailed up to " + money(fl) + " (your peak minus $" + dd.toLocaleString("en-GB") + "). You're at +$" + (peak - g).toLocaleString("en-GB") + ", so $" + room.toLocaleString("en-GB") + " of room." }; },
    bewr: function (r) { var w = pick(r, [25, 30, 35, 40, 45]), a = (1 - w / 100) / (w / 100); return { q: "Your win rate is " + w + "%. What reward-to-risk (in R) do you need just to break even?", a: Math.round(a * 100) / 100, unit: "R", dp: 2, abs: .02, hint: "Break-even R = loss rate ÷ win rate.", why: fmt(1 - w / 100, 2) + " ÷ " + fmt(w / 100, 2) + " = " + fmt(a, 2) + "R." }; },
    sizefrompct: function (r) { var acc = pick(r, [25000, 50000, 100000, 150000]), p = pick(r, [.5, 1, 2]), st = pick(r, [10, 12, 15, 20, 25]), risk = acc * p / 100, n = Math.floor(risk / (st * 2)); return { q: "$" + acc.toLocaleString("en-GB") + " account, risking " + p + "% per trade, with a " + st + "-point stop on NQ. How many MNQ contracts?", a: n, unit: "MNQ", int: true, hint: "MNQ is $2 a point. Work out the $ risk first.", why: p + "% of $" + acc.toLocaleString("en-GB") + " = $" + risk.toLocaleString("en-GB") + ". Each MNQ risks " + st + " × $2 = $" + st * 2 + ". So " + n + " contracts (rounded down)." }; }
  };

  // ---------- questions ----------
  var BANK = null;
  function loadBank() { return BANK ? Promise.resolve(BANK) : fetch("/data/bullrun/bank.json?v=1").then(function (r) { return r.json(); }).then(function (b) { BANK = b; return b; }); }
  function choose(list, key, n) { var p = perm(list.length, hash(key)); return list[p[((n % list.length) + list.length) % list.length]]; }
  // daily: n = day number. rooms/practice: n = a random seed (big number), so the set is fresh.
  function plan(n, fresh) {
    var k = fresh ? n % 1000003 : n, salt = fresh ? "r" + n : "";
    function num(level) { var L = BANK.num.filter(function (q) { return q.l === level; }); var t = choose(L, "num" + level + salt, k); var q = NUMQ[t.id](rng(hash("n" + n + t.id))); q.kind = "num"; q.l = level; return q; }
    function mc(level) { var L = BANK.mc.filter(function (q) { return q.l === level; }); var c = JSON.parse(JSON.stringify(choose(L, "mc" + level + salt, k))); c.kind = "mc"; return c; }
    function chart(level) { var c = BANK.charts[level], i = perm(c, hash("ch" + level + salt))[k % c]; return { kind: "chart", l: level, src: "/data/bullrun/charts/L" + level + "/" + i + ".json" }; }
    function name() { var c = JSON.parse(JSON.stringify(choose(BANK.name, "name" + salt, Math.floor(k / 2)))); c.kind = "name"; return c; }
    var even = k % 2 === 0;
    var Q = [mc(1), chart(1), num(2), even ? name() : mc(2), chart(3), even ? mc(3) : num(3), even ? num(4) : mc(4)];
    Q[3].l = Q[3].l || 2; Q[6].l = 4;
    return Q;
  }

  // ---------- player profile (shared with Candle Clash) ----------
  function secret() {
    var s = null; try { s = localStorage.getItem("cc-player-key"); } catch (e) {}
    if (!s || s.length < 24) { var a = new Uint8Array(24); crypto.getRandomValues(a); s = Array.from(a).map(function (b) { return b.toString(16).padStart(2, "0"); }).join(""); try { localStorage.setItem("cc-player-key", s); } catch (e) {} }
    return s;
  }
  function nick() { try { return localStorage.getItem("cc-nick") || ""; } catch (e) { return ""; } }
  function setNick(v) { try { localStorage.setItem("cc-nick", v); } catch (e) {} if (CFG.url) api("rpc/clash_rename", { method: "POST", body: { p_secret: secret(), p_nick: v } }).catch(function () {}); }
  function api(path, opts) {
    opts = opts || {};
    var h = { apikey: CFG.key, Authorization: "Bearer " + CFG.key }; if (opts.body) h["Content-Type"] = "application/json";
    return fetch(CFG.url.replace(/\/$/, "") + "/rest/v1/" + path, { method: opts.method || "GET", headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined, cache: "no-store" })
      .then(function (r) { if (!r.ok) return r.json().catch(function () { return {}; }).then(function (e) { throw new Error(e.message || "HTTP " + r.status); }); return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; }); });
  }

  // ---------- sound + buzz (synth, no files) ----------
  var muted = false; try { muted = localStorage.getItem("bxt-br-mute") === "1"; } catch (e) {}
  var AC = null;
  function tone(f, dur, type, to, at, vol) {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  var SFX = {
    ok: function () { tone(523, .12, "triangle"); tone(784, .18, "triangle", 0, .1); },
    fast: function () { tone(523, .1, "triangle"); tone(659, .1, "triangle", 0, .08); tone(988, .2, "triangle", 0, .16); },
    top: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .16, "square", 0, i * .07, .07); }); },
    close: function () { tone(440, .18, "triangle"); },
    miss: function () { tone(180, .35, "sawtooth", 70, 0, .09); },
    tick: function () { tone(880, .04, "sine", 0, 0, .04); },
    bell: function () { tone(1318, .9, "sine", 0, 0, .1); tone(1975, .7, "sine", 0, .01, .05); }
  };
  function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }

  // ---------- the scene: candlestick mountain, bulls and a bear ----------
  // y on the mountain = account balance, x = how far through the 7 questions
  var W = 360, H = 200, LO = 34000, HI = 90000;
  function yOf(b) { return 176 - (Math.max(LO, Math.min(HI, b)) - LO) / (HI - LO) * 146; }
  function xOf(i) { return 26 + i * (300 / 7); }
  function mountain(seed) {
    var r = rng(seed), out = "", p = 168, n = 34;
    for (var i = 0; i < n; i++) {
      var x = 8 + i * (344 / n), target = 168 - i * (124 / n), o = p, c = target + (r() - .5) * 18;
      var up = c < o, hi = Math.min(o, c) - r() * 7, lo = Math.max(o, c) + r() * 7, cw = 344 / n * .56;
      out += '<g class="' + (up ? "mu" : "md") + '"><line x1="' + (x + cw / 2).toFixed(1) + '" x2="' + (x + cw / 2).toFixed(1) + '" y1="' + hi.toFixed(1) + '" y2="' + lo.toFixed(1) + '"/><rect x="' + x.toFixed(1) + '" y="' + Math.min(o, c).toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + Math.max(1.5, Math.abs(c - o)).toFixed(1) + '" rx="1"/></g>';
      p = c;
    }
    return out;
  }
  function Scene(el, kind) {
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" class="sc sc-' + kind + '" aria-hidden="true">' +
      '<defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sky1"/><stop offset="1" class="sky2"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#skyG)"/>' +
      '<g class="clouds"><text x="40" y="34">☁️</text><text x="250" y="22">☁️</text><text x="170" y="48">☁️</text></g>';
    if (kind === "tug") {
      s += '<line class="tug-mid" x1="40" x2="320" y1="100" y2="100"/><line class="tug-axis" x1="180" x2="180" y1="18" y2="182"/>' +
        '<line class="tug-wick" x1="180" x2="180" y1="100" y2="100"/><rect class="tug-c" x="164" y="99" width="32" height="2" rx="3"/>' +
        '<g class="tb tb-l"><text x="62" y="118" class="big">🐂</text><text x="62" y="146" class="lbl tb-ln"></text><text x="62" y="162" class="bal tb-lb"></text></g>' +
        '<g class="tb tb-r"><text x="298" y="118" class="big">🐻</text><text x="298" y="146" class="lbl tb-rn"></text><text x="298" y="162" class="bal tb-rb"></text></g>' +
        '<text class="tug-txt" x="180" y="14">Even</text>';
    } else {
      s += '<g class="mtn">' + mountain(7) + "</g>" +
        '<line class="start" x1="8" x2="352" y1="' + yOf(START) + '" y2="' + yOf(START) + '"/><text class="start-t" x="350" y="' + (yOf(START) - 4) + '">$50k</text>' +
        '<text class="summit" x="340" y="28">🚩</text>';
      for (var i = 0; i <= 7; i++) s += '<circle class="ledge" cx="' + xOf(i) + '" cy="190" r="2.6" data-i="' + i + '"/>';
      s += '<g class="herd"></g><g class="bear"><text>🐻</text></g>';
    }
    s += '<g class="fx"></g></svg>';
    el.innerHTML = s;
    var svg = el.querySelector("svg"), herd = svg.querySelector(".herd"), bearG = svg.querySelector(".bear"), fx = svg.querySelector(".fx"), bulls = {};
    if (bearG) bearG.style.transform = "translate(410px,240px)";
    function place(g, i, b, jit) { g.style.transform = "translate(" + (xOf(i) + (jit || 0)) + "px," + yOf(b) + "px)"; }
    var api = {
      // list: [{id, nick, bal, i, me}]
      set: function (list) {
        if (kind === "tug") return;
        var seen = {};
        list.forEach(function (p, k) {
          seen[p.id] = 1;
          var g = bulls[p.id];
          if (!g) {
            g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "bull" + (p.me ? " me" : ""));
            g.innerHTML = '<text class="b" y="6">🐂</text>' + (list.length > 1 || p.nick ? '<text class="n" y="' + (list.length > 1 && k % 2 ? -20 : 18) + '">' + esc(p.me ? "You" : p.nick || "") + "</text>" : "");
            herd.appendChild(g); bulls[p.id] = g; place(g, 0, START, 0);
            g.getBoundingClientRect();
          }
          var jit = list.length > 1 ? ((k % 5) - 2) * 13 : 0;
          place(g, p.i, p.bal, jit);
          svg.querySelectorAll(".ledge").forEach(function (c) { c.classList.toggle("on", +c.dataset.i <= (list[0] || {}).i); });
        });
        Object.keys(bulls).forEach(function (id) { if (!seen[id]) { bulls[id].remove(); delete bulls[id]; } });
      },
      tug: function (L, R) {
        if (kind !== "tug") return;
        var d = (L.bal - R.bal), h = Math.max(2, Math.min(80, Math.abs(d) / 120)), up = d >= 0;
        var c = svg.querySelector(".tug-c"), w = svg.querySelector(".tug-wick");
        c.setAttribute("y", up ? 100 - h : 100); c.setAttribute("height", h); c.setAttribute("class", "tug-c " + (d === 0 ? "" : up ? "up" : "dn"));
        w.setAttribute("y1", up ? 100 - h - 8 : 92); w.setAttribute("y2", up ? 108 : 100 + h + 8);
        svg.querySelector(".tb-ln").textContent = L.nick; svg.querySelector(".tb-rn").textContent = R.nick;
        svg.querySelector(".tb-lb").textContent = kfmt(L.bal); svg.querySelector(".tb-rb").textContent = kfmt(R.bal);
        svg.querySelector(".tug-txt").textContent = d === 0 ? "Even" : (up ? "🐂 Bulls lead by " : "🐻 Bears lead by ") + kfmt(Math.abs(d));
      },
      // the bear runs in and swipes a bull
      swipe: function (id) {
        if (reduced() || !bearG) return;
        var g = bulls[id] || bulls[Object.keys(bulls)[0]]; if (!g) return;
        var m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(g.style.transform) || [0, 180, 120];
        bearG.style.transition = "transform .35s cubic-bezier(.3,1.4,.6,1)"; bearG.style.transform = "translate(" + (+m[1] + 22) + "px," + (+m[2] + 4) + "px)";
        g.classList.add("hit");
        setTimeout(function () { bearG.style.transition = "transform .6s ease-in"; bearG.style.transform = "translate(410px,240px)"; g.classList.remove("hit"); }, 650);
      },
      cheer: function (id, big) {
        if (reduced()) return;
        var g = bulls[id] || bulls[Object.keys(bulls)[0]]; if (!g) return;
        var m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(g.style.transform) || [0, 180, 120];
        var n = big ? 10 : 5, html = "";
        for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2; html += '<text class="spark" style="--dx:' + (Math.cos(a) * 26).toFixed(0) + "px;--dy:" + (Math.sin(a) * 22 - 10).toFixed(0) + 'px" x="' + m[1] + '" y="' + (m[2] - 8) + '">' + (big ? ["✨", "💚", "🎯"][i % 3] : "✨") + "</text>"; }
        fx.innerHTML = html; setTimeout(function () { fx.innerHTML = ""; }, 900);
        g.classList.add("hop"); setTimeout(function () { g.classList.remove("hop"); }, 500);
      }
    };
    return api;
  }

  // ---------- asking one question (used by every mode) ----------
  var cancelAsk = null;
  function ask(q, done) {
    if (cancelAsk) cancelAsk();
    var answered = false, timer = null, t0 = 0, limit = TIME[q.kind], lastTick = 99;
    var body = $("#brBody"), qEl = $("#brQ"), bar = $("#brBar");
    $("#brLvl").textContent = LV[q.l]; $("#brLvl").className = "br-lvl l" + q.l;
    $("#brHelp").hidden = true; $("#brHelpBtn").setAttribute("aria-expanded", "false");
    body.innerHTML = '<p class="br-loading">Loading…</p>'; qEl.textContent = "";
    function speed(chart) { var f = (Date.now() - t0) / 1000 / limit; if (chart && f <= .25) return "top"; return f <= .4 ? "fast" : "ok"; }
    function fmtAns() { return (q.unit === "$" ? "$" : "") + fmt(q.a, q.int ? 0 : (q.dp || 0)) + (q.unit === "$" || q.unit === "price" ? "" : " " + q.unit); }
    function numTier(v) {
      var a = q.a, err = Math.abs(v - a);
      if (q.int) return err === 0 ? "top" : err <= Math.max(1, Math.abs(a) * .05) ? "close" : "miss";
      var ex = q.exact != null ? q.exact : q.abs != null ? q.abs : Math.max(Math.abs(a) * .005, Math.pow(10, -(q.dp || 0)) / 2 + 1e-9);
      if (err <= ex) return "top";
      var rel = a ? err / Math.abs(a) : err;
      return rel <= .05 ? "ok" : rel <= .15 ? "close" : "miss";
    }
    function rare() { return q.a.filter(function (a) { return a.t === 3; }).slice(0, 4).map(function (a) { return a.d; }).join(", "); }
    function finish(tier, why) {
      if (answered) return; answered = true; clearInterval(timer);
      body.querySelectorAll("button,input").forEach(function (x) { x.disabled = true; });
      done(tier, why);
    }
    function showChartAnswer() {
      var f = body.querySelector(".br-ch"); if (!f) return; f.classList.add("solved");
      if (q.t === "candle") q.a.forEach(function (k) { var a = f.querySelector('g[data-i="' + k + '"]'); if (a) a.classList.add("ans"); });
    }
    function render() {
      if (q.kind === "mc") {
        qEl.textContent = q.q;
        var right = q.o[0], opts = q.o.slice(), r = rng(hash(q.q + (q.seed || ""))); for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
        body.innerHTML = '<div class="br-opts">' + opts.map(function (o, i) { return '<button type="button" class="br-o"><span class="br-key">' + "ABCD"[i] + "</span>" + esc(o) + "</button>"; }).join("") + "</div>";
        body.querySelectorAll(".br-o").forEach(function (b) {
          b.addEventListener("click", function () {
            if (answered) return; var txt = b.lastChild.textContent, ok = txt === right;
            body.querySelectorAll(".br-o").forEach(function (x) { if (x.lastChild.textContent === right) x.classList.add("right"); });
            if (!ok) b.classList.add("wrong");
            finish(ok ? speed() : "miss", q.why);
          });
        });
      } else if (q.kind === "num") {
        qEl.textContent = q.q;
        body.innerHTML = '<form class="br-in" autocomplete="off"><div class="br-field"><input id="brAns" inputmode="decimal" enterkeyhint="done" placeholder="Your answer" aria-label="Your answer"><span class="br-unit">' + esc(q.unit === "price" ? "" : q.unit) + '</span></div><button class="br-btn" type="submit">Lock in</button></form>';
        body.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); if (answered) return; var v = parseFloat(String($("#brAns").value).replace(/[£$,%\sR]/gi, "").replace(/^\+/, "")); if (isNaN(v)) return; var t = numTier(v); finish(t, (t === "top" ? "Exactly right. " : "Answer: " + fmtAns() + ". ") + q.why); });
        setTimeout(function () { try { $("#brAns").focus({ preventScroll: true }); } catch (e) {} }, 80);
      } else if (q.kind === "name") {
        qEl.textContent = q.q;
        body.innerHTML = '<form class="br-in" autocomplete="off"><div class="br-field"><input id="brAns" enterkeyhint="done" placeholder="Type an answer" aria-label="Your answer" autocapitalize="off" spellcheck="false"></div><button class="br-btn" type="submit">Lock in</button></form><p class="br-tiers">Common ✅ · less common ⚡ · rare 🎯</p>';
        body.querySelector("form").addEventListener("submit", function (e) {
          e.preventDefault(); if (answered) return;
          var v = norm($("#brAns").value); if (!v) return;
          var hit = null; q.a.forEach(function (a) { if (!hit && a.k.indexOf(v) > -1) hit = a; });
          finish(hit ? ["ok", "fast", "top"][hit.t - 1] : "miss", (hit ? "“" + hit.d + "” is a " + ["common", "less common", "rare"][hit.t - 1] + " answer. " : "That one isn't on our list of valid answers. ") + "Rare picks: " + rare() + ".");
        });
        setTimeout(function () { try { $("#brAns").focus({ preventScroll: true }); } catch (e) {} }, 80);
      } else {
        qEl.textContent = q.q.replace(/^Click /, "Tap ").replace(/\. Click /g, ". Tap ");
        body.innerHTML = '<figure class="br-ch">' + q.svg + "</figure>" + (q.t === "choice" ? '<div class="br-opts br-row">' + q.o.map(function (o, i) { return '<button type="button" class="br-o" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div>" : '<p class="br-how">' + (q.t === "candle" ? "👆 Tap a candle" : "👆 Tap a price level") + "</p>");
        var fig = body.querySelector(".br-ch"), svg = fig.querySelector("svg");
        if (q.t === "choice") {
          body.querySelectorAll(".br-o").forEach(function (b) { b.addEventListener("click", function () { if (answered) return; var ok = +b.dataset.i === q.a; body.querySelectorAll(".br-o").forEach(function (x) { if (+x.dataset.i === q.a) x.classList.add("right"); }); if (!ok) b.classList.add("wrong"); fig.classList.add("solved"); finish(ok ? speed(true) : "miss", q.why); }); });
        } else {
          var meta = svg.querySelector(".meta"), M = { x0: +meta.dataset.x0, w: +meta.dataset.w, n: +meta.dataset.n, y0: +meta.dataset.y0, h: +meta.dataset.h, lo: +meta.dataset.lo, hi: +meta.dataset.hi }, hot = null;
          svg.classList.add("dr-svg");
          var pt = function (e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
          var idx = function (p) { return Math.max(0, Math.min(M.n - 1, Math.floor((p.x - M.x0) / (M.w / M.n)))); };
          svg.addEventListener("pointermove", function (e) { if (answered || q.t !== "candle") return; var g = svg.querySelector('g[data-i="' + idx(pt(e)) + '"]'); if (hot && hot !== g) hot.classList.remove("hot"); if (g) { g.classList.add("hot"); hot = g; } });
          svg.addEventListener("click", function (e) {
            if (answered) return; var p = pt(e), ok;
            if (q.t === "candle") { var i = idx(p), g = svg.querySelector('g[data-i="' + i + '"]'); if (g) g.classList.add("picked"); ok = q.a.indexOf(i) > -1; }
            else { var y = Math.max(M.y0, Math.min(M.y0 + M.h, p.y)), pr = M.hi - (y - M.y0) / M.h * (M.hi - M.lo); var ln = document.createElementNS("http://www.w3.org/2000/svg", "line"); ln.setAttribute("class", "pick"); ln.setAttribute("x1", M.x0); ln.setAttribute("x2", M.x0 + M.w); ln.setAttribute("y1", y); ln.setAttribute("y2", y); svg.appendChild(ln); ok = pr >= q.a[0] && pr <= q.a[1]; }
            showChartAnswer(); finish(ok ? speed(true) : "miss", q.why);
          });
        }
      }
      // timer
      t0 = Date.now(); bar.style.width = "100%"; bar.className = "";
      timer = setInterval(function () {
        var left = 1 - (Date.now() - t0) / 1000 / limit, secs = Math.ceil(left * limit);
        bar.style.width = Math.max(0, left * 100) + "%"; bar.className = left < .25 ? "low" : "";
        if (secs <= 5 && secs < lastTick && secs > 0) { lastTick = secs; SFX.tick(); }
        if (left <= 0 && !answered) {
          if (q.kind === "mc") body.querySelectorAll(".br-o").forEach(function (x) { if (x.lastChild.textContent === q.o[0]) x.classList.add("right"); });
          if (q.kind === "chart") { showChartAnswer(); body.querySelectorAll(".br-o").forEach(function (x) { if (+x.dataset.i === q.a) x.classList.add("right"); }); }
          finish("miss", "Out of time. " + (q.kind === "num" ? "Answer: " + fmtAns() + ". " : "") + (q.kind === "name" ? "Rare picks: " + rare() + ". " : "") + (q.why || ""));
        }
      }, 100);
    }
    var p = q.kind === "chart" && !q.svg ? fetch(q.src).then(function (r) { return r.json(); }).then(function (c) { Object.assign(q, c); }) : Promise.resolve();
    p.then(render, function () { qEl.textContent = "This question didn't load."; finish("close", "Connection hiccup, so you get a small free point."); });
    cancelAsk = function () { answered = true; clearInterval(timer); };
    return { help: function () { return q.kind === "chart" || q.kind === "num" ? q.hint : q.kind === "name" ? "Type any correct answer. Common answers score ✅, less common ⚡, rare ones 🎯." : "Not sure? A wrong answer costs the same as running out of time, so always have a go."; } };
  }

  // ---------- screens ----------
  var S = store(), today = ukDate(), N = dayNum(today), vs = null, scene = null, cur = null;
  try { var m = location.search.match(/[?&]vs=([^&]+)/); if (m) vs = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { vs = null; }
  function playing(on) { document.body.classList.toggle("br-on", !!on); }

  function playShell(title) {
    root.innerHTML = '<section class="br-play">' +
      '<div class="br-hud"><button type="button" class="br-x" id="brQuit" aria-label="Leave game">✕</button><span class="br-n" id="brN"></span><span class="br-lvl" id="brLvl"></span><span class="br-bal" id="brBal">$50,000</span><button type="button" class="br-mute" id="brMute" aria-label="Sound on or off">' + (muted ? "🔇" : "🔊") + "</button></div>" +
      '<div class="br-scene" id="brScene"></div>' +
      '<div class="br-fuse"><i id="brBar"></i></div>' +
      '<h2 class="br-q" id="brQ"></h2>' +
      '<button type="button" class="br-help" id="brHelpBtn" aria-expanded="false">? What does this mean</button><p class="br-help-t" id="brHelp" hidden></p>' +
      '<div class="br-body" id="brBody"></div>' +
      '<div class="br-sheet" id="brSheet" hidden><div class="br-sheet-in"><p class="br-tier" id="brTier"></p><p class="br-why" id="brWhy"></p><div class="br-stand" id="brStand"></div><button class="br-btn" id="brNext" type="button">Next</button></div></div>' +
      "</section>";
    playing(true); window.scrollTo(0, 0);
    $("#brMute").addEventListener("click", function () { muted = !muted; this.textContent = muted ? "🔇" : "🔊"; try { localStorage.setItem("bxt-br-mute", muted ? "1" : "0"); } catch (e) {} });
    $("#brHelpBtn").addEventListener("click", function () { var h = $("#brHelp"), on = h.hidden; h.hidden = !on; h.textContent = cur && cur.help ? cur.help() : ""; this.setAttribute("aria-expanded", on); });
  }
  function setBal(b, d) { var el = $("#brBal"); if (!el) return; el.textContent = money(b); el.classList.remove("up", "dn"); void el.offsetWidth; if (d) el.classList.add(d > 0 ? "up" : "dn"); }
  function sheet(tier, d, why, nextLabel) {
    $("#brTier").innerHTML = '<span class="e">' + EMO[tier] + "</span> <b>" + NAMES[tier] + '</b> <span class="' + (d >= 0 ? "g" : "r") + '">' + (d >= 0 ? "+" : "") + money(d) + "</span>";
    $("#brWhy").textContent = why || ""; $("#brStand").innerHTML = "";
    var n = $("#brNext"); n.hidden = !nextLabel; n.textContent = nextLabel || "";
    $("#brSheet").hidden = false;
    setTimeout(function () { try { if (nextLabel) n.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function react(tier, id) { (SFX[tier] || SFX.ok)(); if (tier === "miss") { scene.swipe(id); buzz([60, 40, 60]); } else { scene.cheer(id, tier === "top"); buzz(20); } }

  // ---------- home ----------
  function home() {
    playing(false); if (room) leaveRoom();
    var done = S.days[N];
    root.innerHTML = '<section class="br-home">' +
      '<div class="br-hero"><div class="br-scene br-sc-hero" id="brHero"></div>' +
      '<div class="br-title"><p class="k">BXTrades · free trading game</p><h1>Bull Run</h1><p class="lead">Charge up the market. Dodge the bears.</p></div></div>' +
      (vs && vs.b ? '<div class="br-vs">🐻 <b>' + esc(vs.n || "A friend") + "</b> finished Daily Charge #" + vs.d + " on <b>" + kfmt(vs.b) + "</b> " + esc(vs.g || "") + "<br>" + (vs.d === N ? "Same questions are waiting for you. Can you beat them?" : "That was a different day, but you can still try to beat their score.") + "</div>" : "") +
      '<div class="br-modes">' +
      '<article class="br-mode m-daily"><div class="mi">🐂</div><div class="mt"><h2>Daily Charge</h2><p>7 questions, 25 seconds each, the same for everyone today. Start with a $50k account and climb.</p><small>' + (done ? "✅ Done today: " + kfmt(done.bal) + " " + rank(done.bal)[1] : "Daily Charge #" + N) + (S.streak ? " · 🔥 " + S.streak + "-day streak" : "") + '</small></div><button class="br-btn" type="button" id="brDaily">' + (done ? "See result" : "Charge 🐂") + "</button></article>" +
      '<article class="br-mode"><div class="mi">🐂<span>🆚</span>🐻</div><div class="mt"><h2>Bulls vs Bears</h2><p>Live 1v1. Same questions, one candle between you. Push it your way.</p><small>Send a friend the link</small></div><button class="br-btn ghost" type="button" id="brBvb">Start a duel</button></article>' +
      '<article class="br-mode"><div class="mi">🏁</div><div class="mt"><h2>Stampede</h2><p>Live group race for 2 to 20. Everyone charges up the same mountain.</p><small>Great for Discord nights and lives</small></div><button class="br-btn ghost" type="button" id="brStamp">Open a room</button></article>' +
      '<form class="br-join" id="brJoin" autocomplete="off"><label for="brCode">Got a room code?</label><input id="brCode" maxlength="4" placeholder="ABCD" autocapitalize="characters"><button class="br-btn ghost" type="submit">Join</button></form>' +
      "</div>" +
      '<details class="br-how-play"><summary>How scoring works</summary><ul><li>❌ Bear swipe: wrong or out of time, −$2k</li><li>🟡 Close: a number answer within 15%, +$500</li><li>✅ Clean read: right, +$2k</li><li>⚡ Sharp: right and quick, +$3.5k</li><li>🎯 Sniper: a rare answer, an exact number or a lightning chart read, +$5k</li><li>💀 The last question is the boss: double stakes</li></ul><p>Finish ranks: 🐻 Mauled · 🌱 Greenhorn · 🐂 Calf · 🐃 Bull · 🏔️ Summit · 👑 Raging Bull</p></details>' +
      '<p class="br-alt"><button type="button" class="linkish" id="brPractice">Practice round</button> · random questions, not on the leaderboard</p>' +
      (/iPhone|iPad|Android/i.test(navigator.userAgent) && !(window.matchMedia && matchMedia("(display-mode: standalone)").matches) ? '<p class="br-alt">📱 Play it like an app: ' + (/iPhone|iPad/i.test(navigator.userAgent) ? "tap Share, then <b>Add to Home Screen</b>." : "open your browser menu, then <b>Add to Home screen</b>.") + "</p>" : "") +
      "</section>";
    scene = Scene($("#brHero"), "solo"); var demo = [START, 52000, 55500, 53500, 58500, 62000, 60000, 66500], di = 0;
    scene.set([{ id: "me", bal: START, i: 0, me: false }]);
    clearInterval(home.t); if (!reduced()) home.t = setInterval(function () { if (!document.getElementById("brHero")) return clearInterval(home.t); di = (di + 1) % demo.length; scene.set([{ id: "me", bal: demo[di], i: di }]); if (demo[di] < demo[(di + demo.length - 1) % demo.length]) scene.swipe("me"); }, 1500);
    $("#brDaily").addEventListener("click", function () { if (S.days[N]) { endDaily(S.days[N].bal, S.days[N].grid, true); } else daily(false); });
    $("#brPractice").addEventListener("click", function () { daily(true); });
    $("#brBvb").addEventListener("click", function () { createRoom("bvb"); });
    $("#brStamp").addEventListener("click", function () { createRoom("stampede"); });
    $("#brJoin").addEventListener("submit", function (e) { e.preventDefault(); var c = $("#brCode").value.toUpperCase().replace(/[^A-Z]/g, ""); if (c.length === 4) joinRoom(c); });
  }

  // ---------- Daily Charge ----------
  function daily(practice) {
    loadBank().then(function () {
      var Q = plan(practice ? Math.floor(Math.random() * 1e9) : N, practice), i = 0, bal = START, grid = [];
      Q.forEach(function (q) { q.seed = N; });
      playShell(); scene = Scene($("#brScene"), "solo"); scene.set([{ id: "me", bal: bal, i: 0, me: true }]);
      SFX.bell(); ev(practice ? "br-practice-start" : "br-daily-start");
      $("#brQuit").addEventListener("click", function () { if (confirmLeave()) { if (cancelAsk) cancelAsk(); home(); } });
      function next() {
        $("#brSheet").hidden = true; $("#brN").textContent = (i + 1) + " / 7"; window.scrollTo({ top: 0, behavior: "smooth" });
        cur = ask(Q[i], function (tier, why) {
          var d = STEP[tier] * (Q[i].l === 4 ? 2 : 1); bal += d; grid.push(EMO[tier]);
          setBal(bal, d); scene.set([{ id: "me", bal: bal, i: i + 1, me: true }]); react(tier, "me");
          sheet(tier, d, why, i === 6 ? "See where you finished" : "Next");
        });
      }
      $("#brNext").addEventListener("click", function () { if (i < 6) { i++; next(); } else { if (!practice) record(bal, grid); endDaily(bal, grid, false, practice); } });
      next();
    }).catch(function () { alert("Couldn't load the questions. Check your connection and try again."); });
  }
  function confirmLeave() { return window.confirm("Leave this game? Your progress in this round will be lost."); }
  function record(bal, grid) {
    var y = N - 1;
    S.streak = S.days[y] ? (S.streak || 0) + 1 : 1;
    S.days[N] = { bal: bal, grid: grid, at: Date.now() }; save(S); ev("br-daily-done");
    if (CFG.url && nick()) api("rpc/floor_submit", { method: "POST", body: { p_secret: secret(), p_nick: nick(), p_day: today, p_bal: Math.round(bal), p_grid: grid.join("") } }).catch(function () {});
  }
  function shareText(bal, grid) { var r = rank(bal); return "🐂 Bull Run · Daily Charge #" + N + "\n" + r[1] + " " + r[2] + " · " + kfmt(bal) + "\n" + grid.join("") + "\nbxtrades.com/bullrun"; }
  function challengeUrl(bal, grid) { var p = btoa(unescape(encodeURIComponent(JSON.stringify({ n: nick() || "A friend", b: bal, g: grid.join(""), d: N })))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); return location.origin + "/bullrun?vs=" + p; }
  function share(t, msg, el) {
    if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ text: t }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { el.textContent = msg; }, function () { el.textContent = t; });
  }
  function endDaily(bal, grid, already, practice) {
    playing(false); if (cancelAsk) cancelAsk();
    var r = rank(bal);
    root.innerHTML = '<section class="br-end">' +
      '<div class="br-scene" id="brEndScene"></div>' +
      '<p class="k">' + (practice ? "Practice round" : "Daily Charge #" + N) + "</p>" +
      '<div class="br-rank"><span class="re">' + r[1] + '</span><span class="rn">' + r[2] + "</span></div>" +
      '<p class="br-final ' + (bal >= START ? "g" : "r") + '">' + money(bal) + "</p>" +
      '<p class="br-grid">' + grid.join(" ") + "</p>" +
      '<p class="br-rank-t" id="brRankT">' + (practice ? "Practice rounds don't go on the leaderboard." : bal >= START ? "You grew the account by " + money(bal - START) + "." : "The bears got you today: down " + money(START - bal) + ".") + "</p>" +
      (vs && vs.d === N && !practice ? '<div class="br-cmp"><p><b>You</b> 🐂 ' + kfmt(bal) + " " + grid.join("") + "</p><p><b>" + esc(vs.n || "Friend") + "</b> 🐻 " + kfmt(vs.b) + " " + esc(vs.g || "") + '</p><p class="res">' + (bal === vs.b ? "Dead heat 🤝" : bal > vs.b ? "🐂 Bulls win! You beat them." : "🐻 " + esc(vs.n || "They") + " wins this one. Rematch tomorrow?") + "</p></div>" : "") +
      (practice ? "" : '<div class="br-acts"><button class="br-btn" id="brShare" type="button">Share result</button><button class="br-btn ghost" id="brChal" type="button">🐻 Challenge a friend</button></div><p class="br-copied" id="brCopied" role="status"></p>') +
      (practice ? "" : '<div class="br-nick"><label for="brNick">Your name on the leaderboard</label><div class="row"><input id="brNick" maxlength="24" autocomplete="nickname" placeholder="Nickname" value="' + esc(nick()) + '"><button class="br-btn ghost" id="brNickSave" type="button">Save</button></div></div>' +
        '<h2 class="br-h2">Today\'s top traders</h2><ol class="br-lb" id="brLb"><li class="muted">Loading…</li></ol>' +
        '<p class="br-next">Next Daily Charge in <b id="brCount">--:--:--</b></p>') +
      '<div class="br-acts"><button class="br-btn ghost" id="brAgain" type="button">' + (practice ? "Another practice round" : "Practice round") + '</button><button class="br-btn ghost" id="brHome" type="button">All modes</button></div>' +
      "</section>";
    window.scrollTo(0, 0);
    scene = Scene($("#brEndScene"), "solo"); scene.set([{ id: "me", bal: START, i: 0, me: true }]); setTimeout(function () { scene.set([{ id: "me", bal: bal, i: 7, me: true }]); if (bal >= 66000) scene.cheer("me", true); }, 250);
    if (!already && !practice) { if (bal >= 58000) SFX.top(); }
    $("#brAgain").addEventListener("click", function () { daily(true); });
    $("#brHome").addEventListener("click", home);
    if (practice) return;
    $("#brShare").addEventListener("click", function () { ev("br-share"); share(shareText(bal, grid), "Result copied. Paste it anywhere.", $("#brCopied")); });
    $("#brChal").addEventListener("click", function () { ev("br-challenge"); share("🐂 vs 🐻 Can you beat my Bull Run? I got " + kfmt(bal) + " " + grid.join("") + "\n" + challengeUrl(bal, grid), "Challenge link copied. Send it to a friend.", $("#brCopied")); });
    $("#brNickSave").addEventListener("click", function () { var v = $("#brNick").value.trim().slice(0, 24); if (!v) return; setNick(v); $("#brCopied").textContent = "Saved. You're on the board as " + v + "."; if (S.days[N] && CFG.url) setTimeout(function () { api("rpc/floor_submit", { method: "POST", body: { p_secret: secret(), p_nick: v, p_day: today, p_bal: Math.round(S.days[N].bal), p_grid: S.days[N].grid.join("") } }).catch(function () {}).then(lb); }, 400); });
    countdown(); lb();
    function lb() {
      var L = $("#brLb"); if (!L) return;
      if (!CFG.url) { L.innerHTML = '<li class="muted">Leaderboard unavailable.</li>'; return; }
      api("floor_scores?select=player,bal,grid&day=eq." + today + "&order=bal.desc,created_at.asc&limit=200").then(function (rows) {
        rows = rows || [];
        if (!rows.length) { L.innerHTML = '<li class="muted">' + (nick() ? "No scores yet today. You could be first." : "Add a nickname above to put your score on the board.") + "</li>"; return; }
        var ids = rows.slice(0, 20).map(function (r) { return r.player; });
        return api("clash_players?select=id,nick&id=in.(" + ids.join(",") + ")").then(function (ps) {
          var nm = {}; (ps || []).forEach(function (p) { nm[p.id] = p.nick; });
          L.innerHTML = rows.slice(0, 20).map(function (r, i) { return '<li><span class="p">' + (["🥇", "🥈", "🥉"][i] || (i + 1) + ".") + '</span><span class="n">' + esc(nm[r.player] || "Trader") + " " + rank(r.bal)[1] + '</span><span class="b">' + kfmt(r.bal) + '</span><span class="gr">' + esc(r.grid) + "</span></li>"; }).join("");
          var below = rows.filter(function (r) { return r.bal < bal; }).length;
          if (rows.length > 1 && $("#brRankT")) $("#brRankT").textContent += " Better than " + Math.round(below / (rows.length - 1) * 100) + "% of traders today.";
        });
      }).catch(function () { L.innerHTML = '<li class="muted">Couldn\'t load the leaderboard.</li>'; });
    }
  }
  function countdown() {
    function tick() { var el = document.getElementById("brCount"); if (!el) return clearInterval(countdown.t); var p = ukParts(), s = 86400 - (+p.hour * 3600 + +p.minute * 60 + +p.second); el.textContent = Math.floor(s / 3600) + ":" + String(Math.floor(s % 3600 / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
    clearInterval(countdown.t); tick(); countdown.t = setInterval(tick, 1000);
  }

  // ---------- live rooms: Bulls vs Bears (1v1) and Stampede (group) ----------
  // Supabase Realtime: everyone in the room joins channel "bullrun-CODE". Presence lists the players;
  // broadcast messages run the game. The host (room creator, or the longest-connected player if they leave)
  // starts the game, sends each question and decides when to reveal. Everyone works out the scores
  // from the answers everyone sends, so there's no server code.
  var room = null, SB = null;
  var MODES = { bvb: ["Bulls vs Bears", "🐂🆚🐻", "Live 1v1. Same questions, one candle between you."], stampede: ["Stampede", "🏁", "Live group race. Everyone charges up the same mountain."] };
  function loadSB() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function myId() { var id = null; try { id = sessionStorage.getItem("bxt-br-id"); } catch (e) {} if (!id) { id = Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem("bxt-br-id", id); } catch (e) {} } return id; }
  function code4() { var A = "ABCDEFGHJKMNPQRSTUVWXYZ", s = ""; for (var i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
  function roomUrl(c) { return location.origin + "/bullrun?room=" + c; }
  function createRoom(mode) { var c = code4(); try { history.replaceState(null, "", "/bullrun?room=" + c); } catch (e) {} ev("br-room-create-" + mode); joinRoom(c, mode, true); }
  function simple(html) { playing(false); root.innerHTML = '<section class="br-room">' + html + "</section>"; window.scrollTo(0, 0); }

  function askNick(cb) {
    simple('<p class="k">Live room</p><h1 class="br-h1">Pick your trader name</h1><p class="lead">This is what everyone in the room sees.</p><form class="br-in" id="brNickF" autocomplete="off"><div class="br-field"><input id="brNickI" maxlength="24" placeholder="Nickname" autocomplete="nickname"></div><button class="br-btn" type="submit">Join</button></form><p class="br-alt"><button type="button" class="linkish" id="brBack">Back</button></p>');
    $("#brNickI").focus();
    $("#brNickF").addEventListener("submit", function (e) { e.preventDefault(); var v = $("#brNickI").value.trim().slice(0, 24); if (!v) return; setNick(v); cb(); });
    $("#brBack").addEventListener("click", function () { try { history.replaceState(null, "", "/bullrun"); } catch (e) {} home(); });
  }

  function joinRoom(code, mode, isHost) {
    if (!nick()) return askNick(function () { joinRoom(code, mode, isHost); });
    if (!CFG.url) { simple("<p>Live rooms are unavailable right now.</p>"); return; }
    simple('<p class="k">Room ' + esc(code) + '</p><h1 class="br-h1">Connecting…</h1><p class="lead">Finding the herd.</p>');
    try { history.replaceState(null, "", "/bullrun?room=" + code); } catch (e) {}
    Promise.all([loadSB(), loadBank()]).then(function () {
      SB = SB || window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false, autoRefreshToken: false } });
      if (room) leaveRoom(true);
      var me = myId();
      room = { code: code, mode: mode || null, me: me, host: !!isHost, hostId: null, players: {}, order: [], scores: {}, last: {}, phase: "lobby", Q: null, i: -1, seed: 0, at: Date.now(), timers: [] };
      var ch = SB.channel("bullrun-" + code, { config: { broadcast: { self: true }, presence: { key: me } } });
      room.ch = ch;
      ch.on("presence", { event: "sync" }, onPresence);
      ch.on("broadcast", { event: "m" }, function (m) { try { onMsg(m.payload || {}); } catch (e) { console.error(e); } });
      ch.subscribe(function (st) {
        if (st === "SUBSCRIBED") { ch.track({ nick: nick(), at: room.at, host: room.host, mode: room.mode }); ev("br-room-join"); lobby(); }
        else if ((st === "CHANNEL_ERROR" || st === "TIMED_OUT") && room && room.phase === "lobby" && !room.ok) roomError();
      });
      setTimeout(function () { if (room && !room.ok) roomError(); }, 9000);
    }).catch(roomError);
  }
  function roomError() { simple('<h1 class="br-h1">Couldn\'t reach the room</h1><p class="lead">Check your connection and try again.</p><div class="br-acts"><button class="br-btn" id="brRetry" type="button">Try again</button><button class="br-btn ghost" id="brBack" type="button">All modes</button></div>'); var c = room && room.code; leaveRoom(true); $("#brRetry").addEventListener("click", function () { if (c) joinRoom(c); else home(); }); $("#brBack").addEventListener("click", function () { try { history.replaceState(null, "", "/bullrun"); } catch (e) {} home(); }); }
  function leaveRoom(quiet) {
    if (!room) return;
    room.timers.forEach(clearTimeout); clearInterval(room.cd);
    try { room.ch.untrack(); SB.removeChannel(room.ch); } catch (e) {}
    room = null; if (cancelAsk) cancelAsk();
    if (!quiet) { try { history.replaceState(null, "", "/bullrun"); } catch (e) {} }
  }
  function later(fn, ms) { if (!room) return; room.timers.push(setTimeout(function () { if (room) fn(); }, ms)); }
  function send(p) { if (room) room.ch.send({ type: "broadcast", event: "m", payload: p }); }

  function onPresence() {
    if (!room) return; room.ok = true;
    var st = room.ch.presenceState(), P = {};
    Object.keys(st).forEach(function (k) { var m = st[k][0]; if (m) P[k] = m; });
    room.players = P;
    room.order = Object.keys(P).sort(function (a, b) { return (P[a].at - P[b].at) || (a < b ? -1 : 1); });
    var h = room.order.filter(function (k) { return P[k].host; })[0] || room.order[0];
    var was = room.hostId === room.me; room.hostId = h;
    room.mode = room.mode || (P[h] && P[h].mode) || "stampede";
    var amHost = h === room.me;
    if (amHost && !was && room.phase !== "lobby" && room.phase !== "end") resumeAsHost();
    if (room.phase === "lobby") lobby(); else paintRoom();
  }
  function active() { var ids = room.order.slice(); return room.mode === "bvb" ? ids.slice(0, 2) : ids.slice(0, 20); }
  function isPlayer(id) { return active().indexOf(id) > -1; }
  function nickOf(id) { return id === room.me ? nick() : (room.players[id] || {}).nick || (room.scores[id] || {}).nick || "Trader"; }

  // ----- lobby -----
  function lobby() {
    if (!room) return; room.phase = "lobby";
    var M = MODES[room.mode] || MODES.stampede, amHost = room.hostId === room.me, ids = room.order, need = 2, full = room.mode === "bvb" && ids.length > 2;
    playing(false);
    root.innerHTML = '<section class="br-room br-lobby">' +
      '<p class="k">' + M[1] + " " + M[0] + "</p>" +
      '<h1 class="br-h1">Room <span class="br-code">' + esc(room.code) + "</span></h1>" +
      '<p class="lead">' + M[2] + "</p>" +
      '<div class="br-invite"><input readonly value="' + esc(roomUrl(room.code)) + '" aria-label="Invite link"><button class="br-btn" id="brInv" type="button">Copy invite link</button></div><p class="br-copied" id="brCopied" role="status"></p>' +
      '<h2 class="br-h2">Players (' + ids.length + (room.mode === "bvb" ? "/2" : "") + ")</h2>" +
      '<ul class="br-players">' + ids.map(function (id, k) { var p = room.players[id]; return '<li class="' + (id === room.me ? "me" : "") + (room.mode === "bvb" && k > 1 ? " spec" : "") + '"><span class="av">' + (room.mode === "bvb" ? (k === 0 ? "🐂" : k === 1 ? "🐻" : "👀") : "🐂") + "</span><b>" + esc(p.nick) + "</b>" + (id === room.hostId ? '<span class="tag">host</span>' : "") + (id === room.me ? '<span class="tag you">you</span>' : "") + (room.mode === "bvb" && k > 1 ? '<span class="tag">watching</span>' : "") + "</li>"; }).join("") + "</ul>" +
      (amHost ? '<button class="br-btn big" id="brGo" type="button"' + (ids.length < need ? " disabled" : "") + ">" + (ids.length < need ? "Waiting for players…" : "Start the run 🔔") + "</button>" : '<p class="br-wait">Waiting for <b>' + esc(nickOf(room.hostId)) + "</b> to start…</p>") +
      (full && !isPlayer(room.me) ? '<p class="br-wait">This duel is full. You can watch.</p>' : "") +
      '<p class="br-alt"><button type="button" class="linkish" id="brLeave">Leave room</button></p></section>';
    $("#brInv").addEventListener("click", function () { var t = "🐂 Join my Bull Run " + M[0] + " room: " + roomUrl(room.code); share(t, "Invite copied. Send it to your friends or Discord.", $("#brCopied")); });
    $("#brLeave").addEventListener("click", function () { leaveRoom(); home(); });
    if (amHost && $("#brGo")) $("#brGo").addEventListener("click", function () { if (room.order.length < 2) return; startGame(); });
  }

  // ----- host controls -----
  function startGame() { var seed = Math.floor(Math.random() * 1e9); send({ t: "start", seed: seed, mode: room.mode }); later(function () { sendQ(0); }, 3200); }
  function sendQ(i) {
    send({ t: "q", i: i, seed: room.seed, mode: room.mode });
    var q = room.Q[i], lim = (TIME[q.kind] + (q.kind === "chart" ? 1.5 : .5)) * 1000 + 1200;
    room.qDeadline = setTimeout(function () { if (room && room.i === i && room.phase === "q") reveal(i); }, lim); room.timers.push(room.qDeadline);
  }
  function reveal(i) { if (!room || room.revealed === i) return; room.revealed = i; clearTimeout(room.qDeadline); send({ t: "rev", i: i }); later(function () { if (i < 6) sendQ(i + 1); else send({ t: "end" }); }, 6000); }
  function checkAll(i) { if (room.hostId !== room.me || room.phase !== "q" || room.i !== i) return; var ids = active(), done = ids.every(function (id) { return (room.last[id] || {}).i === i; }); if (done) later(function () { reveal(i); }, 700); }
  function resumeAsHost() { if (room.phase === "q") later(function () { reveal(room.i); }, 4000); else if (room.phase === "rev") later(function () { if (room.i < 6) sendQ(room.i + 1); else send({ t: "end" }); }, 4000); }

  // ----- everyone -----
  function ensure(id) { if (!room.scores[id]) room.scores[id] = { bal: START, grid: [], i: 0, nick: nickOf(id) }; return room.scores[id]; }
  function onMsg(p) {
    if (!room) return;
    if (p.t === "start") { room.seed = p.seed; room.mode = p.mode || room.mode; room.Q = plan(p.seed, true); room.Q.forEach(function (q) { q.seed = p.seed; }); room.scores = {}; room.last = {}; room.i = -1; room.revealed = -1; room.phase = "go"; active().forEach(ensure); getReady(); }
    else if (p.t === "q") {
      if (room.seed !== p.seed || !room.Q) { room.seed = p.seed; room.mode = p.mode || room.mode; room.Q = plan(p.seed, true); room.Q.forEach(function (q) { q.seed = p.seed; }); room.scores = room.scores || {}; }
      room.i = p.i; room.phase = "q"; active().forEach(ensure); showQ(p.i);
    }
    else if (p.t === "a") { var s = ensure(p.id); s.bal = p.bal; s.grid = (p.g || "").match(/❌|🟡|✅|⚡|🎯/g) || []; s.i = p.i + 1; s.nick = p.n || s.nick; room.last[p.id] = { i: p.i, tier: p.tier }; paintRoom(); updateWait(); checkAll(p.i); }
    else if (p.t === "rev") { room.phase = "rev"; if (room.myOpen === p.i) { if (cancelAsk) cancelAsk(); answer(p.i, "miss", "Out of time. " + (room.Q[p.i].why || "")); } showStand(p.i); }
    else if (p.t === "end") { room.phase = "end"; podium(); }
    else if (p.t === "lobby") { room.phase = "lobby"; room.scores = {}; room.Q = null; lobby(); }
  }
  function getReady() {
    playShell(); $("#brN").textContent = "Get ready"; $("#brLvl").textContent = MODES[room.mode][1] + " " + MODES[room.mode][0];
    $("#brQuit").addEventListener("click", function () { if (confirmLeave()) { leaveRoom(); home(); } });
    $("#brHelpBtn").hidden = true;
    scene = Scene($("#brScene"), room.mode === "bvb" ? "tug" : "herd"); paintRoom();
    var n = 3; $("#brQ").textContent = "The bell rings in 3…"; SFX.tick();
    clearInterval(room.cd); room.cd = setInterval(function () { n--; if (n > 0) { $("#brQ").textContent = "The bell rings in " + n + "…"; SFX.tick(); } else { clearInterval(room.cd); $("#brQ").textContent = "🔔"; SFX.bell(); } }, 1000);
    $("#brNext").addEventListener("click", function () { $("#brSheet").hidden = true; });
  }
  function showQ(i) {
    if (!$("#brBody") || !scene) getReady();
    clearInterval(room.cd); $("#brSheet").hidden = true; $("#brHelpBtn").hidden = false;
    $("#brN").textContent = (i + 1) + " / 7"; window.scrollTo({ top: 0, behavior: "smooth" });
    var mine = ensure(room.me); setBal(mine.bal);
    if (!isPlayer(room.me)) { $("#brQ").textContent = "You're watching this one."; $("#brBody").innerHTML = '<p class="br-wait">The duel is full, so you\'re a spectator. Join the next room!</p>'; return; }
    room.myOpen = i;
    cur = ask(room.Q[i], function (tier, why) { answer(i, tier, why); });
  }
  function answer(i, tier, why) {
    if (room.myOpen !== i) return; room.myOpen = -1;
    var s = ensure(room.me), d = STEP[tier] * (room.Q[i].l === 4 ? 2 : 1);
    s.bal += d; s.grid.push(EMO[tier]); s.i = i + 1;
    setBal(s.bal, d); react(tier, room.me);
    send({ t: "a", id: room.me, n: nick(), i: i, tier: tier, bal: s.bal, g: s.grid.join("") });
    sheet(tier, d, why, null); updateWait();
  }
  function updateWait() {
    if (!room || room.phase !== "q" || !$("#brStand") || $("#brSheet").hidden) return;
    var ids = active(), done = ids.filter(function (id) { return (room.last[id] || {}).i === room.i; }).length;
    $("#brStand").innerHTML = '<p class="br-wait">⏳ ' + done + " of " + ids.length + " answered…</p>";
  }
  function standings() { return active().map(function (id) { var s = ensure(id); return { id: id, nick: nickOf(id), bal: s.bal, grid: s.grid, i: s.i, me: id === room.me }; }).sort(function (a, b) { return b.bal - a.bal; }); }
  function paintRoom() {
    if (!room || !scene || !$("#brScene")) return;
    var L = standings();
    if (room.mode === "bvb") {
      var ids = active(), a = ensure(ids[0]), b = ids[1] ? ensure(ids[1]) : { bal: START };
      scene.tug({ nick: ids[0] === room.me ? "You" : nickOf(ids[0]), bal: a.bal }, { nick: ids[1] ? (ids[1] === room.me ? "You" : nickOf(ids[1])) : "…", bal: b.bal });
    } else scene.set(L.map(function (p) { return { id: p.id, nick: p.nick, bal: p.bal, i: Math.max(0, p.i), me: p.me }; }));
  }
  function showStand(i) {
    paintRoom();
    if ($("#brSheet").hidden) { $("#brTier").innerHTML = "<b>Round " + (i + 1) + " results</b>"; $("#brWhy").textContent = ""; $("#brNext").hidden = true; $("#brSheet").hidden = false; }
    var L = standings();
    var tierOf = function (id) { var l = room.last[id]; return l && l.i === i ? EMO[l.tier] : "💤"; };
    $("#brStand").innerHTML = '<ol class="br-standings">' + L.map(function (p, k) { return '<li class="' + (p.me ? "me" : "") + '"><span class="p">' + (["🥇", "🥈", "🥉"][k] || k + 1 + ".") + '</span><span class="n">' + esc(p.me ? "You" : p.nick) + '</span><span class="t">' + tierOf(p.id) + '</span><span class="b">' + kfmt(p.bal) + "</span></li>"; }).join("") + "</ol>" +
      '<p class="br-wait" id="brCd">' + (i < 6 ? "Next question in 6…" : "Final results in 6…") + "</p>";
    var n = 6; clearInterval(room.cd); room.cd = setInterval(function () { n--; var el = document.getElementById("brCd"); if (!el || n <= 0) return clearInterval(room.cd); el.textContent = (i < 6 ? "Next question in " : "Final results in ") + n + "…"; }, 1000);
  }
  function podium() {
    if (cancelAsk) cancelAsk(); clearInterval(room.cd); playing(false);
    var L = standings(), me = L.filter(function (p) { return p.me; })[0], pos = L.indexOf(me) + 1, amHost = room.hostId === room.me, bvb = room.mode === "bvb";
    var head = bvb ? (L.length > 1 && L[0].bal === L[1].bal ? "Dead heat 🤝" : (active()[0] === L[0].id ? "🐂 Bulls win!" : "🐻 Bears win!")) : "🏁 Stampede results";
    root.innerHTML = '<section class="br-end br-pod">' +
      '<div class="br-scene" id="brEndScene"></div>' +
      '<p class="k">' + MODES[room.mode][1] + " " + MODES[room.mode][0] + " · Room " + esc(room.code) + "</p>" +
      '<h1 class="br-h1">' + head + "</h1>" +
      (me ? '<p class="br-rank-t">' + (bvb ? (pos === 1 && L[0].bal !== (L[1] || {}).bal ? "You won the duel" : pos === 2 ? "You lost this one" : "Even") : "You finished " + ordinal(pos) + " of " + L.length) + " with <b>" + kfmt(me.bal) + "</b> " + rank(me.bal)[1] + "</p>" : "") +
      '<ol class="br-podium">' + L.slice(0, 20).map(function (p, k) { var r = rank(p.bal); return '<li class="' + (p.me ? "me" : "") + '"><span class="p">' + (["🥇", "🥈", "🥉"][k] || k + 1 + ".") + '</span><span class="n">' + esc(p.me ? "You" : p.nick) + " " + r[1] + '</span><span class="b">' + kfmt(p.bal) + '</span><span class="gr">' + p.grid.join("") + "</span></li>"; }).join("") + "</ol>" +
      '<div class="br-acts">' + (amHost ? '<button class="br-btn" id="brRe" type="button">Rematch 🔁</button>' : '<p class="br-wait">Waiting for the host to start a rematch…</p>') + '<button class="br-btn ghost" id="brShareR" type="button">Share</button><button class="br-btn ghost" id="brLeave" type="button">Leave</button></div><p class="br-copied" id="brCopied" role="status"></p></section>';
    window.scrollTo(0, 0);
    scene = Scene($("#brEndScene"), bvb ? "tug" : "herd"); paintRoom(); if (me && pos === 1) { SFX.top(); scene.cheer(room.me, true); }
    if (amHost) $("#brRe").addEventListener("click", function () { send({ t: "lobby" }); });
    $("#brLeave").addEventListener("click", function () { leaveRoom(); home(); });
    $("#brShareR").addEventListener("click", function () { share("🐂 Bull Run " + MODES[room.mode][0] + ": I finished " + ordinal(pos) + " of " + L.length + " with " + kfmt(me ? me.bal : START) + " " + (me ? me.grid.join("") : "") + "\nPlay: bxtrades.com/bullrun", "Copied. Paste it anywhere.", $("#brCopied")); });
    ev("br-room-end-" + room.mode);
  }
  function ordinal(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  // ---------- start ----------
  var rm = location.search.match(/[?&]room=([A-Za-z]{4})/);
  if (rm) joinRoom(rm[1].toUpperCase()); else home();
})();
