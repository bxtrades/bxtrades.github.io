// Free course: motion and premium touches (course page, lesson pages, level tests).
// Everything here is decoration. If it fails or motion is turned off, the pages work exactly the same.
(function () {
  var root = document.documentElement;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var main = document.querySelector("main.course, main.lesson, main.tst");
  if (!main) return;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var IO = "IntersectionObserver" in window;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function onView(els, fn, opts) {
    if (!IO) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
    }, opts || { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }
  function below(el) { return el.getBoundingClientRect().top > window.innerHeight * 0.92; }
  // lines in drawings get pathLength=1 so they can draw themselves (dashed lines are left alone)
  function prepLines(svg, sel) {
    $$(sel, svg).forEach(function (p) { if (!p.getAttribute("stroke-dasharray") && !/dash/.test(p.getAttribute("class") || "")) p.setAttribute("pathLength", "1"); });
  }

  // ---------- confetti: little candles and dots, used when a lesson or test is done ----------
  function confetti(fromEl) {
    if (calm) return;
    var cv = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.className = "fx-conf"; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; document.body.appendChild(cv);
    var cx = cv.getContext("2d"); cx.scale(dpr, dpr);
    var r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2 - 50, width: 100, top: innerHeight / 2 };
    var cs = getComputedStyle(root), cols = [cs.getPropertyValue("--hi"), cs.getPropertyValue("--green"), cs.getPropertyValue("--red"), cs.getPropertyValue("--hi")].map(function (c) { return c.trim() || "#f6d64a"; });
    var P = [];
    for (var i = 0; i < 90; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, sp = 6 + Math.random() * 9;
      P.push({ x: r.left + r.width / 2 + (Math.random() - 0.5) * r.width * 0.6, y: r.top, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        w: 4 + Math.random() * 4, h: 8 + Math.random() * 10, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: cols[i % cols.length], k: i % 3 });
    }
    var t0 = performance.now();
    (function step(t) {
      var e = (t - t0) / 1000; cx.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        cx.save(); cx.globalAlpha = Math.max(0, 1 - Math.max(0, e - 1.2) / 0.8); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.strokeStyle = p.c;
        if (p.k === 0) { cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(0, -p.h * 0.85); cx.lineTo(0, p.h * 0.85); cx.stroke(); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
        else if (p.k === 1) { cx.beginPath(); cx.arc(0, 0, p.w / 1.6, 0, 6.3); cx.fill(); }
        else cx.fillRect(-p.w / 2, -p.w / 4, p.w * 1.6, p.w / 2);
        cx.restore();
      });
      if (e < 2.1) requestAnimationFrame(step); else cv.remove();
    })(t0);
  }
  window.BXConfetti = confetti;

  // ---------- level test pages: confetti on a pass ----------
  if (main.classList.contains("tst")) {
    var box = $("#tst");
    if (box && window.MutationObserver) new MutationObserver(function () {
      var res = $(".tst-res.pass", box);
      if (res && !res.dataset.fx) { res.dataset.fx = 1; setTimeout(function () { confetti(res); }, 250); }
    }).observe(box, { childList: true, subtree: true });
    return;
  }

  if (calm) return;
  root.classList.add("fx");

  // ---------- title: words rise out of a mask ----------
  var h1 = $(".page-title", main);
  if (h1) {
    var n = 0, frag = document.createDocumentFragment();
    Array.prototype.slice.call(h1.childNodes).forEach(function (nd) {
      if (nd.nodeType === 3) {
        nd.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          var o = document.createElement("span"), s = document.createElement("span");
          o.className = "fx-w"; o.style.setProperty("--d", n++); s.textContent = w; o.appendChild(s); frag.appendChild(o);
        });
      } else {
        var o2 = document.createElement("span"); o2.className = "fx-w"; o2.style.setProperty("--d", n++); o2.appendChild(nd); frag.appendChild(o2);
      }
    });
    h1.setAttribute("aria-label", h1.textContent.trim());
    h1.textContent = ""; h1.appendChild(frag);
  }
  var ups = main.classList.contains("course") ? $$(".c-hero .kicker, .c-hero .lead, .c-stats > div, .cprog", main)
    : $$(".l-hero, .lesson > .kicker, .mst-line, .sv, .qk", main);
  ups.forEach(function (el, i) { el.classList.add("fx-up"); el.style.setProperty("--d", i); });
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add("fx-go"); }); });

  // =====================================================================
  // COURSE PAGE
  // =====================================================================
  if (main.classList.contains("course")) {
    var hero = $(".c-hero", main);
    // soft moving light and a chart that draws itself behind the title
    if (hero) {
      var au = document.createElement("div"); au.className = "fx-aura"; au.setAttribute("aria-hidden", "true"); au.innerHTML = "<i></i><i></i><i></i>";
      hero.insertBefore(au, hero.firstChild);
      // a made-up uptrend with pullbacks: higher highs and higher lows, like lesson 8
      var N = 24, W = 520, H = 120, pts = [], c = [], seed = 11, prev = 100;
      function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
      for (var i = 0; i < N; i++) {
        var q = i / (N - 1), cl = 100 - q * 78 + Math.sin(i * 0.9) * 9 + (rnd() - 0.5) * 6;
        var x = 12 + i * (W - 24) / (N - 1), op = prev; prev = cl;
        pts.push(x.toFixed(1) + "," + cl.toFixed(1));
        var top = Math.min(op, cl), bh = Math.max(2, Math.abs(op - cl)), up = cl < op;
        c.push('<g style="--i:' + i + '"><line class="t-w" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (top - 3 - rnd() * 5).toFixed(1) + '" y2="' + (top + bh + 3 + rnd() * 5).toFixed(1) + '"/><rect class="' + (up ? "t-u" : "t-d") + '" x="' + (x - 5).toFixed(1) + '" y="' + top.toFixed(1) + '" width="10" height="' + bh.toFixed(1) + '" rx="1.5"/></g>');
      }
      var tape = document.createElement("div"); tape.className = "fx-tape"; tape.setAttribute("aria-hidden", "true");
      tape.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none">' + c.join("") + '<polyline class="t-ln" pathLength="1" points="' + pts.join(" ") + '"/></svg>';
      hero.insertBefore(tape, au.nextSibling);
      // the light follows the mouse a little
      if (fine) hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
        au.style.transform = "translate(" + (dx * 24).toFixed(1) + "px," + (dy * 16).toFixed(1) + "px)";
        tape.style.transform = "translate(" + (dx * -10).toFixed(1) + "px," + (dy * -6).toFixed(1) + "px)";
      });
    }
    // stats count up
    $$(".c-stats dd", main).forEach(function (dd, k) {
      var m = dd.textContent.match(/^([^\d]*)([\d.]+)(.*)$/); if (!m) return;
      var to = parseFloat(m[2]), dec = (m[2].split(".")[1] || "").length, t0 = null, dur = 1100;
      if (!to) return;
      dd.textContent = m[1] + (0).toFixed(dec) + m[3];
      setTimeout(function () {
        requestAnimationFrame(function tick(t) {
          if (!t0) t0 = t; var q = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - q, 3);
          dd.textContent = m[1] + (to * e).toFixed(dec) + m[3];
          if (q < 1) requestAnimationFrame(tick);
        });
      }, 450 + k * 90);
    });
    // progress ring fills from empty
    var ring = $(".c-ring-fg");
    if (ring) {
      var goal = ring.style.strokeDashoffset, full = ring.getAttribute("stroke-dasharray");
      if (goal && parseFloat(goal) < parseFloat(full) - 0.5) {
        ring.style.transition = "none"; ring.style.strokeDashoffset = full; void ring.getBoundingClientRect();
        setTimeout(function () { ring.style.transition = ""; ring.style.strokeDashoffset = goal; }, 600);
      }
    }
    // "Pick a level" line
    var lh = $(".lts-h", main); if (lh) onView([lh], function (el) { el.classList.add("fx-seen"); });

    // level tiles: arrive in turn, drawings draw, spotlight + tilt on computers
    var tiles = $$(".lt", main);
    tiles.forEach(function (t, k) {
      var g = $(".lt-g", t); if (g) prepLines(g, "polyline, line, path:not(.g-flag)");
      t.style.setProperty("--d", k % 3 + Math.floor(k / 3));
      t.classList.add("fx-wait");
    });
    onView(tiles, function (t) {
      t.classList.remove("fx-wait"); t.classList.add("fx-arrive");
      setTimeout(function () { t.classList.remove("fx-arrive"); }, 2200);
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0.05 });
    if (fine) tiles.forEach(function (t) {
      t.addEventListener("pointermove", function (e) {
        var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); t.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        t.style.setProperty("--rx", ((0.5 - y) * 6).toFixed(2) + "deg"); t.style.setProperty("--ry", ((x - 0.5) * 7).toFixed(2) + "deg");
        t.classList.add("fx-tilt");
      });
      t.addEventListener("pointerleave", function () { t.classList.remove("fx-tilt"); t.style.removeProperty("--rx"); t.style.removeProperty("--ry"); });
    });

    // floating "carry on" pill once the progress card has scrolled away
    var go = $("#c-go"), card = $(".cprog");
    if (go && card && IO) {
      var dock = document.createElement("div"); dock.className = "fx-dock"; dock.setAttribute("aria-hidden", "true");
      dock.innerHTML = '<a href="#" tabindex="-1"><span class="fx-dock-r"><svg viewBox="0 0 38 38" width="38" height="38"><circle class="b" cx="19" cy="19" r="15"/><circle class="f" cx="19" cy="19" r="15" stroke-dasharray="94.25" stroke-dashoffset="94.25"/></svg><span></span></span><span class="fx-dock-t"><small></small><b></b></span><span class="fx-dock-go">Go →</span></a>';
      document.body.appendChild(dock);
      var fill = function () {
        var txt = go.textContent.replace(/\s*→\s*$/, ""), m2 = txt.match(/^Carry on:\s*(.+)$/), pct = +(($("[data-pct]") || {}).textContent || 0);
        $("a", dock).href = go.getAttribute("href");
        $("small", dock).textContent = m2 ? "Carry on" : pct >= 100 ? "Course complete" : "Free course";
        $("b", dock).textContent = m2 ? m2[1] : txt;
        $(".fx-dock-r span", dock).textContent = pct + "%";
        $(".f", dock).setAttribute("stroke-dashoffset", (94.25 * (1 - pct / 100)).toFixed(1));
      };
      var lvView = false, cardGone = false, foot = $(".site-ft");
      var upd = function () { var on = cardGone && !lvView; dock.classList.toggle("on", on); document.body.classList.toggle("fx-docked", on); };
      new IntersectionObserver(function (en) { cardGone = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; if (cardGone) fill(); upd(); }).observe(card);
      if (foot) new IntersectionObserver(function (en) { lvView = en[0].isIntersecting; upd(); }).observe(foot);
    }
    return;
  }

  // =====================================================================
  // LESSON PAGES
  // =====================================================================
  // reading progress along the very top
  var bar = document.createElement("div"); bar.className = "fx-read"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
  var ticking = false;
  function readPos() {
    ticking = false;
    var r = main.getBoundingClientRect(), total = r.height - innerHeight * 0.6, done = -r.top + innerHeight * 0.1;
    bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, done / Math.max(1, total))).toFixed(4) + ")";
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(readPos); } }, { passive: true });
  addEventListener("resize", readPos); readPos();

  $$(".cdots .st", main).forEach(function (s, k) { s.style.setProperty("--d", k); });

  // big idea card
  var idea = $(".l-idea-w", main);
  if (idea) { idea.classList.add("fx-wait"); setTimeout(function () { onView([idea], function (el) { el.classList.remove("fx-wait"); }); }, 350); }

  // charts: candles grow in turn, lines draw, levels fade in
  var charts = $$(".dr .ch", main).filter(below);   // the other lesson charts play in chart-play.js
  charts.forEach(function (ch) {
    $$(".chs", ch).forEach(function (svg) {
      prepLines(svg, "polyline.series, polyline.ov, polyline.pth, line.tl");
      var gs = $$("g[data-i]", svg), step = gs.length > 40 ? 12 : 28;
      gs.forEach(function (g, k) { g.style.setProperty("--i", Math.round(k * step / 28)); });
    });
    ch.classList.add("fx-wait");
  });
  onView(charts, function (ch) {
    ch.classList.remove("fx-wait"); ch.classList.add("fx-go");
    setTimeout(function () { ch.classList.remove("fx-go"); }, 3200);
  }, { rootMargin: "0px 0px -15% 0px", threshold: 0.2 });

  // drills, quiz, next-lesson cards slide up
  var cards = $$(".dr, .qz, .l-test, .l-nav, .hp", main).filter(below);
  cards.forEach(function (c) { c.classList.add("fx-card", "fx-wait"); });
  onView(cards, function (c) { c.classList.remove("fx-wait"); setTimeout(function () { c.classList.remove("fx-card"); }, 900); });

  // contents list: a marker that slides to the part you're reading
  var toc = $(".l-toc ol", main);
  if (toc && window.MutationObserver) {
    var mk = document.createElement("span"); mk.className = "fx-mark"; mk.style.opacity = 0; toc.appendChild(mk); toc.parentNode.classList.add("fx-has");
    var place = function () {
      var a = $("a.on", toc);
      if (!a) { mk.style.opacity = 0; return; }
      mk.style.opacity = 1; mk.style.top = a.offsetTop + "px"; mk.style.height = a.offsetHeight + "px";
    };
    new MutationObserver(place).observe(toc, { attributes: true, subtree: true, attributeFilter: ["class"] });
    place();
  }

  // lesson ticked off: confetti
  var dn = $(".qz-done", main);
  if (dn && window.MutationObserver) new MutationObserver(function () {
    if (!dn.hidden && !dn.dataset.fx) { dn.dataset.fx = 1; confetti(dn); }
  }).observe(dn, { attributes: true, attributeFilter: ["hidden"] });
  // a solved drill gets a small burst too
  $$(".dr", main).forEach(function (d) {
    if (!window.MutationObserver) return;
    new MutationObserver(function () {
      var f = $(".dr-f", d);
      if (d.classList.contains("solved") && f && f.classList.contains("ok") && !d.dataset.fx) { d.dataset.fx = 1; var b = $(".dr-f", d); if (b) burst(b); }
    }).observe(d, { attributes: true, attributeFilter: ["class"] });
  });
  function burst(el) {
    var r = el.getBoundingClientRect(), wrap = document.createElement("span");
    wrap.style.cssText = "position:fixed;left:" + (r.left + 18) + "px;top:" + (r.top + r.height / 2) + "px;pointer-events:none;z-index:2000";
    for (var i = 0; i < 10; i++) {
      var s = document.createElement("i"), a = i / 10 * 6.283, d = 26 + Math.random() * 14;
      s.style.cssText = "position:absolute;width:6px;height:6px;border-radius:50%;background:" + (i % 2 ? "var(--green)" : "var(--hi)");
      s.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px) scale(.2)", opacity: 0 }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
      wrap.appendChild(s);
    }
    document.body.appendChild(wrap); setTimeout(function () { wrap.remove(); }, 800);
  }
})();
