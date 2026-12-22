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
          '<text x="' + (P - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="' + FS + '" fill="' + MUTED + '" font-family="IBM Plex Sans,monospace">' + (v === 1 ? "start" : (v < 1 ? "−50%" : "×" + v)) + "</text>";
      });
      paths.forEach(function (p) {
        var d = p.pts.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join("");
        g += '<path d="' + d + '" fill="none" stroke="' + (p.dead ? RED : (p.pts[100] >= 1 ? GREEN : MUTED)) + '" stroke-width="1.6" opacity="' + (p.dead ? .75 : .55) + '"/>';
      });
      g += '<text x="' + (W - 8) + '" y="' + (H - 6) + '" text-anchor="end" font-size="' + FS + '" fill="' + MUTED + '" font-family="IBM Plex Sans,monospace">100 trades →</text>';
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
          (drag ? '<rect x="' + (x0 - 4) + '" y="' + (yy - 16) + '" width="' + (x1 - x0 + 8) + '" height="32" fill="transparent"/><circle cx="' + ((x0 + x1) / 2) + '" cy="' + yy + '" r="9" fill="' + c + '"/><text x="' + ((x0 + x1) / 2) + '" y="' + (yy + 4) + '" text-anchor="middle" font-size="11" fill="#fff" font-family="IBM Plex Sans,monospace">↕</text>' : "") +
          '<text x="' + (x1 + 6) + '" y="' + (yy - 3) + '" font-size="' + FS + '" font-weight="600" fill="' + c + '" font-family="IBM Plex Sans,monospace">' + lab + '</text><text x="' + (x1 + 6) + '" y="' + (yy + FS + 1) + '" font-size="' + (FS - 1) + '" fill="' + c + '" font-family="IBM Plex Sans,monospace">' + v.toFixed(2) + "</text></g>";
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

  // ---------- shared bits for the chart explainers ----------
  function C() { var s = getComputedStyle(document.documentElement); var g = function (v, d) { return s.getPropertyValue(v).trim() || d; }; return { green: g("--green", GREEN), red: g("--red", RED), ink: g("--ink", INK), muted: g("--muted", MUTED), rule: g("--rule", "#cfc7b6"), paper: g("--paper", "#f3efe6"), card: g("--card", "#fbf9f4"), hi: g("--hi", HI) }; }
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function mkSvg(W, H, cls) { var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 " + W + " " + H); s.setAttribute("class", "pg-svg" + (cls ? " " + cls : "")); s.setAttribute("role", "img"); return s; }
  function btns(list) { return el("div", { class: "pg-btns" }, list.map(function (b) { var x = el("button", { type: "button", class: "pg-btn" + (b[2] ? " " + b[2] : "") }); x.textContent = b[0]; x.addEventListener("click", b[1]); return x; })); }
  function candleSvg(x, o, h, l, c, bw, y, k) { var up = c >= o, col = up ? k.green : k.red, top = y(Math.max(o, c)), bh = Math.max(1.5, Math.abs(y(o) - y(c))); return '<line x1="' + x + '" x2="' + x + '" y1="' + y(h) + '" y2="' + y(l) + '" stroke="' + col + '" stroke-width="' + Math.max(1.2, bw * .14) + '"/><rect x="' + (x - bw / 2) + '" y="' + top + '" width="' + bw + '" height="' + bh + '" rx="' + Math.min(2, bw / 6) + '" fill="' + col + '"/>'; }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.fs || 12) + '" ' + (o.anchor ? 'text-anchor="' + o.anchor + '" ' : "") + 'font-weight="' + (o.w || 500) + '" fill="' + o.fill + '" font-family="' + (o.mono ? "IBM Plex Sans,monospace" : "IBM Plex Sans,sans-serif") + '">' + s + "</text>"; }

  // ---------- 4. Build a candle: drag the open, high, low and close ----------
  function candle(box) {
    var st = { o: 100, h: 106, l: 97, c: 104 }, MIN = 90, MAX = 112;
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 640, H = narrow ? 380 : 340, cx = narrow ? 205 : 170, bw = narrow ? 64 : 90;
    var svg = mkSvg(W, H, "pg-drag"), info = el("div", { class: "pg-cdl", "aria-live": "polite" });
    var y = function (v) { return 20 + (MAX - v) / (MAX - MIN) * (H - 40); }, p = function (py) { return MAX - (py - 20) / (H - 40) * (MAX - MIN); };
    var LAB = { o: "Open", h: "High", l: "Low", c: "Close" };
    function fix(k) {
      var s = st; s[k] = Math.round(Math.max(MIN + .5, Math.min(MAX - .5, s[k])) * 4) / 4;
      if (k === "h") { s.h = Math.max(s.h, s.o, s.c); }
      else if (k === "l") { s.l = Math.min(s.l, s.o, s.c); }
      else { if (s[k] > s.h) s.h = s[k]; if (s[k] < s.l) s.l = s[k]; }
    }
    function shape() {
      var s = st, range = s.h - s.l || .01, body = Math.abs(s.c - s.o), up = s.h - Math.max(s.o, s.c), dn = Math.min(s.o, s.c) - s.l;
      if (body / range < .1) return ["Doji", "Open and close are almost the same. Buyers and sellers fought to a draw: nobody's in control."];
      if (dn >= body * 2 && up <= body * .6) return [s.c >= s.o ? "Hammer" : "Hanging man", "A long lower wick: sellers pushed price down, but buyers pushed it right back up. Often seen where a drop runs out of steam."];
      if (up >= body * 2 && dn <= body * .6) return [s.c >= s.o ? "Inverted hammer" : "Shooting star", "A long upper wick: buyers pushed up, but sellers slammed it back down. Often seen where a rally runs out of steam."];
      if (body / range > .85) return [s.c >= s.o ? "Bullish marubozu" : "Bearish marubozu", "Almost all body, hardly any wicks. One side was in control from the open to the close."];
      return [s.c >= s.o ? "Bullish candle" : "Bearish candle", s.c >= s.o ? "Price closed higher than it opened, so buyers won this period." : "Price closed lower than it opened, so sellers won this period."];
    }
    function draw() {
      var k = C(), s = st, g = "", up = s.c >= s.o, col = up ? k.green : k.red;
      for (var v = 92; v <= 110; v += 2) g += '<line x1="40" x2="' + (W - 10) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + k.rule + '" stroke-width="1" opacity=".5"/>' + txt(34, y(v) + 4, v, { fill: k.muted, anchor: "end", mono: 1, fs: 11 });
      g += candleSvg(cx, s.o, s.h, s.l, s.c, bw, y, k);
      // brackets for body and wicks
      var bx = cx + bw / 2 + 14;
      function br(a, b, lab) { if (Math.abs(y(a) - y(b)) < 3) return ""; return '<path d="M' + bx + " " + y(a) + "h6V" + y(b) + "h-6" + '" fill="none" stroke="' + k.muted + '" stroke-width="1.2"/>' + txt(bx + 12, (y(a) + y(b)) / 2 + 4, lab, { fill: k.muted, fs: 12 }); }
      g += br(s.h, Math.max(s.o, s.c), "upper wick") + br(Math.max(s.o, s.c), Math.min(s.o, s.c), "body") + br(Math.min(s.o, s.c), s.l, "lower wick");
      // handles
      ["h", "o", "c", "l"].forEach(function (key) {
        var yy = y(s[key]), hx0 = cx - bw / 2 - 26, hx1 = narrow ? W - 10 : cx + bw / 2 + 120, isOC = key === "o" || key === "c";
        var c2 = key === "h" || key === "l" ? k.ink : col;
        g += '<g class="pg-h" data-d="' + key + '" tabindex="0" role="slider" aria-label="' + LAB[key] + ' price" aria-valuenow="' + s[key] + '" aria-valuemin="' + MIN + '" aria-valuemax="' + MAX + '">' +
          '<rect x="' + (hx0 - 50) + '" y="' + (yy - 12) + '" width="' + 76 + '" height="24" fill="transparent"/>' +
          '<line x1="' + (hx0 + 18) + '" x2="' + (cx - bw / 2) + '" y1="' + yy + '" y2="' + yy + '" stroke="' + c2 + '" stroke-width="1.2" stroke-dasharray="3 3"/>' +
          '<rect x="' + (hx0 - 44) + '" y="' + (yy - 11) + '" width="62" height="22" rx="11" fill="' + (isOC ? col : k.card) + '" stroke="' + c2 + '" stroke-width="1.4"/>' +
          txt(hx0 - 13, yy + 4, LAB[key] + " " + (Math.round(s[key] * 4) / 4), { fill: isOC ? "#fff" : k.ink, anchor: "middle", w: 600, fs: 10.5 }) + "</g>";
      });
      svg.innerHTML = g;
      var sh = shape(), body = Math.abs(s.c - s.o);
      svg.setAttribute("aria-label", sh[0] + ": open " + s.o + ", high " + s.h + ", low " + s.l + ", close " + s.c);
      info.innerHTML = '<p class="pg-cdl-name" style="color:' + col + '">' + sh[0] + "</p><p>" + sh[1] + "</p>" +
        '<div class="pg-stats"><div><b class="' + (up ? "pos" : "neg") + '">' + (up ? "+" : "−") + body.toFixed(2) + "</b><span>open to close (the body)</span></div><div><b>" + (s.h - s.l).toFixed(2) + "</b><span>high to low (the range)</span></div></div>";
    }
    var drag = null;
    function at(ev) { var r = svg.getBoundingClientRect(); return p(((ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top) / r.height * H); }
    svg.addEventListener("pointerdown", function (e) { var t = e.target.closest("[data-d]"); if (!t) return; drag = t.dataset.d; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener("pointermove", function (e) { if (!drag) return; st[drag] = at(e); fix(drag); draw(); track("candle"); });
    svg.addEventListener("pointerup", function () { drag = null; });
    svg.addEventListener("keydown", function (e) {
      var t = e.target.closest("[data-d]"); if (!t || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
      var key = t.dataset.d; st[key] += e.key === "ArrowUp" ? .25 : -.25; fix(key); draw(); svg.querySelector('[data-d="' + key + '"]').focus(); e.preventDefault();
    });
    var PRE = { "Strong buyers": { o: 96, h: 107.5, l: 95.5, c: 107 }, "Doji": { o: 101, h: 106, l: 96, c: 101.25 }, "Hammer": { o: 104, h: 105.5, l: 94, c: 105 }, "Shooting star": { o: 98, h: 109, l: 97.5, c: 97 } };
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · drag the open, high, low and close" }));
    box.appendChild(btns(Object.keys(PRE).map(function (n) { return [n, function () { st = Object.assign({}, PRE[n]); draw(); track("candle"); }, "pg-chip"]; })));
    box.appendChild(el("div", { class: "pg-two" }, [svg, info]));
    box.appendChild(el("p", { class: "pg-try", html: "Try this: drag the close below the open and watch the candle turn red. Then drag the low right down to make a hammer." }));
    draw(); window.addEventListener("themechange", draw);
  }

  // ---------- 5. Timeframe zoom: the same market from 5 minutes to daily ----------
  function zoom(box) {
    // 20 days of made-up 5-minute candles: a steady climb, then a sharp dip on the last day
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var B = [], p0 = 100, PER = 78;
    for (var d = 0; d < 20; d++) for (var i = 0; i < PER; i++) {
      var last = d === 19, drift = last ? (i < 12 ? .05 : -.085) : .028 + (d % 4 === 3 ? -.03 : 0);
      var o = p0, c = o + drift + (rnd() - .5) * .42, h = Math.max(o, c) + rnd() * .2, l = Math.min(o, c) - rnd() * .2;
      B.push([o, h, l, c, d]); p0 = c;
    }
    var TF = [["5 min", 1], ["15 min", 3], ["1 hour", 12], ["4 hours", 39], ["Daily", 78]], st = { t: 0 };
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 720, H = narrow ? 300 : 320;
    var svg = mkSvg(W, H), cap = el("p", { class: "pg-note pg-zoomcap", "aria-live": "polite" });
    function agg(n) { var out = []; for (var i = 0; i < B.length; i += n) { var s = B.slice(i, i + n); out.push([s[0][0], Math.max.apply(null, s.map(function (b) { return b[1]; })), Math.min.apply(null, s.map(function (b) { return b[2]; })), s[s.length - 1][3], s[s.length - 1][4]]); } return out; }
    function draw() {
      var k = C(), tf = TF[st.t], all = agg(tf[1]), show = all.slice(-Math.min(all.length, narrow ? 34 : 48));
      var hi = Math.max.apply(null, show.map(function (b) { return b[1]; })), lo = Math.min.apply(null, show.map(function (b) { return b[2]; })), pad = (hi - lo) * .08;
      hi += pad; lo -= pad;
      var y = function (v) { return 14 + (hi - v) / (hi - lo) * (H - 40); }, cw = (W - 20) / show.length, g = "";
      // shade "today"
      var first = show.findIndex(function (b) { return b[4] === 19; });
      if (first >= 0) g += '<rect x="' + (10 + first * cw) + '" y="8" width="' + ((show.length - first) * cw) + '" height="' + (H - 30) + '" fill="' + k.hi + '" opacity=".22" rx="6"/>' + txt(10 + first * cw + 6, H - 8, "today", { fill: k.muted, fs: 11, mono: 1, w: 600 });
      show.forEach(function (b, i) { g += candleSvg(10 + cw * (i + .5), b[0], b[1], b[2], b[3], Math.max(2, cw * .62), y, k); });
      var chg = (show[show.length - 1][3] - show[0][0]) / show[0][0] * 100, span = tf[1] === 78 ? show.length + " days" : tf[1] >= 12 ? Math.round(show.length * tf[1] / 78) + " days" : Math.round(show.length * tf[1] * 5 / 60 * 10) / 10 + " hours";
      g += txt(W - 12, 22, tf[0] + " chart · last " + span, { fill: k.muted, anchor: "end", fs: 12, mono: 1, w: 600 });
      svg.innerHTML = g;
      svg.setAttribute("aria-label", tf[0] + " chart, " + show.length + " candles, " + (chg >= 0 ? "up " : "down ") + Math.abs(chg).toFixed(1) + "%");
      cap.innerHTML = st.t <= 1 ? "<b>Zoomed right in, it looks like a crash.</b> Every candle is red and dropping. If this was all you looked at, you'd think the market was falling apart." :
        st.t === 2 ? "<b>Zoom out a bit and today's drop is a dip</b> after several days of climbing. The picture is already changing." :
        st.t === 3 ? "<b>Further out, the trend is clearly up.</b> Today's drop is just the last couple of candles." :
        "<b>On the daily chart, today is one small red candle in a strong uptrend.</b> Same market, same moment. Only the zoom changed. That's why traders check the bigger timeframe first.";
    }
    var sl = el("input", { type: "range", min: 0, max: TF.length - 1, step: 1, value: 0, "aria-label": "Timeframe", class: "pg-zoomsl" });
    var ticks = el("div", { class: "pg-ticks" }, TF.map(function (t, i) { var b = el("button", { type: "button" }); b.textContent = t[0]; b.addEventListener("click", function () { sl.value = i; st.t = i; paint(); }); return b; }));
    function paint() { [].forEach.call(ticks.children, function (b, i) { b.setAttribute("aria-pressed", String(i === st.t)); }); draw(); track("zoom"); }
    sl.addEventListener("input", function () { st.t = +sl.value; paint(); });
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · slide from 5 minutes to daily" }));
    box.appendChild(el("div", { class: "pg-zoom" }, [sl, ticks]));
    box.appendChild(svg); box.appendChild(cap);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: start on 5 min, then slide slowly to Daily and watch the yellow \"today\" area shrink." }));
    [].forEach.call(ticks.children, function (b, i) { b.setAttribute("aria-pressed", String(i === 0)); });
    draw(); window.addEventListener("themechange", draw);
  }

  // ---------- 6. Stop hunt: stops pile up above a high, price sweeps them, then reverses ----------
  function hunt(box) {
    var bars = [[100, 101.2, 99.6, 101], [101, 102.6, 100.8, 102.4], [102.4, 103.9, 102, 103.6], [103.6, 104, 102.6, 102.9], [102.9, 103.2, 101.9, 102.2],
      [102.2, 103.5, 102, 103.3], [103.3, 104.02, 103, 103.4], [103.4, 103.6, 102.4, 102.7], [102.7, 103.4, 102.3, 103.2], [103.2, 103.98, 102.9, 103.5],
      [103.5, 105.4, 103.3, 103.6], [103.6, 103.7, 102.1, 102.3], [102.3, 102.5, 100.9, 101.1], [101.1, 101.3, 99.8, 100.2]];
    var LEVEL = 104, SWEEP = 10, STEPS = [
      [4, "<b>A clear high forms around 104.</b> Lots of traders see it. People who sold (went short) put their stop losses just above it, so the dots pile up there."],
      [10, "<b>Price tests the high again and again.</b> Equal highs make the level even more obvious, so even more stops sit above it. That pile of orders is called liquidity."],
      [11, "<b>The sweep:</b> price spikes above 104 and every one of those stops is triggered. A stop on a short is a buy order, so big players can sell into all those buys."],
      [14, "<b>Then it closes back below and drops.</b> The high was a magnet, not a wall. That's why traders wait for the sweep and the close back inside, instead of buying the breakout."]];
    var dots = [], s2 = 11; for (var i = 0; i < 42; i++) { s2 = (s2 * 16807) % 2147483647; var r1 = s2 / 2147483647; s2 = (s2 * 16807) % 2147483647; var r2 = s2 / 2147483647; dots.push([r1, r2]); }
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 720, H = narrow ? 320 : 330, st = { n: 4, step: 0, timer: null };
    var svg = mkSvg(W, H), cap = el("p", { class: "pg-note", "aria-live": "polite" }), cnt = el("div", { class: "pg-stats" });
    var MAX = 106.3, MIN = 99.3, y = function (v) { return 16 + (MAX - v) / (MAX - MIN) * (H - 40); };
    function draw() {
      var k = C(), cw = (W - (narrow ? 70 : 110)) / bars.length, g = "", swept = st.n > SWEEP;
      g += '<line x1="10" x2="' + (W - 10) + '" y1="' + y(LEVEL) + '" y2="' + y(LEVEL) + '" stroke="' + k.ink + '" stroke-width="1.3" stroke-dasharray="5 4" opacity=".6"/>' + txt(W - 12, y(LEVEL) + 16, "the high", { fill: k.muted, anchor: "end", fs: 11, mono: 1, w: 600 });
      // the stop losses
      var x0 = 10 + cw * 2, x1 = W - (narrow ? 70 : 110);
      dots.forEach(function (d, i) {
        var dx = x0 + d[0] * (x1 - x0), dy = y(LEVEL) - 8 - d[1] * (y(LEVEL) - y(105.2)), show = i < Math.min(42, 8 + st.n * 3.4);
        if (!show) return;
        g += swept ? '<circle cx="' + dx + '" cy="' + dy + '" r="3.5" fill="none" stroke="' + k.muted + '" stroke-width="1" opacity=".35"/>' : '<circle cx="' + dx + '" cy="' + dy + '" r="3.8" fill="' + k.red + '" opacity=".75"/>';
      });
      if (!swept) g += txt(x0, y(105.2) - 8, "stop losses from short sellers", { fill: k.red, fs: 11.5, w: 600 });
      else g += txt(x0, y(105.2) - 8, "42 stops triggered: all used up", { fill: k.muted, fs: 11.5, w: 600 });
      bars.slice(0, st.n).forEach(function (b, i) { g += candleSvg(10 + cw * (i + .5), b[0], b[1], b[2], b[3], cw * .58, y, k); });
      if (st.n > SWEEP) { var sx = 10 + cw * (SWEEP + .5); g += '<circle cx="' + sx + '" cy="' + y(105.4) + '" r="14" fill="none" stroke="' + k.hi + '" stroke-width="3"/>' + txt(sx + 20, y(105.4) + 4, "sweep", { fill: k.ink, fs: 12, w: 700 }); }
      svg.innerHTML = g;
      var stp = STEPS.filter(function (s) { return st.n <= s[0]; })[0] || STEPS[STEPS.length - 1];
      cap.innerHTML = stp[1];
      svg.setAttribute("aria-label", "Chart with " + st.n + " candles. " + cap.textContent);
      cnt.innerHTML = '<div><b class="' + (swept ? "pos" : "neg") + '">' + (swept ? "0" : Math.min(42, Math.round(8 + st.n * 3.4))) + "</b><span>stops waiting above the high</span></div><div><b>" + (swept ? "Swept" : "Not yet") + "</b><span>liquidity taken</span></div>";
      playB.textContent = st.timer ? "Pause" : st.n >= bars.length ? "Play again" : "Play";
    }
    function step(d) { stop(); st.n = Math.max(1, Math.min(bars.length, st.n + d)); draw(); track("hunt"); }
    function stop() { if (st.timer) { clearInterval(st.timer); st.timer = null; } }
    function play() {
      if (st.timer) { stop(); draw(); return; }
      if (st.n >= bars.length) st.n = 1;
      if (reduce) { st.n = bars.length; draw(); return; }
      st.timer = setInterval(function () { st.n++; if (st.n >= bars.length) { st.n = bars.length; stop(); } draw(); }, 650); draw(); track("hunt");
    }
    var row = btns([["Play", play, "pg-play"], ["← Back", function () { step(-1); }], ["Next →", function () { step(1); }]]), playB = row.firstChild;
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · watch a stop hunt, candle by candle" }));
    box.appendChild(row); box.appendChild(svg); box.appendChild(cap); box.appendChild(cnt);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: press Next one candle at a time and watch where the dots sit just before candle 11." }));
    draw(); window.addEventListener("themechange", draw);
  }

  // Made-up candles that walk through set turning points. Returns { c: candles, piv: index of each turning point }
  function walk(points, per, seed, noise) {
    var s = seed || 1, r = function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    var c = [], piv = [0], p = points[0];
    for (var k = 1; k < points.length; k++) {
      var a = points[k - 1], b = points[k], n = per[k - 1] || per;
      for (var i = 1; i <= n; i++) {
        var o = p, cl = a + (b - a) * i / n + (i < n ? (r() - .5) * noise : 0);
        var up = b > a, h = Math.max(o, cl) + r() * noise * .5, l = Math.min(o, cl) - r() * noise * .5;
        if (i === n) { if (up) h = Math.max(h, b + noise * .15); else l = Math.min(l, b - noise * .15); }
        c.push([o, h, l, cl]); p = cl;
      }
      piv.push(c.length - 1);
    }
    return { c: c, piv: piv };
  }
  function stepper(box, total, start, onDraw, name) {
    var st = { n: start, timer: null };
    function stop() { if (st.timer) { clearInterval(st.timer); st.timer = null; } }
    function draw() { onDraw(st.n); playB.textContent = st.timer ? "Pause" : st.n >= total ? "Play again" : "Play"; }
    function step(d) { stop(); st.n = Math.max(1, Math.min(total, st.n + d)); draw(); track(name); }
    function play() {
      if (st.timer) { stop(); draw(); return; }
      if (st.n >= total) st.n = start;
      if (reduce) { st.n = total; draw(); return; }
      st.timer = setInterval(function () { st.n++; if (st.n >= total) { st.n = total; stop(); } draw(); }, 420); draw(); track(name);
    }
    var row = btns([["Play", play, "pg-play"], ["← Back", function () { step(-1); }], ["Next →", function () { step(1); }]]), playB = row.firstChild;
    box.appendChild(row);
    return { draw: draw, st: st };
  }
  function grid(k, W, H, y, lo, hi, every, left) {
    var g = ""; for (var v = Math.ceil(lo / every) * every; v <= hi; v += every) g += '<line x1="' + (left || 10) + '" x2="' + (W - 10) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + k.rule + '" opacity=".45"/>';
    return g;
  }

  // ---------- 7. Break of structure: swings label themselves until price closes past one ----------
  function bos(box) {
    var pts = [100, 104, 102, 107, 104.5, 109, 106.2, 108, 103.8], per = [4, 3, 5, 3, 4, 3, 3, 5];
    var w = walk(pts, per, 41, .55), c = w.c, piv = w.piv;
    var LAB = ["", "H", "HL", "HH", "HL", "HH", "HL", "LH", "LL"];
    // where a candle CLOSES past the level that matters
    function firstClose(from, lvl, up) { for (var i = from; i < c.length; i++) if (up ? c[i][3] > lvl : c[i][3] < lvl) return i; return -1; }
    var EV = [
      { at: firstClose(piv[2] + 1, pts[1], true), lvl: pts[1], from: piv[1], up: true, t: "BOS" },
      { at: firstClose(piv[4] + 1, pts[3], true), lvl: pts[3], from: piv[3], up: true, t: "BOS" },
      { at: firstClose(piv[7] + 1, pts[6], false), lvl: pts[6], from: piv[6], up: false, t: "CHoCH" }
    ];
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 720, H = narrow ? 320 : 330;
    var svg = mkSvg(W, H), cap = el("p", { class: "pg-note", "aria-live": "polite" });
    var hi = 110.3, lo = 98.8, y = function (v) { return 18 + (hi - v) / (hi - lo) * (H - 40); }, cw = (W - 20) / c.length, X = function (i) { return 10 + cw * (i + .5); };
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · mark the swings, spot the break" }));
    var S = stepper(box, c.length, piv[2] + 1, function (n) {
      var k = C(), g = grid(k, W, H, y, lo, hi, 2);
      c.slice(0, n).forEach(function (b, i) { g += candleSvg(X(i), b[0], b[1], b[2], b[3], cw * .6, y, k); });
      // swing labels once confirmed (the next leg has started)
      piv.forEach(function (pi, j) {
        if (!LAB[j] || pi + 2 > n - 1) return;
        var isHigh = pts[j] > pts[j - 1], yy = isHigh ? y(c[pi][1]) - 10 : y(c[pi][2]) + 18;
        var col = LAB[j] === "LH" || LAB[j] === "LL" ? k.red : k.ink;
        g += txt(X(pi), yy, LAB[j], { fill: col, anchor: "middle", fs: 12, w: 700, mono: 1 });
      });
      var last = null;
      EV.forEach(function (e) {
        if (e.at < 0) return;
        var reached = n - 1 >= e.at, col = e.t === "CHoCH" ? k.red : k.green;
        if (n - 1 < e.from + 2) return;
        var x2 = reached ? X(e.at) : X(n - 1) + cw;
        g += '<line x1="' + X(e.from) + '" x2="' + x2 + '" y1="' + y(e.lvl) + '" y2="' + y(e.lvl) + '" stroke="' + (reached ? col : k.muted) + '" stroke-width="1.4" stroke-dasharray="5 4"/>';
        if (reached) { g += txt((X(e.from) + X(e.at)) / 2, y(e.lvl) + (e.up ? -6 : 16), e.t, { fill: col, anchor: "middle", fs: 12, w: 700, mono: 1 }); last = e; }
      });
      svg.innerHTML = g;
      var nextEv = EV.filter(function (e) { return e.at >= n - 1 || n - 1 < e.at; })[0];
      cap.innerHTML = !last ? "<b>An uptrend: higher highs (HH) and higher lows (HL).</b> The dashed line is the last high. Watch for a candle to <i>close</i> above it." :
        last === EV[0] && n - 1 < EV[1].at ? "<b>Break of structure (BOS).</b> A candle closed above the last high, so the uptrend is carrying on. Now that new high is the line to watch." :
        last === EV[1] ? "<b>Another BOS.</b> Same thing again: a close above the last high. As long as this keeps happening, the trend is up." :
        "<b>Change of character (CHoCH).</b> Price made a lower high (LH), then closed below the last higher low. The uptrend's pattern broke, so the trend might be turning.";
      svg.setAttribute("aria-label", n + " candles. " + cap.textContent);
    }, "bos");
    box.appendChild(svg); box.appendChild(cap);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: press Next slowly near each dashed line. A wick poking through isn't enough; it only counts when a candle closes past it." }));
    S.draw(); window.addEventListener("themechange", S.draw);
  }

  // ---------- 8. Fair value gap: three candles, the gap shades in, then price comes back ----------
  function fvg(box) {
    var c = [[100, 100.6, 99.5, 100.3], [100.3, 100.9, 99.9, 100.1], [100.1, 100.7, 99.7, 100.5], [100.5, 101.1, 100.2, 100.9],
      [100.9, 101.3, 100.6, 101.1], [101.1, 104.4, 101, 104.2], [104.2, 105.3, 102.6, 105], [105, 105.6, 104.4, 105.3],
      [105.3, 105.9, 104.6, 104.8], [104.8, 105, 103.8, 104], [104, 104.2, 102.4, 102.8], [102.8, 104.1, 102.3, 103.9],
      [103.9, 105.6, 103.7, 105.4], [105.4, 106.8, 105.2, 106.6], [106.6, 107.4, 106.2, 107.1]];
    var A = 4, Bc = 5, Cc = 6, top = c[Cc][2], bot = c[A][1];
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 720, H = narrow ? 320 : 330;
    var svg = mkSvg(W, H), cap = el("p", { class: "pg-note", "aria-live": "polite" });
    var hi = 108, lo = 99, y = function (v) { return 16 + (hi - v) / (hi - lo) * (H - 36); }, cw = (W - 20) / c.length, X = function (i) { return 10 + cw * (i + .5); };
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · watch a fair value gap form and fill" }));
    var S = stepper(box, c.length, 5, function (n) {
      var k = C(), g = grid(k, W, H, y, lo, hi, 1);
      var formed = n > Cc, touched = n > 10;
      if (formed) {
        g += '<rect x="' + (X(A) - cw * .4) + '" y="' + y(top) + '" width="' + (W - 10 - X(A) + cw * .4) + '" height="' + (y(bot) - y(top)) + '" fill="' + k.hi + '" opacity="' + (touched ? .5 : .32) + '" rx="3"/>';
        g += txt(W - 14, y(top) - 6, touched ? "gap filled, price bounced" : "fair value gap", { fill: k.ink, anchor: "end", fs: 12, w: 700 });
        g += '<line x1="' + X(A) + '" x2="' + (W - 10) + '" y1="' + y(bot) + '" y2="' + y(bot) + '" stroke="' + k.ink + '" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>';
        g += '<line x1="' + X(Cc) + '" x2="' + (W - 10) + '" y1="' + y(top) + '" y2="' + y(top) + '" stroke="' + k.ink + '" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/>';
      }
      c.slice(0, n).forEach(function (b, i) { g += candleSvg(X(i), b[0], b[1], b[2], b[3], cw * .58, y, k); });
      if (n > A) [A, Bc, Cc].forEach(function (i, j) { if (i < n) g += '<circle cx="' + X(i) + '" cy="' + (H - 14) + '" r="9" fill="' + (formed ? k.hi : k.card) + '" stroke="' + k.ink + '" stroke-width="1"/>' + txt(X(i), H - 10, j + 1, { fill: k.ink, anchor: "middle", fs: 11, w: 700, mono: 1 }); });
      svg.innerHTML = g;
      cap.innerHTML = n <= A + 1 ? "<b>Price is drifting sideways.</b> Then buyers step in hard: watch candle 2 of the next three." :
        n <= Cc ? "<b>A big fast candle (2).</b> It moved so quickly that not much trading happened on the way up. Now look at candle 3." :
        n <= 9 ? "<b>The gap:</b> candle 1's high and candle 3's low don't overlap. That empty space (yellow) is the fair value gap, an area price skipped through." :
        n <= 11 ? "<b>Price comes back into the gap.</b> Gaps often act like a magnet. Traders watch for price to fill some or all of it." :
        "<b>And it bounces.</b> The gap acted as support, and the move carried on. It doesn't always happen, which is why traders still use a stop.";
      svg.setAttribute("aria-label", n + " candles. " + cap.textContent);
    }, "fvg");
    box.appendChild(svg); box.appendChild(cap);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: stop on the candle after 3 and check the wicks. The gap is only the bit where candle 1 and candle 3 don't overlap." }));
    S.draw(); window.addEventListener("themechange", S.draw);
  }

  // ---------- 9. Trading sessions: drag through 24 hours of UK time ----------
  function sessions(box) {
    var SES = [["Asia (Tokyo)", 0, 9, "Quiet. Builds a range."], ["London", 8, 16.5, "Wakes up. Often the first big move."], ["New York", 14.5, 21, "The busiest. Big US news lands at 13:30 just before."]];
    function busy(h) { var v = .12; SES.forEach(function (s, i) { if (h >= s[1] && h < s[2]) v += [.18, .38, .5][i]; }); if (h >= 13.5 && h < 16.5) v += .25; if (h >= 13.5 && h < 13.75) v += .2; return Math.min(1, v); }
    var now = new Date(), uk = 12;
    try { var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hour12: false }).format(now).split(":"); uk = (+p[0] % 24) + (+p[1]) / 60; } catch (e) {}
    var st = { h: Math.round(uk * 4) / 4 };
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 720, H = narrow ? 268 : 230, L = 12, R = W - 12;
    var svg = mkSvg(W, H, "pg-drag"), cap = el("div", { class: "pg-stats", "aria-live": "polite" });
    var X = function (h) { return L + h / 24 * (R - L); };
    function hm(h) { var m = Math.round(h * 60) % 1440; return (m < 600 ? "0" : "") + Math.floor(m / 60) + ":" + ((m % 60) < 10 ? "0" : "") + (m % 60); }
    function draw() {
      var k = C(), g = "", cols = [k.muted, k.green, k.red], top = narrow ? 120 : 108;
      // activity curve
      var d = ""; for (var i = 0; i <= 96; i++) { var h = i / 4; d += (i ? "L" : "M") + X(h).toFixed(1) + " " + (top - 8 - busy(h) * (top - 30)).toFixed(1); }
      g += '<path d="' + d + "L" + X(24) + " " + (top - 8) + "L" + X(0) + " " + (top - 8) + 'Z" fill="' + k.hi + '" opacity=".35"/><path d="' + d + '" fill="none" stroke="#c39a2c" stroke-width="2"/>';
      g += txt(L, 16, "how busy it usually is", { fill: k.muted, fs: narrow ? 13 : 11, mono: 1, w: 600 });
      g += '<rect x="' + X(13.5) + '" y="20" width="' + (X(16.5) - X(13.5)) + '" height="' + (top + 3 * 26 - 14) + '" fill="' + k.hi + '" opacity=".18"/>' + txt((X(13.5) + X(16.5)) / 2, 34, "overlap", { fill: k.ink, anchor: "middle", fs: 11, w: 700 });
      SES.forEach(function (s, i) {
        var yy = top + i * (narrow ? 30 : 26), bh = narrow ? 24 : 18, on = st.h >= s[1] && st.h < s[2];
        g += '<rect x="' + X(s[1]) + '" y="' + yy + '" width="' + (X(s[2]) - X(s[1])) + '" height="' + bh + '" rx="' + bh / 2 + '" fill="' + cols[i] + '" opacity="' + (on ? .95 : .35) + '"/>';
        g += txt(X(s[1]) + 8, yy + bh * .72, narrow ? s[0].replace(" (Tokyo)", "") : s[0], { fill: "#fff", fs: narrow ? 13 : 11, w: 700 });
      });
      for (var t = 0; t <= 24; t += narrow ? 6 : 3) g += txt(X(t), H - 6, (t < 10 ? "0" : "") + t + ":00", { fill: k.muted, anchor: t === 0 ? "start" : t === 24 ? "end" : "middle", fs: narrow ? 13 : 10.5, mono: 1 });
      var xh = X(st.h);
      g += '<g class="pg-h" data-d="t" tabindex="0" role="slider" aria-label="UK time" aria-valuetext="' + hm(st.h) + '"><rect x="' + (xh - 18) + '" y="0" width="36" height="' + (H - 16) + '" fill="transparent"/><line x1="' + xh + '" x2="' + xh + '" y1="20" y2="' + (H - 20) + '" stroke="' + k.ink + '" stroke-width="2"/>' +
        '<rect x="' + (xh - 26) + '" y="2" width="52" height="20" rx="10" fill="' + k.ink + '"/>' + txt(xh, 16, hm(st.h), { fill: k.paper, anchor: "middle", fs: 11, w: 700, mono: 1 }) + "</g>";
      svg.innerHTML = g;
      var open = SES.filter(function (s) { return st.h >= s[1] && st.h < s[2]; }), lvl = busy(st.h);
      cap.innerHTML = '<div><b>' + hm(st.h) + "</b><span>UK time · " + hm((st.h + 19) % 24) + " New York</span></div><div><b>" + (open.length ? open.map(function (s) { return s[0].replace(" (Tokyo)", ""); }).join(" + ") : "Gap") + "</b><span>" + (open.length ? "open now" : "between sessions") + "</span></div><div><b>" + (lvl > .75 ? "Very busy" : lvl > .45 ? "Busy" : lvl > .25 ? "Steady" : "Quiet") + "</b><span>usually</span></div>" +
        '<p class="pg-note">' + (st.h >= 13.5 && st.h < 16.5 ? "London and New York overlap. The most traders are active at once, so this is usually when price moves the most." : open.length ? open[open.length - 1][3] : "Late US evening. Few traders around, so moves tend to be small and choppy.") + "</p>";
      svg.setAttribute("aria-label", "Sessions in UK time. At " + hm(st.h) + ": " + (open.map(function (s) { return s[0]; }).join(" and ") || "no main session") + " open.");
    }
    var drag = false;
    function at(e) { var r = svg.getBoundingClientRect(), x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * W; return Math.max(0, Math.min(23.75, Math.round((x - L) / (R - L) * 96) / 4)); }
    svg.addEventListener("pointerdown", function (e) { drag = true; svg.setPointerCapture(e.pointerId); st.h = at(e); draw(); e.preventDefault(); track("sessions"); });
    svg.addEventListener("pointermove", function (e) { if (drag) { st.h = at(e); draw(); } });
    svg.addEventListener("pointerup", function () { drag = false; });
    svg.addEventListener("keydown", function (e) { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; st.h = (st.h + (e.key === "ArrowRight" ? .25 : -.25) + 24) % 24; draw(); svg.querySelector("[data-d]").focus(); e.preventDefault(); });
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · drag the line through a day (UK time)" }));
    box.appendChild(btns([["Asia", function () { st.h = 3; draw(); }, "pg-chip"], ["London open", function () { st.h = 8; draw(); }, "pg-chip"], ["US news 13:30", function () { st.h = 13.5; draw(); }, "pg-chip"], ["New York open", function () { st.h = 14.5; draw(); }, "pg-chip"], ["Now", function () { st.h = Math.round(uk * 4) / 4; draw(); }, "pg-chip"]]));
    box.appendChild(svg); box.appendChild(cap);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: drag from 13:00 to 17:00 and watch it go from busy to the busiest hours of the day, then calm down. Times are UK winter time; for a couple of weeks in spring and autumn New York shifts by an hour." }));
    draw(); window.addEventListener("themechange", draw);
  }

  // ---------- 10 & 11. Moving average and RSI: change the period and watch the line ----------
  function series() { return walk([100, 108, 103, 111, 106.5, 104, 109.5, 101.5, 105, 98.5], [12, 8, 13, 7, 6, 11, 14, 8, 10], 77, 1.1).c; }
  function sma(v, n) { var o = [], s = 0; for (var i = 0; i < v.length; i++) { s += v[i]; if (i >= n) s -= v[i - n]; o.push(i >= n - 1 ? s / n : null); } return o; }
  function emaArr(v, n) { var o = [], k = 2 / (n + 1), e = null; for (var i = 0; i < v.length; i++) { e = e == null ? v[i] : v[i] * k + e * (1 - k); o.push(i >= n - 1 ? e : null); } return o; }
  function rsiArr(v, n) { var o = [null], g = 0, l = 0; for (var i = 1; i < v.length; i++) { var ch = v[i] - v[i - 1], u = Math.max(ch, 0), d = Math.max(-ch, 0); if (i <= n) { g += u / n; l += d / n; o.push(i === n ? (l ? 100 - 100 / (1 + g / l) : 100) : null); } else { g = (g * (n - 1) + u) / n; l = (l * (n - 1) + d) / n; o.push(l ? 100 - 100 / (1 + g / l) : 100); } } return o; }
  function avg(box) {
    var c = series(), cl = c.map(function (b) { return b[3]; }), st = { n: 20, ema: false };
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 720, H = narrow ? 290 : 300;
    var svg = mkSvg(W, H), out = el("div", { class: "pg-stats", "aria-live": "polite" });
    var hi = Math.max.apply(null, c.map(function (b) { return b[1]; })) + .5, lo = Math.min.apply(null, c.map(function (b) { return b[2]; })) - .5;
    var y = function (v) { return 12 + (hi - v) / (hi - lo) * (H - 24); }, cw = (W - 20) / c.length, X = function (i) { return 10 + cw * (i + .5); };
    function draw() {
      var k = C(), g = grid(k, W, H, y, lo, hi, 2), ma = (st.ema ? emaArr : sma)(cl, st.n), d = "", crosses = 0, prev = null;
      c.forEach(function (b, i) { g += candleSvg(X(i), b[0], b[1], b[2], b[3], Math.max(2, cw * .6), y, k); });
      ma.forEach(function (v, i) { if (v == null) return; d += (d ? "L" : "M") + X(i).toFixed(1) + " " + y(v).toFixed(1); var side = cl[i] > v; if (prev != null && side !== prev) crosses++; prev = side; });
      g += '<path d="' + d + '" fill="none" stroke="#5a6fae" stroke-width="2.6" stroke-linejoin="round"/>';
      svg.innerHTML = g;
      out.innerHTML = '<div><b>' + st.n + "</b><span>candles averaged</span></div><div><b>" + crosses + "</b><span>times price crossed the line</span></div>" +
        '<p class="pg-note">' + (st.n <= 10 ? "<b>Short average:</b> it hugs price and reacts fast, but it gets crossed all the time, so it gives lots of false signals." : st.n >= 50 ? "<b>Long average:</b> smooth and calm, and it shows the big trend clearly. But it's slow: it turns long after price has." : "<b>Middle ground:</b> it follows the trend without reacting to every wiggle. This is why 20 is a popular setting.") + (st.ema ? " An EMA puts more weight on recent candles, so it turns a bit sooner than a simple average." : "") + "</p>";
      svg.setAttribute("aria-label", (st.ema ? "EMA " : "Simple moving average ") + st.n + ", crossed " + crosses + " times");
    }
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · change the length, watch the line" }));
    var tog = btns([["Simple (SMA)", function () { st.ema = false; mark(); draw(); }, "pg-chip"], ["Exponential (EMA)", function () { st.ema = true; mark(); draw(); }, "pg-chip"]]);
    function mark() { tog.children[0].setAttribute("aria-pressed", String(!st.ema)); tog.children[1].setAttribute("aria-pressed", String(st.ema)); }
    box.appendChild(el("div", { class: "pg-ctl pg-ctl1" }, [slider("Average length", 3, 60, 1, st.n, function (v) { return v + " candles"; }, function (v) { st.n = v; draw(); track("avg"); })]));
    box.appendChild(tog); box.appendChild(svg); box.appendChild(out);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: slide to 5, then to 50. Count how often price crosses the line each time." }));
    mark(); draw(); window.addEventListener("themechange", draw);
  }
  function rsiToy(box) {
    var c = series(), cl = c.map(function (b) { return b[3]; }), st = { n: 14 };
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 720, H = narrow ? 340 : 330, ph = H * .56;
    var svg = mkSvg(W, H), out = el("div", { class: "pg-stats", "aria-live": "polite" });
    var hi = Math.max.apply(null, c.map(function (b) { return b[1]; })) + .5, lo = Math.min.apply(null, c.map(function (b) { return b[2]; })) - .5;
    var y = function (v) { return 8 + (hi - v) / (hi - lo) * (ph - 16); }, ry = function (v) { return ph + 14 + (100 - v) / 100 * (H - ph - 26); }, cw = (W - 46) / c.length, X = function (i) { return 10 + cw * (i + .5); };
    function draw() {
      var k = C(), g = "", r = rsiArr(cl, st.n), d = "", ob = 0, os = 0;
      c.forEach(function (b, i) { g += candleSvg(X(i), b[0], b[1], b[2], b[3], Math.max(2, cw * .6), y, k); });
      g += '<rect x="10" y="' + ry(100) + '" width="' + (W - 46) + '" height="' + (ry(0) - ry(100)) + '" fill="' + k.paper + '" stroke="' + k.rule + '" rx="4"/>';
      g += '<rect x="10" y="' + ry(100) + '" width="' + (W - 46) + '" height="' + (ry(70) - ry(100)) + '" fill="' + k.red + '" opacity=".08"/><rect x="10" y="' + ry(30) + '" width="' + (W - 46) + '" height="' + (ry(0) - ry(30)) + '" fill="' + k.green + '" opacity=".08"/>';
      [70, 50, 30].forEach(function (v) { g += '<line x1="10" x2="' + (W - 36) + '" y1="' + ry(v) + '" y2="' + ry(v) + '" stroke="' + (v === 50 ? k.rule : v === 70 ? k.red : k.green) + '" stroke-dasharray="4 3"/>' + txt(W - 32, ry(v) + 4, v, { fill: k.muted, fs: 10.5, mono: 1 }); });
      r.forEach(function (v, i) { if (v == null) return; d += (d ? "L" : "M") + X(i).toFixed(1) + " " + ry(v).toFixed(1); if (v > 70) ob++; if (v < 30) os++; });
      g += '<path d="' + d + '" fill="none" stroke="#5a6fae" stroke-width="2.2" stroke-linejoin="round"/>' + txt(14, ph + 26, "RSI(" + st.n + ")", { fill: k.muted, fs: 11, w: 700, mono: 1 });
      svg.innerHTML = g;
      out.innerHTML = '<div><b class="neg">' + ob + "</b><span>candles above 70 (overbought)</span></div><div><b class=\"pos\">" + os + "</b><span>candles below 30 (oversold)</span></div>" +
        '<p class="pg-note">' + (st.n <= 7 ? "<b>Short RSI:</b> jumpy. It hits 70 and 30 all the time, so the signals mean less." : st.n >= 21 ? "<b>Long RSI:</b> calm. It rarely reaches 70 or 30, so when it does it's a bigger deal, but you get fewer signals." : "<b>14 is the standard setting.</b> A balance between reacting quickly and not crying wolf.") + " Overbought doesn't mean price must fall: in a strong trend RSI can sit above 70 for a long time.</p>";
      svg.setAttribute("aria-label", "RSI " + st.n + ": " + ob + " candles overbought, " + os + " oversold");
    }
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · change the RSI length" }));
    box.appendChild(el("div", { class: "pg-ctl pg-ctl1" }, [slider("RSI length", 2, 30, 1, st.n, function (v) { return v; }, function (v) { st.n = v; draw(); track("rsi"); })]));
    box.appendChild(svg); box.appendChild(out);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: set it to 3 and count the red and green zones it touches, then set it to 25." }));
    draw(); window.addEventListener("themechange", draw);
  }

  // ---------- 12. Fibonacci: drag the swing low and swing high ----------
  function fib(box) {
    var w = walk([104, 100.6, 119.6, 108.2, 109, 124], [3, 11, 6, 1, 7], 231, .5), c = w.c, piv = w.piv;
    var st = { a: piv[1], b: piv[2] };
    var LV = [[0, "0%"], [.236, "23.6%"], [.382, "38.2%"], [.5, "50%"], [.618, "61.8%"], [1, "100%"]];
    var narrow = (box.clientWidth || 600) < 520, W = narrow ? 420 : 720, H = narrow ? 320 : 330, RW = narrow ? 58 : 66;
    var svg = mkSvg(W, H, "pg-drag"), out = el("div", { class: "pg-stats", "aria-live": "polite" });
    var hi = 125.5, lo = 99, y = function (v) { return 12 + (hi - v) / (hi - lo) * (H - 24); }, cw = (W - 20 - RW) / c.length, X = function (i) { return 10 + cw * (i + .5); };
    function draw() {
      var k = C(), g = "", A = c[st.a][2], B = c[st.b][1], up = st.b > st.a, lowP = up ? A : c[st.a][2], highP = up ? B : c[st.b][1];
      if (!up) { lowP = c[st.b][2]; highP = c[st.a][1]; }
      var rng = highP - lowP, lvl = function (f) { return up ? highP - rng * f : lowP + rng * f; };
      var after = c.slice(Math.max(st.a, st.b) + 1), deep = after.length ? (up ? Math.min.apply(null, after.map(function (b) { return b[2]; })) : Math.max.apply(null, after.map(function (b) { return b[1]; }))) : null;
      var depth = deep != null && rng > 0 ? (up ? (highP - deep) / rng : (deep - lowP) / rng) : null;
      LV.forEach(function (l) {
        var v = lvl(l[0]), golden = l[0] >= .5 && l[0] <= .618;
        g += '<line x1="' + X(Math.min(st.a, st.b)) + '" x2="' + (W - RW) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (golden ? "#c39a2c" : k.muted) + '" stroke-width="' + (golden ? 1.6 : 1) + '" stroke-dasharray="' + (l[0] % 1 ? "4 3" : "") + '"/>' + txt(W - RW + 6, y(v) + 4, l[1], { fill: golden ? k.ink : k.muted, fs: 11, w: golden ? 700 : 500, mono: 1 });
      });
      g += '<rect x="' + X(Math.min(st.a, st.b)) + '" y="' + y(lvl(.5)) + '" width="' + (W - RW - X(Math.min(st.a, st.b))) + '" height="' + Math.abs(y(lvl(.618)) - y(lvl(.5))) + '" fill="' + k.hi + '" opacity=".3"/>';
      if (rng > 0) g += '<line x1="' + X(st.a) + '" y1="' + y(up ? lowP : highP) + '" x2="' + X(st.b) + '" y2="' + y(up ? highP : lowP) + '" stroke="' + k.ink + '" stroke-width="1.2" stroke-dasharray="2 3"/>';
      c.forEach(function (b, i) { g += candleSvg(X(i), b[0], b[1], b[2], b[3], Math.max(2, cw * .6), y, k); });
      [["a", st.a, up ? lowP : highP, up ? "Swing low" : "Swing high"], ["b", st.b, up ? highP : lowP, up ? "Swing high" : "Swing low"]].forEach(function (h) {
        g += '<g class="pg-h pg-hx" data-d="' + h[0] + '" tabindex="0" role="slider" aria-label="' + h[3] + ' candle" aria-valuenow="' + h[1] + '"><circle cx="' + X(h[1]) + '" cy="' + y(h[2]) + '" r="18" fill="transparent"/><circle cx="' + X(h[1]) + '" cy="' + y(h[2]) + '" r="8" fill="' + k.ink + '" stroke="' + k.card + '" stroke-width="2"/>' +
          txt(X(h[1]), y(h[2]) + (h[3] === "Swing low" ? 24 : -14), h[3], { fill: k.ink, anchor: "middle", fs: 11, w: 700 }) + "</g>";
      });
      svg.innerHTML = g;
      var near = depth == null ? null : LV.slice(1, 5).reduce(function (a, l) { return Math.abs(l[0] - depth) < Math.abs(a[0] - depth) ? l : a; });
      out.innerHTML = depth == null ? '<p class="pg-note">Move the second point earlier to leave room for a pullback after it.</p>' :
        '<div><b>' + Math.round(depth * 1000) / 10 + "%</b><span>how deep the pullback went</span></div><div><b>" + near[1] + "</b><span>nearest level</span></div>" +
        '<p class="pg-note">' + (depth > 1 ? "The pullback went past 100%, so this swing didn't hold. Try another pair of points." : depth >= .45 && depth <= .68 ? "<b>The pullback stopped in the 50% to 61.8% zone (yellow)</b>, the area many traders watch for the trend to carry on." : depth < .45 ? "A shallow pullback. Shallow ones often stop around 38.2%." : "A deep pullback, past 61.8%. The deeper it goes, the weaker the trend usually is.") + "</p>";
      svg.setAttribute("aria-label", "Fibonacci from candle " + st.a + " to " + st.b + (depth != null ? ", pullback " + Math.round(depth * 100) + "%" : ""));
    }
    var drag = null;
    function at(e) { var r = svg.getBoundingClientRect(), x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * W; return Math.max(0, Math.min(c.length - 1, Math.round((x - 10) / cw - .5))); }
    svg.addEventListener("pointerdown", function (e) { var t = e.target.closest("[data-d]"); if (!t) return; drag = t.dataset.d; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener("pointermove", function (e) { if (!drag) return; var i = at(e); if (i === st[drag === "a" ? "b" : "a"]) return; st[drag] = i; draw(); track("fib"); });
    svg.addEventListener("pointerup", function () { drag = null; });
    svg.addEventListener("keydown", function (e) { var t = e.target.closest("[data-d]"); if (!t || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return; var kk = t.dataset.d, i = Math.max(0, Math.min(c.length - 1, st[kk] + (e.key === "ArrowRight" ? 1 : -1))); if (i !== st[kk === "a" ? "b" : "a"]) st[kk] = i; draw(); svg.querySelector('[data-d="' + kk + '"]').focus(); e.preventDefault(); });
    box.appendChild(el("p", { class: "pg-k", html: "Explainer · drag the two points along the chart" }));
    box.appendChild(btns([["Reset to the big swing", function () { st.a = piv[1]; st.b = piv[2]; draw(); }, "pg-chip"]]));
    box.appendChild(svg); box.appendChild(out);
    box.appendChild(el("p", { class: "pg-try", html: "Try this: drag the swing high one candle left or right and see how the levels move. Fibonacci depends on which points you pick, which is why it's a guide, not a rule." }));
    draw(); window.addEventListener("themechange", draw);
  }

  var MAKERS = { ruin: ruin, stop: stop, leverage: leverage, candle: candle, zoom: zoom, hunt: hunt, bos: bos, fvg: fvg, sessions: sessions, avg: avg, rsi: rsiToy, fib: fib };
  document.querySelectorAll(".pgd[data-pg]").forEach(function (b) { if (MAKERS[b.dataset.pg] && !b.dataset.ready) { b.dataset.ready = 1; MAKERS[b.dataset.pg](b); } });
})();
