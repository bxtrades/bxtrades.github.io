// A very faint candle chart drifting behind the homepage headline. Decoration only: the prices are made up.
// It stops when it's off screen, when the tab is hidden, and stays still for people who turn motion off.
(function () {
  var hero = document.querySelector(".ah-hero"); if (!hero || !window.requestAnimationFrame) return;
  var cv = document.createElement("canvas"), g = cv.getContext("2d"); if (!g) return;
  cv.className = "hero-chart"; cv.setAttribute("aria-hidden", "true"); hero.insertBefore(cv, hero.firstChild);
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches, W, H, step, wide, seed = 7, bars = [], off = 0, last = 0, seen = true, raf = 0, lo = 0, hi = 1, up, dn;
  var SPEED = 11; // pixels a second
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function next(p) {
    next.n = (next.n || 0) + 1; var drift = Math.sin(next.n / 17) * 1.5 + Math.sin(next.n / 6.3) * .8, c = p + drift + (rnd() - .5) * 6 - (p - 100) * .025;
    return { o: p, c: c, h: Math.max(p, c) + rnd() * 2.6, l: Math.min(p, c) - rnd() * 2.6 };
  }
  function size() {
    var w = document.documentElement.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (w === W && h === H) return; W = w; H = h; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    wide = W > 700; step = wide ? 30 : 22;
    while (bars.length < W / step + 3) bars.push(next(bars.length ? bars[bars.length - 1].c : 96));
    range(1);
  }
  function range(k) {
    var a = Infinity, b = -Infinity; bars.forEach(function (x) { a = Math.min(a, x.l); b = Math.max(b, x.h); });
    lo += (a - lo) * k; hi += (b - hi) * k;
  }
  function ink() { var s = getComputedStyle(document.documentElement); up = s.getPropertyValue("--green").trim() || "#1f7a4d"; dn = s.getPropertyValue("--red").trim() || "#b8332a"; }
  function draw(t) {
    g.clearRect(0, 0, W, H);
    var y = function (p) { return H * .9 - (p - lo) / (hi - lo || 1) * H * .78; }, n = bars.length;
    bars.forEach(function (b, i) {
      var x = i * step - off, c = b.c, h = b.h, l = b.l;
      if (i === n - 1 && !still) { var f = off / step; c = b.o + (b.c - b.o) * f + Math.sin(t / 420) * .5; h = Math.max(b.o, c); l = Math.min(b.o, c); }
      // fainter in the middle, where the words are
      var mid = Math.max(0, 1 - Math.abs(x + step / 2 - W / 2) / (wide ? W * .36 : W * .7));
      g.globalAlpha = (wide ? .2 : .13) * (1 - .68 * mid); g.fillStyle = c >= b.o ? up : dn;
      var bw = step * .5, a = y(Math.max(b.o, c)), z = y(Math.min(b.o, c)), cx = x + step / 2;
      g.fillRect(cx - .75, y(h), 1.5, y(l) - y(h)); g.beginPath(); if (g.roundRect) g.roundRect(cx - bw / 2, a, bw, Math.max(2, z - a), 2); else g.rect(cx - bw / 2, a, bw, Math.max(2, z - a)); g.fill();
    });
  }
  function tick(t) {
    raf = 0; if (!seen || document.hidden) return;
    if (t - last > 32) {
      var dt = Math.min(.1, (t - last) / 1000); last = t; off += SPEED * dt;
      while (off >= step) { off -= step; bars.shift(); bars.push(next(bars[bars.length - 1].c)); }
      range(.02); draw(t);
    }
    raf = requestAnimationFrame(tick);
  }
  function go() { if (!raf && !still && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function reset() { size(); draw(performance.now()); }
  ink(); reset(); cv.classList.add("is-on"); go();
  addEventListener("resize", reset); document.addEventListener("visibilitychange", go);
  new MutationObserver(function () { ink(); draw(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }).observe(cv);
})();
