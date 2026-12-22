// Lesson charts you can watch: candles print one at a time, and each label appears when price gets there.
// The chart in the page is always the finished picture. This only hides parts of it while it plays, so if
// anything fails, or JavaScript is off, people still see the whole chart. Built charts come from _build/charts.py.
(function () {
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg", uid = 0;
  var num = function (e, a) { return parseFloat(e.getAttribute(a)); };
  var arr = function (l) { return Array.prototype.slice.call(l); };
  var has = function (e, c) { return e.classList.contains(c); };
  // lines that belong to the plan, so they are there from the start
  var PLAN = /entry|stop|target|take profit|buy|sell|limit|start|balance|pass|fail|floor/i;

  // Work out when each part of one drawing should appear, in candles
  function plan(svg) {
    var kids = arr(svg.children), meta = svg.querySelector("g.meta"), bars = arr(svg.querySelectorAll("rect.bar"));
    var cs = [], at = [], cut = [], S = { svg: svg, cs: cs, at: at, cut: cut, bars: [], stops: [] };
    if (bars.length) {
      S.n = bars.length;
      kids.forEach(function (e) {
        if (has(e, "bar")) S.bars.push(e);
        else if (has(e, "bv")) at.push([e, S.bars.length - 0.1]);
      });
      return S;
    }
    var x0, w, n, ser = svg.querySelector("polyline.series");
    if (meta) { x0 = +meta.dataset.x0; w = +meta.dataset.w; n = +meta.dataset.n; }
    else if (ser) {
      var xs = ser.getAttribute("points").trim().split(/\s+/).map(function (p) { return parseFloat(p); });
      x0 = Math.min.apply(0, xs); w = Math.max.apply(0, xs) - x0; n = 40;
    } else return null;
    if (!(w > 0) || !(n > 0)) return null;
    S.x0 = x0; S.slot = w / n; S.n = n;
    var idx = function (x) { return Math.max(0, Math.min(n, Math.floor((x - x0) / S.slot + 0.001) + 1)); };
    kids.forEach(function (e) {
      if (e.tagName !== "g" || !e.hasAttribute("data-i")) return;
      var l = e.querySelector("line"), r = e.querySelector("rect");
      cs.push({ g: e, i: +e.dataset.i, hi: num(l, "y1"), lo: num(l, "y2"), open: has(e, "dn") ? num(r, "y") : num(r, "y") + num(r, "height") });
    });
    cs.sort(function (a, b) { return a.i - b.i; });
    var foc = cs.filter(function (c) { return has(c.g, "focus"); }), H = meta ? +meta.dataset.h : 200, last = 0, prev = null;
    // a level or zone across the whole chart isn't known until price has turned there once
    function touch(top, bot, nx) {
      if (nx && nx.tagName === "text" && PLAN.test(nx.textContent)) return 0;
      for (var j = 0; j < cs.length; j++) if (cs[j].hi - H * 0.012 <= bot && cs[j].lo + H * 0.012 >= top) return Math.min(n, cs[j].i + 2);
      return 0;
    }
    kids.forEach(function (e, k) {
      var c = e.classList, t = null, x;
      if (e.tagName === "g" || c.contains("bg") || c.contains("tt") || c.contains("subbg") || c.contains("pbg")) return;
      if (c.contains("zone")) {
        x = num(e, "x"); t = x <= x0 + 1 ? touch(num(e, "y"), num(e, "y") + num(e, "height"), kids[k + 1]) : idx(x);
        if (foc.length && t > foc[0].i && t <= foc[foc.length - 1].i + 1) t = foc[foc.length - 1].i + 1;
      } else if (c.contains("band")) { x = num(e, "x"); t = x <= x0 + 1 ? 0 : idx(x) - 1; }
      else if (c.contains("vl")) t = idx(num(e, "x1"));
      else if (e.tagName === "line" && c.contains("ln")) {
        x = num(e, "x1");
        var y = num(e, "y1"), nx = kids[k + 1];
        if (x > x0 + 1) t = idx(x);
        else t = touch(y, y, nx);
      } else if (e.tagName === "polyline" || e.tagName === "polygon" || c.contains("hist") || c.contains("tl")) {
        cut.push(e); prev = e; last = n;
        if (c.contains("tl")) last = idx(num(e, "x2"));
        return;
      } else if (c.contains("ar")) t = idx(num(e, "x2"));
      else if (c.contains("dot")) t = idx(num(e, "cx"));
      else if (e.tagName === "text") {
        if (c.contains("nt")) {
          t = prev && (has(prev, "ar") || has(prev, "dot")) ? last : idx(num(e, "x"));
          if (t > 0 && t < n) S.stops.push(t);
        } else if (c.contains("vt") && !(prev && has(prev, "vl"))) return;
        else t = last;
      } else return;
      at.push([e, t]); last = t; prev = e;
    });
    if (cut.length) {
      var id = "cpx" + (++uid), cp = document.createElementNS(NS, "clipPath"), r = document.createElementNS(NS, "rect");
      cp.id = id; cp.appendChild(r); svg.insertBefore(cp, svg.firstChild);
      r.setAttribute("x", -20); r.setAttribute("y", -20); r.setAttribute("height", 2000); r.setAttribute("width", 4000);
      S.clip = r; S.cid = id;
    }
    return S;
  }

  // Show one drawing at time q (0 to 1)
  function draw(S, q) {
    var t = q * S.n, end = q >= 1;
    S.bars.forEach(function (b, k) {
      var p = end ? 1 : Math.max(0, Math.min(1, t - k)), y = num(b, "y") + num(b, "height"); p = 1 - Math.pow(1 - p, 3);
      if (p >= 1) b.removeAttribute("transform"); else b.setAttribute("transform", "translate(0 " + y + ") scale(1 " + p.toFixed(3) + ") translate(0 " + -y + ")");
    });
    S.cs.forEach(function (c) {
      var p = end ? 1 : Math.max(0, Math.min(1, t - c.i));
      if (p === c.p) return; c.p = p;
      c.g.classList.toggle("cp-off", p <= 0);
      if (p >= 1) c.g.removeAttribute("transform"); else c.g.setAttribute("transform", "translate(0 " + c.open + ") scale(1 " + Math.max(0.04, p).toFixed(3) + ") translate(0 " + -c.open + ")");
    });
    S.at.forEach(function (a) { a[0].classList.toggle("cp-off", !end && t < a[1] - 0.001); });
    if (S.clip) {
      S.clip.setAttribute("width", end ? 4000 : (S.x0 + t * S.slot + 20).toFixed(1));
      if (end !== S.open) { S.open = end; S.cut.forEach(function (e) { if (end) e.removeAttribute("clip-path"); else e.setAttribute("clip-path", "url(#" + S.cid + ")"); }); }
    }
  }

  function mount(fig) {
    var SS = arr(fig.querySelectorAll("svg.chs")).map(plan).filter(Boolean);
    if (!SS.length) return;
    var N = Math.max.apply(0, SS.map(function (s) { return s.n; })), isBars = SS[0].bars.length > 0, stops = [];
    SS.forEach(function (s) { s.stops.forEach(function (x) { var f = x / s.n; if (!stops.some(function (o) { return Math.abs(o - f) < 0.02; })) stops.push(f); }); });
    stops.sort(function (a, b) { return a - b; });
    var dur = isBars ? 500 + N * 260 : Math.max(2200, Math.min(5200, N * 150)), q = 1, raf = 0, hold = 0, lastT = 0, seen = false, mine = false;

    var bar = document.createElement("div"); bar.className = "cp-bar";
    bar.innerHTML = '<button type="button" class="cp-btn"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path/></svg><span></span></button><div class="cp-tr"><input type="range" min="0" max="1000" step="1" value="1000" aria-label="Move through the chart"></div>';
    var btn = bar.querySelector("button"), lab = bar.querySelector("span"), pth = bar.querySelector("path"), rng = bar.querySelector("input"), tr = bar.querySelector(".cp-tr");
    stops.forEach(function (f) { var d = document.createElement("i"); d.style.left = (f * 100).toFixed(1) + "%"; tr.insertBefore(d, rng); });
    var cap = fig.querySelector("figcaption"); fig.insertBefore(bar, cap);
    fig.classList.add("cp");

    function ui() {
      var on = !!raf;
      lab.textContent = on ? "Pause" : q >= 1 ? (seen ? "Watch again" : "Watch it form") : "Play";
      pth.setAttribute("d", on ? "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" : "M8 5.2v13.6L19 12z"); pth.setAttribute("fill", "currentColor");
    }
    function set(v) {
      q = Math.max(0, Math.min(1, v)); SS.forEach(function (s) { draw(s, q); });
      rng.value = Math.round(q * 1000); rng.style.setProperty("--q", (q * 100).toFixed(1) + "%");
      rng.setAttribute("aria-valuetext", isBars ? Math.round(q * 100) + "%" : Math.round(q * 100) + "% of the chart");
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; ui(); }
    function step(t) {
      var d = Math.min(60, t - lastT); lastT = t;
      if (hold > 0) hold -= d;
      else {
        var to = q + d / dur, s = stops.filter(function (f) { return f > q + 1e-6 && f <= to; })[0];
        if (s !== undefined) { to = s; hold = 700; }   // wait a moment at each label so it can be read
        set(to);
      }
      if (q >= 1) { seen = true; stop(); return; }
      raf = requestAnimationFrame(step);
    }
    function play(from) { if (from !== undefined) set(from); hold = 0; lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); ui(); }

    btn.addEventListener("click", function () {
      mine = true;
      if (raf) stop(); else play(q >= 1 ? 0 : undefined);
      if (window.goatcounter && goatcounter.count && !fig.dataset.gc) { fig.dataset.gc = 1; goatcounter.count({ path: "chart-play", title: "Lesson chart played", event: true }); }
    });
    rng.addEventListener("input", function () { mine = true; if (raf) stop(); set(rng.value / 1000); if (q >= 1) seen = true; ui(); });
    fig.cpEnd = function () { if (raf) stop(); set(1); ui(); };
    set(1); ui();

    // Plays by itself once, the first time you reach it
    if (!calm && "IntersectionObserver" in window) {
      var begun = false, START = isBars ? 0 : 0.12;
      if (fig.getBoundingClientRect().top > innerHeight * 0.7 || !fig.offsetParent) set(START);
      ui(); if (q < 1) lab.textContent = "Watch it form";
      var io = new IntersectionObserver(function (en) {
        var e = en[en.length - 1];
        if (!begun && !mine && e.intersectionRatio >= 0.55) { begun = true; play(START); }
        else if (begun && !e.isIntersecting) { if (!mine) fig.cpEnd(); io.disconnect(); }
      }, { threshold: [0, 0.55] });
      io.observe(fig);
    }
  }

  var figs = arr(document.querySelectorAll(".l-body .l-sec .ch:not(.dr-ch), .lv-demo"));
  figs.forEach(function (f) { try { mount(f); } catch (e) { if (f.cpEnd) f.cpEnd(); } });
  addEventListener("beforeprint", function () { figs.forEach(function (f) { if (f.cpEnd) f.cpEnd(); }); });
})();
