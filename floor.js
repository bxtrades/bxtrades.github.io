// The Floor · Opening Bell: 7 trading questions a day, same for everyone.
// Question data: /data/floor/bank.json (multiple choice + "name one"), /data/floor/charts/L{n}/{i}.json (chart questions)
// and number questions made right here with fresh numbers from the date, so they never repeat.
// Scores go to Supabase (table floor_scores via the floor_submit function), using the same player key and
// nickname as Candle Clash, so one profile works across both games.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var START = 50000, KEY = "bxt-floor-v1", EPOCH = Date.UTC(2026, 11, 12);
  var STEP = { miss: -2000, close: 500, ok: 2000, fast: 3500, top: 5000 };
  var EMO = { miss: "❌", close: "🟡", ok: "✅", fast: "⚡", top: "🎯" };
  var NAMES = { miss: "Stopped out", close: "Close", ok: "Clean read", fast: "Sharp", top: "Sniper" };
  var LV = { 1: "🟢 Easy", 2: "🔵 Medium", 3: "⚫ Hard", 4: "💀 Boss · double stakes" };
  var TIME = { mc: 25, name: 25, chart: 30, num: 40 };

  // ---------- small helpers ----------
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || { days: {} }; } catch (e) { return { days: {} }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function ukParts(d) { var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(d || new Date()).forEach(function (x) { p[x.type] = x.value; }); return p; }
  function ukDate() { var p = ukParts(); return p.year + "-" + p.month + "-" + p.day; }
  function dayNum(iso) { var a = iso.split("-").map(Number); return Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - EPOCH) / 864e5) + 1; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function perm(n, seed) { var r = rng(seed), a = []; for (var i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-GB"); }
  function kfmt(n) { return "$" + (Math.round(n / 100) / 10).toLocaleString("en-GB") + "k"; }
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ev(n) { try { window.goatcounter && goatcounter.count({ path: n, title: "Opening Bell", event: true }); } catch (e) {} }
  function fmt(n, dp) { return Number(n).toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp }); }

  // ---------- number questions (fresh numbers every time) ----------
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

  // ---------- building a day's 7 questions ----------
  var BANK = null;
  function loadBank() { return BANK ? Promise.resolve(BANK) : fetch("/data/floor/bank.json?v=1").then(function (r) { return r.json(); }).then(function (b) { BANK = b; return b; }); }
  function pool(level, kind) {
    if (kind === "mc") return BANK.mc.filter(function (q) { return q.l === level; });
    if (kind === "num") return BANK.num.filter(function (q) { return q.l === level; });
    return [];
  }
  // Each slot walks through its own shuffled pool one step a day, so nothing repeats until the pool runs out.
  function choose(list, key, n) { var p = perm(list.length, hash(key)); return list[p[((n % list.length) + list.length) % list.length]]; }
  function plan(n, practice) {
    var r = rng(practice ? Math.floor(Math.random() * 1e9) : hash("floor-" + n));
    var k = practice ? Math.floor(r() * 1e6) : n;
    function num(level) { var t = choose(pool(level, "num"), "num" + level, k + (practice ? Math.floor(r() * 99) : 0)); var q = NUMQ[t.id](rng(hash("n" + n + t.id + (practice ? r() : "")))); q.kind = "num"; q.l = level; return q; }
    function mc(level, salt) { var q = choose(pool(level, "mc"), "mc" + level + (salt || ""), k); var c = JSON.parse(JSON.stringify(q)); c.kind = "mc"; return c; }
    function chart(level) { var c = BANK.charts[level], i = perm(c, hash("ch" + level))[k % c]; return { kind: "chart", l: level, src: "/data/floor/charts/L" + level + "/" + i + ".json" }; }
    function name() { var q = choose(BANK.name, "name", Math.floor(k / 2)); var c = JSON.parse(JSON.stringify(q)); c.kind = "name"; return c; }
    var even = k % 2 === 0;
    var Q = [mc(1), chart(1), num(2), even ? name() : mc(2), chart(3), even ? mc(3) : num(3), even ? num(4) : mc(4)];
    Q[3].l = Q[3].l || 2; Q[6].l = 4;
    return Q;
  }

  // ---------- the player profile (shared with Candle Clash) ----------
  var CFG = window.CLASH_CFG || {};
  function secret() {
    var s = null; try { s = localStorage.getItem("cc-player-key"); } catch (e) {}
    if (!s || s.length < 24) { var a = new Uint8Array(24); crypto.getRandomValues(a); s = Array.from(a).map(function (b) { return b.toString(16).padStart(2, "0"); }).join(""); try { localStorage.setItem("cc-player-key", s); } catch (e) {} }
    return s;
  }
  function nick() { try { return localStorage.getItem("cc-nick") || ""; } catch (e) { return ""; } }
  function api(path, opts) {
    opts = opts || {};
    var h = { apikey: CFG.key, Authorization: "Bearer " + CFG.key }; if (opts.body) h["Content-Type"] = "application/json";
    return fetch(CFG.url.replace(/\/$/, "") + "/rest/v1/" + path, { method: opts.method || "GET", headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined, cache: "no-store" })
      .then(function (r) { if (!r.ok) return r.json().catch(function () { return {}; }).then(function (e) { throw new Error(e.message || "HTTP " + r.status); }); return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; }); });
  }

  // ---------- state ----------
  var S = store(), today = ukDate(), N = dayNum(today), Q = [], cur = 0, bal = START, grid = [], practice = false, timer = null, t0 = 0, limit = 25, answered = false, vs = null;
  try { var m = location.search.match(/[?&]vs=([^&]+)/); if (m) vs = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { vs = null; }

  // ---------- home screen ----------
  function home() {
    $("flHome").hidden = false; $("flPlay").hidden = true; $("flEnd").hidden = true;
    var done = S.days[N];
    $("flSub").textContent = "Opening Bell #" + N + (S.streak ? " · 🔥 " + S.streak + "-day streak" : "");
    if (vs && vs.b) {
      var same = vs.d === N;
      $("flVs").hidden = false;
      $("flVs").innerHTML = "<b>" + esc(vs.n || "A friend") + "</b> finished Opening Bell #" + vs.d + " on <b>" + kfmt(vs.b) + "</b> " + esc(vs.g || "") + "<br>" + (same ? "Same questions are waiting for you. Can you beat them?" : "That was a different day, but you can still try to beat their score.");
    }
    if (done) { $("flStart").textContent = "See today's result"; }
  }

  // ---------- playing ----------
  function start(isPractice) {
    practice = !!isPractice;
    if (!practice && S.days[N]) { bal = S.days[N].bal; grid = S.days[N].grid; return end(true); }
    loadBank().then(function () {
      Q = plan(N, practice); cur = 0; bal = START; grid = [];
      $("flHome").hidden = true; $("flEnd").hidden = true; $("flPlay").hidden = false;
      ev(practice ? "floor-practice-start" : "floor-start");
      show();
    }).catch(function () { $("flSub").textContent = "Couldn't load today's questions. Check your connection and try again."; });
  }

  function show() {
    var q = Q[cur]; answered = false;
    $("flN").textContent = (cur + 1) + " / " + Q.length;
    $("flLvl").textContent = LV[q.l]; $("flLvl").className = "fl-lvl l" + q.l;
    $("flBal").textContent = money(bal);
    $("flFb").hidden = true; $("flHelp").hidden = true; $("flHelpBtn").setAttribute("aria-expanded", "false");
    $("flBody").innerHTML = ""; $("flQ").textContent = "";
    var p = q.kind === "chart" ? fetch(q.src).then(function (r) { return r.json(); }).then(function (c) { Object.assign(q, c); }) : Promise.resolve();
    p.then(function () { render(q); go(q); }).catch(function () { finish(q, "miss", "This chart didn't load, so it's skipped (no money lost)."); bal += 2000 * (q.l === 4 ? 2 : 1); });
  }

  function helpText(q) {
    if (q.kind === "chart" || q.kind === "num") return q.hint;
    if (q.kind === "name") return "Type any correct answer. Common answers score ✅, less common ⚡, rare ones 🎯.";
    return "Not sure? A wrong answer costs the same as running out of time, so always have a go.";
  }

  function render(q) {
    var B = $("flBody");
    if (q.kind === "mc") {
      $("flQ").textContent = q.q;
      var right = q.o[0], opts = q.o.slice(); var r = rng(hash(q.q + N)); for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
      B.innerHTML = '<div class="fl-opts">' + opts.map(function (o) { return '<button type="button" class="fl-o">' + esc(o) + "</button>"; }).join("") + "</div>";
      B.querySelectorAll(".fl-o").forEach(function (b) {
        b.addEventListener("click", function () {
          if (answered) return;
          var ok = b.textContent === right;
          B.querySelectorAll(".fl-o").forEach(function (x) { x.disabled = true; if (x.textContent === right) x.classList.add("right"); });
          if (!ok) b.classList.add("wrong");
          finish(q, ok ? speed() : "miss", q.why);
        });
      });
    } else if (q.kind === "num") {
      $("flQ").textContent = q.q;
      B.innerHTML = '<form class="fl-in" autocomplete="off"><input id="flAns" inputmode="decimal" placeholder="Your answer" aria-label="Your answer"><span class="fl-unit">' + esc(q.unit) + '</span><button class="pill" type="submit">Lock in</button></form>';
      var f = B.querySelector("form"); f.addEventListener("submit", function (e) { e.preventDefault(); if (answered) return; var v = parseFloat(String($("flAns").value).replace(/[£$,%\sR]/gi, "").replace(/^\+/, "")); if (isNaN(v)) return; $("flAns").disabled = true; finish(q, numTier(q, v), (numTier(q, v) === "top" ? "Exactly right. " : "Answer: " + fmtAns(q) + ". ") + q.why); });
      setTimeout(function () { try { $("flAns").focus({ preventScroll: true }); } catch (e) {} }, 60);
    } else if (q.kind === "name") {
      $("flQ").textContent = q.q;
      B.innerHTML = '<form class="fl-in" autocomplete="off"><input id="flAns" placeholder="Type an answer" aria-label="Your answer" autocapitalize="off" spellcheck="false"><button class="pill" type="submit">Lock in</button></form>';
      B.querySelector("form").addEventListener("submit", function (e) {
        e.preventDefault(); if (answered) return;
        var v = norm($("flAns").value); if (!v) return;
        var hit = null; q.a.forEach(function (a) { if (!hit && a.k.indexOf(v) > -1) hit = a; });
        $("flAns").disabled = true;
        var rare = q.a.filter(function (a) { return a.t === 3; }).slice(0, 4).map(function (a) { return a.d; }).join(", ");
        var tier = hit ? ["ok", "fast", "top"][hit.t - 1] : "miss";
        finish(q, tier, (hit ? "“" + hit.d + "” is a " + ["common", "less common", "rare"][hit.t - 1] + " answer. " : "We don't have that one as a valid answer. ") + "Rare picks: " + rare + ". " + q.why);
      });
      setTimeout(function () { try { $("flAns").focus({ preventScroll: true }); } catch (e) {} }, 60);
    } else {
      $("flQ").textContent = q.q.replace(/^Click /, "Tap ").replace(/\. Click /g, ". Tap ");
      B.innerHTML = '<figure class="fl-ch">' + q.svg + "</figure>" + (q.t === "choice" ? '<div class="fl-opts">' + q.o.map(function (o, i) { return '<button type="button" class="fl-o" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div>" : '<p class="fl-how">' + (q.t === "candle" ? "Tap a candle on the chart." : "Tap a price level on the chart.") + "</p>");
      wireChart(q, B);
    }
  }

  function wireChart(q, B) {
    var fig = B.querySelector(".fl-ch"), svg = fig.querySelector("svg");
    if (q.t === "choice") {
      B.querySelectorAll(".fl-o").forEach(function (b) {
        b.addEventListener("click", function () {
          if (answered) return; var ok = +b.dataset.i === q.a;
          B.querySelectorAll(".fl-o").forEach(function (x) { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add("right"); });
          if (!ok) b.classList.add("wrong");
          fig.classList.add("solved"); finish(q, ok ? speed(true) : "miss", q.why);
        });
      });
      return;
    }
    var meta = svg.querySelector(".meta"); if (!meta) return;
    var M = { x0: +meta.dataset.x0, w: +meta.dataset.w, n: +meta.dataset.n, y0: +meta.dataset.y0, h: +meta.dataset.h, lo: +meta.dataset.lo, hi: +meta.dataset.hi };
    var NS = "http://www.w3.org/2000/svg", hot = null;
    svg.classList.add("dr-svg");
    function pt(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function idx(p) { return Math.max(0, Math.min(M.n - 1, Math.floor((p.x - M.x0) / (M.w / M.n)))); }
    function price(y) { return M.hi - (y - M.y0) / M.h * (M.hi - M.lo); }
    svg.addEventListener("pointermove", function (e) { if (answered || q.t !== "candle") return; var g = svg.querySelector('g[data-i="' + idx(pt(e)) + '"]'); if (hot && hot !== g) hot.classList.remove("hot"); if (g) { g.classList.add("hot"); hot = g; } });
    svg.addEventListener("click", function (e) {
      if (answered) return; var p = pt(e), ok;
      if (q.t === "candle") {
        var i = idx(p), g = svg.querySelector('g[data-i="' + i + '"]'); if (g) g.classList.add("picked");
        ok = q.a.indexOf(i) > -1;
        q.a.forEach(function (k) { var a = svg.querySelector('g[data-i="' + k + '"]'); if (a) a.classList.add("ans"); });
      } else {
        var y = Math.max(M.y0, Math.min(M.y0 + M.h, p.y)), pr = price(y);
        var ln = document.createElementNS(NS, "line"); ln.setAttribute("class", "pick"); ln.setAttribute("x1", M.x0); ln.setAttribute("x2", M.x0 + M.w); ln.setAttribute("y1", y); ln.setAttribute("y2", y); svg.appendChild(ln);
        ok = pr >= q.a[0] && pr <= q.a[1];
      }
      fig.classList.add("solved");
      finish(q, ok ? speed(true) : "miss", q.why);
    });
  }

  function speed(chart) { var f = (Date.now() - t0) / 1000 / limit; if (chart && f <= .25) return "top"; return f <= .4 ? "fast" : "ok"; }
  function fmtAns(q) { return (q.unit === "$" ? "$" : "") + fmt(q.a, q.int ? 0 : (q.dp || 0)) + (q.unit === "$" ? "" : q.unit === "price" ? "" : " " + q.unit); }
  function numTier(q, v) {
    var a = q.a, err = Math.abs(v - a);
    if (q.int) return err === 0 ? "top" : err <= Math.max(1, Math.abs(a) * .05) ? "close" : "miss";
    var ex = q.exact != null ? q.exact : q.abs != null ? q.abs : Math.max(Math.abs(a) * .005, Math.pow(10, -(q.dp || 0)) / 2 + 1e-9);
    if (err <= ex) return "top";
    var rel = a ? err / Math.abs(a) : err;
    if (rel <= .05) return "ok";
    if (rel <= .15) return "close";
    return "miss";
  }

  function go(q) {
    limit = TIME[q.kind]; t0 = Date.now(); clearInterval(timer);
    var bar = $("flBar"); bar.style.transition = "none"; bar.style.width = "100%"; bar.className = "";
    timer = setInterval(function () {
      var left = 1 - (Date.now() - t0) / 1000 / limit;
      bar.style.width = Math.max(0, left * 100) + "%";
      bar.className = left < .25 ? "low" : "";
      if (left <= 0) { clearInterval(timer); if (!answered) { $("flBody").querySelectorAll("button,input").forEach(function (x) { x.disabled = true; }); if (q.kind === "mc") $("flBody").querySelectorAll(".fl-o").forEach(function (x) { if (x.textContent === q.o[0]) x.classList.add("right"); }); var f = $("flBody").querySelector(".fl-ch"); if (f) { f.classList.add("solved"); if (q.t === "candle") q.a.forEach(function (k) { var a = f.querySelector('g[data-i="' + k + '"]'); if (a) a.classList.add("ans"); }); } finish(q, "miss", "Out of time. " + (q.kind === "num" ? "Answer: " + fmtAns(q) + ". " : "") + (q.kind === "name" ? "Rare picks: " + q.a.filter(function (a) { return a.t === 3; }).slice(0, 4).map(function (a) { return a.d; }).join(", ") + ". " : "") + q.why); } }
    }, 100);
  }

  function finish(q, tier, why) {
    if (answered) return; answered = true; clearInterval(timer);
    var mult = q.l === 4 ? 2 : 1, d = STEP[tier] * mult;
    bal += d; grid.push(EMO[tier]);
    $("flBal").textContent = money(bal);
    $("flBal").classList.remove("up", "dn"); void $("flBal").offsetWidth; $("flBal").classList.add(d >= 0 ? "up" : "dn");
    $("flTier").innerHTML = EMO[tier] + " <b>" + NAMES[tier] + "</b> <span class=\"" + (d >= 0 ? "g" : "r") + "\">" + (d >= 0 ? "+" : "") + money(d) + "</span>";
    $("flWhy").textContent = why;
    $("flNext").textContent = cur === Q.length - 1 ? "See your result" : "Next";
    $("flFb").hidden = false;
    setTimeout(function () { try { $("flNext").focus({ preventScroll: true }); $("flFb").scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} }, 50);
  }

  $("flNext").addEventListener("click", function () { if (cur < Q.length - 1) { cur++; show(); window.scrollTo({ top: 0, behavior: "smooth" }); } else { record(); end(false); } });
  $("flHelpBtn").addEventListener("click", function () { var h = $("flHelp"), on = h.hidden; h.hidden = !on; h.textContent = helpText(Q[cur]); this.setAttribute("aria-expanded", on); });

  // ---------- end of the day ----------
  function record() {
    if (practice) { ev("floor-practice-done"); return; }
    var y = dayNum(today) - 1, had = Object.keys(S.days).length;
    S.streak = S.days[y] ? (S.streak || 0) + 1 : 1;
    S.days[N] = { bal: bal, grid: grid, at: Date.now() };
    save(S); ev("floor-done");
    submit();
  }
  function shareText() { return "🔔 Opening Bell #" + N + "\n" + kfmt(bal) + (bal >= START ? " 📈" : " 📉") + "\n" + grid.join("") + "\nbxtrades.com/floor"; }
  function challengeUrl() { var p = btoa(unescape(encodeURIComponent(JSON.stringify({ n: nick() || "A friend", b: bal, g: grid.join(""), d: N })))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); return location.origin + "/floor?vs=" + p; }
  function copy(t, msg) {
    if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) { navigator.share({ text: t }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { $("flCopied").textContent = msg; }, function () { $("flCopied").textContent = t; });
  }

  function end(already) {
    $("flHome").hidden = true; $("flPlay").hidden = true; $("flEnd").hidden = false;
    $("flEndK").textContent = practice ? "Practice round" : "Closing bell · Opening Bell #" + N;
    $("flFinal").textContent = money(bal); $("flFinal").className = "fl-final " + (bal >= START ? "g" : "r");
    $("flGrid").textContent = grid.join(" ");
    $("flRank").textContent = practice ? "Practice scores don't go on the leaderboard." : (bal >= START ? "You grew the account by " + money(bal - START) + "." : "You're down " + money(START - bal) + " today. Tomorrow's a new account.");
    $("flShare").hidden = practice; $("flChallenge").hidden = practice; $("flNickBox").hidden = practice;
    $("flNick").value = nick();
    if (vs && vs.d === N && !practice) {
      var win = bal > vs.b, tie = bal === vs.b;
      $("flCmp").hidden = false;
      $("flCmp").innerHTML = '<p><b>You</b> ' + kfmt(bal) + ' ' + grid.join("") + '</p><p><b>' + esc(vs.n || "Friend") + '</b> ' + kfmt(vs.b) + ' ' + esc(vs.g || "") + '</p><p class="fl-res">' + (tie ? "Dead heat 🤝" : win ? "You win 🏆" : esc(vs.n || "They") + " wins this one. Rematch tomorrow?") + "</p>";
    }
    countdown(); lb();
    if (!already) ev("floor-end-view");
  }

  function countdown() {
    function tick() { var p = ukParts(), s = 86400 - (+p.hour * 3600 + +p.minute * 60 + +p.second); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; $("flCount").textContent = h + ":" + String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0"); }
    tick(); clearInterval(countdown.t); countdown.t = setInterval(tick, 1000);
  }

  function submit() {
    if (!CFG.url || !nick()) return Promise.resolve();
    return api("rpc/floor_submit", { method: "POST", body: { p_secret: secret(), p_nick: nick(), p_day: today, p_bal: Math.round(bal), p_grid: grid.join("") } }).then(lb).catch(function () {});
  }

  function lb() {
    var L = $("flLb");
    if (!CFG.url) { L.innerHTML = '<li class="muted">Leaderboard unavailable.</li>'; return; }
    api("floor_scores?select=player,bal,grid&day=eq." + today + "&order=bal.desc,created_at.asc&limit=200").then(function (rows) {
      rows = rows || [];
      if (!rows.length) { L.innerHTML = '<li class="muted">' + (nick() ? "No scores yet today. You could be first." : "Add a nickname above to put your score on the board.") + "</li>"; return; }
      var ids = rows.slice(0, 20).map(function (r) { return r.player; });
      return api("clash_players?select=id,nick&id=in.(" + ids.join(",") + ")").then(function (ps) {
        var nm = {}; (ps || []).forEach(function (p) { nm[p.id] = p.nick; });
        L.innerHTML = rows.slice(0, 20).map(function (r, i) { return '<li><span class="p">' + (["🥇", "🥈", "🥉"][i] || (i + 1) + ".") + '</span><span class="n">' + esc(nm[r.player] || "Trader") + '</span><span class="b">' + kfmt(r.bal) + '</span><span class="gr">' + esc(r.grid) + "</span></li>"; }).join("");
        if (!practice && S.days[N]) { var below = rows.filter(function (r) { return r.bal < S.days[N].bal; }).length; if (rows.length > 1) $("flRank").textContent += " Better than " + Math.round(below / (rows.length - 1 || 1) * 100) + "% of traders today."; }
      });
    }).catch(function () { L.innerHTML = '<li class="muted">Couldn\'t load the leaderboard.</li>'; });
  }

  $("flStart").addEventListener("click", function () { start(false); });
  $("flPractice").addEventListener("click", function () { start(true); });
  $("flPractice2").addEventListener("click", function () { start(true); });
  $("flShare").addEventListener("click", function () { ev("floor-share"); copy(shareText(), "Result copied. Paste it anywhere."); });
  $("flChallenge").addEventListener("click", function () { ev("floor-challenge"); copy("Beat my Opening Bell? I got " + kfmt(bal) + " " + grid.join("") + "\n" + challengeUrl(), "Challenge link copied. Send it to a friend."); });
  $("flNickSave").addEventListener("click", function () {
    var v = $("flNick").value.trim().slice(0, 24); if (!v) return;
    try { localStorage.setItem("cc-nick", v); } catch (e) {}
    $("flCopied").textContent = "Saved. You're on the board as " + v + ".";
    if (CFG.url) api("rpc/clash_rename", { method: "POST", body: { p_secret: secret(), p_nick: v } }).catch(function () {}).then(function () { if (S.days[N]) submit(); });
  });

  home();
  if (S.days[N] && !location.hash) { /* already played: show result straight away */ bal = S.days[N].bal; grid = S.days[N].grid; end(true); }
})();
