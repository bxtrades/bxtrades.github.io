// A soft live chart behind the top of the homepage: candles either side of the headline (they fade out behind the words).
// (Hidden on phones by index.html. Volume bars only show if a #bx-desk picture is on the page.) Decoration only: the prices and volumes are made up.
// It moves like a real chart: the newest candle ticks up and down, leaves wicks, closes, then the chart steps
// along one place and the next candle opens. The price has quiet spells, trends, pullbacks and bursts.
// It stops when it's off screen, when the tab is hidden, and stays still for people who turn motion off.
(function () {
  var hero = document.querySelector(".ah-hero"); if (!hero || !window.requestAnimationFrame) return;
  var cv = document.createElement("canvas"), g = cv.getContext("2d"); if (!g) return;
  cv.className = "hero-chart"; cv.setAttribute("aria-hidden", "true"); hero.insertBefore(cv, hero.firstChild);
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches, desk = document.getElementById("bx-desk");
  var TICKS = 22, STEP_MS = 520;                       // price changes in one candle; time to move along one place
  var W, H, step, wide, edge, top, base, tall, up, dn, pen, lo = 0, hi = 1, grow = 0, low = false, seen = true, raf = 0, last = 0;
  var bars = [], px = 100, live, shown, wait = 0, moved = STEP_MS;
  var seed = 1 + Math.floor(Math.random() * 2147483000); // a different market every visit
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function bell() { return rnd() + rnd() + rnd() + rnd() - 2; }

  // ----- The made-up market -----
  var mood = { trend: .05, vol: .6, left: 9 };
  function newMood() {
    var r = rnd(), dir = px > 112 ? -1 : px < 88 ? 1 : rnd() < .5 ? -1 : 1;
    mood = r < .45 ? { trend: dir * (.04 + rnd() * .05), vol: .55 + rnd() * .3, left: 7 + rnd() * 10 }  // trend, with pullbacks
      : r < .85 ? { trend: 0, vol: .45 + rnd() * .3, left: 5 + rnd() * 8 }                              // range
        : { trend: dir * (.14 + rnd() * .1), vol: .85 + rnd() * .3, left: 1 + rnd() * 2 };              // burst
  }
  function open() { if (--mood.left < 0) newMood(); return { o: px, c: px, h: px, l: px, v: 0, n: 0 }; }
  function tick(b) {
    var mv = mood.trend + bell() * mood.vol * 1.25; if (rnd() < .05) mv *= 2.6;
    px += mv; b.c = px; b.h = Math.max(b.h, px); b.l = Math.min(b.l, px); b.n++;
    b.v = Math.min(1, b.v + (.012 + Math.abs(mv) * .03) * (.6 + rnd() * .8));
  }
  function full() { var b = open(); while (b.n < TICKS) tick(b); return b; }

  // ----- Size and scale -----
  function size() {
    var w = document.documentElement.clientWidth, h = cv.clientHeight, d = Math.min(w > 700 ? 1.5 : 2, window.devicePixelRatio || 1);
    if (!h || (w === W && h === H)) return; W = w; H = h; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    top = Math.min(600, innerHeight * .78, H);                                  // the candles live in here
    base = desk ? desk.getBoundingClientRect().bottom - cv.getBoundingClientRect().top - 18 : H; // the bars stand on this line
    wide = W > 700; tall = Math.min(wide ? 250 : 130, (base - top) * .62); step = wide ? 34 : 20;
    edge = W * (wide ? .9 : .88);                                              // where the newest candle sits
    if (!live) { while (bars.length < 150) bars.push(full()); live = open(); while (live.n < 9) tick(live); shown = px; }
    range(1);
  }
  function range(k) {
    var a = live.l, b = live.h, n = Math.ceil(edge / step) + 1; bars.slice(-n).forEach(function (x) { a = Math.min(a, x.l); b = Math.max(b, x.h); });
    lo += (a - lo) * k; hi += (b - hi) * k;
  }
  function ink() { var s = getComputedStyle(document.documentElement); up = s.getPropertyValue("--green").trim() || "#1f7a4d"; dn = s.getPropertyValue("--red").trim() || "#b8332a"; pen = s.getPropertyValue("--ink").trim() || "#1d1c1a"; }
  function y(p) { return top * .88 - (p - lo) / (hi - lo || 1) * top * .74; }
  function rect(x, a, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, a, w, h, r); else g.rect(x, a, w, h); g.fill(); }

  function sketch(b, x, a, w, h) {
    var j = b.j || (b.j = [bell(), bell(), bell(), bell(), bell(), bell()]), r = x + w, z = a + h, m = x + w / 2, t = y(Math.max(b.h, b === live ? shown : b.c)), u = y(Math.min(b.l, b === live ? shown : b.c));
    g.strokeStyle = pen; g.lineWidth = 1.7; g.lineJoin = g.lineCap = "round"; g.beginPath();
    g.moveTo(x + j[0], a + j[1] * .6); g.quadraticCurveTo(m, a + j[2], r + j[3] * .7, a); g.quadraticCurveTo(r + j[4], (a + z) / 2, r, z + j[5] * .6);
    g.quadraticCurveTo(m, z + j[1], x, z); g.quadraticCurveTo(x + j[2], (a + z) / 2, x + j[0], a + j[1] * .6);
    if (a - t > 1.5) { g.moveTo(m + j[3] * .7, t); g.lineTo(m, a); } if (u - z > 1.5) { g.moveTo(m, z); g.lineTo(m + j[4] * .7, u); }
  }
  function one(b, cx, c, now) {
    if (cx < -step || cx > W + step) return;
    // fainter in the middle, where the words are; the newest candle is a touch stronger
    var off = Math.min(1, Math.max(0, (Math.abs(cx - W / 2) - 350) / 270)); if (wide && !off) return; // clear behind the words
    var mid = wide ? 0 : Math.max(0, 1 - Math.abs(cx - W / 2) / (W * .7)), bw = step * .56, a = y(Math.max(b.o, c)), z = y(Math.min(b.o, c));
    g.fillStyle = c >= b.o ? up : dn; g.globalAlpha = (wide ? .5 * off : .13) * (1 - .68 * mid) * (now ? 1.5 : 1);
    var al = g.globalAlpha; rect(cx - bw / 2 + 2, a + 2, bw, Math.max(2, z - a), 2);
    // the ink: a wobbly outline over the colour, like the drawings on the cards
    g.globalAlpha = Math.min(1, al * 1.25); sketch(b, cx - bw / 2, a, bw, Math.max(3, z - a)); g.stroke();
    if (!desk) return; // volume bars only when there is something for them to stand behind
    var vh = Math.max(2, b.v * tall * grow);
    g.globalAlpha = (wide ? .16 : .13) * (1 - .45 * mid) * (now ? 1.4 : 1); rect(cx - bw / 2 - 1, base - vh, bw + 2, vh, [4, 4, 0, 0]);
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    var t = Math.min(1, moved / STEP_MS), slide = (1 - t) * (1 - t) * (1 - t) * step, n = bars.length;
    for (var i = Math.max(0, n - Math.ceil(edge / step) - 2); i < n; i++) one(bars[i], edge + slide - (n - i) * step, bars[i].c);
    one(live, edge + slide, shown, true);
    // the dashed "price now" line, as on a real chart, from the newest candle to the side
    g.globalAlpha = wide ? .6 : .2; g.strokeStyle = shown >= live.o ? up : dn; g.lineWidth = 1; g.setLineDash([3, 5]);
    g.beginPath(); g.moveTo(edge + slide + step * .7, y(shown)); g.lineTo(W, y(shown)); g.stroke(); g.setLineDash([]);
  }
  function frame(t) {
    raf = 0; if (!seen || document.hidden) return;
    var dt = t - last;
    if (dt > 32) {
      dt = Math.min(100, dt); last = t; moved += dt; wait -= dt;
      if (wait <= 0) {
        if (live.n >= TICKS) { live.c = px; bars.push(live); bars.shift(); live = open(); shown = px; moved = 0; wait = 260; }
        else { tick(live); wait = rnd() < .16 ? 260 + rnd() * 320 : 60 + rnd() * 130; }  // ticks come in little flurries
      }
      shown += (px - shown) * Math.min(1, dt / 70); range(Math.min(1, dt / 900)); if (low) grow += (1 - grow) * .07; draw();
    }
    raf = requestAnimationFrame(frame);
  }
  function go() { if (live && !raf && !still && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function reset() { size(); if (live) draw(); }
  if (still || !("IntersectionObserver" in window) || !desk) grow = 1;
  ink(); reset(); cv.classList.add("is-on"); go();
  addEventListener("resize", reset); document.addEventListener("visibilitychange", go);
  new MutationObserver(function () { ink(); if (live) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // the bars grow the first time you scroll down to them
  if ("IntersectionObserver" in window && desk) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { low = true; o.disconnect(); } }, { rootMargin: "0px 0px -45% 0px" }).observe(desk);
  if ("ResizeObserver" in window) new ResizeObserver(reset).observe(hero);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }).observe(cv);
})();
