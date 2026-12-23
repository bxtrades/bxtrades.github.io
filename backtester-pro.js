// Backtester: "Can you trust it?" Four checks that catch results that were luck or over-tuned, plus a CSV download.
(function () {
  var BT = window.BXBacktest, job = 0, lastRes = null, box = document.createElement("div"), eq = document.getElementById("bt-eq");
  if (!BT || !eq) return;
  box.className = "px px-hero px-trust"; box.style.setProperty("--c", "#7a8f3a"); eq.closest(".bt-card").after(box);
  function f(v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2) + "R"; }
  function avg(l) { return l.length ? l.reduce(function (s, t) { return s + t.r; }, 0) / l.length : 0; }
  // Same random numbers every time, so the answer doesn't jump about when nothing changed
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function luck(tr) {
    var rnd = rng(7), n = tr.length, up = 0, dds = [], N = 2000;
    for (var k = 0; k < N; k++) { var c = 0, p = 0, d = 0; for (var i = 0; i < n; i++) { c += tr[rnd() * n | 0].r; if (c > p) p = c; if (p - c > d) d = p - c; } if (c > 0) up++; dds.push(d); }
    dds.sort(function (a, b) { return a - b; }); return { up: up / N, dd: dds[N * .95 | 0] };
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // The same strategy with one number nudged either way
  function neighbours(R) {
    var o = [], e = R.entry, add = function (group, label, me, fn) { var r = clone(R); fn(r); o.push({ g: group, l: label, me: me, r: r }); };
    if (R.target.type === "r") [-1, -.5, 0, .5, 1].forEach(function (d) { var v = Math.round((R.target.v + d) * 100) / 100; if (v >= .5) add("Target", v + "R", !d, function (r) { r.target.v = v; }); });
    if (R.target.type === "points") [.6, .8, 1, 1.2, 1.4].forEach(function (m) { var v = Math.round(R.target.v * m); add("Target", v + " pts", m === 1, function (r) { r.target.v = v; }); });
    if (R.stop.type === "atr") [-.5, -.25, 0, .25, .5].forEach(function (d) { var v = Math.round((R.stop.mult + d) * 100) / 100; if (v > 0) add("Stop", v + "× ATR", !d, function (r) { r.stop.mult = v; }); });
    if (R.stop.type === "points") [.6, .8, 1, 1.2, 1.4].forEach(function (m) { var v = Math.round(R.stop.v * m); add("Stop", v + " pts", m === 1, function (r) { r.stop.v = v; }); });
    var P = { orb: ["mins", "Range", " min", [5, 10, 15, 30, 60]], ema: ["slow", "Slow EMA", "", null], rsi: ["len", "RSI length", "", null], fvg: ["minPts", "Smallest gap", " pts", null], breakout: ["bars", "Look back", "", null] }[e.type];
    if (P) {
      var cur = +e[P[0]], vals = P[3] ? P[3].slice() : [.6, .8, 1, 1.2, 1.4].map(function (m) { return Math.max(1, Math.round(cur * m)); });
      if (vals.indexOf(cur) < 0) vals.push(cur); if (e.type === "orb") vals = vals.filter(function (v) { return R.tf !== "15m" || v % 15 === 0; }); if (e.type === "ema") vals = vals.filter(function (v) { return v > e.fast; });
      vals.sort(function (a, b) { return a - b; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).forEach(function (v) { add(P[1], v + P[2], v === cur, function (r) { r.entry[P[0]] = v; }); });
    }
    return o;
  }
  function check(ok, t, d, extra) { return '<li>' + BXInk.tick(ok) + "<div><b>" + t + "</b><p>" + d + "</p>" + (extra || "") + "</div></li>"; }
  window.BXBtPro = function (res, rules, candles, tfSec) {
    var me = ++job, tr = res.trades, n = tr.length; lastRes = res; box.hidden = !n; if (!n) return;
    if (n < 10) { box.innerHTML = "<h2>Can you trust it?</h2><p class=\"px-sub\">There are only " + n + " trades, which is too few to check. Loosen a rule or use the 1h timeframe for more history.</p>"; return; }
    box.innerHTML = '<h2>Can you trust it?</h2><p class="px-sub">Checking…</p>';
    var nb = neighbours(rules), i = 0;
    (function step() {
      if (me !== job) return; // the rules changed while we were checking
      var t0 = performance.now(); while (i < nb.length && performance.now() - t0 < 30) { nb[i].s = nb[i].me ? res.stats : BT.run(candles, nb[i].r, tfSec).stats; i++; }
      if (i < nb.length) return setTimeout(step, 0);
      paint();
    })();
    function paint() {
      var h = n >> 1, a = avg(tr.slice(0, h)), b = avg(tr.slice(h)), L = luck(tr), up = nb.filter(function (x) { return x.s.n && x.s.avgR > 0; }).length, share = nb.length ? up / nb.length : 0;
      var base = res.stats.avgR > 0, ok = [n >= 100, a > 0 && b > 0, base && share >= .7, L.up >= .95], got = ok.filter(Boolean).length, gs = {}; nb.forEach(function (x) { (gs[x.g] = gs[x.g] || []).push(x); });
      var strips = Object.keys(gs).map(function (g) { return '<div class="px-strip" role="group" aria-label="' + g + '">' + gs[g].map(function (x) { return '<span class="' + (x.s.avgR > 0 ? "up" : x.s.n ? "dn" : "") + (x.me ? " me" : "") + '">' + g + " " + x.l + "<br><b>" + (x.s.n ? f(x.s.avgR) : "–") + "</b></span>"; }).join("") + "</div>"; }).join("");
      var col = got === 4 ? "var(--green)" : got >= 2 ? "#c27a1f" : "var(--red)";
      box.innerHTML = '<div class="px-lead">' + BXInk.stamp(got + "/4", "CHECKS", col, got + " of 4 checks passed") + "<div><h2>Can you trust it?</h2><p class=\"px-big\"><span>" + (got === 4 ? "It holds up" : got >= 2 ? "Maybe" : "Not yet") + "</span></p><p class=\"px-sub\">" + (got === 4 ? "Next, practise it on the replay or on paper before risking money." : got >= 2 ? "Some of this holds up and some doesn't. Read the crosses first." : "Most of this could be luck. Don't trade it as it is.") + '</p></div></div><ul class="px-checks">' +
        check(ok[0], "Enough trades", n + " trades. " + (ok[0] ? "That's a decent sample." : "Under 100, a few lucky trades can change the whole result.")) +
        check(ok[1], "Works in both halves", "First half " + f(a) + " a trade, second half " + f(b) + ". " + (ok[1] ? "It made money in both." : a > 0 !== b > 0 ? "It only worked in one of them." : "Neither half made money.")) +
        check(ok[2], "Survives small changes", up + " of " + nb.length + " nearby settings make money. " + (ok[2] ? "The idea matters more than the exact number." : base ? "A good strategy shouldn't depend on one exact number." : share >= .5 ? "Yours loses, and picking a neighbour just because it won is how people fool themselves." : "Tweaking the numbers doesn't rescue it."), strips) +
        check(ok[3], "Unlikely to be luck", "We drew these trades again at random, 2,000 times, and " + Math.round(L.up * 100) + "% of the runs ended in profit" + (ok[3] ? "." : ". You want 95% or more.")) +
        '</ul><p class="px-note">Be ready for a drawdown of about <b>' + L.dd.toFixed(1) + "R</b>. Only 1 in 20 of those random runs was worse, and the test itself saw " + res.stats.maxDD.toFixed(1) + 'R.</p><p style="margin:1rem 0 0"><button type="button" class="px-btn" id="px-csv">Download every trade (CSV)</button></p>';
    }
  };
  box.addEventListener("click", function (e) {
    if (!e.target.closest("#px-csv") || !lastRes) return;
    var rows = [["date", "time_new_york", "side", "entry", "stop", "target", "exit", "why_closed", "result_r", "points", "best_r", "worst_r"]].concat(lastRes.trades.map(function (t) { return [t.entryP.date, t.time, t.dir > 0 ? "long" : "short", t.entry, t.stop0, t.target == null ? "" : t.target, t.exit, t.reason, t.r.toFixed(3), t.pts.toFixed(2), t.mfeR.toFixed(2), (-t.maeR).toFixed(2)]; }));
    var u = URL.createObjectURL(new Blob([rows.map(function (r) { return r.join(","); }).join("\n")], { type: "text/csv" })), a = document.createElement("a"); a.href = u; a.download = "bxtrades-backtest.csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  });
})();
