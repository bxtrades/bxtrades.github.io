// The "try it" question at the top of /links. A made-up chart: tap where the stop goes, watch what happens, get the reason.
(function () {
  var box = document.getElementById("lq-c"), opts = document.getElementById("lq-o"), out = document.getElementById("lq-r");
  if (!box) return;
  // [open, high, low, close]. The first 15 are on screen; the rest play after a tap.
  var C = [[111, 112, 109.6, 110], [110, 110.6, 107.4, 107.8], [107.8, 109, 106.8, 108.6], [108.6, 108.9, 104.8, 105.2], [105.2, 105.8, 101.4, 101.9], [101.9, 103.6, 100, 103.2], [103.2, 106, 102.8, 105.6], [105.6, 107.2, 104.9, 106.7], [106.7, 107, 104, 104.4], [104.4, 105, 101.6, 102], [102, 102.8, 100.2, 102.5], [102.5, 104.6, 102.1, 104.2],
    [104.2, 104.5, 101.2, 101.6], [101.6, 102.6, 100.7, 102.3], [102.3, 105.7, 102.1, 104.9], [104.9, 107.6, 104.4, 107.2], [107.2, 108.2, 106, 106.6], [106.6, 110.4, 106.3, 110], [110, 111.8, 109.2, 111.4], [111.4, 114.2, 110.8, 113.8]];
  var SHOW = 12, BUY = 104.2, STOP = { a: 102.9, b: 99.2, c: 95 }, W = 360, H = 172, R = 34, hi = 114.6, lo = 93.6, step = (W - R) / C.length;
  var WHY = {
    a: "<b>Not this one.</b> A normal wobble hit your stop, then price went up without you. You were right and still lost.",
    b: "<b>Yes, B.</b> Buyers stepped in at those lows twice. If price breaks below them, your idea is wrong, so that's where you get out.",
    c: "<b>It survives, but it's not B.</b> You'd risk nearly twice as much as you need to for the same win. Just under the lows does the job."
  };
  // The button after the answer: opens the lesson at its video, which shows this same mistake
  var GO = { a: "See why A got hit", b: "See why B works", c: "See why B is better" };
  function y(p) { return (8 + (hi - p) / (hi - lo) * (H - 16)).toFixed(1); }
  function count(p) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: p, title: "Links: question", event: true }); } catch (e) {} }
  function draw(n, pick, done) {
    var o = "", i, x, c, up, bx = SHOW * step;
    for (i = 0; i < n; i++) {
      c = C[i]; up = c[3] >= c[0]; x = (i + .5) * step;
      o += '<g class="' + (up ? "cu" : "cd") + (i >= SHOW && i === n - 1 ? " new" : "") + '"><path d="M' + x.toFixed(1) + " " + y(c[1]) + "V" + y(c[2]) + '" stroke-width="1.6"/><rect x="' + (x - step * .32).toFixed(1) + '" y="' + y(Math.max(c[0], c[3])) + '" width="' + (step * .64).toFixed(1) + '" height="' + Math.max(1.5, Math.abs(y(c[0]) - y(c[3]))).toFixed(1) + '" stroke="none"/></g>';
    }
    o += '<path class="ln buy" d="M' + (bx - 6) + " " + y(BUY) + "H" + (W - R) + '"/>' + '<text x="' + (W - R + 5) + '" y="' + (+y(BUY) - 1) + '">Buy</text>';
    Object.keys(STOP).forEach(function (k) {
      var dead = k === "a" && n > SHOW, cl = (pick && k !== pick && !(done && k === "b") ? "dim " : "") + (dead ? "hit " : "");
      o += '<g class="tag ' + cl + '"><path class="ln' + (k === pick ? " pick" : "") + '" d="M' + (bx - 6) + " " + y(STOP[k]) + "H" + (W - R) + '"/><circle cx="' + (W - R + 13) + '" cy="' + y(STOP[k]) + '" r="9.5"/><text x="' + (W - R + 13) + '" y="' + (+y(STOP[k]) + 4.5) + '">' + k.toUpperCase() + "</text></g>";
    });
    box.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Example chart. Price fell, bounced twice from the same low, and you buy a little above it. Stop A is just below your entry, B is just under the two lows, C is far below.' + (done ? " Price then dipped through A, stayed above B, and rose." : "") + '">' + o + "</svg>";
  }
  draw(SHOW);
  opts.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || b.disabled) return;
    var k = b.dataset.k, all = [].slice.call(opts.children), n = SHOW;
    count("links-q-" + k);
    all.forEach(function (x) { x.disabled = true; }); b.classList.add("on");
    function end() {
      draw(C.length, k, true); all[1].classList.add("right");
      out.innerHTML = "<p>" + WHY[k] + '</p><a class="lq-go" href="/learn/stop-loss-placement#watch"><span class="lq-th"><img src="/clips/stop-loss-placement.jpg" alt="" width="1280" height="720"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M9.8 7.6v8.8l7-4.4z"/></svg></span><span><b>' + GO[k] + ' ›</b><small>1 minute video, free</small></span></a>';
      out.querySelector("a").addEventListener("click", function () { count("links-q-lesson"); });
      // On a small phone the answer can land below the screen, so bring it into view
      if (out.getBoundingClientRect().bottom > innerHeight) out.scrollIntoView({ block: "end", behavior: window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
    (function next() { n++; if (n > C.length) return end(); draw(n, k); setTimeout(next, n < SHOW + 4 ? 260 : 170); })();
  });
})();
