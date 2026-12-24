// Trade review card on /replay. The scoring lives in engine/review.js; this file only shows it.
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function count(p) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: p, title: "Replay: trade review", event: true }); } catch (e) {} }
  function rText(r) { return r == null ? "" : (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r).toFixed(1) + "R"; }
  function col(n) { return n >= 80 ? "var(--green)" : n >= 50 ? "#b8701a" : "var(--red)"; }
  var WHY = { sl: "Stop hit", tp: "Target hit", market: "You closed it", limit: "Closed by your limit order", stop: "Closed by your stop order", maxDrawdown: "Max drawdown hit", dailyLoss: "Daily loss limit hit", stopOut: "Closed by the broker" };

  // A small picture of one trade: candles, risk in red, reward in green, where you got in and out
  function picture(S, t, px) {
    var W = 360, H = 210, R = 64, c = S.candles, from = Math.max(0, t.entry - 14), to = Math.min(S.i, t.exit + 8), n = to - from + 1, k = Math.max(1, Math.ceil(n / 56)), list = [];
    for (var i = from; i <= to; i += k) {
      var b = { o: c[i].o, h: c[i].h, l: c[i].l, c: c[i].c, a: i, z: Math.min(to, i + k - 1) };
      for (var j = i; j <= b.z; j++) { b.h = Math.max(b.h, c[j].h); b.l = Math.min(b.l, c[j].l); b.c = c[j].c; }
      list.push(b);
    }
    var ps = [t.entryPrice, t.exitPrice].concat(t.stop != null ? [t.stop] : [], t.target != null ? [t.target] : []);
    var hi = Math.max.apply(0, ps.concat(list.map(function (b) { return b.h; }))), lo = Math.min.apply(0, ps.concat(list.map(function (b) { return b.l; }))), pad = (hi - lo) * .06 || 1; hi += pad; lo -= pad;
    var step = (W - R) / list.length, Y = function (p) { return 8 + (hi - p) / (hi - lo) * (H - 16); };
    var X = function (i) { for (var q = 0; q < list.length; q++) if (i <= list[q].z) return (q + .5) * step; return W - R; };
    var x0 = X(t.entry), x1 = Math.max(x0 + 10, X(t.exit)), o = "";
    function box(p, cl) { o += '<rect x="' + x0.toFixed(1) + '" y="' + Math.min(Y(p), Y(t.entryPrice)).toFixed(1) + '" width="' + (x1 - x0).toFixed(1) + '" height="' + Math.abs(Y(p) - Y(t.entryPrice)).toFixed(1) + '" class="' + cl + '"/>'; }
    if (t.stop != null) box(t.stop, "z-r"); if (t.target != null) box(t.target, "z-g");
    list.forEach(function (b, q) {
      var x = (q + .5) * step, up = b.c >= b.o, w = Math.max(1.6, step * .62);
      o += '<g class="' + (up ? "cu" : "cd") + '"><path d="M' + x.toFixed(1) + " " + Y(b.h).toFixed(1) + "V" + Y(b.l).toFixed(1) + '"/><rect x="' + (x - w / 2).toFixed(1) + '" y="' + Y(Math.max(b.o, b.c)).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(1, Math.abs(Y(b.o) - Y(b.c))).toFixed(1) + '"/></g>';
    });
    var labs = [["Entry", t.entryPrice, "l-e"]];
    if (t.stop != null) labs.push(["Stop", t.stop, "l-s"]); if (t.target != null) labs.push(["Target", t.target, "l-t"]);
    if (labs.every(function (l) { return Math.abs(Y(l[1]) - Y(t.exitPrice)) > 7; })) labs.push(["Exit", t.exitPrice, "l-x"]);
    labs.forEach(function (l) { l.y = Y(l[1]); o += '<path class="ln ' + l[2] + '" d="M' + x0.toFixed(1) + " " + l.y.toFixed(1) + "H" + (W - R) + '"/>'; });
    labs.sort(function (a, b) { return a.y - b.y; });
    for (i = 1; i < labs.length; i++) if (labs[i].y - labs[i - 1].y < 14) labs[i].y = labs[i - 1].y + 14;
    var over = labs[labs.length - 1].y - (H - 6); if (over > 0) labs.forEach(function (l) { l.y -= over; });
    labs.forEach(function (l) { o += '<text x="' + (W - R + 6) + '" y="' + (l.y + 4).toFixed(1) + '" class="' + l[2] + '">' + l[0] + "</text>"; });
    o += '<circle class="pt" cx="' + x0.toFixed(1) + '" cy="' + Y(t.entryPrice).toFixed(1) + '" r="4.5"/><circle class="pt out" cx="' + x1.toFixed(1) + '" cy="' + Y(t.exitPrice).toFixed(1) + '" r="4.5"/>';
    return '<svg class="tr-pic" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + (t.dir > 0 ? "Long" : "Short") + " trade from " + px(t.entryPrice) + " to " + px(t.exitPrice) + '">' + o + "</svg>";
  }

  window.BXReplayReview = {
    // o: { session(), px(price), cash(amount), retry(trade), unit() }
    create: function (o) {
      var box = $("trBox"), chip = $("trChip"), pick = null, seen = 0, opened = false, tries = [], last = null;
      function reset() { pick = null; seen = 0; tries = []; last = null; box.hidden = true; chip.hidden = true; }
      function firstTry(t, list) {
        var at = list.indexOf(t), before = at ? list[at - 1].pos : -1, f = tries.filter(function (x) { return x.pos <= t.pos && x.pos > before; });
        return f[f.length - 1];
      }
      function show() {
        var S = o.session(), rv = last, list = rv.trades, t = list[pick], f = firstTry(t, list), lucky = t.net > 0;
        $("trSum").textContent = list.length > 1 ? list.length + " trades · average score " + rv.score : "";
        $("trTabs").hidden = list.length < 2;
        $("trTabs").innerHTML = list.map(function (x, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === pick) + '" aria-label="Trade ' + (i + 1) + ", score " + x.score + '"><span>Trade ' + (i + 1) + '</span><b style="color:' + col(x.score) + '">' + x.score + "</b></button>"; }).join("");
        var res = (t.r == null ? "" : rText(t.r) + ", ") + o.cash(t.net);
        $("trBody").innerHTML =
          '<div class="tr-top"><div class="tr-l">' + BXInk.stamp(t.score, "/ 100", col(t.score), "Score " + t.score + " out of 100") +
            '<div><h3>' + esc(t.label) + '</h3><p>' + esc(t.line) + '</p>' + (t.after ? '<p class="tr-after">' + esc(t.after) + "</p>" : "") +
            '<p class="tr-res"><b class="' + (lucky ? "up" : t.net < 0 ? "dn" : "") + '">' + res + "</b> · " + (WHY[t.why] || "Closed") + "</p>" +
            (f ? '<p class="tr-try">First try: ' + f.score + "/100" + (f.r == null ? "" : ", " + rText(f.r)) + ". This try: " + t.score + "/100" + (t.r == null ? "" : ", " + rText(t.r)) + ".</p>" : "") + "</div></div>" +
            picture(S, t, o.px) + "</div>" +
          '<div class="tr-act"><button type="button" class="tr-go' + (t.tone === "good" ? " quiet" : "") + '" id="trRetry">Try this trade again</button>' + (t.lesson ? '<a href="/learn/' + t.lesson[0] + '">Lesson: ' + esc(t.lesson[1]) + " ›</a>" : "") + "</div>" +
          '<p class="tr-note">' + (t.suggest ? "Goes back to just before you got in, with a " + (+t.suggest.stop.toFixed(1)) + " " + o.unit() + " stop filled in for you to change." : "Goes back to just before you got in.") + (pick < list.length - 1 ? " The trades after it are undone too." : "") + "</p>" +
          '<ul class="px-checks tr-checks">' + t.checks.map(function (c) { return "<li>" + (c.state === "ok" ? '<span class="tr-mid" role="img" aria-label="Could be better">~</span>' : BXInk.tick(c.state === "good")) + "<div><b>" + esc(c.title) + "</b><p>" + esc(c.text) + "</p></div></li>"; }).join("") + "</ul>";
        $("trRetry").onclick = function () {
          var keep = f || { score: t.score, r: t.r };
          count("replay-retry");
          if (!o.retry(t)) { this.textContent = "Too far back to rewind"; this.disabled = true; return; }
          var at = o.session().log.length;
          tries = tries.filter(function (x) { return x.pos < t.pos && x !== f; }); tries.push({ pos: at, score: keep.score, r: keep.r });
        };
      }
      $("trTabs").onclick = function (e) { var b = e.target.closest("button"); if (b) { pick = +b.dataset.i; show(); $("trTabs").children[pick].focus(); } };
      chip.onclick = function () { count("replay-review-open"); box.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" }); };
      return {
        reset: reset,
        update: function () {
          var S = o.session(); if (!S) return;
          // Most steps change nothing here, so only redo the work when a trade closes, is undone, or can be judged further
          var n = S.trades.length;
          if (!n) { box.hidden = true; chip.hidden = true; last = null; seen = 0; return; }
          last = BXReview.review(S);
          var list = last.trades;
          if (!list.length) { box.hidden = true; chip.hidden = true; seen = 0; return; }
          var fresh = list.length !== seen;
          if (fresh || pick == null || pick >= list.length) pick = list.length - 1;
          if (fresh && list.length > seen && !opened) { opened = true; count("replay-review"); }
          seen = list.length; box.hidden = false;
          var key = JSON.stringify([pick, seen, list[pick].pos, list[pick].score, !!list[pick].after, Math.min(S.i, list[pick].exit + 8), tries.length]);
          if (key !== box.dataset.key) { box.dataset.key = key; show(); }
          var z = list[list.length - 1];
          chip.hidden = !!S.position();
          chip.innerHTML = "<span>Last trade: <b>" + z.score + "/100</b> " + esc(z.label) + "</span><i>Review ›</i>";
        },
        scoreOf: function (trade) { var g = last && last.trades.filter(function (x) { return x.trades.indexOf(trade) >= 0; })[0]; return g || null; }
      };
    }
  };
})();
