// Real days: plays a real trading day, stops at each question, then carries on. Data comes from _build/realdays.py.
(function () {
  var root = document.getElementById("rd"), src = document.getElementById("rd-data"); if (!root || !src) return;
  var DAYS = JSON.parse(src.textContent), K = "bxt-realdays-v1", done = {}, tabs = document.getElementById("rd-tabs");
  try { done = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches, day, at, shown, picks, timer;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clock(m) { var h = Math.floor(m / 60), n = m % 60; return (h % 12 || 12) + (n ? ":" + (n < 10 ? "0" : "") + n : "") + (h < 12 ? "am" : "pm"); }
  function both(m) { return clock(m + 300) + " UK / " + clock(m) + " New York"; }
  function num(n) { return Math.round(n).toLocaleString("en-US"); }
  function idx(m) { return day.b.findIndex(function (b) { return b[0] === m; }); }

  function draw() {
    var W = innerWidth < 700 ? 420 : 900, H = innerWidth < 700 ? 400 : 520, R = 58, T = 18, Bt = 30, n = 96, bw = (W - R - 6) / n, v = day.b.slice(0, shown);
    var hi = Math.max.apply(0, v.map(function (b) { return b[2]; })), lo = Math.min.apply(0, v.map(function (b) { return b[3]; })), sp = Math.max(hi - lo, 60);
    var ls = day.lines.filter(function (l) { return l[0] < hi + sp * .35 && l[0] > lo - sp * .35; });
    ls.forEach(function (l) { hi = Math.max(hi, l[0]); lo = Math.min(lo, l[0]); }); sp = hi - lo; hi += sp * .07; lo -= sp * .07;
    var y = function (p) { return T + (hi - p) / (hi - lo) * (H - T - Bt); }, x = function (i) { return 6 + (i + .5) * bw; }, s = "";
    var step = [10, 20, 25, 50, 100, 200, 250, 500].filter(function (q) { return (hi - lo) / q <= 7; })[0] || 500;
    for (var p = Math.ceil(lo / step) * step; p < hi; p += step) s += '<path class="gr" d="M0 ' + y(p) + "H" + (W - R) + '"/><text class="ax" x="' + (W - R + 7) + '" y="' + (y(p) + 4) + '">' + num(p) + "</text>";
    [480, 570, 660, 750, 840, 930].forEach(function (m) { var i = idx(m); s += '<text class="ax" x="' + Math.max(2, x(i) - 18) + '" y="' + (H - 8) + '">' + clock(m + 300) + "</text>"; });
    var o = idx(570); if (shown > o) s += '<path class="op" d="M' + (x(o) - bw / 2) + " " + T + "V" + (H - Bt) + '"/><text class="nt" x="' + (x(o) + 3) + '" y="' + (T + 8) + '">US open</text>';
    if (day.news) { var k = idx(day.news[0]); if (shown >= k) s += '<path class="nw" d="M' + (x(k) - bw / 2) + " " + T + "V" + (H - Bt) + '"/><text class="nt b" x="' + (k > 60 ? x(k) - 5 : x(k) + 4) + '"' + (k > 60 ? ' text-anchor="end"' : "") + ' y="' + (T + 24) + '">' + esc(day.news[1]) + "</text>"; }
    ls.forEach(function (l) { s += '<path class="lv ' + l[2] + '" d="M0 ' + y(l[0]) + "H" + (W - R) + '"/><text class="lt ' + l[2] + '" x="' + (W - R - 6) + '" y="' + (y(l[0]) - 6) + '" text-anchor="end">' + l[1] + " " + num(l[0]) + "</text>"; });
    v.forEach(function (b, i) { var up = b[4] >= b[1], t = y(Math.max(b[1], b[4])), h = Math.max(1.5, Math.abs(y(b[1]) - y(b[4]))); s += '<g class="' + (up ? "u" : "d") + '"><path d="M' + x(i) + " " + y(b[2]) + "V" + y(b[3]) + '"/><rect x="' + (x(i) - bw * .36) + '" y="' + t + '" width="' + bw * .72 + '" height="' + h + '"/></g>'; });
    var c = v[v.length - 1]; s += '<rect class="tag ' + (c[4] >= c[1] ? "u" : "d") + '" x="' + (W - R + 2) + '" y="' + (y(c[4]) - 11) + '" width="' + (R - 4) + '" height="22" rx="5"/><text class="tg" x="' + (W - R + 7) + '" y="' + (y(c[4]) + 4.5) + '">' + num(c[4]) + "</text>";
    root.querySelector(".rd-ch").innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Nasdaq candles up to ' + both(c[0] + 5) + ", price " + num(c[4]) + '">' + s + "</svg>";
    root.querySelector(".rd-t").textContent = both(c[0] + 5);
  }
  function play(to, then) {
    clearInterval(timer); if (calm) { shown = to; draw(); then(); return; }
    var ms = Math.max(45, Math.min(130, 5200 / Math.max(1, to - shown)));
    side('<p class="rd-play">Playing the day...</p><button type="button" class="rd-b2" data-skip>Skip ahead</button>');
    timer = setInterval(function () { shown++; draw(); if (shown >= to) { clearInterval(timer); then(); } }, ms);
    root.querySelector("[data-skip]").addEventListener("click", function () { clearInterval(timer); shown = to; draw(); then(); });
  }
  function side(h) { root.querySelector(".rd-q").innerHTML = '<ol class="rd-dots" aria-label="Questions">' + day.stops.map(function (s, i) { return '<li class="' + (picks[i] == null ? (i === at ? "now" : "") : picks[i] === s.best ? "ok" : "no") + '">' + (i + 1) + "</li>"; }).join("") + "</ol>" + h; }
  function ask() {
    var s = day.stops[at];
    side("<h2>" + esc(s.q) + '</h2><div class="rd-a">' + s.a.map(function (a, i) { return '<button type="button" data-a="' + i + '">' + esc(a) + "</button>"; }).join("") + "</div>");
    root.querySelectorAll("[data-a]").forEach(function (b) { b.addEventListener("click", function () { answer(+b.dataset.a); }); });
  }
  function answer(i) {
    var s = day.stops[at], ok = i === s.best; picks[at] = i;
    side("<h2>" + esc(s.q) + '</h2><div class="rd-a done">' + s.a.map(function (a, k) { return '<p class="' + (k === s.best ? "best" : k === i ? "you" : "") + '">' + esc(a) + "</p>"; }).join("") + '</div><div class="rd-w" role="status"><b>' + (ok ? "That's how I see it too" : "I see it differently") + "</b><p>" + esc(s.why) + '</p></div><button type="button" class="rd-go">See what happened</button>');
    var g = root.querySelector(".rd-go"); g.focus({ preventScroll: true });
    if (innerWidth < 900) root.querySelector(".rd-w").scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    g.addEventListener("click", function () { at++; if (innerWidth < 900) root.querySelector(".rd-ch").scrollIntoView({ block: "start" }); play(at < day.stops.length ? idx(day.stops[at].at) + 1 : 96, at < day.stops.length ? ask : end); });
  }
  function end() {
    var ok = picks.filter(function (p, i) { return p === day.stops[i].best; }).length, i = DAYS.indexOf(day), nx = DAYS[i + 1];
    done[day.id] = Math.max(done[day.id] || 0, ok); try { localStorage.setItem(K, JSON.stringify(done)); } catch (e) {} drawTabs();
    side('<h2>How it ended</h2><p>' + esc(day.end) + '</p><h3>What this day teaches</h3><ul>' + day.learn.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul><p class=\"rd-s\">You picked " + ok + " of 3 the way I would.</p>" +
      (nx ? '<button type="button" class="rd-go">Next: ' + esc(nx.tab.charAt(0).toLowerCase() + nx.tab.slice(1)) + "</button>" : '<a class="rd-go" href="/replay">Now try a new day in the replay simulator</a>') + '<button type="button" class="rd-b2" data-again>Play this day again</button><p class="rd-l">Learn more: ' + day.go.map(function (g) { return '<a href="' + g[0] + '">' + esc(g[1]) + "</a>"; }).join(", ") + "</p>");
    if (nx) root.querySelector(".rd-go").addEventListener("click", function () { open(nx.id); scrollTo({ top: 0 }); });
    root.querySelector("[data-again]").addEventListener("click", function () { open(day.id); });
  }
  function drawTabs() {
    tabs.innerHTML = DAYS.map(function (d) { var on = day && d.id === day.id; return '<button type="button" role="tab" class="dk-tab" data-d="' + d.id + '" aria-selected="' + on + '">' + esc(d.tab) + (done[d.id] != null ? '<span class="rd-tick" aria-label="finished">\u2713</span>' : "") + "</button>"; }).join("");
  }
  function open(id) {
    clearInterval(timer); day = DAYS.filter(function (d) { return d.id === id; })[0] || DAYS[0]; at = 0; picks = [];
    try { history.replaceState(null, "", "#" + day.id); } catch (e) {}
    drawTabs(); shown = Math.min(idx(day.stops[0].at) + 1, 16);
    root.innerHTML = '<section class="rd-card"><header><div><h2>' + esc(day.date) + "</h2><p>" + esc(day.kick) + '</p></div><p class="rd-t"></p></header><div class="rd-ch"></div></section><section class="rd-q" aria-live="polite"></section>';
    draw(); side('<h2>Ready?</h2><p>The chart will play from here and stop three times. There are no points to win. Pick what you\'d honestly do.</p><button type="button" class="rd-go">Play the day</button>');
    root.querySelector(".rd-go").addEventListener("click", function () { play(idx(day.stops[0].at) + 1, ask); });
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest("[data-d]"); if (b) open(b.dataset.d); });
  var rz; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(draw, 120); });
  open(location.hash.slice(1));
})();
