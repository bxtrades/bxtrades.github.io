// Bull Run: the BXTrades trading game. Three modes:
//   🐂 Daily Charge   solo, 7 questions a day, the same for everyone (leaderboard: Supabase floor_scores)
//   🐂🆚🐻 Bulls vs Bears  live 1v1 room (or an async "beat my score" link)
//   🏁 Stampede       live group race, 2 to 20 players
// Questions: /data/bullrun/bank.json (multiple choice + "name one"), /data/bullrun/charts/L{n}/{i}.json (chart
// questions, answers worked out from the chart), and number questions made below with fresh numbers.
// Live rooms use Supabase Realtime (broadcast + presence). The room creator runs the clock.
(function () {
  "use strict";
  var ART = window.BRArt, ic = ART.icon;
  var root = document.getElementById("br"); if (!root) return;
  var START = 50000, KEY = "bxt-floor-v1", EPOCH = Date.UTC(2026, 11, 12);
  var STEP = { miss: -2000, close: 500, ok: 2000, fast: 3500, top: 5000 };
  var EMO = { miss: "❌", close: "🟡", ok: "✅", fast: "⚡", top: "🎯" };
  var NAMES = { miss: "Bear swipe", close: "Close", ok: "Clean read", fast: "Sharp", top: "Sniper" };
  var LV = { 1: "Easy", 2: "Medium", 3: "Hard", 4: "Boss · double stakes" };
  var TIME = { mc: 25, name: 25, chart: 30, num: 40 };
  // Krillion-style rarity names for "name one" answers
  var RARE = { 1: { k: "herd", e: "🐑", n: "Herd pick" }, 2: { k: "lone", e: "🐂", n: "Lone Bull" }, 3: { k: "uni", e: "🦄", n: "Unicorn" }, diamond: { k: "dia", e: "💎", n: "Diamond: almost nobody said that" } };
  var RANKS = [[0, "🐻", "Mauled"], [46000, "🌱", "Greenhorn"], [50000, "🐂", "Calf"], [58000, "🐃", "Bull"], [66000, "🏔️", "Summit"], [76000, "👑", "Raging Bull"], [100000, "☁️", "Cloud Nine"], [130000, "🚀", "Liftoff"], [180000, "🌙", "To the Moon"], [260000, "🪐", "Deep Space"]];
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
  function money(n) { return (n < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-GB"); }
  function kfmt(n) { return (n < 0 ? "−$" : "$") + (Math.round(Math.abs(n) / 100) / 10).toLocaleString("en-GB") + "k"; }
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
  function loadBank() { return BANK ? Promise.resolve(BANK) : fetch("/data/bullrun/bank.json?v=13").then(function (r) { return r.json(); }).then(function (b) { BANK = b; return b; }); }
  function choose(list, key, n) { var p = perm(list.length, hash(key)); return list[p[((n % list.length) + list.length) % list.length]]; }
  // daily: n = day number. rooms/practice: n = a random seed (big number), so the set is fresh.
  // o (rooms only): { n: how many questions, diff: "easy" | "mixed" | "hard" }. No o = the classic 7.
  function plan(n, fresh, o) {
    var k = fresh ? n % 1000003 : n, salt = fresh ? "r" + n : "", J = 0;
    function num(level) { var L = BANK.num.filter(function (q) { return q.l === level; }); var t = choose(L, "num" + level + salt, k + J); var q = t.id ? NUMQ[t.id](rng(hash("n" + n + t.id + (J || "")))) : JSON.parse(JSON.stringify(t)); q.kind = "num"; q.l = level; return q; }
    function mc(level) { var L = BANK.mc.filter(function (q) { return (!fresh && q.w && n < q.wd ? q.w : q.l) === level && (fresh || ((!q.d || q.d <= n) && q.tag !== "truefalse")); }); var c = JSON.parse(JSON.stringify(choose(L, "mc" + level + salt, k + J))); c.kind = "mc"; return c; }
    function chart(level) { var c = BANK.charts[level], i = perm(c, hash("ch" + level + salt))[(k + J) % c]; return { kind: "chart", l: level, src: "/data/bullrun/charts/L" + level + "/" + i + ".json" }; }
    function name() { var c = JSON.parse(JSON.stringify(choose(BANK.name, "name" + salt, Math.floor(k / 2) + J))); c.kind = "name"; return c; }
    var even = k % 2 === 0;
    if (o && !(o.n === 7 && o.diff === "mixed")) {
      var SLOTS = {
        easy: ["mc1", "mc1", "chart1", "mc2", "mc1", "mc2", "chart1", "mc2", "mc1", "mc2", "mc1", "chart1", "mc2", "mc2"],
        mixed: ["mc1", "chart1", "num2", even ? "name" : "mc2", "chart3", even ? "mc3" : "num3", "mc2", "chart2", "mc1", even ? "num3" : "name", "mc3", "chart1", "mc2", "num2"],
        hard: ["mc2", "chart2", "num3", "mc3", "chart3", "name", "mc3", "chart3", "num3", "mc4", "chart3", "mc3", "num4", "mc4"]
      }[o.diff] || [], used = {}, out = [];
      var want = Math.max(1, (o.n || 7) - 1), list = [];
      for (var si = 0; si < want; si++) list.push(SLOTS[si % SLOTS.length]);
      list.forEach(function (sl) {
        J = used[sl] = (used[sl] || 0) + 1; J--;
        var lv = +sl.slice(-1), kind = sl.replace(/\d$/, "");
        out.push(kind === "mc" ? mc(lv) : kind === "chart" ? chart(lv) : kind === "num" ? num(lv) : name());
      });
      var bk = o.diff === "easy" ? "mc2" : even ? "num4" : "mc4";
      J = used[bk] || 0;   // carry on from where that slot type got to, so the boss is never a repeat of an earlier question
      var boss = o.diff === "easy" ? mc(2) : even ? num(4) : mc(4); boss.l = 4; out.push(boss); J = 0;
      out.forEach(function (q) { q.l = q.l || 2; });
      return out;
    }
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

  // ---------- the world: full-screen, behind everything ----------
  // climb: a tall mountain world. Your bull's height = your balance, and each answer builds a candle under it.
  //        The camera follows the bull up, and the sky goes from meadow to clouds to space.
  // duel:  bull on the left, bear on the right, one giant candle between them.
  // pen:   a paddock where everyone's bull wanders while the room fills up. Tap to walk yours.
  var FLAGS = [[50000, "🐂", "Calf"], [58000, "🐃", "Bull"], [66000, "🏔️", "Summit"], [76000, "👑", "Raging Bull"]];
  function World(el, mode, opts) {
    opts = opts || {};
    el.innerHTML = '<div class="bw bw-' + mode + '"><div class="bw-sky"></div><div class="bw-back" aria-hidden="true"></div><div class="bw-cam"><div class="bw-stars"></div><svg class="bw-mtn" aria-hidden="true"></svg><div class="bw-flags"></div><div class="bw-candles"></div><div class="bw-actors"></div><div class="bw-fx"></div><div class="bw-bear" aria-hidden="true">' + ART.bear() + '</div></div>' +
      (mode === "duel" ? '<div class="bw-duel"><div class="dl-side l"><span class="dl-e">' + ART.bull() + '</span><b class="dl-n"></b><span class="dl-b"></span></div><div class="dl-mid"><span class="dl-axis"></span><span class="dl-wick"></span><span class="dl-c"></span><p class="dl-t">Even</p></div><div class="dl-side r"><span class="dl-e">' + ART.bear() + '</span><b class="dl-n"></b><span class="dl-b"></span></div></div>' : "") + "</div>";
    var bw = el.firstChild, cam = bw.querySelector(".bw-cam"), skyEl = bw.querySelector(".bw-sky"), back = bw.querySelector(".bw-back"), actors = bw.querySelector(".bw-actors"), candles = bw.querySelector(".bw-candles"), fx = bw.querySelector(".bw-fx"), bear = bw.querySelector(".bw-bear");
    var vw = 0, vh = 0, Hw = 0, uw = 0, side = 0, th = false, bulls = {}, focusId = null, mine = [], wander = null, tapCb = null;
    var hi = HI, lo = LO;
    function yOf(b) {
      var LO = lo, HI = hi;
      b = Math.max(LO, Math.min(HI, b));
      var y0 = Hw - vh * (side ? .14 : th ? .31 : .46), yS = Hw - vh * (side ? .4 : th ? .5 : .7), yT = vh * (th ? .36 : .22);
      return b <= START ? y0 + (yS - y0) * (b - LO) / (START - LO) : yS + (yT - yS) * (b - START) / (HI - START);
    }
    function xOf(i) { return Math.max(56, uw * (.13 + .74 * i / 7)); }
    function size() {
      vw = bw.clientWidth || window.innerWidth; vh = bw.clientHeight || window.innerHeight; th = vw >= 900 && !!opts.theatre; side = vw >= 900 && !opts.full && !th && !opts.mid ? 470 : 0; uw = vw - side; bw.style.setProperty("--side", side + "px");
      Hw = mode === "climb" ? Math.max(vh * 2.6, 1500) * (hi > HI ? 1 + Math.log(hi / HI) / Math.LN2 * .7 : 1) : vh;
      cam.style.height = Hw + "px"; skyEl.style.height = Hw + "px";
      if (mode === "climb") { drawMtn(); drawFlags(); redrawCandles(); } else if (mode === "pen") drawRange(); else drawMtn();
      Object.keys(bulls).forEach(function (id) { place(id, true); });
      if (mode === "climb") aim(true);
    }
    function B() { if (opts.mid && vw >= 900) return { x0: .32, x1: .68, y0: .36, y1: .86 }; return { x0: .06, x1: Math.max(.3, uw / vw - .06), y0: .34, y1: side ? .9 : .47 }; }
    function ridge(r, x0, x1, ya, yb, n, jag) { var pts = []; for (var i = 0; i <= n; i++) { var t = i / n; pts.push([x0 + (x1 - x0) * t, ya + (yb - ya) * t + (i % 2 ? -1 : 1) * jag * (.4 + r() * .6) - (r() * jag * .5)]); } return pts; }
    function poly(pts, close) { return "M" + pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join("L") + (close || ""); }
    // the landscape behind the action: far ranges, a big snow-capped peak and meadow hills.
    // It sits behind the camera and moves at a quarter of the speed, so the mountains sink below you as you climb.
    var Hb = 0;
    var layers = [];
    function drawMtn() {
      Hb = Math.round(vh * 1.25); back.style.height = Hb + "px"; back.style.top = (vh - Hb) + "px";
      back.innerHTML = ART.scene(vw, Hb, uw); layers = Array.prototype.slice.call(back.querySelectorAll(".sc-l"));
    }
    // mountains behind the paddock fence
    function drawRange() { back.style.display = "block"; back.style.top = 0; back.style.height = vh + "px"; back.innerHTML = ART.meadow(vw, vh); }
    // someone's above $90k (Blitz, long rooms): raise the sky instead of pinning them to the ceiling
    function stretch(b) {
      var nh = hi, nl = lo;
      if (b > hi * .96) { nh = STEPS.filter(function (x) { return x > b * 1.08; })[0] || Math.ceil(b * 1.5 / 1e5) * 1e5; }
      if (b < lo + 1500) nl = Math.max(0, Math.floor((b - 8000) / 5000) * 5000);
      if (nh !== hi || nl !== lo) { hi = nh; lo = nl; size(); }
    }
    function drawFlags() {
      bw.querySelector(".bw-flags").innerHTML = FLAGS.concat(SKY).filter(function (f) { return f[0] <= hi; }).map(function (f) { return '<div class="bw-flag" style="top:' + yOf(f[0]) + "px;right:" + side + 'px"><span>' + ic("flag") + "<b>" + f[2] + "</b> " + kfmt(f[0]) + "</span></div>"; }).join("") + "";
    }
    // your own candles: one per answer, from your old balance to your new one
    function redrawCandles() {
      var cw = Math.max(14, Math.min(30, uw * .045));
      var ln = mine.length ? "M" + xOf(mine[0][0] - 1).toFixed(1) + " " + yOf(mine[0][1]).toFixed(1) + mine.map(function (c) { return "L" + xOf(c[0]).toFixed(1) + " " + yOf(c[2]).toFixed(1); }).join("") : "";
      candles.innerHTML = '<svg class="bw-line" width="' + vw + '" height="' + Hw + '" aria-hidden="true"><path class="gl" d="' + ln + '"/><path d="' + ln + '"/></svg>' + mine.map(function (c, k) {
        var a = yOf(c[1]), b = yOf(c[2]), top = Math.min(a, b), h = Math.max(6, Math.abs(a - b)), up = c[2] >= c[1];
        return '<div class="bw-c ' + (up ? "up" : "dn") + (k === mine.length - 1 ? " new" : "") + '" style="left:' + (xOf(c[0]) - cw / 2) + "px;top:" + top + "px;width:" + cw + "px;height:" + h + 'px;--o:' + (up ? "bottom" : "top") + '"></div>';
      }).join("");
    }
    function place(id, instant) {
      var g = bulls[id]; if (!g) return;
      var x, y;
      if (mode === "pen") { x = g.px * vw; y = g.py * vh; }
      else { x = xOf(g.i) + (g.jit || 0); y = yOf(g.bal); }
      if (instant) g.el.style.transition = "none";
      g.el.style.transform = "translate(" + x + "px," + y + "px)";
      if (instant) { void g.el.offsetWidth; g.el.style.transition = ""; }
      g.x = x; g.y = y;
    }
    function aim(instant) {
      var g = bulls[focusId] || bulls[Object.keys(bulls)[0]]; if (!g) return;
      var cy = Math.max(0, Math.min(Hw - vh, g.y - vh * (side ? .5 : th ? .55 : .34)));
      var climb = Hw - vh - cy;
      [cam, skyEl].concat(layers).forEach(function (x) { if (instant) x.style.transition = "none"; });
      cam.style.transform = "translateY(" + (-cy) + "px)";
      skyEl.style.transform = "translate3d(0," + (-cy) + "px,0)"; // slid, never repainted
      layers.forEach(function (l) { l.style.transform = "translate3d(0," + (climb * l.dataset.d).toFixed(1) + "px,0)"; });
      if (instant) { void cam.offsetWidth; [cam, skyEl].concat(layers).forEach(function (x) { x.style.transition = ""; }); }
    }
    function actor(id, p) {
      var d = document.createElement("div"); d.className = "bw-bull" + (p.me ? " me" : "");
      d.innerHTML = '<span class="bw-bubble"></span><i class="bw-sh"></i><span class="bw-e">' + (p.icon === "🐻" ? ART.bear() : p.icon === "👀" ? "👀" : ART.bull(p.me || id === "demo" ? "" : ART.coat(p.nick || id))) + '</span><span class="bw-tag">' + esc(p.me ? (p.nick ? p.nick + " (you)" : "You") : p.nick || "") + "</span>";
      d.dataset.coat = p.me || id === "demo" ? "" : ART.coat(p.nick || id); actors.appendChild(d); return d;
    }
    var api = {
      // list: [{id, nick, bal, i, me}]
      set: function (list) {
        var seen = {};
        list.forEach(function (p, k) {
          seen[p.id] = 1;
          var g = bulls[p.id];
          if (!g) { g = bulls[p.id] = { el: actor(p.id, p), i: 0, bal: START }; place(p.id, true); }
          if (mode === "climb") stretch(p.bal);
          g.i = p.i; g.bal = p.bal; g.jit = list.length > 1 ? ((k % 5) - 2) * Math.min(52, uw * .042) : 0;
          if (p.me) focusId = p.id;
          if (!p.me && list.length > 1) g.el.querySelector(".bw-tag").textContent = p.nick || "";
          place(p.id);
        });
        Object.keys(bulls).forEach(function (id) { if (!seen[id]) { bulls[id].el.remove(); delete bulls[id]; } });
        if (mode === "climb") setTimeout(function () { aim(); }, 60);
      },
      candle: function (i, from, to) { mine.push([i, from, to]); redrawCandles(); },
      resetCandles: function (list) { mine = list ? list.slice() : []; redrawCandles(); },
      // the money you just won or lost floats up from your bull
      money: function (d) {
        var g = bulls[focusId]; if (!g || !d || reduced()) return; var o = g.el.querySelector(".bw-pl"); if (o) o.remove(); var e = document.createElement("b"); e.className = "bw-pl " + (d > 0 ? "g" : "r"); e.textContent = (d > 0 ? "+" : "") + money(d); g.el.appendChild(e); setTimeout(function () { e.remove(); }, 1500);
      },
      swipe: function (id) {
        if (reduced()) return; var g = bulls[id] || bulls[focusId]; if (!g) return;
        bear.style.transition = "none"; bear.style.transform = "translate(" + (uw + 60) + "px," + (g.y + 10) + "px)"; void bear.offsetWidth;
        bear.style.transition = "transform .38s cubic-bezier(.3,1.4,.6,1)"; bear.style.transform = "translate(" + (g.x + 44) + "px," + g.y + "px)";
        setTimeout(function () { g.el.classList.add("hit"); }, 300);
        setTimeout(function () { bear.style.transition = "transform .6s ease-in"; bear.style.transform = "translate(" + (uw + 80) + "px," + (g.y + 40) + "px)"; g.el.classList.remove("hit"); }, 900);
      },
      cheer: function (id, big) {
        if (reduced()) return; var g = bulls[id] || bulls[focusId]; if (!g) return;
        var n = big ? 26 : 12, h = '<i class="bw-ring" style="left:' + g.x + "px;top:" + (g.y - 26) + 'px"></i>';
        for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2 + (i % 3) * .2, m = (big ? 74 : 46) * (.6 + (i * 7 % 5) / 8); h += '<i class="bw-spark s' + i % 3 + '" style="left:' + g.x + "px;top:" + (g.y - 30) + "px;--dx:" + (Math.cos(a) * m * 1.25).toFixed(0) + "px;--dy:" + (Math.sin(a) * m - 22).toFixed(0) + "px;--r:" + (i * 77 % 360) + 'deg"></i>'; }
        fx.innerHTML = h; setTimeout(function () { fx.innerHTML = ""; }, 1100);
        g.el.classList.remove("hop"); void g.el.offsetWidth; g.el.classList.add("hop");
      },
      duel: function (L, R) {
        var c0 = bw.querySelector(".dl-c"); if (!c0) return;
        var d = L.bal - R.bal, max = vh * .3, h = Math.max(6, Math.min(max, Math.abs(d) / 9000 * max)), up = d >= 0, c = bw.querySelector(".dl-c"), w = bw.querySelector(".dl-wick");
        c.style.height = h + "px"; c.style.transform = up ? "translateY(-100%)" : "none"; c.className = "dl-c " + (d === 0 ? "" : up ? "up" : "dn");
        w.style.height = (h + 30) + "px"; w.style.transform = up ? "translateY(calc(-100% + 15px))" : "translateY(-15px)";
        var s = bw.querySelectorAll(".dl-side");
        s[0].querySelector(".dl-n").textContent = L.nick; s[0].querySelector(".dl-b").textContent = kfmt(L.bal);
        s[1].querySelector(".dl-n").textContent = R.nick; s[1].querySelector(".dl-b").textContent = kfmt(R.bal);
        s[0].classList.toggle("lead", d > 0); s[1].classList.toggle("lead", d < 0);
        bw.querySelector(".dl-t").textContent = d === 0 ? "Even" : (up ? "Bulls lead by " : "Bears lead by ") + kfmt(Math.abs(d));
      },
      duelHit: function (side) { if (mode !== "duel") return; var e = bw.querySelectorAll(".dl-side")[side]; if (!e) return; e.classList.remove("hit", "hop"); void e.offsetWidth; e.classList.add("hit"); },
      duelHop: function (side) { if (mode !== "duel") return; var e = bw.querySelectorAll(".dl-side")[side]; if (!e) return; e.classList.remove("hit", "hop"); void e.offsetWidth; e.classList.add("hop"); },
      // ----- pen -----
      pen: function (list) {
        var seen = {};
        list.forEach(function (p) {
          seen[p.id] = 1;
          if (!bulls[p.id]) { var r = rng(hash(p.id)); bulls[p.id] = { el: actor(p.id, p), px: p.x != null ? p.x : .15 + r() * .7, py: p.y != null ? p.y : .3 + r() * .16, me: p.me }; place(p.id, true); bulls[p.id].el.classList.add("pop"); }
          else if (!p.me) bulls[p.id].el.querySelector(".bw-tag").textContent = p.nick || "";
        });
        Object.keys(bulls).forEach(function (id) { if (!seen[id]) { bulls[id].el.classList.add("bye"); var e = bulls[id].el; setTimeout(function () { e.remove(); }, 400); delete bulls[id]; } });
        if (!wander && !reduced()) wander = setInterval(function () {
          if (!bw.isConnected) return clearInterval(wander);
          Object.keys(bulls).forEach(function (id) { var g = bulls[id]; if (g.me || Date.now() - (g.moved || 0) < 6000 || Math.random() < .5) return; api.walk(id, Math.max(B().x0, Math.min(B().x1, g.px + (Math.random() - .5) * .25)), Math.max(B().y0, Math.min(B().y1, g.py + (Math.random() - .5) * .12))); });
        }, 1800);
      },
      walk: function (id, x, y, manual) { var g = bulls[id]; if (!g) return; g.el.classList.toggle("flip", x < g.px); g.px = x; g.py = y; if (manual) g.moved = Date.now(); place(id); },
      emote: function (id, e) { var g = bulls[id]; if (!g) return; var b = g.el.querySelector(".bw-bubble"); b.classList.remove("txt"); b.textContent = e; b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); g.el.classList.remove("hop"); void g.el.offsetWidth; g.el.classList.add("hop"); },
      say: function (id, t) { var g = bulls[id]; if (!g) return; var b = g.el.querySelector(".bw-bubble"); b.textContent = t.length > 60 ? t.slice(0, 57) + "…" : t; b.classList.add("txt"); b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); clearTimeout(g.st); g.st = setTimeout(function () { b.classList.remove("txt"); }, 4200); },
      onTap: function (cb) { tapCb = cb; },
      bounds: function () { return B(); },
      pos: function (id) { var g = bulls[id]; return g ? { x: g.px, y: g.py } : null; },
      destroy: function () { clearInterval(wander); window.removeEventListener("resize", onR); }
    };
    bw.addEventListener("click", function (e) { if (!tapCb || e.target.closest("button,a,input")) return; var r = bw.getBoundingClientRect(); tapCb((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    var rt = null; function onR() { clearTimeout(rt); rt = setTimeout(size, 120); }
    window.addEventListener("resize", onR);
    size();
    bw.dataset.mode = mode; if (window.BR3D) window.BR3D.attach(bw, mode);
    return api;
  }
  var LO = 34000, HI = 90000;
  var STEPS = [140000, 200000, 300000, 450000, 700000, 1000000];
  var SKY = [[100000, "☁️", "Cloud Nine"], [130000, "🚀", "Liftoff"], [180000, "🌙", "To the Moon"], [260000, "🪐", "Deep Space"], [400000, "🌌", "Galaxy Brain"]];

  // "Name one" matching: exact, then forgiving (plurals, filler words, small typos), like Krillion
  var FILLER = /\b(the|a|an|of|and|indicator|indicators|index|pattern|patterns|candle|candlestick|chart|futures|future|contract|currency|pair|bank|central|session|open|stock|inc|corp|company|coin|token)\b/g;
  function edits(a, b) {
    var m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9;
    var d = []; for (var i = 0; i <= m; i++) { d[i] = [i]; } for (var j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      var c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[m][n];
  }
  function matchName(list, raw) {
    var v = norm(raw), v2 = norm(String(raw).toLowerCase().replace(FILLER, " ")), vs = v.replace(/s$/, "");
    if (!v) return null;
    var tries = [v, vs, v2, v2.replace(/s$/, "")];
    for (var t = 0; t < tries.length; t++) { if (!tries[t]) continue; for (var i = 0; i < list.length; i++) if (list[i].k.indexOf(tries[t]) > -1) return { a: list[i], fuzzy: t > 1 }; }
    var best = null, bd = 9;
    list.forEach(function (a) {
      a.k.forEach(function (k) {
        if (k.length >= 5 && (v.indexOf(k) > -1 || (v.length >= 5 && k.indexOf(v) === 0))) { if (bd > .5) { best = a; bd = .5; } return; }
        var lim = k.length <= 3 ? 0 : k.length <= 5 ? 1 : k.length <= 9 ? 2 : 3, e = Math.min(edits(v, k), v2 ? edits(v2, k) : 9);
        if (e <= lim && e < bd) { best = a; bd = e; }
      });
    });
    return best ? { a: best, fuzzy: true } : null;
  }

  // ---------- asking one question (used by every mode) ----------
  var cancelAsk = null;
  function ask(q, done) {
    if (cancelAsk) cancelAsk();
    markSeen(q);
    var answered = false, timer = null, t0 = 0, limit = q.tlim || TIME[q.kind], lastTick = 99;
    var body = $("#brBody"), qEl = $("#brQ"), bar = $("#brBar");
    $("#brLvl").textContent = LV[q.l]; $("#brLvl").className = "br-lvl l" + q.l;
    $("#brHelp").hidden = true; $("#brHelpBtn").setAttribute("aria-expanded", "false");
    body.innerHTML = '<p class="br-loading">Loading…</p>'; qEl.textContent = "";
    function speed(chart) { var f = (Date.now() - t0) / 1000 / limit; if (chart && f <= .25) return "top"; return f <= .4 ? "fast" : "ok"; }
    function fmtAns() { return (q.unit === "$" ? "$" : "") + (q.yr ? String(q.a) : fmt(q.a, q.int ? 0 : (q.dp != null ? q.dp : (q.a % 1 ? 1 : 0)))) + (q.unit === "$" || q.unit === "price" || !q.unit ? "" : " " + q.unit); }
    function numTier(v) {
      var a = q.a, err = Math.abs(v - a);
      if (q.yr) return err === 0 ? "top" : err <= 2 ? "ok" : err <= 6 ? "close" : "miss";
      if (q.int) return err === 0 ? "top" : err <= Math.max(1, Math.abs(a) * .05) ? "close" : "miss";
      var ex = q.exact != null ? q.exact : q.abs != null ? q.abs : Math.max(Math.abs(a) * .005, Math.pow(10, -(q.dp || 0)) / 2 + 1e-9);
      if (err <= ex) return "top";
      var rel = a ? err / Math.abs(a) : err;
      return rel <= .05 ? "ok" : rel <= .15 ? "close" : "miss";
    }
    // an answer that can't count (not on the list, not a number) doesn't lose the question: shake, explain, type again
    function retry(msg) {
      var f = body.querySelector(".br-in"), i = $("#brAns"); if (!f || !i) return;
      var n = body.querySelector(".br-retry"); if (!n) { n = document.createElement("p"); n.className = "br-retry"; n.setAttribute("role", "status"); f.insertAdjacentElement("afterend", n); }
      n.textContent = msg; f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake");
      i.value = ""; try { i.focus({ preventScroll: true }); } catch (e) {} SFX.tick();
    }
    function rare() { return q.a.filter(function (a) { return a.t === 3; }).slice(0, 4).map(function (a) { return a.d; }).join(", "); }
    function finish(tier, why, label) {
      if (answered) return; answered = true; clearInterval(timer);
      body.querySelectorAll("button,input").forEach(function (x) { x.disabled = true; });
      var secs = t0 ? (Date.now() - t0) / 1000 : limit;
      done(tier, why, label, { secs: secs, frac: Math.max(0, Math.min(1, 1 - secs / limit)) });
    }
    function showChartAnswer() {
      var f = body.querySelector(".br-ch"); if (!f) return; f.classList.add("solved");
      if (q.t === "candle") q.a.forEach(function (k) { var a = f.querySelector('g[data-i="' + k + '"]'); if (a) a.classList.add("ans"); });
    }
    function render() {
      if (q.kind === "mc") {
        qEl.textContent = q.q;
        var right = q.o[0], opts = q.o.slice(), r = rng(hash(q.q + (q.seed || ""))); for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
        if (opts.length === 2 && opts.indexOf("True") > -1) opts = ["True", "False"];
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
        body.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); if (answered) return; var v = parseFloat(String($("#brAns").value).replace(/[£$,%\sR]/gi, "").replace(/^\+/, "")); if (isNaN(v)) return retry("Type a number."); var t = numTier(v); finish(t, (t === "top" ? "Exactly right. " : "Answer: " + fmtAns() + ". ") + q.why); });
        setTimeout(function () { try { $("#brAns").focus({ preventScroll: true }); } catch (e) {} }, 80);
      } else if (q.kind === "name") {
        qEl.textContent = q.q;
        body.innerHTML = '<form class="br-in" autocomplete="off"><div class="br-field"><input id="brAns" enterkeyhint="done" placeholder="Type an answer" aria-label="Your answer" autocapitalize="off" spellcheck="false"></div><button class="br-btn" type="submit">Lock in</button></form><p class="br-tiers">Rarer answers pay more</p>';
        // what real players have answered (Krillion-style rarity once enough people have played)
        var crowd = null, qid = "n" + hash(q.q).toString(36);
        if (CFG.url) api("br_name_counts?select=a,n&q=eq." + qid + "&limit=500").then(function (r) { crowd = r || []; }).catch(function () {});
        body.querySelector("form").addEventListener("submit", function (e) {
          e.preventDefault(); if (answered) return;
          var raw = $("#brAns").value, m = matchName(q.a, raw); if (!norm(raw)) return;
          if (!m) return retry("“" + raw.trim().slice(0, 40) + "” isn't on the list. Try another!");
          var hit = m.a, tier = hit.t, share = null;
          if (crowd) {
            var tot = crowd.reduce(function (s, r) { return s + r.n; }, 0), mine = crowd.filter(function (r) { return r.a === hit.d; })[0];
            if (tot >= 25) { share = (mine ? mine.n : 0) / tot; tier = share > .15 ? 1 : share > .05 ? 2 : 3; }
          }
          if (CFG.url) api("rpc/br_name_hit", { method: "POST", body: { p_q: qid, p_a: hit.d } }).catch(function () {});
          var R = share != null && share < .015 ? RARE.diamond : RARE[tier];
          finish(["ok", "fast", "top"][tier - 1], (m.fuzzy ? "Close enough, counted as “" + hit.d + "”. " : "“" + hit.d + "”: ") +
            (share != null ? (share < .01 ? "almost nobody" : Math.round(share * 100) + "% of players") + " said this. " : "a " + ["common", "less common", "rare"][tier - 1] + " answer. ") + "Rare picks: " + rare() + ".", R);
        });
        setTimeout(function () { try { $("#brAns").focus({ preventScroll: true }); } catch (e) {} }, 80);
      } else {
        qEl.textContent = q.q.replace(/^Click /, "Tap ").replace(/\. Click /g, ". Tap ");
        body.innerHTML = '<figure class="br-ch">' + q.svg + "</figure>" + (q.t === "choice" ? '<div class="br-opts br-row">' + q.o.map(function (o, i) { return '<button type="button" class="br-o" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div>" : '<p class="br-how">' + (q.t === "candle" ? "Tap a candle" : "Tap a price level") + "</p>");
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
    return { help: function () { return q.kind === "chart" || q.kind === "num" ? q.hint : q.kind === "name" ? "Type any correct answer. If it isn't on the list you can just try another. Common answers score least, less common ones more, rare ones most." : "Not sure? A wrong answer costs the same as running out of time, so always have a go."; } };
  }

  // ---------- screens ----------
  var S = store(), today = ukDate(), N = dayNum(today), vs = null, world = null, cur = null;
  try { var m = location.search.match(/[?&]vs=([^&]+)/); if (m) vs = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { vs = null; }
  document.body.classList.add("br-app");
  function confirmLeave() { return window.confirm("Leave this game? Your progress in this round will be lost."); }

  // every screen = a full-screen world + a slim top bar + a card (deck) at the bottom
  function frame(mode, top, deck, deckClass, over) {
    blitzStop();
    if (world && world.destroy) world.destroy();
    if (deckClass !== "home" && typeof stopList === "function") stopList();
    root.innerHTML = '<div class="br-world" id="brWorld"></div><header class="br-top">' + top + "</header>" + (over ? '<div class="br-over">' + over + "</div>" : "") + '<section class="br-deck ' + (deckClass || "") + '" id="brDeck"><div class="br-deck-in">' + deck + "</div></section>";
    world = World($("#brWorld"), mode, { full: deckClass === "home" || deckClass === "end", theatre: /\bplay\b/.test(deckClass || ""), mid: deckClass === "lobby" });
    if (deckClass === "lobby") { var ov = root.querySelector(".br-over"); if (ov) ov.classList.add("room"); }
    var mb = $("#brMute"); if (mb) mb.addEventListener("click", function () { muted = !muted; mb.innerHTML = ic(muted ? "mute" : "sound"); try { localStorage.setItem("bxt-br-mute", muted ? "1" : "0"); } catch (e) {} });
    return world;
  }
  function muteBtn() { return '<button type="button" class="br-ic" id="brMute" aria-label="Sound on or off">' + ic(muted ? "mute" : "sound") + "</button>"; }
  function hud(label) {
    return '<button type="button" class="br-ic" id="brQuit" aria-label="Leave game">' + ic("close") + '</button><span class="br-n" id="brN">' + (label || "") + '</span><span class="br-bal" id="brBal">$50,000</span>' + muteBtn();
  }
  function qDeck() {
    return '<div class="br-qwrap" id="brQwrap"><div class="br-fuse"><i id="brBar"></i></div><div class="br-qhead"><span class="br-lvl" id="brLvl"></span><span class="br-pips" id="brPips" aria-hidden="true"></span><button type="button" class="br-help" id="brHelpBtn" aria-expanded="false" aria-label="What does this mean">?</button></div>' +
      '<h2 class="br-q" id="brQ"></h2><p class="br-help-t" id="brHelp" hidden></p><div class="br-body" id="brBody"></div></div>' +
      '<div class="br-res" id="brRes" hidden><p class="br-tier" id="brTier"></p><p class="br-why" id="brWhy"></p><div class="br-stand" id="brStand"></div><button class="br-btn" id="brNext" type="button">Next</button></div>';
  }
  function wireQ() { $("#brHelpBtn").addEventListener("click", function () { var h = $("#brHelp"), on = h.hidden; h.hidden = !on; h.textContent = cur && cur.help ? cur.help() : ""; this.setAttribute("aria-expanded", on); }); }
  function setBal(b, d) { var el = $("#brBal"); if (!el) return; el.textContent = money(b); el.classList.remove("up", "dn"); void el.offsetWidth; if (d) { el.classList.add(d > 0 ? "up" : "dn"); setTimeout(function () { if (world && world.money) world.money(d); }, 250); } }
  function clearRes() { $("#brRes").hidden = true; $("#brStand").innerHTML = ""; $("#brDeck").classList.remove("done"); }
  // Kahoot-style: a right multiple-choice or chart answer is worth $1.5k (just in time) up to $3.5k (instant).
  // Name and number questions keep their own scoring (rarity / closeness). Boss questions are double.
  // in Blitz and live rooms, harder questions pay more: easy ×1, medium ×1.25, hard ×1.5, boss ×2
  var LVM = { 1: 1, 2: 1.25, 3: 1.5, 4: 2 };
  function gain(tier, q, sp, speedOn, byLevel) {
    var d = STEP[tier];
    if (speedOn && sp && (tier === "ok" || tier === "fast") && (q.kind === "mc" || q.kind === "chart")) d = 1500 + 2000 * sp.frac;
    if (byLevel && d > 0) d = d * (LVM[q.l] || 1); else d = d * (q.l === 4 ? 2 : 1);
    return Math.round(d / 50) * 50;
  }
  function result(tier, d, why, nextLabel, label, sp) {
    $("#brTier").className = "br-tier" + (label ? " rare r-" + label.k : "");
    $("#brTier").innerHTML = (label ? '<span class="am am-gem">' + ic("gem") + "</span>" : ART.mark(tier)) + " <b>" + (label ? label.n : NAMES[tier]) + '</b> <span class="' + (d >= 0 ? "g" : "r") + '">' + (d >= 0 ? "+" : "") + money(d) + "</span>" + (sp && tier !== "miss" ? ' <span class="br-sp">' + sp.secs.toFixed(1) + "s</span>" : "");
    $("#brDeck").dataset.t = tier;
    $("#brWhy").textContent = why || ""; $("#brStand").innerHTML = "";
    var n = $("#brNext"); n.hidden = !nextLabel; n.textContent = nextLabel || "";
    $("#brRes").hidden = false; $("#brDeck").classList.add("done");
    setTimeout(function () { var dk = $("#brDeck"); if (dk) dk.scrollTo({ top: dk.scrollHeight, behavior: "smooth" }); try { if (nextLabel) n.focus({ preventScroll: true }); } catch (e) {} }, 80);
  }
  function react(tier, id) { (SFX[tier] || SFX.ok)(); if (tier === "miss") { world.swipe(id); buzz([60, 40, 60]); } else { world.cheer(id, tier === "top"); buzz(20); } }

  // ---------- home ----------
  function home() {
    if (room) leaveRoom();
    var done = S.days[N];
    frame("climb", '<a class="br-back" href="/">' + ic("back") + 'BXTrades</a><span class="br-n"></span>' + muteBtn(),
      (vs && vs.b ? '<div class="br-vs"><b>' + esc(vs.n || "A friend") + "</b> finished Daily Charge #" + vs.d + " on <b>" + kfmt(vs.b) + "</b> " + esc(vs.g || "") + "<br>" + (vs.d === N ? "Same questions are waiting. Can you beat them?" : "That was a different day, but you can still try to beat it.") + "</div>" : "") +
      '<button class="br-mode m-daily" type="button" id="brDaily"><span class="mi"><img src="/images/obj/bullrun.webp?v=1" alt="" width="640" height="480" decoding="async"></span><span class="mt"><em>' + (done ? "Done for today" : "Today\'s run · #" + N) + (S.streak && (S.days[N] || S.days[N - 1]) ? '<i class="fl">' + ic("flame") + S.streak + "</i>" : "") + "</em><b>Daily Charge</b><small>" + (done ? "You finished on " + kfmt(done.bal) + ", " + rank(done.bal)[2] : "7 questions, the same for everyone") + '</small></span><span class="go">' + (done ? "See result" : "Play") + "</span></button>" +
      '<div class="br-tiles">' +
      '<button class="br-tile m-blitz" type="button" id="brBlitz"><span class="ti"><img src="/images/obj/blitz.webp?v=1" alt="" width="640" height="480" decoding="async"></span><b>Blitz</b><small>60-second sprint</small><span class="chip">' + (blitzBest() ? "Best " + kfmt(blitzBest()) : "Solo") + "</span></button>" +
      '<button class="br-tile m-bvb" type="button" id="brBvb"><span class="ti"><img src="/images/obj/duel.webp?v=1" alt="" width="720" height="450" decoding="async"></span><b>Bulls vs Bears</b><small>Live duel</small><span class="chip">1v1</span></button>' +
      '<button class="br-tile m-stamp" type="button" id="brStamp"><span class="ti"><img src="/images/obj/stampede.webp?v=1" alt="" width="720" height="450" decoding="async"></span><b>Stampede</b><small>Group race</small><span class="chip">2–20</span></button></div>' +
      codeBar("brJoin") +
      '<section class="br-hub"><div class="br-tabs" role="tablist">' +
      '<button type="button" role="tab" data-t="lb" aria-selected="true">' + ic("trophy") + 'Leaderboard</button>' +
      '<button type="button" role="tab" data-t="rooms" aria-selected="false">' + ic("globe") + 'Rooms<span class="br-tn" id="brRoomsN"></span></button>' +
      '<button type="button" role="tab" data-t="how" aria-selected="false">' + ic("help") + 'Scoring</button></div>' +
      '<div class="br-pane" data-p="lb"><p class="br-pane-h" id="brHomeLbH">Daily Charge #' + N + ' · today\'s top traders</p><ol class="br-lb" id="brHomeLb"><li class="muted">Loading…</li></ol></div>' +
      '<div class="br-pane" data-p="rooms" hidden><ul class="br-rooms" id="brRooms"><li class="empty">Looking for rooms…</li></ul>' +
      '</div>' +
      '<div class="br-pane" data-p="how" hidden><ul class="br-how-l"><li>' + ART.mark("miss") + '<span>Bear swipe: wrong or out of time, −$2k</span></li><li>' + ART.mark("close") + '<span>Close: a number within 15%, +$500</span></li><li>' + ART.mark("ok") + '<span>Right answer: +$1.5k to +$3.5k. The faster you answer, the more you get (a bolt means quick)</span></li><li>' + ic("flag") + '<span>In live rooms and Blitz, harder questions pay more (up to double for boss)</span></li><li>' + ic("crown") + '<span>Live rooms: fastest right answer each round +$500, a secret final bet before the boss question, and sudden death if the top two finish level</span></li><li>' + ART.mark("top") + '<span>Sniper: rare answer, exact number or lightning chart read, +$5k</span></li><li>' + ic("flame") + '<span>The last question is the boss: double stakes</span></li></ul><p class="br-pane-h">Each answer builds a candle. Climb past the flags: Calf, Bull, Summit, Raging Bull</p></div>' +
      '</section>' +
      '<p class="br-alt"><button type="button" class="linkish" id="brPractice">Practice round</button>' + (/iPhone|iPad|Android/i.test(navigator.userAgent) && !(window.matchMedia && matchMedia("(display-mode: standalone)").matches) ? " · " + (/iPhone|iPad/i.test(navigator.userAgent) ? "Share → <b>Add to Home Screen</b> to play like an app" : "Menu → <b>Add to Home screen</b> to play like an app") : "") + "</p>",
      "home", '<h1 class="br-logo">Bull<span>Run</span></h1><p>Charge up the market. Dodge the bears.</p>');
    // a demo bull climbs in the background
    var demo = [START, 52000, 55500, 53500, 58500, 63500, 61500, 68000], di = 0, prev = START;
    clearInterval(home.t);
    world.set([{ id: "demo", bal: START, i: 0 }]);
    if (!reduced() && window.innerWidth >= 900) home.t = setInterval(function () {
      if (!document.getElementById("brDaily")) return clearInterval(home.t);
      di++; if (di >= demo.length) { di = 0; prev = START; world.resetCandles(); world.set([{ id: "demo", bal: START, i: 0 }]); return; }
      world.candle(di, prev, demo[di]); world.set([{ id: "demo", bal: demo[di], i: di }]);
      if (demo[di] < prev) world.swipe("demo"); else world.cheer("demo", false);
      prev = demo[di];
    }, 1600);
    $("#brDaily").addEventListener("click", function () { if (S.days[N]) endDaily(S.days[N].bal, S.days[N].grid, true, false, S.days[N].steps); else daily(false); });
    $("#brPractice").addEventListener("click", function () { daily(true); });
    $("#brBvb").addEventListener("click", function () { chooseVis("bvb"); });
    $("#brBlitz").addEventListener("click", chooseBlitz);
    $("#brStamp").addEventListener("click", function () { chooseVis("stampede"); });
    root.querySelectorAll(".br-tabs button").forEach(function (t) { t.addEventListener("click", function () { root.querySelectorAll(".br-tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === t); }); root.querySelectorAll(".br-pane").forEach(function (p) { p.hidden = p.dataset.p !== t.dataset.t; }); }); });
    homeSides();
    homeBoard();
    listRooms();
    wireCode("brJoin");
  }
  // wide screens: public rooms on the left and the leaderboard on the right, in line with the game modes in the middle
  var WIDE = window.matchMedia ? matchMedia("(min-width: 1280px)") : null;
  function homeSides() {
    if (!WIDE || !WIDE.matches) return;
    var deck = $("#brDeck"), inn = deck && deck.querySelector(".br-deck-in");
    var lb = root.querySelector('.br-pane[data-p="lb"]'), rm = root.querySelector('.br-pane[data-p="rooms"]'), how = root.querySelector('.br-pane[data-p="how"]');
    if (!inn || !lb || !rm || !how) return;
    var mid = document.createElement("div"); mid.className = "br-mid";
    while (inn.firstChild) mid.appendChild(inn.firstChild);
    inn.insertAdjacentHTML("beforeend", '<aside class="br-side l" aria-label="Public rooms"><div class="si"><p class="bh">' + ic("globe") + 'Public rooms</p></div></aside>');
    inn.appendChild(mid);
    inn.insertAdjacentHTML("beforeend", '<aside class="br-side r" aria-label="Leaderboard"><div class="si"><p class="bh">' + ic("trophy") + 'Leaderboard</p></div></aside>');
    var L = inn.querySelector(".br-side.l .si"), R = inn.querySelector(".br-side.r .si");
    L.querySelector(".bh").appendChild($("#brRoomsN")); rm.hidden = false; L.appendChild(rm);
    R.appendChild(lb); lb.hidden = false;
    root.querySelectorAll('.br-tabs button[data-t="lb"],.br-tabs button[data-t="rooms"]').forEach(function (t) { t.remove(); });
    // Scoring folds away so the middle fits without scrolling: tap to open or close it
    var ht = root.querySelector('.br-tabs button[data-t="how"]'), ht2 = ht.cloneNode(true);
    ht.parentNode.replaceChild(ht2, ht); ht2.removeAttribute("role"); ht2.removeAttribute("aria-selected"); ht2.setAttribute("aria-expanded", "false");
    ht2.innerHTML = ic("help") + 'How scoring works <span class="br-chev" aria-hidden="true">▾</span>'; how.hidden = true;
    ht2.addEventListener("click", function () { how.hidden = !how.hidden; ht2.setAttribute("aria-expanded", !how.hidden); });
    deck.classList.add("sides");
  }
  if (WIDE) { var onWide = function () { if (document.getElementById("brDaily") && !room) home(); }; if (WIDE.addEventListener) WIDE.addEventListener("change", onWide); else if (WIDE.addListener) WIDE.addListener(onWide); }

  // ---------- Daily Charge ----------
  // Today's (or a practice) round, or just the questions you missed (list)
  var log = [];
  function rightOne(q) { return q.kind === "mc" ? q.o[0] : q.kind === "chart" && q.t === "choice" ? q.o[q.a] : ""; }
  function daily(practice, list) {
    loadBank().then(function () {
      var Q = list || plan(practice ? freshSeed(function (sd) { return plan(sd, true); }) : N, practice), i = 0, bal = START, grid = [], steps = [], L = Q.length; log = [];
      Q.forEach(function (q) { q.seed = list ? Date.now() : N; });
      frame("climb", hud("1 / " + L), qDeck(), "play"); wireQ();
      world.set([{ id: "me", bal: bal, i: 0, me: true, nick: "" }]);
      SFX.bell(); ev(list ? "br-retry-start" : practice ? "br-practice-start" : "br-daily-start");
      $("#brQuit").addEventListener("click", function () { if (confirmLeave()) { if (cancelAsk) cancelAsk(); home(); } });
      function pips() { if (L < 16) $("#brPips").innerHTML = Q.map(function (q, k) { return '<i class="' + (log[k] ? log[k].tier : k === i ? "now" : "") + '"></i>'; }).join(""); }
      function next() {
        clearRes(); $("#brN").textContent = (i + 1) + " / " + L; $("#brDeck").scrollTop = 0; pips();
        cur = ask(Q[i], function (tier, why, label, sp) {
          log.push({ q: Q[i], tier: tier, why: why });
          var fast = practice || N >= 2, d = gain(tier, Q[i], sp, fast), from = bal; bal += d; grid.push(EMO[tier]); steps.push([i + 1, from, bal]);
          setBal(bal, d); world.candle(i + 1, from, bal); world.set([{ id: "me", bal: bal, i: i + 1, me: true }]); react(tier, "me"); pips();
          result(tier, d, why, i === L - 1 ? "See where you finished" : "Next", label, fast ? sp : null);
        });
      }
      $("#brNext").addEventListener("click", function () { if (i < L - 1) { i++; next(); } else { if (!practice) record(bal, grid, steps); endDaily(bal, grid, false, practice, steps, !!list); } });
      next();
    }).catch(function () { alert("Couldn't load the questions. Check your connection and try again."); });
  }
  function record(bal, grid, steps) {
    Object.keys(S.days).forEach(function (k) { delete S.days[k].log; }); // only today's answers are kept
    S.streak = S.days[N - 1] ? (S.streak || 0) + 1 : 1;
    S.days[N] = { bal: bal, grid: grid, steps: steps, at: Date.now(), log: log.map(function (x) { return { q: x.q.q, a: rightOne(x.q), t: x.tier, w: x.why }; }) }; save(S); ev("br-daily-done");
    if (CFG.url && nick()) api("rpc/floor_submit", { method: "POST", body: { p_secret: secret(), p_nick: nick(), p_day: today, p_bal: Math.round(bal), p_grid: grid.join("") } }).catch(function () {});
  }
  function shareText(bal, grid) { var r = rank(bal); return "🐂 Bull Run · Daily Charge #" + N + "\n" + r[1] + " " + r[2] + " · " + kfmt(bal) + "\n" + grid.join("") + "\nbxtrades.com/bullrun"; }
  function challengeUrl(bal, grid) { var p = btoa(unescape(encodeURIComponent(JSON.stringify({ n: nick() || "A friend", b: bal, g: grid.join(""), d: N })))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); return location.origin + "/bullrun?vs=" + p; }
  function share(t, msg, el) {
    if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ text: t }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { if (el) el.textContent = msg; }, function () { if (el) el.textContent = t; });
  }
  // Every answer with the reason, wrong ones first. A game that tells you why is worth coming back to.
  function review(already) {
    var L = already ? (S.days[N] || {}).log || [] : log.map(function (x) { return { q: x.q.q, a: rightOne(x.q), t: x.tier, w: x.why }; });
    if (!L.length) return "";
    var bad = L.filter(function (x) { return x.t === "miss"; }), good = L.filter(function (x) { return x.t !== "miss"; });
    var li = function (x) { return '<li class="' + (x.t === "miss" ? "x" : "") + '"><span>' + ART.mark(x.t) + "</span><div><b>" + esc(x.q) + "</b>" + (x.a ? "<em>" + esc(x.a) + "</em>" : "") + "<p>" + esc(x.w || "") + "</p></div></li>"; };
    return '<section class="br-rv"><h2 class="br-h2">' + (bad.length ? "What you missed" : "You didn't miss one") + "</h2>" + (bad.length ? "<ul>" + bad.map(li).join("") + '</ul><button class="br-btn" id="brRetry" type="button">Retry ' + (bad.length === 1 ? "the one" : "the " + bad.length) + " you missed</button>" : "") +
      (good.length ? "<details><summary>See the " + good.length + " you got right</summary><ul>" + good.map(li).join("") + "</ul></details>" : "") + "</section>";
  }
  function wireRetry(already) {
    var b = $("#brRetry"); if (!b) return;
    var go = already ? null : log.filter(function (x) { return x.tier === "miss"; }).map(function (x) { return x.q; });
    b.addEventListener("click", function () {
      if (go) return daily(true, go);
      loadBank().then(function () { var lg = S.days[N].log; daily(true, plan(N).filter(function (q, k) { return lg[k] && lg[k].t === "miss"; })); });
    });
  }
  function endDaily(bal, grid, already, practice, steps, again) {
    if (cancelAsk) cancelAsk();
    var r = rank(bal);
    frame("climb", '<button type="button" class="br-ic" id="brHome2" aria-label="All modes">' + ic("close") + '</button><span class="br-n">' + (again ? "Second go" : practice ? "Practice" : "Daily Charge #" + N) + '</span><span class="br-bal ' + (bal >= START ? "g" : "r") + '">' + money(bal) + "</span>" + muteBtn(),
      '<div class="br-fin"><span class="re">' + ART.crest(RANKS.indexOf(r)) + '</span><p class="rn">' + r[2] + '</p><p class="rb">' + money(bal) + "</p></div>" +
      '<p class="br-grid">' + ART.grid(grid) + "</p>" +
      '<p class="br-rank-t" id="brRankT">' + (again ? (grid.indexOf("❌") < 0 ? "All of them right this time." : "Some still got away. Have another go below.") : practice ? "Practice rounds don't go on the leaderboard." : bal >= START ? "You grew the account by " + money(bal - START) + "." : "The bears got you today: down " + money(START - bal) + ".") + "</p>" +
      (vs && vs.d === N && !practice ? '<div class="br-cmp"><p><b>You</b> ' + kfmt(bal) + " " + ART.grid(grid) + "</p><p><b>" + esc(vs.n || "Friend") + "</b> " + kfmt(vs.b) + " " + ART.grid(vs.g || "") + '</p><p class="res">' + (bal === vs.b ? "Dead heat." : bal > vs.b ? "Bulls win! You beat them." : esc(vs.n || "They") + " wins this one.") + "</p></div>" : "") + (practice ? review(already) : "") +
      (practice ? "" : '<div class="br-acts"><button class="br-btn" id="brShare" type="button">Share result</button><button class="br-btn ghost" id="brChal" type="button">Challenge a friend</button></div><p class="br-copied" id="brCopied" role="status"></p>' + review(already) +
        '<div class="br-nick"><label for="brNick">Your name on the leaderboard</label><div class="row"><input id="brNick" maxlength="24" autocomplete="nickname" placeholder="Nickname" value="' + esc(nick()) + '"><button class="br-btn ghost" id="brNickSave" type="button">Save</button></div></div>' +
        '<h2 class="br-h2" id="brLbH">Today\'s top traders</h2><ol class="br-lb" id="brLb"><li class="muted">Loading…</li></ol><p class="br-next">Next Daily Charge in <b id="brCount">--:--:--</b></p>') +
      '<div class="br-acts"><button class="br-btn ghost" id="brAgain" type="button">' + (practice ? "Another practice round" : "Practice round") + '</button><button class="br-btn ghost" id="brHome" type="button">All modes</button></div>' + daysLine(playDays()),
      "end");
    // replay the climb
    var st = steps || [], k = 0;
    world.set([{ id: "me", bal: START, i: 0, me: true }]);
    (function step() { if (!document.getElementById("brRankT")) return; if (k < st.length) { world.candle(st[k][0], st[k][1], st[k][2]); world.set([{ id: "me", bal: st[k][2], i: st[k][0], me: true }]); k++; setTimeout(step, reduced() ? 0 : 380); } else { world.set([{ id: "me", bal: bal, i: 7, me: true }]); if (bal >= 66000) world.cheer("me", true); } })();
    if (!already && !practice && bal >= 58000) SFX.top();
    wireRetry(already);
    $("#brAgain").addEventListener("click", function () { daily(true); });
    $("#brHome").addEventListener("click", home); $("#brHome2").addEventListener("click", home);
    if (practice) return;
    $("#brShare").addEventListener("click", function () { ev("br-share"); share(shareText(bal, grid), "Result copied. Paste it anywhere.", $("#brCopied")); });
    $("#brChal").addEventListener("click", function () { ev("br-challenge"); share("🐂 vs 🐻 Can you beat my Bull Run? I got " + kfmt(bal) + " " + grid.join("") + "\n" + challengeUrl(bal, grid), "Challenge link copied. Send it to a friend.", $("#brCopied")); });
    $("#brNickSave").addEventListener("click", function () { var v = $("#brNick").value.trim().slice(0, 24); if (!v) return; setNick(v); $("#brCopied").textContent = "Saved. You're on the board as " + v + "."; if (S.days[N] && CFG.url) setTimeout(function () { api("rpc/floor_submit", { method: "POST", body: { p_secret: secret(), p_nick: v, p_day: today, p_bal: Math.round(S.days[N].bal), p_grid: S.days[N].grid.join("") } }).catch(function () {}).then(lb); }, 400); });
    countdown(); lb();
    function lb() {
      var L = $("#brLb"); if (!L) return;
      if (!CFG.url) { L.innerHTML = '<li class="muted">Leaderboard unavailable.</li>'; return; }
      fetchBoard(20).then(function (bd) {
        if (bd.all.length < 3) weekBoard(L, $("#brLbH"));
        if (!bd.rows.length) { L.innerHTML = '<li class="muted">' + (nick() ? "No scores yet today. You could be first." : "Add a nickname above to put your score on the board.") + "</li>"; return; }
        L.innerHTML = boardHtml(bd.rows);
        var below = bd.all.filter(function (r) { return r.bal < bal; }).length;
        // set, never added to: the board can load twice (saving your name reloads it)
        var rt = $("#brRankT"), pc = Math.round(below / (bd.all.length - 1) * 100); if (bd.all.length > 1 && rt) { if (!rt.dataset.t) rt.dataset.t = rt.textContent; rt.textContent = rt.dataset.t + (pc >= 100 ? " The best run today so far." : " Better than " + pc + "% of traders today."); }
      }).catch(function () { L.innerHTML = '<li class="muted">Couldn\'t load the leaderboard.</li>'; });
    }
  }
  // "Join a friend's room" code box (home screen and the room picker)
  function codeBar(id) {
    return '<form class="br-codebar" id="' + id + '" autocomplete="off"><label for="' + id + 'I">' + ic("key") + ' Join a friend\'s room</label>' +
      '<div class="row"><input id="' + id + 'I" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="4-letter room code"><button class="br-btn sm" type="submit">Join</button></div><p class="br-cb-err" role="status"></p></form>';
  }
  function wireCode(id) {
    var f = document.getElementById(id); if (!f) return;
    var i = f.querySelector("input"), err = f.querySelector(".br-cb-err");
    i.addEventListener("input", function () { var v = i.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4); if (v !== i.value) i.value = v; err.textContent = ""; });
    f.addEventListener("submit", function (e) { e.preventDefault(); var c = i.value.toUpperCase().replace(/[^A-Z]/g, ""); if (c.length === 4) { stopList(); joinRoom(c); } else err.textContent = "Room codes are 4 letters, like ABCD."; });
  }
  // today's Daily Charge scores with nicknames (rows sorted best first)
  function fetchBoard(limit) {
    return api("floor_scores?select=player,bal,grid&day=eq." + today + "&order=bal.desc,created_at.asc&limit=200").then(function (rows) {
      rows = rows || []; if (!rows.length) return { rows: [], all: rows };
      var top = rows.slice(0, limit), ids = top.map(function (r) { return r.player; });
      return api("clash_players?select=id,nick&id=in.(" + ids.join(",") + ")").then(function (ps) {
        var nm = {}; (ps || []).forEach(function (p) { nm[p.id] = p.nick; });
        return { rows: top.map(function (r) { return { nick: nm[r.player] || "Trader", bal: r.bal, grid: r.grid }; }), all: rows };
      });
    });
  }
  // Quiet day: show each player's best run from the last 7 days, so the board is never empty
  function weekBoard(L, head) {
    var from = new Date(Date.parse(today + "T12:00:00Z") - 6 * 864e5).toISOString().slice(0, 10);
    api("floor_scores?select=player,bal,grid&day=gte." + from + "&order=bal.desc,created_at.asc&limit=300").then(function (rows) {
      var had = {}, top = (rows || []).filter(function (r) { return !had[r.player] && (had[r.player] = 1); }).slice(0, 10);
      if (!top.length || !L.isConnected) return;
      return api("clash_players?select=id,nick&id=in.(" + top.map(function (r) { return r.player; }).join(",") + ")").then(function (ps) {
        var nm = {}; (ps || []).forEach(function (p) { nm[p.id] = p.nick; });
        if (head) head.textContent = "Best runs this week";
        L.innerHTML = boardHtml(top.map(function (r) { return { nick: nm[r.player] || "Trader", bal: r.bal, grid: r.grid }; }));
      });
    }).catch(function () {});
  }
  function boardHtml(rows) { return rows.map(function (r, i) { return '<li><span class="p">' + ART.place(i) + '</span><span class="n">' + esc(r.nick) + "<small>" + rank(r.bal)[2] + "</small>" + '</span><span class="b">' + kfmt(r.bal) + '</span><span class="gr">' + ART.grid(r.grid) + "</span></li>"; }).join(""); }
  function homeBoard() {
    var L = $("#brHomeLb"); if (!L) return;
    if (!CFG.url) { L.innerHTML = '<li class="muted">Leaderboard unavailable.</li>'; return; }
    fetchBoard(10).then(function (b) {
      if (!$("#brHomeLb")) return;
      if (b.all.length < 3) weekBoard(L, $("#brHomeLbH"));
      L.innerHTML = b.rows.length ? boardHtml(b.rows) + (b.all.length > 10 ? '<li class="muted">+ ' + (b.all.length - 10) + " more traders today</li>" : "") : '<li class="muted">No scores yet today. Play the Daily Charge and take the top spot.</li>';
    }).catch(function () { L.innerHTML = '<li class="muted">Couldn\'t load the leaderboard.</li>'; });
  }
  function countdown() {
    function tick() { var el = document.getElementById("brCount"); if (!el) return clearInterval(countdown.t); var p = ukParts(), s = 86400 - (+p.hour * 3600 + +p.minute * 60 + +p.second); el.textContent = Math.floor(s / 3600) + ":" + String(Math.floor(s % 3600 / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
    clearInterval(countdown.t); tick(); countdown.t = setInterval(tick, 1000);
  }


  // ---------- ⚡ Blitz: 60 seconds, answer as many as you can ----------
  // Quick-fire multiple choice that gets harder as you go. Right = +$1,000 (more on a streak), wrong = −$1,000 and −3 seconds.
  // Solo, or in a room where everyone gets the same questions in the same order and races the same clock.
  var BLITZ = 60, bz = null;
  function blitzStop() { if (bz) { clearInterval(bz.t); clearTimeout(bz.nx); document.removeEventListener("keydown", bz.key); bz = null; } }
  // questions you've seen recently in solo Blitz (kept on this device), so each run serves fresh ones first
  var SEEN_MAX = 900;
  function seenList() { try { return JSON.parse(localStorage.getItem("bxt-br-seen") || "[]"); } catch (e) { return []; } }
  function qKey(q) { return hash(q.q || q.src || ""); }
  function seenSet() { var o = {}; seenList().forEach(function (h) { o[h] = 1; }); return o; }
  // Try a handful of seeds and keep the one whose questions you've seen least. Everyone in a room builds the
  // questions from the same seed, so the host choosing a good seed gives the whole room fresher questions.
  function freshSeed(build, look) {
    var S = seenSet(), best = null, bestN = 1e9;
    for (var t = 0; t < 40; t++) {
      var sd = Math.floor(Math.random() * 1e9), Q = build(sd).slice(0, look || 99), n = 0;
      Q.forEach(function (q) { if (S[qKey(q)]) n++; });
      if (n < bestN) { best = sd; bestN = n; if (!n) break; }
    }
    return best;
  }
  function markSeen(q) { try { var L = seenList(), h = qKey(q); if (L.indexOf(h) > -1) L.splice(L.indexOf(h), 1); L.push(h); if (L.length > SEEN_MAX) L = L.slice(-SEEN_MAX); localStorage.setItem("bxt-br-seen", JSON.stringify(L)); } catch (e) {} }
  function blitzQs(seed, diff, fresh) {
    var seen = {}; if (fresh) seenList().forEach(function (h, k) { seen[h] = k + 1; });
    var r = rng(seed >>> 0 || 7), by = [1, 2, 3, 4].map(function (l) {
      var L = BANK.mc.filter(function (q) { return q.l === l && (diff === "easy" ? l <= 2 : diff === "hard" ? l >= 2 : true); }), p = perm(L.length, Math.floor(r() * 1e9)), out = p.map(function (i) { return L[i]; });
      // never-seen first (in random order), then the ones you saw longest ago
      return fresh ? out.map(function (q, k) { return [seen[hash(q.q)] || 0, k, q]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; }) : out;
    }), out = [];
    // fresh mode: if a level has run out of questions you haven't seen, borrow an unseen one from the nearest level
    function unseen(l) { return by[l] && by[l].length && !seen[hash(by[l][0].q)]; }
    function take(l, n) {
      while (n-- > 0) {
        var use = l;
        if (fresh && !unseen(l)) { var near = [l - 1, l + 1, l - 2, l + 2, l - 3, l + 3].filter(function (x) { return x >= 0 && x <= 3 && unseen(x); })[0]; if (near != null) use = near; }
        if (!by[use].length) { if (!by[l].length) return; use = l; }
        out.push(by[use].shift());
      }
    }
    take(0, 4); take(1, 7);
    while (by[1].length || by[2].length || by[3].length) { take(1, 1); take(2, 2); take(3, 1); }
    take(0, 99);
    return out.map(function (q) { var c = JSON.parse(JSON.stringify(q)); c.seed = seed; return c; });
  }
  function blitzBest() { try { return +localStorage.getItem("bxt-br-blitz") || 0; } catch (e) { return 0; } }
  function blitzDeck() {
    return '<div class="br-qwrap br-blitz" id="brQwrap"><div class="br-fuse"><i id="brBar"></i></div><div class="br-qhead"><span class="br-lvl" id="brLvl"></span><span class="br-combo" id="brCombo"></span></div>' +
      '<h2 class="br-q" id="brQ"></h2><div class="br-body" id="brBody"></div><p class="br-keys">Tip: press 1–4 on a keyboard</p></div>';
  }
  function runBlitz(seed, inRoom) {
    loadBank().then(function () {
      var dur = inRoom && room.set ? room.set.secs || BLITZ : BLITZ;
      var Q = blitzQs(seed, inRoom && room.set ? room.set.diff : "", !inRoom), k = 0, bal = START, streak = 0, best = 0, right = 0, wrong = 0, steps = [], end = Date.now() + dur * 1000, lastS = 99, lock = false;
      if (inRoom) { clearInterval(room.cd); playFrame(); $("#brQwrap").outerHTML = blitzDeck(); var rs = $("#brRes"); if (rs) rs.remove(); room.phase = "blitz"; room.mine = []; }
      else {
        frame("climb", hud(BLITZ + "s"), blitzDeck(), "play blitz");
        $("#brQuit").addEventListener("click", function () { if (confirmLeave()) home(); });
        world.set([{ id: "me", bal: bal, i: 0, me: true }]); ev("br-blitz-start");
      }
      var me = inRoom ? room.me : "me";
      bz = { t: 0, nx: 0, key: function (e) { var n = "1234".indexOf(e.key); if (n < 0) n = "abcd".indexOf((e.key || "").toLowerCase()); if (n < 0 || e.target.tagName === "INPUT") return; var b = root.querySelectorAll(".br-blitz .br-o")[n]; if (b) { e.preventDefault(); b.click(); } } };
      document.addEventListener("keydown", bz.key);
      SFX.bell();
      function tick() {
        var left = Math.max(0, end - Date.now()), sec = Math.ceil(left / 1000), bar = $("#brBar");
        if (bar) { bar.style.width = (left / (dur * 1000) * 100) + "%"; bar.parentNode.classList.toggle("warn", sec <= 10); }
        if ($("#brN")) $("#brN").textContent = sec + "s";
        if (sec <= 5 && sec < lastS && sec > 0) SFX.tick(); lastS = sec;
        if (left <= 0) timeUp();
      }
      function show() {
        if (!bz) return; lock = false;
        var q = Q[k % Q.length]; k++; markSeen(q); bz.qt = Date.now();
        $("#brLvl").textContent = LV[q.l]; $("#brLvl").className = "br-lvl l" + q.l;
        $("#brQ").textContent = q.q;
        var opts = q.o.slice(), r = rng(hash(q.q + seed)); for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
        if (opts.length === 2 && opts.indexOf("True") > -1) opts = ["True", "False"];
        var body = $("#brBody");
        body.innerHTML = '<div class="br-opts">' + opts.map(function (o, i) { return '<button type="button" class="br-o"><span class="br-key">' + (i + 1) + "</span>" + esc(o) + "</button>"; }).join("") + "</div>";
        body.querySelectorAll(".br-o").forEach(function (b) { b.addEventListener("click", function () { pick(b, q); }); });
      }
      function pick(b, q) {
        if (lock || !bz) return; lock = true;
        var ok = b.lastChild.textContent === q.o[0], from = bal, d;
        root.querySelectorAll(".br-blitz .br-o").forEach(function (x) { x.disabled = true; if (x.lastChild.textContent === q.o[0]) x.classList.add("right"); });
        if (ok) { streak++; best = Math.max(best, streak); right++; var qs = (Date.now() - (bz.qt || Date.now())) / 1000; d = Math.round(1000 * (LVM[q.l] || 1) / 50) * 50 + Math.min(streak - 1, 4) * 250 + Math.round(500 * Math.max(0, Math.min(1, (6 - qs) / 4.5)) / 50) * 50; (streak >= 3 ? SFX.fast : SFX.ok)(); buzz(15); }
        else { b.classList.add("wrong"); streak = 0; wrong++; d = -1000; end -= 3000; SFX.miss(); buzz([50, 30, 50]); pop("−3s"); }
        bal += d; steps.push([from, bal]); setBal(bal, d);
        $("#brCombo").innerHTML = streak >= 2 ? ic("flame") + streak + " in a row" : "";
        var c7 = steps.slice(-7).map(function (s, j) { return [j + 1, s[0], s[1]]; });
        world.resetCandles(c7);
        if (inRoom) { var s = ensure(room.me); s.bal = bal; s.c = right; s.i = Math.min(7, steps.length); room.mine = c7; paintRoom(); send({ t: "b", id: room.me, n: nick(), bal: bal, c: right, w: wrong }); }
        else world.set([{ id: "me", bal: bal, i: Math.min(7, steps.length), me: true }]);
        if (ok) world.cheer(me, streak >= 5); else world.swipe(me);
        bz.nx = setTimeout(show, ok ? 260 : 950); tick();
      }
      function pop(t) { var w = $("#brQwrap"); if (!w) return; var el = document.createElement("span"); el.className = "br-pop"; el.textContent = t; w.appendChild(el); setTimeout(function () { el.remove(); }, 1100); }
      function timeUp() {
        if (!bz) return; blitzStop(); SFX.bell();
        var res = { bal: bal, right: right, wrong: wrong, best: best };
        if (inRoom) {
          var s = ensure(room.me); s.done = 1; send({ t: "bd", id: room.me, n: nick(), bal: bal, c: right, w: wrong });
          $("#brQ").textContent = "Time! You got " + right + " right.";
          $("#brBody").innerHTML = '<p class="br-wait">Waiting for everyone to finish…</p>'; $("#brCombo").textContent = "";
          checkBlitz();
        } else endBlitz(res, steps);
      }
      show(); bz.t = setInterval(tick, 100); tick();
    }).catch(function () { alert("Couldn't load the questions. Check your connection and try again."); });
  }
  // days in a row you've played any Bull Run mode (the "come back tomorrow" hook)
  function playDays() {
    var d = null; try { d = JSON.parse(localStorage.getItem("bxt-br-days") || "null"); } catch (e) {}
    if (!d || typeof d.n !== "number") d = { last: 0, n: 0 };
    if (d.last !== N) { d.n = d.last === N - 1 ? d.n + 1 : 1; d.last = N; try { localStorage.setItem("bxt-br-days", JSON.stringify(d)); } catch (e) {} }
    return d.n;
  }
  function daysLine(n) {
    return '<p class="ec-days"><span class="fl">' + ic("flame") + '</span> ' + (n >= 2 ? "<b>" + n + "-day streak.</b> Play tomorrow to make it " + (n + 1) + "." : "<b>Day 1 of your streak.</b> Come back tomorrow to keep it going.") + "</p>";
  }
  function endBlitz(r, steps) {
    var pb = blitzBest(), first = !pb, isPb = !first && r.bal > pb;
    if (isPb || first) { try { localStorage.setItem("bxt-br-blitz", String(Math.max(pb, r.bal))); } catch (e) {} }
    var bs = 0; try { bs = +localStorage.getItem("bxt-br-bstreak") || 0; } catch (e) {}
    var newBs = r.best >= 3 && r.best > bs; if (r.best > bs) { try { localStorage.setItem("bxt-br-bstreak", String(r.best)); } catch (e) {} }
    var days = playDays();
    ev("br-blitz-done");
    var gain = r.bal - START, best = Math.max(pb, r.bal), up = gain >= 0;
    var txt = "⚡ Bull Run Blitz\n" + r.right + " right in 60s · " + (up ? "+" : "") + kfmt(gain) + " · 🔥 " + r.best + " streak\nbxtrades.com/bullrun";
    // how close to the personal best
    var target = pb - START, pct = first || isPb ? 1 : Math.max(0, Math.min(1, gain / Math.max(1, target))), off = pb - r.bal;
    var pbMsg = isPb ? "<b>New personal best!</b> Can you top it?" : first ? "First run done. <b>Now beat it.</b>" : pct >= .7 ? "<b>So close!</b> Just " + money(off) + " off your best." : up ? money(off) + " off your best. <b>One more go?</b>" : "The bears got you. <b>Shake it off and go again.</b>";
    var again = isPb ? "Beat it again" : pct >= .7 && !first ? "Go again, so close!" : "Go again";
    frame("climb", '<button type="button" class="br-ic" id="brHome2" aria-label="All modes">' + ic("close") + '</button><span class="br-n">Blitz</span><span class="br-bal ' + (up ? "g" : "r") + '">' + money(r.bal) + "</span>" + muteBtn(),
      '<div class="ec ' + (isPb ? "pb" : up ? "up" : "dn") + '">' +
      '<div class="ec-hero"><p class="ec-k">Blitz · 60 seconds</p><p class="ec-big">' + r.right + ' <span>right</span></p><p class="ec-gain">' + (up ? "+" : "−") + money(Math.abs(gain)) + "</p>" + (isPb ? '<span class="ec-badge">New best</span>' : "") + "</div>" +
      '<div class="ec-stats"><div class="st' + (newBs ? " hot" : "") + '"><b>' + ic("flame") + r.best + "</b><small>" + (newBs ? "new best streak!" : "best streak") + '</small></div><div class="st"><b>' + r.wrong + '</b><small>wrong</small></div><div class="st"><b>' + kfmt(best) + "</b><small>your best</small></div></div>" +
      '<div class="ec-pb"><div class="bar"><i style="width:' + Math.round(pct * 100) + '%"></i></div><p>' + pbMsg + "</p></div>" +
      '<button class="br-btn big ec-go" id="brAgain" type="button">' + again + "</button>" +
      '<div class="ec-more"><button class="br-btn ghost sm" id="brShare" type="button">' + ic("share") + 'Share</button><button class="br-btn ghost sm" id="brRace" type="button">' + ic("flag") + 'Race friends</button><button class="br-btn ghost sm" id="brHome" type="button">All modes</button></div>' +
      '<p class="br-copied" id="brCopied" role="status"></p>' + daysLine(days) + "</div>", "end");
    world.set([{ id: "me", bal: r.bal, i: Math.min(7, steps.length), me: true }]);
    world.resetCandles(steps.slice(-7).map(function (s, j) { return [j + 1, s[0], s[1]]; }));
    if (isPb) { SFX.top(); world.cheer("me", true); }
    $("#brAgain").addEventListener("click", function () { ev("br-blitz-again"); runBlitz(Math.floor(Math.random() * 1e9)); });
    try { $("#brAgain").focus({ preventScroll: true }); } catch (e) {}
    $("#brShare").addEventListener("click", function () { ev("br-share-blitz"); share(txt, "Copied. Paste it anywhere.", $("#brCopied")); });
    $("#brRace").addEventListener("click", function () { home(); chooseVis("blitz"); });
    $("#brHome").addEventListener("click", home); $("#brHome2").addEventListener("click", home);
  }
  function picker() { var d = $("#brDeck"); d.classList.remove("sides"); d.classList.add("pick"); d.scrollTop = 0; }
  function chooseBlitz() {
    picker();
    var pb = blitzBest();
    $("#brDeck .br-deck-in").innerHTML = '<p class="k" style="text-align:center">' + ic("bolt") + 'Blitz</p><h2 class="br-h1">60 seconds. As many as you can.</h2><p class="br-sub" style="text-align:center">Right answers grow your account, and a streak or a quick answer grows it faster. Wrong answers cost $1,000 and 3 seconds.' + (pb ? " Your best: " + money(pb) + "." : "") + "</p>" +
      '<button class="br-mode" type="button" id="brBzSolo"><span class="mi">' + ic("solo") + '</span><span class="mt"><b>Play solo</b><small>Start now · beat your personal best</small></span></button>' +
      '<button class="br-mode vis" type="button" data-p="1"><span class="mi">' + ic("globe") + '</span><span class="mt"><b>Public race</b><small>Same questions, same clock, anyone can join</small></span></button>' +
      '<button class="br-mode vis" type="button" data-p="0"><span class="mi">' + ic("lock") + '</span><span class="mt"><b>Private race</b><small>Only people with your code or link</small></span></button>' +
      '<p class="br-alt"><button type="button" class="linkish" id="brVisBack">Back</button></p>';
    $("#brBzSolo").addEventListener("click", function () { runBlitz(Math.floor(Math.random() * 1e9)); });
    root.querySelectorAll(".br-mode.vis").forEach(function (b) { b.addEventListener("click", function () { createRoom("blitz", b.dataset.p === "1"); }); });
    $("#brVisBack").addEventListener("click", home);
  }

  // ---------- live rooms: Bulls vs Bears (1v1) and Stampede (group) ----------
  // Supabase Realtime: channel "bullrun-CODE". Presence lists the players; broadcast messages run the game.
  // The host (room creator, or the longest-connected player if they leave) starts the game, sends each
  // question and decides when to reveal. Everyone works out scores from the answers everyone sends.
  // In the lobby ("the pen") taps and emotes are broadcast too, so you see each other's bulls move.
  var room = null, SB = null;
  var MODES = { bvb: ["Bulls vs Bears", ic("flag"), "Live 1v1 duel"], stampede: ["Stampede", ic("people"), "Live group race"], blitz: ["Blitz", ic("bolt"), "60-second race"] };
  var EMOTES = ["🔥", "📈", "📉", "😂", "🐂", "💎"];
  function loadSB() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function myId() { var id = null; try { id = sessionStorage.getItem("bxt-br-id"); } catch (e) {} if (!id) { id = Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem("bxt-br-id", id); } catch (e) {} } return id; }
  function code4() { var A = "ABCDEFGHJKMNPQRSTUVWXYZ", s = ""; for (var i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
  function roomUrl(c) { return location.origin + "/bullrun?room=" + c; }
  function createRoom(mode, pub) { var c = code4(); try { history.replaceState(null, "", "/bullrun?room=" + c); } catch (e) {} ev("br-room-create-" + mode + (pub ? "-public" : "-private")); joinRoom(c, mode, true, pub); }
  function chooseVis(mode) {
    picker();
    var M = MODES[mode];
    $("#brDeck .br-deck-in").innerHTML = '<p class="k" style="text-align:center">' + M[1] + " " + M[0] + '</p><h2 class="br-h1">Start a room</h2>' +
      '<button class="br-mode vis" type="button" data-p="1"><span class="mi">' + ic("globe") + '</span><span class="mt"><b>Public room</b><small>Shows in the open rooms list, so anyone on Bull Run can jump in</small></span></button>' +
      '<button class="br-mode vis" type="button" data-p="0"><span class="mi">' + ic("lock") + '</span><span class="mt"><b>Private room</b><small>Only people with your code or invite link</small></span></button>' +
      '<p class="br-or">or</p>' + codeBar("brJoin2") +
      '<p class="br-alt"><button type="button" class="linkish" id="brVisBack">Back</button></p>';
    root.querySelectorAll(".br-mode.vis").forEach(function (b) { b.addEventListener("click", function () { createRoom(mode, b.dataset.p === "1"); }); });
    wireCode("brJoin2");
    $("#brVisBack").addEventListener("click", home);
  }
  // ----- open rooms list (public rooms announce themselves on a shared lobby channel) -----
  var lobbyCh = null, annCh = null;
  function stopList() { if (lobbyCh) { try { SB.removeChannel(lobbyCh); } catch (e) {} lobbyCh = null; } }
  function listRooms() {
    var box = $("#brRooms"); if (!box || !CFG.url) return;
    loadSB().then(function () {
      SB = SB || window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false, autoRefreshToken: false } });
      stopList();
      lobbyCh = SB.channel("bullrun-lobby", { config: { presence: { key: "viewer-" + myId() } } });
      lobbyCh.on("presence", { event: "sync" }, function () {
        var el = $("#brRooms"); if (!el) return stopList();
        var st = lobbyCh.presenceState(), rooms = [];
        Object.keys(st).forEach(function (k) { var m = st[k][0]; if (m && m.code) rooms.push(m); });
        rooms.sort(function (a, b) { return (a.status === "waiting" ? 0 : 1) - (b.status === "waiting" ? 0 : 1) || b.n - a.n; });
        el.innerHTML = rooms.length ? rooms.slice(0, 12).map(function (r) { var M = MODES[r.mode] || MODES.stampede, full = r.mode === "bvb" && r.n >= 2; return '<li><span class="ri">' + M[1] + '</span><span class="rt"><b>' + esc(r.host) + "'s " + M[0] + '</b><small>' + r.n + (r.mode === "bvb" ? "/2" : "") + " · " + (r.status === "waiting" ? "in the pen" : "racing now") + '</small></span><button class="br-btn sm' + (full || r.status !== "waiting" ? " ghost" : "") + '" type="button" data-code="' + esc(r.code) + '">' + (full ? "Watch" : r.status === "waiting" ? "Join" : "Join next") + "</button></li>"; }).join("") : '<li class="empty">No open rooms right now. Start a Bulls vs Bears or Stampede room and your friends can jump in.</li>';
        var rn = $("#brRoomsN"); if (rn) rn.textContent = rooms.length ? " " + rooms.length : "";
        el.querySelectorAll("button[data-code]").forEach(function (b) { b.addEventListener("click", function () { stopList(); joinRoom(b.dataset.code); }); });
      });
      lobbyCh.subscribe();
    }).catch(function () { var el = $("#brRooms"); if (el) el.innerHTML = '<li class="empty">Couldn\'t load open rooms.</li>'; });
  }
  function announce() {
    if (!room || !SB) return;
    var me = room.hostId === room.me && room.pub;
    if (!me) { if (annCh) { try { annCh.untrack(); SB.removeChannel(annCh); } catch (e) {} annCh = null; } return; }
    var meta = { code: room.code, mode: room.mode, n: room.order.length, host: nick(), status: room.phase === "lobby" ? "waiting" : "playing", at: room.at };
    var js = JSON.stringify(meta); if (annCh && annCh.js === js) return;
    if (!annCh) { annCh = SB.channel("bullrun-lobby", { config: { presence: { key: "room-" + room.code } } }); annCh.js = js; annCh.subscribe(function (st) { if (st === "SUBSCRIBED" && annCh) annCh.track(JSON.parse(annCh.js)); }); }
    else { annCh.js = js; clearTimeout(annCh.t); annCh.t = setTimeout(function () { if (annCh) annCh.track(JSON.parse(annCh.js)); }, 1500); }
  }
  function note(title, body, acts) { frame("pen", '<a class="br-back" href="/bullrun">' + ic("back") + 'Bull Run</a><span class="br-n"></span>' + muteBtn(), '<h2 class="br-h1">' + title + "</h2>" + (body ? '<p class="br-sub">' + body + "</p>" : "") + (acts || ""), "note"); }

  function askNick(cb) {
    note("Pick your trader name", "This is what everyone in the room sees.", '<form class="br-in" id="brNickF" autocomplete="off"><div class="br-field"><input id="brNickI" maxlength="24" placeholder="Nickname" autocomplete="nickname"></div><button class="br-btn" type="submit">Join</button></form>');
    world.pen([{ id: "x", nick: "", me: true }]);
    setTimeout(function () { try { $("#brNickI").focus(); } catch (e) {} }, 100);
    $("#brNickF").addEventListener("submit", function (e) { e.preventDefault(); var v = $("#brNickI").value.trim().slice(0, 24); if (!v) return; setNick(v); cb(); });
  }

  function joinRoom(code, mode, isHost, pub, tries) {
    stopList();
    if (!nick()) return askNick(function () { joinRoom(code, mode, isHost, pub); });
    if (!CFG.url) { note("Live rooms are unavailable right now."); return; }
    note("Finding the herd…", "Room " + esc(code));
    try { history.replaceState(null, "", "/bullrun?room=" + code); } catch (e) {}
    Promise.all([loadSB(), loadBank()]).then(function () {
      SB = SB || window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false, autoRefreshToken: false } });
      if (room) leaveRoom(true);
      var me = myId(), mem = roomMem(code);
      if (isHost) mem = { host: 1, at: Date.now() }; else if (!mem) mem = { host: 0, at: Date.now() };
      roomMem(code, mem);
      room = { code: code, mode: mode || mem.mode || null, pub: pub != null ? !!pub : !!mem.pub, me: me, host: !!mem.host, hostId: null, players: {}, order: [], scores: {}, last: {}, phase: "lobby", set: mem.set || defSet(), Q: null, i: -1, seed: 0, at: mem.at, timers: [], px: .2 + Math.random() * .6, py: .3 + Math.random() * .16 };
      var ch = SB.channel("bullrun-" + code, { config: { broadcast: { self: true }, presence: { key: me } } });
      room.ch = ch;
      ch.on("presence", { event: "sync" }, onPresence);
      ch.on("broadcast", { event: "m" }, function (m) { try { onMsg(m.payload || {}); } catch (e) { console.error(e); } });
      var R = room;
      ch.subscribe(function (st) {
        if (room !== R) return;
        if (st === "SUBSCRIBED") { R.live = true; clearTimeout(R.rj); netNote(false); trackMe(true); if (!R.joinedOnce) { R.joinedOnce = true; ev("br-room-join"); } }
        else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT" || st === "CLOSED") {
          R.live = false;
          if (!R.ok) return;               // first join: the timer below handles it
          netNote(true);                   // supabase-js reconnects by itself; if it's still down after 12s, rejoin from scratch
          clearTimeout(R.rj); R.rj = setTimeout(function () { if (room === R && !R.live) rejoin(); }, 12000);
        }
      });
      // first join: give slow phone networks 15s, then one silent retry before showing an error
      setTimeout(function () { if (room === R && !R.ok) { if (!tries) { tries = 1; joinRoom(code, mode, isHost, pub, 1); } else roomError(); } }, 15000);
    }).catch(roomError);
  }
  // Presence updates are rate-limited across the whole project (20 a second on the free plan), and going over it
  // disconnects people. So we only re-track when something that matters changes, at most every 1.5s.
  // Walking around the pen is sent as a normal broadcast ("mv"), never as a presence update.
  function trackMe(force) {
    if (!room) return;
    var meta = { nick: nick(), at: room.at, host: room.host, mode: room.mode, pub: room.pub, set: room.set, x: room.px, y: room.py }, js = JSON.stringify(meta);
    if (!force && js === room.tjs) return;
    var wait = force ? 0 : Math.max(0, 1500 - (Date.now() - (room.tAt || 0)));
    clearTimeout(room.tt);
    room.tt = setTimeout(function () { if (!room) return; room.tjs = js; room.tAt = Date.now(); try { room.ch.track(meta); } catch (e) {} }, wait);
  }
  function roomMem(code, v) { var k = "bxt-br-room-" + code; try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || "null"); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function netNote(on) { var el = document.getElementById("brNet"); if (on && !el) { root.insertAdjacentHTML("beforeend", '<div class="br-net" id="brNet" role="status">Reconnecting…</div>'); } else if (!on && el) el.remove(); }
  function rejoin() { if (!room) return; var r = room; roomMem(r.code, { host: r.host ? 1 : 0, at: r.at, mode: r.mode, pub: r.pub, set: r.set }); joinRoom(r.code, r.mode, r.host, r.pub); }
  function roomError() {
    var c = room && room.code; leaveRoom(true);
    note("Couldn't reach the room", "Check your connection and try again.", '<div class="br-acts"><button class="br-btn" id="brRetry" type="button">Try again</button><button class="br-btn ghost" id="brBack2" type="button">All modes</button></div>');
    $("#brRetry").addEventListener("click", function () { if (c) joinRoom(c); else home(); });   // host status is remembered per room, so retrying keeps it
    $("#brBack2").addEventListener("click", function () { try { history.replaceState(null, "", "/bullrun"); } catch (e) {} home(); });
  }
  function leaveRoom(quiet) {
    if (!room) return;
    blitzStop();
    room.timers.forEach(clearTimeout); clearInterval(room.cd); clearTimeout(room.tt); clearTimeout(room.rj); netNote(false);
    if (annCh) { try { annCh.untrack(); SB.removeChannel(annCh); } catch (e) {} annCh = null; }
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
    var fresh = Object.keys(P).some(function (k) { return k !== room.me && !room.players[k]; });
    room.players = P;
    if (fresh && room.phase === "lobby") { clearTimeout(room.hi); room.hi = setTimeout(function () { if (room) send({ t: "mv", id: room.me, x: room.px, y: room.py }); }, 300 + Math.random() * 600); }
    room.order = Object.keys(P).sort(function (a, b) { return (P[a].at - P[b].at) || (a < b ? -1 : 1); });
    var h = room.order.filter(function (k) { return P[k].host; })[0] || room.order[0];   // order is by join time, so everyone picks the same one
    var was = room.hostId === room.me; room.hostId = h;
    // someone who joined by code learns the mode from the host (their first sync can arrive before the host's)
    var oldMode = room.mode;
    if (h !== room.me && P[h] && P[h].mode) room.mode = P[h].mode; else room.mode = room.mode || (P[h] && P[h].mode) || "stampede";
    var oldPub = room.pub;
    if (P[h] && P[h].pub != null && h !== room.me) room.pub = !!P[h].pub;
    if (P[h] && P[h].set && h !== room.me) room.set = P[h].set;
    if (h === room.me && !was && room.phase !== "lobby" && room.phase !== "end") resumeAsHost();
    if (room.phase === "lobby") { if (!$("#brPen") || (oldMode && oldMode !== room.mode) || oldPub !== room.pub) lobby(); else { paintLobby(); if (was !== (h === room.me)) paintSettings(); } } else paintRoom();
    announce(); ppl();
  }
  function ppl() { var el = document.getElementById("brPpl"); if (el && room) el.innerHTML = ic("people") + room.order.length; }
  function active() { var ids = room.order.slice(); return room.mode === "bvb" ? ids.slice(0, 2) : ids.slice(0, 20); }
  function isPlayer(id) { return active().indexOf(id) > -1; }
  function nickOf(id) { return id === room.me ? nick() : (room.players[id] || {}).nick || (room.scores[id] || {}).nick || "Trader"; }
  function avatar(id) { var e = iconOf(id); return e === "🐻" ? ART.bear() : e === "👀" ? "" : ART.bull(id === room.me ? "" : ART.coat(nickOf(id))); }
  function iconOf(id) { if (room.mode !== "bvb") return "🐂"; var k = room.order.indexOf(id); return k === 0 ? "🐂" : k === 1 ? "🐻" : "👀"; }

  // ----- the pen (lobby) -----
  function lobby() {
    if (!room) return; room.phase = "lobby";
    var M = MODES[room.mode] || MODES.stampede;
    var amHost0 = room.hostId === room.me;
    if (room.setOpen == null) room.setOpen = amHost0 && window.innerWidth >= 900;
    frame("pen", '<button type="button" class="br-ic" id="brLeave" aria-label="Leave room">' + ic("close") + '</button><span class="br-n">Room lobby</span>' + muteBtn(),
      '<div class="lb-host"><details class="br-set" id="brSet"' + (room.setOpen ? " open" : "") + '></details>' +
      '<div id="brGoBox"></div><p class="br-copied" id="brCopied" role="status"></p></div>' +
      '<div class="lb-social"><p class="br-hint">Tap the grass to walk your bull. Send an emote:</p>' +
      '<div class="br-emotes">' + EMOTES.map(function (e) { return '<button type="button" class="br-emo" data-e="' + e + '">' + e + "</button>"; }).join("") + "</div>" +
      '<div class="br-lchat"><ul class="br-chat-log"></ul>' + chatForm("l") + "</div></div>", "lobby",
      '<div class="br-rh"><p class="rh-k">' + (room.pub ? ic("globe") + "Public room" : ic("lock") + "Private room") + '</p><h1><span class="rh-i">' + M[1] + "</span> " + M[0] + '</h1>' +
      '<div class="rh-row"><span class="rh-ppl" id="brCount2"></span><span class="rh-code" id="brPen" title="Room code">' + esc(room.code) + '</span><button class="br-btn sm" id="brInv" type="button">' + ic("link") + 'Invite</button></div></div>');
    $("#brSet").addEventListener("toggle", function () { if (room) room.setOpen = this.open; });
    world.onTap(function (x, y) {
      if (!room || room.phase !== "lobby") return;
      var bb = world.bounds(); x = Math.max(bb.x0, Math.min(bb.x1, x)); y = Math.max(bb.y0, Math.min(bb.y1, y));
      room.px = x; room.py = y; send({ t: "mv", id: room.me, x: x, y: y });
    });
    $("#brLeave").addEventListener("click", function () { leaveRoom(); home(); });
    $("#brInv").addEventListener("click", function () { share("🐂 Join my Bull Run " + M[0] + " room: " + roomUrl(room.code), "Invite link copied. Send it to friends or your Discord.", $("#brCopied")); });
    root.querySelectorAll(".br-emo").forEach(function (b) { b.addEventListener("click", function () { send({ t: "emo", id: room.me, e: b.dataset.e }); }); });
    room.unread = 0; wireChat(); paintLobby(); paintSettings();
  }
  // ----- room settings: the host changes them in the pen, everyone else sees them -----
  var DIFF = { easy: "Everyday", mixed: "Mixed", hard: "Pro" };
  function defSet() { return { lives: 3, n: 10, diff: "mixed", secs: 60 }; }
  var UNTIL = 99;
  function qCount(t) { return t.n >= UNTIL ? "until one's left" : t.n + " questions"; }
  function livesTxt(n) { return n ? n + (n > 1 ? " lives" : " life") : "No lives"; }
  function setSummary() {
    var t = room.set, b = room.mode === "blitz";
    return (b ? t.secs + "s" : livesTxt(t.lives) + " · " + qCount(t)) + " · " + DIFF[t.diff] + " · " + (room.pub ? "Public" : "Private");
  }
  function paintSettings() {
    var el = $("#brSet"); if (!el || !room) return;
    var amHost = room.hostId === room.me, b = room.mode === "blitz";
    var rows = [
      ["mode", "Mode", [["bvb", "1v1"], ["stampede", "Group"], ["blitz", "Blitz"]]],
      b ? null : ["lives", "Lives", [[0, "Off"], [1, "1"], [2, "2"], [3, "3"], [5, "5"]]],
      b ? null : ["n", "Questions", [[7, "7"], [10, "10"], [15, "15"]].concat(room.set.lives ? [[UNTIL, "Until one's left"]] : [])],
      b ? ["secs", "Time", [[30, "30s"], [60, "60s"], [90, "90s"]]] : null,
      ["diff", "Difficulty", [["easy", "Everyday"], ["mixed", "Mixed"], ["hard", "Pro"]]],
      ["pub", "Room", [[1, "Public"], [0, "Private"]]]
    ].filter(Boolean);
    function val(k) { return k === "mode" ? room.mode : k === "pub" ? (room.pub ? 1 : 0) : room.set[k]; }
    el.innerHTML = '<summary><span class="st">' + ic("gear") + 'Room settings</span><span class="br-set-sum">' + esc(setSummary()) + "</span></summary><div class=\"br-set-in\">" +
      rows.map(function (r) { return '<div class="br-set-r"><span class="sl">' + r[1] + '</span><div class="br-seg">' + r[2].map(function (o) { return '<button type="button" data-k="' + r[0] + '" data-v="' + o[0] + '" aria-pressed="' + (String(val(r[0])) === String(o[0])) + '"' + (amHost ? "" : " disabled") + ">" + o[1] + "</button>"; }).join("") + "</div></div>"; }).join("") +
      '<p class="br-set-n">' + (amHost ? (b ? "Everyone races the same questions on the same clock." : "Lives: a wrong answer or running out of time costs one. Lose them all and you're out. Last one standing wins.") : "Only the host can change these.") + "</p></div>";
    if (amHost) el.querySelectorAll(".br-seg button").forEach(function (bt) { bt.addEventListener("click", function () { changeSet(bt.dataset.k, bt.dataset.v); }); });
  }
  function changeSet(k, v) {
    if (!room || room.hostId !== room.me || room.phase !== "lobby") return;
    var redraw = false;
    if (k === "mode") { redraw = room.mode !== v; room.mode = v; }
    else if (k === "pub") { redraw = room.pub !== (v === "1"); room.pub = v === "1"; }
    else room.set[k] = k === "diff" ? v : +v;
    if (k === "lives" && !room.set.lives && room.set.n >= UNTIL) room.set.n = 15;
    roomMem(room.code, { host: 1, at: room.at, mode: room.mode, pub: room.pub, set: room.set });
    trackMe(); send({ t: "set", id: room.me, set: room.set, mode: room.mode, pub: room.pub }); announce();
    if (redraw) lobby(); else paintSettings();
  }
  function paintLobby() {
    if (!room || !world) return;
    var ids = room.order, amHost = room.hostId === room.me;
    world.pen(ids.map(function (id) { var p = room.players[id] || {}; return { id: id, nick: p.nick, me: id === room.me, icon: iconOf(id), x: id === room.me ? room.px : p.x, y: id === room.me ? room.py : p.y }; }));
    var c = $("#brCount2"); if (c) c.innerHTML = ic("people") + (room.mode === "bvb" ? Math.min(ids.length, 2) + " / 2 players" + (ids.length > 2 ? " · " + (ids.length - 2) + " watching" : "") : ids.length + (ids.length === 1 ? " player" : " players"));
    var g = $("#brGoBox"); if (!g) return;
    var sig = (amHost ? "h" : "g:" + nickOf(room.hostId)) + ":" + (ids.length >= 2);
    if (g.dataset.sig === sig) return; g.dataset.sig = sig;
    g.innerHTML = amHost ? '<button class="br-btn big" id="brGo" type="button"' + (ids.length < 2 ? " disabled" : "") + ">" + (ids.length < 2 ? "Waiting for another player…" : ic("bell") + "Ring the bell") + "</button>" : '<p class="br-wait">Waiting for <b>' + esc(nickOf(room.hostId)) + "</b> to ring the bell…</p>";
    if (amHost && $("#brGo")) $("#brGo").addEventListener("click", function () { if (room.order.length >= 2) startGame(); });
  }

  // ----- room chat (filtered on send AND on receive, so a modified client can't get round it) -----
  var BAD_SUB = ["fuck", "shit", "cunt", "bitch", "nigg", "faggot", "retard", "whore", "slut", "pussy", "asshole", "bastard", "wank", "porn", "tranny", "motherf", "dickhead", "bollock", "bellend", "nonce", "rapist", "nazi"];
  var BAD_WORD = ["fag", "fags", "dick", "dicks", "cock", "cocks", "ass", "arse", "prick", "rape", "kys", "twat", "spic", "chink", "paki", "dyke", "cum", "tits", "hoe", "hoes", "coon", "kike"];
  var LEET = { "0": "o", "1": "i", "!": "i", "3": "e", "4": "a", "@": "a", "5": "s", "$": "s", "7": "t", "8": "b", "9": "g" };
  function bad(w) {
    var a = w.toLowerCase().replace(/[0-9!@$]/g, function (c) { return LEET[c] || c; }).replace(/[^a-z]/g, ""), b = a.replace(/(.)\1+/g, "$1");
    if (!a || /^(scunthorpe|penistone|cockburn|cockpit|cocktail|peacock|hancock|shitake|shiitake|dickens|grape|drape|therapist|cumulative|document|titan|class|assume|asset|assets|bass|mass|pass|grass)/.test(a)) return false;
    if (BAD_WORD.indexOf(a) > -1 || BAD_WORD.indexOf(b) > -1) return true;
    for (var i = 0; i < BAD_SUB.length; i++) if (a.indexOf(BAD_SUB[i]) > -1 || b.indexOf(BAD_SUB[i]) > -1) return true;
    return false;
  }
  function cleanChat(t) {
    t = String(t || "").replace(/[\u0000-\u001f\u200b-\u200f]/g, "").replace(/\s+/g, " ").trim().slice(0, 120);
    t = t.replace(/(https?:\/\/|www\.)\S+/gi, "[link removed]").replace(/\b[\w-]+\.(com|net|org|gg|io|co|uk|xyz|ru|me|ly|app|link|site|shop)\b\S*/gi, "[link removed]");
    if (/k\W*i\W*l\W*l\W*y\W*o\W*u\W*r\W*s\W*e\W*l\W*f/i.test(t)) return "❤️";
    t = t.replace(/(?:^|\s)((?:[a-z0-9@$!]\s+){2,}[a-z0-9@$!])(?=\s|$)/gi, function (m, g) { return bad(g.replace(/\s+/g, "")) ? m.replace(g, g.charAt(0) + "***") : m; });
    return t.split(/(\s+)/).map(function (w) { return /\s/.test(w) || !bad(w) ? w : w.charAt(0) + "*".repeat(Math.max(2, w.length - 1)); }).join("");
  }
  var lastSend = 0;
  function sendChat(text) {
    var t = cleanChat(text); if (!t || !room) return false;
    if (Date.now() - lastSend < 1200) return false; lastSend = Date.now();
    send({ t: "chat", id: room.me, n: nick(), m: t }); return true;
  }
  function gotChat(p) {
    if (!room) return;
    var now = Date.now(), r = (room.rate = room.rate || {}), q = (r[p.id] = (r[p.id] || []).filter(function (x) { return now - x < 5000; }));
    if (q.length >= 4) return; q.push(now);
    var t = cleanChat(p.m); if (!t) return;
    room.chat = room.chat || []; room.chat.push({ id: p.id, n: String(p.n || "Trader").slice(0, 24), t: t, me: p.id === room.me });
    if (room.chat.length > 60) room.chat.shift();
    if (room.phase === "lobby" && world && world.say) world.say(p.id, t);
    var open = document.getElementById("brChatBox"); if (!p.id || p.id === room.me) { } else if (!open || open.hidden) { room.unread = (room.unread || 0) + 1; SFX.tick(); }
    renderChat();
  }
  function renderChat() {
    if (!room) return;
    root.querySelectorAll(".br-chat-log").forEach(function (ul) {
      ul.innerHTML = (room.chat || []).length ? room.chat.slice(-40).map(function (c) { return '<li class="' + (c.me ? "me" : "") + '"><b>' + esc(c.me ? "You" : c.n) + "</b> " + esc(c.t) + "</li>"; }).join("") : '<li class="sys">Say hi 👋 Be nice: swearing is filtered and links are removed.</li>';
      ul.scrollTop = ul.scrollHeight;
    });
    var b = document.getElementById("brChatBadge"); if (b) { b.textContent = room.unread || ""; b.hidden = !room.unread; }
  }
  function chatForm(id) { return '<form class="br-chat-f" data-f="' + id + '" autocomplete="off"><input maxlength="120" placeholder="Say something…" aria-label="Chat message" enterkeyhint="send"><button class="br-btn sm" type="submit">Send</button></form>'; }
  function wireChat() {
    root.querySelectorAll(".br-chat-f").forEach(function (f) {
      if (f.dataset.w) return; f.dataset.w = 1;
      f.addEventListener("submit", function (e) { e.preventDefault(); var i = f.querySelector("input"); if (sendChat(i.value)) i.value = ""; });
    });
    renderChat();
  }
  // in-game: a 💬 button in the top bar opens a small chat panel
  function chatButton() {
    if (!room || document.getElementById("brChatBtn")) return;
    var top = root.querySelector(".br-top"); if (!top) return;
    top.querySelector(".br-ic:last-child").insertAdjacentHTML("beforebegin", '<button type="button" class="br-ic br-chat-btn" id="brChatBtn" aria-label="Room chat">' + ic("chat") + '<span class="br-badge" id="brChatBadge" hidden></span></button>');
    root.insertAdjacentHTML("beforeend", '<div class="br-chat" id="brChatBox" hidden><div class="br-chat-h"><b>Room chat</b><button type="button" class="br-x2" id="brChatX" aria-label="Close chat">' + ic("close") + '</button></div><ul class="br-chat-log"></ul>' + chatForm("g") + "</div>");
    document.getElementById("brChatBtn").addEventListener("click", function () { var b = document.getElementById("brChatBox"); b.hidden = !b.hidden; if (!b.hidden) { room.unread = 0; renderChat(); try { b.querySelector("input").focus({ preventScroll: true }); } catch (e) {} } });
    document.getElementById("brChatX").addEventListener("click", function () { document.getElementById("brChatBox").hidden = true; });
    wireChat();
  }

  // ----- host controls -----
  function startGame() {
    var seed = room.mode === "blitz" ? freshSeed(function (sd) { return blitzQs(sd, room.set.diff, false); }, 40)
      : freshSeed(function (sd) { return plan(sd, true, { n: room.set.n || 7, diff: room.set.diff || "mixed" }); }); send({ t: "start", seed: seed, mode: room.mode, set: room.set }); if (room.mode === "blitz") later(function () { if (room && room.phase !== "end") send({ t: "end" }); }, 3200 + (room.set.secs || BLITZ) * 1000 + 5000); else later(function () { sendQ(0); }, 3600); }
  function checkBlitz() { if (!room || room.hostId !== room.me || room.mode !== "blitz" || room.phase === "end") return; if (active().every(function (id) { return ensure(id).done; })) later(function () { if (room && room.phase !== "end") send({ t: "end" }); }, 1500); }
  function sendQ(i) {
    send({ t: "q", i: i, seed: room.seed, mode: room.mode });
    var q = room.Q[i], lim = ((q.tlim || TIME[q.kind]) + (q.kind === "chart" ? 1.5 : .5)) * 1000 + 1200;
    room.qDeadline = setTimeout(function () { if (room && room.i === i && room.phase === "q") reveal(i); }, lim); room.timers.push(room.qDeadline);
  }
  function reveal(i) { if (!room || room.revealed === i) return; room.revealed = i; clearTimeout(room.qDeadline); send({ t: "rev", i: i }); later(function () { afterRev(i); }, 6000); }
  // after the round results: next question, or the end (last question, or only one trader left standing)
  function afterRev(i) {
    if (!room || room.phase === "end") return;
    if (isTB(i)) {
      var f = fastestRight(i);
      if (f) return send({ t: "end", tbw: f.id });
      if (i - room.tb.start < 2) return sendTB(i + 1);
      return send({ t: "end" });
    }
    var over = i >= room.lastIdx;
    if (livesOn() && active().length >= 2 && alive().length <= 1) over = true;
    if (over) {
      var tied = topTie();
      if (tied) { var st = room.Q.length; send({ t: "tb", ids: tied, start: st }); return later(function () { sendTB(st); }, 3500); }
      return send({ t: "end" });
    }
    if (i + 1 === room.lastIdx && room.set.n < UNTIL && !room.wagerDone) { room.wagerDone = true; send({ t: "wager" }); return later(sendLast, 13500); }
    sendQ(i + 1);
  }
  function sendLast() { if (!room || room.sentLast || room.phase === "end") return; room.sentLast = true; sendQ(room.lastIdx); }
  function sendTB(idx) { if (!room) return; if (!room.Q[idx]) room.Q[idx] = tbQ(room.seed, idx); sendQ(idx); }
  function checkAll(i) { if (room.hostId !== room.me || room.phase !== "q" || room.i !== i) return; if (waitingOn(i).every(function (id) { return (room.last[id] || {}).i === i; })) later(function () { reveal(i); }, 700); }
  function resumeAsHost() { if (room.phase === "q") later(function () { reveal(room.i); }, 4000); else if (room.phase === "rev") later(function () { afterRev(room.i); }, 4000); }
  // who has to answer question i: everyone still alive, plus anyone who got knocked out on this very question
  function waitingOn(i) { if (isTB(i)) return room.tb.ids.filter(function (id) { return active().indexOf(id) > -1; }); return active().filter(function (id) { return !isOut(id) || (room.last[id] || {}).i === i; }); }

  // ----- everyone -----
  function livesOn() { return room && room.mode !== "blitz" && room.set && room.set.lives > 0; }
  function livesLeft(id) { if (!livesOn()) return Infinity; var g = ensure(id).grid; return Math.max(0, room.set.lives - g.filter(function (e) { return e === "❌"; }).length); }
  function isOut(id) { return livesOn() && livesLeft(id) === 0; }
  function alive() { return active().filter(function (id) { return !isOut(id); }); }
  function lifeTag(id) { if (!livesOn()) return ""; var n = livesLeft(id); return n ? ic("heart") + n : "out"; }
  function paintLives() { var el = document.getElementById("brLives"); if (!el || !room) return; var n = livesLeft(room.me); el.innerHTML = n ? ic("heart") + n : "Out"; el.classList.toggle("out", !n); }
  function window7(list) { return list.slice(-7).map(function (s, j) { return [j + 1, s[1], s[2]]; }); }
  function ensure(id) { if (!room.scores[id]) room.scores[id] = { bal: START, grid: [], i: 0, nick: nickOf(id) }; return room.scores[id]; }
  function setQ(seed, mode) {
    room.seed = seed; room.mode = mode || room.mode; room.Q = plan(seed, true, { n: room.set.n || 7, diff: room.set.diff || "mixed" });
    // "until one's left": every round the clock is 6% shorter, down to 40% of normal
    room.lastIdx = room.Q.length - 1;
    room.Q.forEach(function (q, k) { q.seed = seed; if (room.set.n >= UNTIL) q.tlim = Math.max(Math.round(TIME[q.kind] * .4), Math.round(TIME[q.kind] * (1 - .06 * k))); });
  }
  function onMsg(p) {
    if (!room) return;
    if (p.t === "mv") { if (room.phase === "lobby" && world) world.walk(p.id, p.x, p.y, true); if (p.id !== room.me && room.players[p.id]) { room.players[p.id].x = p.x; room.players[p.id].y = p.y; } }
    else if (p.t === "chat") gotChat(p);
    else if (p.t === "emo") { if (world && world.emote) world.emote(p.id, p.e); if (p.id === room.me) SFX.tick(); }
    else if (p.t === "set") { if (p.id === room.hostId && p.id !== room.me) { var mch = room.mode !== p.mode || room.pub !== !!p.pub; room.set = p.set || room.set; room.mode = p.mode || room.mode; room.pub = !!p.pub; if (room.phase === "lobby") { if (mch) lobby(); else paintSettings(); } } }
    else if (p.t === "start") { room.phase = "go"; if (p.set) room.set = p.set; announce(); setQ(p.seed, p.mode); room.scores = {}; room.last = {}; room.i = -1; room.revealed = -1; room.mine = []; room.firsts = {}; room.wagers = {}; room.wagerDone = false; room.sentLast = false; room.tb = null; room.tbw = null; room.phase = "go"; active().forEach(ensure); getReady(); if (room.mode === "blitz") { var sd = p.seed; later(function () { if (room && room.phase === "go" && room.seed === sd) runBlitz(sd, true); }, 3000); } }
    else if (p.t === "b" || p.t === "bd") { var sb = ensure(p.id); sb.bal = p.bal; sb.c = p.c; sb.i = Math.min(7, (p.c || 0) + (p.w || 0)); sb.nick = p.n || sb.nick; if (p.t === "bd") sb.done = 1; if (p.id !== room.me) paintRoom(); if (p.t === "bd") checkBlitz(); }
    else if (p.t === "q") { if (room.seed !== p.seed || !room.Q) { setQ(p.seed, p.mode); room.mine = room.mine || []; } if (!room.Q[p.i]) room.Q[p.i] = tbQ(room.seed, p.i); clearInterval(room.wt); room.i = p.i; room.phase = "q"; active().forEach(ensure); showQ(p.i); }
    else if (p.t === "a") {
      var s = ensure(p.id), prev = s.bal; s.bal = p.bal; s.grid = (p.g || "").match(/❌|🟡|✅|⚡|🎯/g) || []; s.i = p.i + 1; s.nick = p.n || s.nick; room.last[p.id] = { i: p.i, tier: p.tier, pk: String(p.pk || "").slice(0, 48), sec: typeof p.sec === "number" ? p.sec : null }; if (isOut(p.id) && s.outAt == null) s.outAt = p.i;
      if (p.id !== room.me && world) { if (room.mode === "bvb") { var side = active().indexOf(p.id); if (p.tier === "miss") world.duelHit(side); else world.duelHop(side); } else if (p.tier === "miss") world.swipe(p.id); }
      paintRoom(); updateWait(); checkAll(p.i);
    }
    else if (p.t === "rev") { room.phase = "rev"; if (room.myOpen === p.i) { if (cancelAsk) cancelAsk(); room.timedOut = true; answer(p.i, "miss", "Out of time. " + (room.Q[p.i].why || "")); } firstBonus(p.i); showStand(p.i); }
    else if (p.t === "wager") { room.phase = "wager"; room.wagers = room.wagers || {}; showWager(); }
    else if (p.t === "w") {
      room.wagers = room.wagers || {}; room.wagers[p.id] = Math.max(0, +p.amt || 0);
      if (room.hostId === room.me && room.phase === "wager" && alive().every(function (id) { return room.wagers[id] != null; })) later(sendLast, 800);
    }
    else if (p.t === "tb") {
      room.tb = { ids: p.ids || [], start: p.start }; room.phase = "tb"; clearInterval(room.cd);
      if (!$("#brQwrap")) playFrame();
      clearRes(); $("#brHelpBtn").hidden = true; $("#brN").textContent = "Sudden death"; $("#brLvl").textContent = "Sudden death"; $("#brLvl").className = "br-lvl l4";
      var nm = room.tb.ids.map(function (id) { return id === room.me ? "You" : nickOf(id); });
      $("#brQ").textContent = "Sudden death! " + nm.join(" and ") + " are level.";
      $("#brBody").innerHTML = '<p class="br-sub">' + (room.tb.ids.indexOf(room.me) > -1 ? "One question. The fastest right answer wins the game. Get ready…" : "One question decides it: the fastest right answer wins.") + "</p>";
      SFX.bell();
    }
    else if (p.t === "end") { blitzStop(); clearInterval(room.wt); room.phase = "end"; room.tbw = p.tbw || null; podium(); }
    else if (p.t === "lobby") { room.phase = "lobby"; room.scores = {}; room.Q = null; lobby(); announce(); }
  }
  function playFrame() {
    var bvb = room.mode === "bvb";
    frame(bvb ? "duel" : "climb", hud("Get ready"), qDeck(), "play room" + (bvb ? " duel" : "")); wireQ();
    if (!bvb) root.insertAdjacentHTML("beforeend", '<aside class="br-board" id="brBoard" aria-label="Scoreboard"></aside>');
    $("#brN").insertAdjacentHTML("afterend", '<span class="br-ppl" id="brPpl">' + ic("people") + room.order.length + "</span>" + (livesOn() ? '<span class="br-lives" id="brLives"></span>' : ""));
    chatButton();
    $("#brQuit").addEventListener("click", function () { if (confirmLeave()) { leaveRoom(); home(); } });
    if (room.mine && room.mine.length && !bvb) world.resetCandles(window7(room.mine));
    paintRoom();
  }
  function getReady() {
    playFrame(); $("#brLvl").textContent = MODES[room.mode][1] + " " + MODES[room.mode][0]; $("#brHelpBtn").hidden = true;
    var n = 3; $("#brQ").textContent = "The bell rings in 3…"; $("#brBody").innerHTML = '<p class="br-sub">' + active().length + " traders in this run. " + (room.mode === "blitz" ? (room.set.secs || 60) + " seconds, answer as many as you can. Wrong answers cost 3 seconds." : (room.set.n >= UNTIL ? "Questions keep coming until one trader is left, and the clock gets faster every round. " : room.Q.length + " questions. ") + (livesOn() ? livesTxt(room.set.lives) + " each: a wrong answer or running out of time costs one. Last one standing wins." : "Same questions, same clock. Go!")) + "</p>"; SFX.tick();
    clearInterval(room.cd); room.cd = setInterval(function () { if (!room || room.phase !== "go") return clearInterval(room && room.cd); n--; if (n > 0) { $("#brQ").textContent = "The bell rings in " + n + "…"; SFX.tick(); } else { clearInterval(room.cd); $("#brQ").textContent = "Go!"; SFX.bell(); } }, 1000);
  }
  function showQ(i) {
    if (!$("#brBody") || !world || !$("#brQwrap")) playFrame();
    clearInterval(room.cd); clearRes(); $("#brHelpBtn").hidden = false; $("#brDeck").scrollTop = 0;
    $("#brN").textContent = isTB(i) ? "Sudden death" : room.set.n >= UNTIL ? "Q" + (i + 1) + " · " + (room.Q[i].tlim || TIME[room.Q[i].kind]) + "s" : (i + 1) + " / " + room.Q.length;
    var mine = ensure(room.me); setBal(mine.bal); paintLives();
    if (isTB(i) && room.tb.ids.indexOf(room.me) < 0) { $("#brLvl").textContent = "Sudden death"; $("#brHelpBtn").hidden = true; $("#brQ").textContent = room.Q[i].q; $("#brBody").innerHTML = '<p class="br-wait">Sudden death between ' + room.tb.ids.map(function (id) { return esc(nickOf(id)); }).join(" and ") + ". Fastest right answer wins.</p>"; return; }
    if (!isTB(i) && isPlayer(room.me) && isOut(room.me)) { $("#brLvl").textContent = "Out of lives"; $("#brHelpBtn").hidden = true; $("#brQ").textContent = "You're out! Watching the rest…"; $("#brBody").innerHTML = '<p class="br-wait">' + alive().length + " still standing. Cheer them on in the chat</p>"; return; }
    if (!isPlayer(room.me)) { $("#brQ").textContent = "You're watching this one."; $("#brBody").innerHTML = '<p class="br-wait">The duel is full, so you\'re a spectator. Start your own room after!</p>'; return; }
    room.myOpen = i;
    cur = ask(room.Q[i], function (tier, why, label, sp) { answer(i, tier, why, label, sp); });
  }
  // the answer I gave, as text (shown to everyone after the reveal in "Who picked what")
  function myPick(tier) {
    if (room.timedOut) { room.timedOut = false; return ""; }
    var b = root.querySelector("#brBody .br-o.wrong") || (tier !== "miss" ? root.querySelector("#brBody .br-o.right") : null);
    if (b) return (b.querySelector(".br-key") ? b.lastChild.textContent : b.textContent).trim().slice(0, 48);
    var inp = root.querySelector("#brBody input"); if (inp && inp.value.trim()) return inp.value.trim().slice(0, 32);
    return "";
  }
  function answer(i, tier, why, label, sp) {
    if (room.myOpen !== i) return; room.myOpen = -1;
    var pk = myPick(tier);
    var tb = isTB(i), s = ensure(room.me), d = tb ? 0 : gain(tier, room.Q[i], sp, true, true), from = s.bal;
    var bet = !tb && i === room.lastIdx && room.wagers ? room.wagers[room.me] || 0 : 0;
    if (bet) { var won = tier !== "miss" && tier !== "close"; d += won ? bet : -bet; why = (won ? "Your bet paid off: +" : "Your bet is lost: −") + money(bet) + ". " + (why || ""); }
    s.bal += d; if (!tb) s.grid.push(EMO[tier]); s.i = i + 1;
    setBal(s.bal, d);
    if (room.mode === "bvb") { var side = active().indexOf(room.me); (SFX[tier] || SFX.ok)(); if (tier === "miss") { world.duelHit(side); buzz([60, 40, 60]); } else { world.duelHop(side); buzz(20); } }
    else { room.mine = room.mine || []; room.mine.push([i + 1, from, s.bal]); world.resetCandles(window7(room.mine)); paintRoom(); react(tier, room.me); }
    send({ t: "a", id: room.me, n: nick(), i: i, tier: tier, bal: s.bal, g: s.grid.join(""), pk: pk, sec: sp && tier !== "miss" ? Math.round(sp.secs * 100) / 100 : null });
    if (tier === "miss" && room.Q[i].kind === "mc") why = "Answer: " + room.Q[i].o[0] + ". " + (why || "");
    if (!tb && livesOn() && tier === "miss") { var lf = livesLeft(room.me); why = (lf ? "You lost a life, " + lf + " left. " : "That was your last life, so you're out. ") + (why || ""); paintLives(); }
    result(tier, d, why, null, label, sp); updateWait();
  }
  function updateWait() {
    if (!room || room.phase !== "q" || !$("#brStand") || $("#brRes").hidden) return;
    var ids = waitingOn(room.i), done = ids.filter(function (id) { return (room.last[id] || {}).i === room.i; }).length;
    $("#brStand").innerHTML = '<p class="br-wait">' + done + " of " + ids.length + " answered…</p>"; paintBoard();
  }
  function standings() { return active().map(function (id) { var s = ensure(id); return { id: id, nick: nickOf(id), bal: s.bal, grid: s.grid, i: s.i, me: id === room.me, out: isOut(id), outAt: s.outAt == null ? 99 : s.outAt }; }).sort(cmpP); }
  function cmpP(a, b) { return (a.out - b.out) || (b.outAt - a.outAt) || (b.bal - a.bal); }
  function paintRoom() {
    if (!room || !world || !$("#brWorld") || room.phase === "lobby") return;
    if (room.mode === "bvb") {
      var ids = active(), a = ensure(ids[0]), b = ids[1] ? ensure(ids[1]) : { bal: START };
      // plain text: these go in as text, so no icons here
      var lv = function (id) { var n = livesOn() ? livesLeft(id) : null; return n == null ? "" : n ? " · " + n + (n > 1 ? " lives" : " life") : " · out"; };
      if (world.duel) world.duel({ nick: (ids[0] === room.me ? "You" : nickOf(ids[0])) + lv(ids[0]), bal: a.bal }, { nick: ids[1] ? (ids[1] === room.me ? "You" : nickOf(ids[1])) + lv(ids[1]) : "…", bal: b.bal });
    } else world.set(standings().map(function (p) { return { id: p.id, nick: p.nick + (p.out ? " (out)" : ""), bal: p.bal, i: Math.min(7, Math.max(0, p.i)), me: p.me }; }));
    paintLives(); paintBoard();
  }
  // the live scoreboard in the corner (wide screens): who's ahead, lives, and who has answered
  function paintBoard() {
    var el = document.getElementById("brBoard"); if (!el || !room) return;
    var L = standings(), i = room.i;
    el.innerHTML = '<p class="bh">' + (room.mode === "bvb" ? "Duel" : "Standings") + "</p><ol>" + L.map(function (p, k) {
      var l = room.last[p.id], st = room.phase === "q" ? (l && l.i === i ? "✓" : p.out ? "" : "…") : (l && l.i === i ? ART.mark(l.tier) : "");
      return '<li class="' + (p.me ? "me " : "") + (p.out ? "out" : "") + '"><span class="r">' + (k + 1) + '</span><span class="n"><i class="av">' + avatar(p.id) + "</i>" + esc(p.me ? "You" : p.nick) + '</span><span class="br-lv">' + lifeTag(p.id) + '</span><span class="b">' + kfmt(p.bal) + '</span><span class="s">' + st + "</span></li>";
    }).join("") + "</ol>";
  }
  // ----- sudden death: if the top players finish level, one quick question decides it (fastest right answer wins) -----
  function isTB(i) { return !!(room && room.tb && i >= room.tb.start); }
  function tbQ(seed, idx) {
    var used = {}; (room.Q || []).forEach(function (x) { if (x && x.q) used[x.q] = 1; });
    var L = BANK.mc.filter(function (q) { return q.l === 2 && q.tag !== "truefalse" && !used[q.q]; });
    var q = JSON.parse(JSON.stringify(L[Math.abs(hash("tb" + seed + ":" + idx)) % L.length])); q.kind = "mc"; q.seed = seed; q.tlim = 15; return q;
  }
  function topTie() {
    if (room.mode === "blitz") return null;
    var L = standings(); if (L.length < 2 || cmpP(L[0], L[1]) !== 0) return null;
    return L.filter(function (p) { return cmpP(p, L[0]) === 0; }).map(function (p) { return p.id; });
  }
  // ----- final wager: before the boss question, everyone secretly bets part of their money -----
  function showWager() {
    if (!$("#brBody") || !$("#brQwrap")) playFrame();
    clearInterval(room.cd); clearRes(); $("#brHelpBtn").hidden = true;
    $("#brN").textContent = "Final wager"; $("#brLvl").textContent = "Boss question next"; $("#brLvl").className = "br-lvl l4";
    var me = ensure(room.me), can = isPlayer(room.me) && !isOut(room.me), bal = Math.max(0, me.bal), end = Date.now() + 12000;
    $("#brQ").textContent = "Final wager: how much do you bet on the boss question?";
    var bar = $("#brBar"); bar.className = "";
    clearInterval(room.wt); room.wt = setInterval(function () { var left = Math.max(0, end - Date.now()); bar.style.width = (left / 120) + "%"; var t = document.getElementById("brWt"); if (t && !room.myWager && room.myWager !== 0) t.textContent = Math.ceil(left / 1000) + "s to choose. No choice = no bet."; if (!left) clearInterval(room.wt); }, 100);
    if (!can) { $("#brBody").innerHTML = '<p class="br-wait">The others are placing their bets…</p>'; return; }
    room.myWager = undefined;
    var O = [[0, "No bet", "0"], [.25, "Bet 25%", "¼"], [.5, "Bet half", "½"], [1, "All in", "All"]];
    $("#brBody").innerHTML = '<p class="br-sub">Right answer: win your bet on top. Wrong: lose it. You have <b>' + money(bal) + "</b>. Bets stay secret until the reveal.</p>" +
      '<div class="br-opts br-wager">' + O.map(function (o) { var a = Math.round(bal * o[0] / 50) * 50; return '<button type="button" class="br-o" data-a="' + a + '"><span class="br-key">' + o[2] + "</span>" + o[1] + (a ? " · " + kfmt(a) : "") + "</button>"; }).join("") + '</div><p class="br-wait" id="brWt"></p>';
    root.querySelectorAll(".br-wager .br-o").forEach(function (b) {
      b.addEventListener("click", function () {
        if (room.myWager !== undefined) return; var a = +b.dataset.a; room.myWager = a;
        root.querySelectorAll(".br-wager .br-o").forEach(function (x) { x.disabled = true; }); b.classList.add("right");
        $("#brWt").textContent = (a ? "Bet locked in: " + money(a) + "." : "No bet. Playing it safe.") + " Waiting for the others…";
        send({ t: "w", id: room.me, amt: a }); SFX.ok();
      });
    });
  }
  // the fastest right answer each round wins a bonus (everyone works it out from the same answers)
  var FIRST = 500;
  function fastestRight(i) {
    var best = null;
    (isTB(i) ? room.tb.ids : active()).forEach(function (id) {
      var l = room.last[id]; if (!l || l.i !== i || l.sec == null || l.tier === "miss" || l.tier === "close") return;
      if (!best || l.sec < best.sec || (l.sec === best.sec && id < best.id)) best = { id: id, sec: l.sec };
    });
    return best;
  }
  function firstBonus(i) {
    room.firsts = room.firsts || {}; if (room.firsts[i] !== undefined || isTB(i)) return;
    var f = fastestRight(i); room.firsts[i] = f ? f.id : null; if (!f) return;
    var s = ensure(f.id); s.bal += FIRST;
    if (f.id === room.me) { setBal(s.bal, FIRST); SFX.fast(); }
    paintRoom();
  }
  // after the reveal: everyone grouped by the answer they gave
  function whoPicked(i) {
    var groups = [], by = {};
    var fi = (room.firsts || {})[i], fr = isTB(i) ? fastestRight(i) : null; if (fr) fi = fr.id;
    (isTB(i) ? room.tb.ids : active()).forEach(function (id) {
      var l = room.last[id], ok = l && l.i === i, tier = ok ? l.tier : "none";
      var label = !ok || (tier === "miss" && !l.pk) ? "No answer" : l.pk || NAMES[tier];
      var key = label.toLowerCase();
      if (!by[key]) { by[key] = { label: label, tier: tier, who: [] }; groups.push(by[key]); }
      var w = room.wagers && i === room.Q.length - 1 && !isTB(i) && room.wagers[id] ? " (bet " + kfmt(room.wagers[id]) + ")" : "";
      by[key].who.push((id === fi ? "1st: " : "") + (id === room.me ? "You" : nickOf(id)) + (ok && l.sec != null && tier !== "miss" ? " " + l.sec.toFixed(1) + "s" : "") + w);
    });
    var rank = function (g) { return g.tier === "none" || g.label === "No answer" ? 3 : g.tier === "miss" ? 2 : g.tier === "close" ? 1 : 0; };
    groups.sort(function (a, b) { return rank(a) - rank(b) || b.who.length - a.who.length; });
    var head = fi ? '<p class="br-first">' + ic("crown") + '' + (fi === room.me ? "You were" : esc(nickOf(fi)) + " was") + " fastest" + (isTB(i) ? "" : ": +" + money(FIRST)) + "</p>" : "";
    return head + '<div class="br-who"><p class="wk">Who picked what</p><ul>' + groups.map(function (g) {
      var e = g.label === "No answer" ? ART.mark("close") : EMO[g.tier] ? ART.mark(g.tier) : "•";
      return '<li class="' + (rank(g) === 0 ? "ok" : rank(g) === 2 ? "no" : "") + '"><span class="we">' + e + '</span><span class="wa">' + esc(g.label) + '</span><span class="ww">' + g.who.map(esc).join(", ") + "</span></li>";
    }).join("") + "</ul></div>";
  }
  function showStand(i) {
    paintRoom();
    if (!$("#brRes")) return;
    if ($("#brRes").hidden) { $("#brTier").innerHTML = "<b>Round " + (i + 1) + " results</b>"; $("#brWhy").textContent = ""; $("#brNext").hidden = true; $("#brRes").hidden = false; $("#brDeck").classList.add("done"); }
    var L = standings(), tierOf = function (id) { var l = room.last[id]; return l && l.i === i ? ART.mark(l.tier) : ART.mark("close"); };
    $("#brStand").innerHTML = whoPicked(i) + '<ol class="br-standings">' + L.map(function (p, k) { return '<li class="' + (p.me ? "me" : "") + '"><span class="p">' + ART.place(k) + '</span><span class="n"><i class="av">' + avatar(p.id) + "</i>" + esc(p.me ? "You" : p.nick) + (livesOn() ? ' <small class="br-lv">' + lifeTag(p.id) + "</small>" : "") + '</span><span class="t">' + tierOf(p.id) + '</span><span class="b">' + kfmt(p.bal) + "</span></li>"; }).join("") + "</ol>" +
      '<p class="br-wait" id="brCd"></p>';
    var n = 7; clearInterval(room.cd);
    function cdTxt() { n--; var el = document.getElementById("brCd"); if (!el || n <= 0) return clearInterval(room.cd); var last = !isTB(i) && i >= room.lastIdx || (livesOn() && active().length >= 2 && alive().length <= 1); el.textContent = (last ? "Final results in " : "Next question in ") + n + "…"; }
    cdTxt(); room.cd = setInterval(cdTxt, 1000);
    setTimeout(function () { var dk = $("#brDeck"); if (dk) dk.scrollTo({ top: dk.scrollHeight, behavior: "smooth" }); }, 60);
  }
  function podium() {
    if (cancelAsk) cancelAsk(); clearInterval(room.cd);
    var L = standings(), me = L.filter(function (p) { return p.me; })[0], pos = L.indexOf(me) + 1, amHost = room.hostId === room.me, bvb = room.mode === "bvb";
    if (room.tbw) { var wi = L.filter(function (p) { return p.id === room.tbw; })[0]; if (wi) { L.splice(L.indexOf(wi), 1); L.unshift(wi); me = L.filter(function (p) { return p.me; })[0]; pos = L.indexOf(me) + 1; } }
    var tie = !room.tbw && L.length > 1 && cmpP(L[0], L[1]) === 0, standing = livesOn() && L.length > 1 && L.filter(function (p) { return !p.out; }).length <= 1;
    var head = bvb ? (tie ? "Dead heat" : (active()[0] === L[0].id ? "Bulls win!" : "Bears win!")) : (tie ? "Shared win" : (L[0] && L[0].me ? "You win" : esc(L[0] ? L[0].nick : "") + " wins") + " the " + MODES[room.mode][0] + "!");
    frame(bvb ? "duel" : "climb", '<button type="button" class="br-ic" id="brLeave" aria-label="Leave room">' + ic("close") + '</button><span class="br-n">' + MODES[room.mode][1] + " Room " + esc(room.code) + "</span>" + (me ? '<span class="br-bal">' + kfmt(me.bal) + "</span>" : "") + muteBtn(),
      '<h2 class="br-h1">' + head + "</h2>" +
      (me ? '<p class="br-rank-t">' + (bvb ? (tie ? "Even" : pos === 1 ? "You won the duel" : "You lost this one") : "You finished " + ordinal(pos) + " of " + L.length) + " · " + rank(me.bal)[2] + "</p>" : "") +
      (room.tbw ? '<p class="br-rank-t">' + (room.tbw === room.me ? "You won" : esc(nickOf(room.tbw)) + " won") + " the sudden death.</p>" : "") +
      (standing && !tie && !room.tbw ? '<p class="br-rank-t">' + (L[0].out ? "Everyone ran out of lives. The last to fall takes it." : "Last one standing: " + esc(L[0].me ? "you" : L[0].nick)) + "</p>" : "") +
      '<ol class="br-podium">' + L.slice(0, 20).map(function (p, k) { return '<li class="' + (p.me ? "me" : "") + '"><span class="p">' + ART.place(k) + '</span><span class="n"><i class="av">' + avatar(p.id) + "</i>" + esc(p.me ? "You" : p.nick) + "<small>" + rank(p.bal)[2] + "</small>" + (livesOn() ? " " + lifeTag(p.id) : "") + '</span><span class="b">' + kfmt(p.bal) + '</span><span class="gr">' + (room.mode === "blitz" ? (ensure(p.id).c || 0) + " right" : ART.grid(p.grid)) + "</span></li>"; }).join("") + "</ol>" +
      '<div class="br-acts">' + (amHost ? '<button class="br-btn" id="brRe" type="button">Back to the pen</button>' : '<p class="br-wait">Waiting for the host to call a rematch…</p>') + '<button class="br-btn ghost" id="brShareR" type="button">Share</button></div><p class="br-copied" id="brCopied" role="status"></p>', "end");
    if (room.mine && room.mine.length && !bvb) world.resetCandles(window7(room.mine));
    chatButton();
    paintRoom(); if (me && pos === 1 && !tie) { SFX.top(); if (bvb) world.duelHop(active().indexOf(room.me)); else world.cheer(room.me, true); }
    if (amHost) $("#brRe").addEventListener("click", function () { send({ t: "lobby" }); });
    $("#brLeave").addEventListener("click", function () { leaveRoom(); home(); });
    $("#brShareR").addEventListener("click", function () { share("🐂 Bull Run " + MODES[room.mode][0] + ": I finished " + ordinal(pos) + " of " + L.length + " with " + kfmt(me ? me.bal : START) + " " + (me ? me.grid.join("") : "") + "\nPlay: bxtrades.com/bullrun", "Copied. Paste it anywhere.", $("#brCopied")); });
    ev("br-room-end-" + room.mode);
  }
  function ordinal(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  // ---------- start ----------
  var rm = location.search.match(/[?&]room=([A-Za-z]{4})/);
  if (rm) joinRoom(rm[1].toUpperCase()); else {
    home();
    // Links like /bullrun?play=blitz (the top bar menu) open straight on that mode
    var pl = location.search.match(/[?&]play=(daily|blitz|bvb|stampede)/), pb = pl && $({ daily: "#brDaily", blitz: "#brBlitz", bvb: "#brBvb", stampede: "#brStamp" }[pl[1]]);
    if (pb) { try { history.replaceState(null, "", location.pathname); } catch (e) {} pb.click(); }
  }

  // The 3D world (bullrun-3d.js, about 170 KB) loads once the page is up. No WebGL, data saver or a slow device: the drawn world stays.
  (function () {
    var c = navigator.connection || {}; if (c.saveData || /2g/.test(c.effectiveType || "") || /[?&]3d=0/.test(location.search)) return;
    if (!/[?&]3d=1/.test(location.search)) try {
      var was = localStorage.getItem("bxt-3d-level") || ""; if (/^off/.test(was) && Date.now() - was.slice(3) < 6048e5) return; // too slow here last time: try again in a week
      var gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }); if (!gl) return;
      var info = gl.getExtension("WEBGL_debug_renderer_info"), who = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
      if (/swiftshader|llvmpipe|software|basic render/i.test(who)) return; // no graphics card in use
    } catch (e) { return; }
    var go = function () { var s = document.createElement("script"); s.src = "/bullrun-3d.js?v=2"; s.async = true; document.head.appendChild(s); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
  })();
})();
