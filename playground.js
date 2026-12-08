// BXTrades playgrounds: hands-on toys you can drag and slide (like Nicky Case's "explorable explanations").
// Any element <div class="pgd" data-pg="ruin|stop|leverage"> becomes one. No data leaves the page.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var CSS = getComputedStyle(document.documentElement);
  function col(v, d) { var c = CSS.getPropertyValue(v).trim(); return c || d; }
  var GREEN = col("--green", "#1f7a4d"), RED = col("--red", "#b5392b"), INK = col("--ink", "#1d1c1a"), MUTED = col("--muted", "#6a645a"), HI = "#f6d64a";
  function el(tag, attrs, kids) { var e = document.createElement(tag); for (var k in attrs || {}) { if (k === "html") e.innerHTML = attrs[k]; else e.setAttribute(k, attrs[k]); } (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
  function money(v) { return (v < 0 ? "−$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-US"); }
  function slider(label, min, max, step, val, fmt, onInput) {
    var id = "pg" + Math.random().toString(36).slice(2, 8);
    var out = el("output", { for: id }), inp = el("input", { type: "range", id: id, min: min, max: max, step: step, value: val });
    function show() { out.textContent = fmt(+inp.value); }
    inp.addEventListener("input", function () { show(); onInput(+inp.value); });
    show();
    var w = el("label", { class: "pg-sl", for: id }, [el("span", { html: label }), out, inp]);
    w.input = inp; return w;
  }
  function track(name) { try { if (window.goatcounter && goatcounter.count && !track[name]) { track[name] = 1; goatcounter.count({ path: "play-" + name, title: "Playground used: " + name, event: true }); } } catch (e) {} }

  // ---------- 1. Risk of ruin: 20 traders, same edge, 100 trades each ----------
  function ruin(box) {
    var st = { win: 40, rr: 2, risk: 1 }, run = 1, seed = 1;
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 640, H = narrow ? 320 : 300, P = narrow ? 58 : 56, FS = narrow ? 14 : 12;
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("class", "pg-svg"); svg.setAttribute("role", "img");
    var stats = el("div", { class: "pg-stats", "aria-live": "polite" });
    var again = el("button", { type: "button", class: "pg-btn" }); again.textContent = "Run 20 new traders";
    again.addEventListener("click", function () { run++; draw(); track("ruin"); });
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function draw() {
      // Same "luck" while you move the sliders, so you see the effect of the settings, not a new random draw
      seed = (run * 7919 + 13) % 2147483646 + 1;
      var paths = [], ends = [], ruined = 0, maxV = 2, minV = 0;
      for (var t = 0; t < 20; t++) {
        // A trader "blows up" when they fall 50% from their best point (most quit or fail their account there)
        var bal = 1, peak = 1, pts = [1], dead = false;
        for (var i = 0; i < 100; i++) {
          if (!dead) {
            var r = bal * st.risk / 100;
            bal += rnd() < st.win / 100 ? r * st.rr : -r;
            peak = Math.max(peak, bal);
            if (bal <= peak * 0.5) { dead = true; }
          }
          pts.push(bal);
        }
        if (dead) ruined++;
        ends.push(bal); maxV = Math.max(maxV, Math.max.apply(null, pts));
        paths.push({ pts: pts, dead: dead });
      }
      // Log scale, the way account growth is usually shown: halving and doubling look the same size
      maxV = Math.min(Math.max(maxV, 2.2), 16); minV = 0.25;
      var L0 = Math.log(minV), L1 = Math.log(maxV);
      var y = function (v) { v = Math.max(minV, Math.min(v, maxV)); return H - 24 - (Math.log(v) - L0) / (L1 - L0) * (H - 44); };
      var x = function (i) { return P + i / 100 * (W - P - 10); };
      var g = '<rect width="' + W + '" height="' + H + '" fill="transparent"/>';
      [0.5, 1, 2].concat(maxV > 4 ? [4] : []).concat(maxV > 8 ? [8] : []).forEach(function (v) {
        g += '<line x1="' + P + '" x2="' + (W - 10) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (v === 1 ? INK : "#cfc7b6") + '" stroke-width="' + (v === 1 ? 1.4 : 1) + '" stroke-dasharray="' + (v === 1 ? "" : "3 4") + '"/>' +
          '<text x="' + (P - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="' + FS + '" fill="' + MUTED + '" font-family="IBM Plex Mono,monospace">' + (v === 1 ? "start" : (v < 1 ? "−50%" : "×" + v)) + "</text>";
      });
      paths.forEach(function (p) {
        var d = p.pts.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join("");
        g += '<path d="' + d + '" fill="none" stroke="' + (p.dead ? RED : (p.pts[100] >= 1 ? GREEN : MUTED)) + '" stroke-width="1.6" opacity="' + (p.dead ? .75 : .55) + '"/>';
      });
      g += '<text x="' + (W - 8) + '" y="' + (H - 6) + '" text-anchor="end" font-size="' + FS + '" fill="' + MUTED + '" font-family="IBM Plex Mono,monospace">100 trades →</text>';
      svg.innerHTML = g;
      ends.sort(function (a, b) { return a - b; });
      var med = ends[10], up = ends.filter(function (v) { return v > 1; }).length;
      var ev = (st.win / 100) * st.rr - (1 - st.win / 100);
      svg.setAttribute("aria-label", "20 equity curves. " + ruined + " of 20 halved their account.");
      stats.innerHTML =
        '<div><b class="' + (ruined ? "neg" : "pos") + '">' + ruined + "/20</b><span>lost half from their best</span></div>" +
        '<div><b>' + up + "/20</b><span>ended in profit</span></div>" +
        '<div><b class="' + (med >= 1 ? "pos" : "neg") + '">' + (med >= 1 ? "+" : "−") + Math.abs(Math.round((med - 1) * 100)) + "%</b><span>typical result</span></div>" +
        '<p class="pg-note">' + (ev <= 0 ? "With these settings the average trade loses money, so no risk size can save it. Improve the win rate or the reward first." :
          ruined >= 2 ? "Each trade makes " + ev.toFixed(2) + "R on average, yet " + ruined + " of 20 still lost half their account, purely from risking " + st.risk + "% through normal losing streaks. Same skill, too much risk." :
          st.risk >= 4 ? "A lucky run this time. Press \u201cRun 20 new traders\u201d a few times: at " + st.risk + "% per trade, losing half becomes common." :
          "Each trade makes " + ev.toFixed(2) + "R on average. Small risk lets that edge play out without a losing streak ending the game.") + "</p>";
    }
    var sl = [
      slider("Win rate", 20, 80, 1, st.win, function (v) { return v + "%"; }, function (v) { st.win = v; draw(); track("ruin"); }),
      slider("Reward to risk", 0.5, 4, 0.5, st.rr, function (v) { return "1:" + v; }, function (v) { st.rr = v; draw(); track("ruin"); }),
      slider("Risk per trade", 0.5, 10, 0.5, st.risk, function (v) { return v + "%"; }, function (v) { st.risk = v; draw(); track("ruin"); })
    ];
    box.appendChild(el("p", { class: "pg-k", html: "Playground · 20 traders, 100 trades each" }));
    box.appendChild(el("div", { class: "pg-ctl" }, sl));
    box.appendChild(svg); box.appendChild(stats); box.appendChild(again);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: leave the win rate and reward alone, and slide the risk from 1% to 8%." }));
    draw();
  }

  // ---------- 2. Drag the stop: size, risk and target move together ----------
  function stop(box) {
    var st = { acc: 10000, risk: 1, entry: 100, stop: 98, rr: 2 };
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 640, H = narrow ? 340 : 300, top = 92, bot = 108, PX = narrow ? 8 : 40, FS = narrow ? 14 : 12;
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("class", "pg-svg pg-drag"); svg.setAttribute("role", "img");
    var out = el("div", { class: "pg-stats", "aria-live": "polite" });
    function y(p) { return 20 + (bot - p) / (bot - top) * (H - 40); }
    function p(yy) { return bot - (yy - 20) / (H - 40) * (bot - top); }
    // a fixed little chart to sit behind the lines
    var cs = [[101.5, 102.2, 100.8, 101], [101, 101.4, 99.9, 100.2], [100.2, 100.9, 99.2, 99.5], [99.5, 100.3, 98.7, 100.1], [100.1, 100.8, 99.6, 100.6], [100.6, 101.2, 100.2, 100.4], [100.4, 100.6, 99.4, 99.8], [99.8, 100.5, 99.3, 100.3], [100.3, 101, 100, 100.8], [100.8, 101.1, 99.9, 100]];
    function draw() {
      var dist = Math.abs(st.entry - st.stop), riskM = st.acc * st.risk / 100, units = dist > 0 ? riskM / dist : 0, tgt = st.entry + (st.entry - st.stop) * st.rr;
      var g = "";
      cs.forEach(function (c, i) {
        var sp = (W * 0.46 - PX - 20) / 10, x = PX + 14 + i * sp, up = c[3] >= c[0], cc = up ? GREEN : RED, bw = Math.max(6, sp * 0.55);
        g += '<line x1="' + x + '" x2="' + x + '" y1="' + y(c[1]) + '" y2="' + y(c[2]) + '" stroke="' + cc + '" stroke-width="1.6"/><rect x="' + (x - bw / 2) + '" y="' + y(Math.max(c[0], c[3])) + '" width="' + bw + '" height="' + Math.max(1.5, Math.abs(y(c[0]) - y(c[3]))) + '" fill="' + cc + '"/>';
      });
      var x0 = W * 0.48, x1 = W - (narrow ? 112 : 124);
      var long = st.stop < st.entry;
      g += '<rect x="' + x0 + '" width="' + (x1 - x0) + '" y="' + Math.min(y(st.entry), y(st.stop)) + '" height="' + Math.abs(y(st.entry) - y(st.stop)) + '" fill="' + RED + '" opacity=".13"/>';
      g += '<rect x="' + x0 + '" width="' + (x1 - x0) + '" y="' + Math.min(y(st.entry), y(tgt)) + '" height="' + Math.abs(y(st.entry) - y(tgt)) + '" fill="' + GREEN + '" opacity=".13"/>';
      function ln(v, c, lab, drag) {
        var yy = y(v);
        return '<g class="' + (drag ? "pg-h" : "") + '"' + (drag ? ' data-d="stop" tabindex="0" role="slider" aria-label="Stop price" aria-valuenow="' + v.toFixed(2) + '"' : "") + '>' +
          '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + yy + '" y2="' + yy + '" stroke="' + c + '" stroke-width="' + (drag ? 2.4 : 1.6) + '" stroke-dasharray="' + (drag ? "" : "5 4") + '"/>' +
          (drag ? '<rect x="' + (x0 - 4) + '" y="' + (yy - 16) + '" width="' + (x1 - x0 + 8) + '" height="32" fill="transparent"/><circle cx="' + ((x0 + x1) / 2) + '" cy="' + yy + '" r="9" fill="' + c + '"/><text x="' + ((x0 + x1) / 2) + '" y="' + (yy + 4) + '" text-anchor="middle" font-size="11" fill="#fff" font-family="IBM Plex Mono,monospace">↕</text>' : "") +
          '<text x="' + (x1 + 6) + '" y="' + (yy - 3) + '" font-size="' + FS + '" font-weight="600" fill="' + c + '" font-family="IBM Plex Mono,monospace">' + lab + '</text><text x="' + (x1 + 6) + '" y="' + (yy + FS + 1) + '" font-size="' + (FS - 1) + '" fill="' + c + '" font-family="IBM Plex Mono,monospace">' + v.toFixed(2) + "</text></g>";
      }
      g += ln(tgt, GREEN, "Target", false) + ln(st.entry, INK, "Entry", false) + ln(st.stop, RED, "Stop", true);
      if (Math.abs(st.entry - st.stop) < 0.15) g += '<text x="' + x0 + '" y="' + (y(st.entry) - 14) + '" font-size="' + FS + '" fill="' + RED + '" font-family="IBM Plex Sans,sans-serif">Too tight: one normal wick takes you out</text>';
      svg.innerHTML = g;
      svg.setAttribute("aria-label", "Entry " + st.entry + ", stop " + st.stop.toFixed(2) + ", target " + tgt.toFixed(2));
      out.innerHTML =
        '<div><b>' + dist.toFixed(2) + "</b><span>stop distance</span></div>" +
        '<div><b>' + (units >= 100 ? Math.round(units).toLocaleString("en-US") : units.toFixed(1)) + "</b><span>units to buy" + (long ? "" : "/sell") + "</span></div>" +
        '<div><b class="neg">' + money(riskM) + "</b><span>lost if stopped</span></div>" +
        '<div><b class="pos">' + money(riskM * st.rr) + "</b><span>made at target</span></div>" +
        '<p class="pg-note">Notice: dragging the stop doesn\'t change what you lose (' + money(riskM) + '). It changes how big you trade. Wider stop, smaller size. Tighter stop, bigger size.</p>';
    }
    var dragging = false;
    function setFromEvent(ev) {
      var r = svg.getBoundingClientRect(), cy = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
      var v = Math.round(p(cy / r.height * H) * 20) / 20;
      v = Math.max(top + 0.5, Math.min(bot - 0.5, v)); if (Math.abs(v - st.entry) < 0.05) v = st.entry - 0.05;
      st.stop = v; draw(); track("stop");
    }
    svg.addEventListener("pointerdown", function (e) { if (!e.target.closest("[data-d]")) return; dragging = true; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener("pointermove", function (e) { if (dragging) setFromEvent(e); });
    svg.addEventListener("pointerup", function () { dragging = false; });
    svg.addEventListener("keydown", function (e) {
      if (!e.target.closest("[data-d]")) return;
      if (e.key === "ArrowUp" || e.key === "ArrowDown") { st.stop = Math.max(top + 0.5, Math.min(bot - 0.5, st.stop + (e.key === "ArrowUp" ? 0.1 : -0.1))); draw(); svg.querySelector("[data-d]").focus(); e.preventDefault(); }
    });
    var sl = [
      slider("Account", 1000, 100000, 1000, st.acc, function (v) { return money(v); }, function (v) { st.acc = v; draw(); }),
      slider("Risk per trade", 0.25, 5, 0.25, st.risk, function (v) { return v + "%"; }, function (v) { st.risk = v; draw(); }),
      slider("Reward to risk", 1, 4, 0.5, st.rr, function (v) { return "1:" + v; }, function (v) { st.rr = v; draw(); })
    ];
    box.appendChild(el("p", { class: "pg-k", html: "Playground · drag the red stop line" }));
    box.appendChild(el("div", { class: "pg-ctl" }, sl));
    box.appendChild(svg); box.appendChild(out);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: drag the stop down to make it wider, and watch the size shrink while the loss stays the same." }));
    draw();
  }

  // ---------- 3. Leverage: the same move at 1x, 10x and 100x ----------
  function leverage(box) {
    var st = { move: -1, acc: 1000 };
    var rows = el("div", { class: "pg-lev", "aria-live": "polite" });
    function draw() {
      rows.innerHTML = [1, 10, 30, 100].map(function (lev) {
        var pct = st.move * lev, gone = pct <= -100, res = gone ? -100 : pct, w = Math.min(100, Math.abs(res));
        return '<div class="pg-lr"><b>' + lev + "x</b><div class=\"pg-bar\"><i class=\"" + (res >= 0 ? "pos" : "neg") + '" style="width:' + (w / 2) + "%;" + (res >= 0 ? "left:50%" : "right:50%") + '"></i><span class="pg-mid"></span></div>' +
          '<span class="' + (res >= 0 ? "pos" : "neg") + '">' + (gone ? "Wiped out" : (res >= 0 ? "+" : "−") + Math.abs(res).toFixed(res % 1 ? 1 : 0) + "% (" + money(st.acc * res / 100) + ")") + "</span></div>";
      }).join("") +
        '<p class="pg-note">' + (st.move <= -1 ? "A " + Math.abs(st.move) + "% move against you is normal. At 100x, that's " + (Math.abs(st.move) * 100 >= 100 ? "the whole account gone" : Math.abs(st.move) * 100 + "% of the account") + ". Leverage doesn't change the market, only how hard it hits you." :
          st.move < 0 ? "Even a tiny dip hurts at high leverage." : "Leverage makes wins bigger too, which is exactly why it's tempting. The same size works against you on the next move.") + "</p>";
    }
    box.appendChild(el("p", { class: "pg-k", html: "Playground · same move, different leverage" }));
    box.appendChild(el("div", { class: "pg-ctl" }, [
      slider("Price moves", -5, 5, 0.25, st.move, function (v) { return (v > 0 ? "+" : "") + v + "%"; }, function (v) { st.move = v; draw(); track("leverage"); }),
      slider("Account", 100, 10000, 100, st.acc, function (v) { return money(v); }, function (v) { st.acc = v; draw(); })
    ]));
    box.appendChild(rows);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: slide the move to −1%, then to +1%. Same market, very different days." }));
    draw();
  }

  var MAKERS = { ruin: ruin, stop: stop, leverage: leverage };
  document.querySelectorAll(".pgd[data-pg]").forEach(function (b) { if (MAKERS[b.dataset.pg] && !b.dataset.ready) { b.dataset.ready = 1; MAKERS[b.dataset.pg](b); } });
})();
