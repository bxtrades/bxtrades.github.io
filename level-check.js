// Find your level (/learn/find-your-level): questions get harder level by level and stop where the gaps start.
// One right answer passes a level. A wrong one gets a second question from the same level; miss that too and that's your level.
// Two levels that needed a second go also stop the check, at the first of them, so lucky guesses don't carry people too far.
// The questions live in _build/level_check.json. Result saved as bxt-find-level-v1 {id, n, at}.
(function () {
  var KEY = "bxt-find-level-v1";
  function saved() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }

  // ----- on the course page: point the start button and the right notebook at the result -----
  var hub = document.getElementById("fl-hub");
  if (hub) {
    var s = saved(), tile = s && document.getElementById("lt-" + s.id); if (!tile) return;
    s.n = +tile.querySelector(".lt-k").textContent.replace(/\D/g, "") || s.n; // levels can be renumbered later
    var name = tile.querySelector("b").textContent, first = document.querySelector("#lv-" + s.id + " .ls li[data-id]"), any = document.querySelector(".ls li.ok"), go = document.getElementById("c-go"), tag = tile.querySelector("[data-lt-tag]");
    hub.innerHTML = 'Your level check said <a href="#' + s.id + '">Level ' + s.n + ": " + name + '</a>. <a class="fl-again" href="/learn/find-your-level">Take it again</a>';
    hub.querySelector("a").addEventListener("click", function (e) { e.preventDefault(); tile.click(); });
    if (!any && first && go) { go.textContent = "Start at Level " + s.n + " →"; go.href = "/learn/" + first.dataset.id; }
    if (tag && !tag.textContent && !any) { tag.textContent = "Your level"; tile.classList.add("here"); }
    return;
  }

  var root = document.getElementById("fl"); if (!root) return;
  var D = JSON.parse(document.getElementById("fl-data").textContent), Q = D.q, LV = D.lv, at = 0, second = false, shaky = [], log = [], asked = 0, locked = false;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function level(id) { for (var i = 0; i < LV.length; i++) if (LV[i].id === id) return LV[i]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function count(p) { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: p, title: "Level check", event: true }); }

  // Little ink candles: [open, high, low, close]
  var CH = {
    up: { c: [[20, 34, 16, 31], [31, 42, 28, 39], [39, 41, 29, 32], [32, 50, 30, 47], [47, 60, 44, 57], [57, 59, 45, 48], [48, 66, 46, 63], [63, 76, 60, 73], [73, 75, 61, 65], [65, 84, 63, 81], [81, 94, 78, 90]] },
    fake: { line: 70, c: [[30, 46, 26, 43], [43, 60, 40, 57], [57, 69, 54, 60], [60, 63, 45, 48], [48, 58, 44, 55], [55, 69, 52, 66], [66, 86, 63, 64], [64, 66, 46, 49], [49, 53, 36, 39], [39, 42, 24, 28]] },
    fvg: { gap: [2, 4, 40, 62], c: [[24, 32, 20, 28], [28, 34, 24, 26], [26, 40, 23, 36], [36, 78, 34, 74], [74, 88, 62, 84], [84, 92, 78, 88]] },
    retest: { line: 52, c: [[30, 44, 26, 40], [40, 51, 36, 46], [46, 48, 32, 35], [35, 51, 33, 48], [48, 72, 46, 69], [69, 84, 66, 80], [80, 82, 66, 69], [69, 71, 54, 57]], dot: 7 }
  };
  function chart(k) {
    var d = CH[k], n = d.c.length, W = 420, H = 210, st = (W - 60) / n, Y = function (v) { return 12 + (100 - v) / 100 * (H - 24); }, X = function (i) { return 36 + st * i + st / 2; }, w = Math.min(26, st * .58), o = "", I = BXInk.wob;
    if (d.gap) o += '<rect x="' + (X(d.gap[0]) - w / 2) + '" y="' + Y(d.gap[3]) + '" width="' + (X(d.gap[1]) - X(d.gap[0]) + w) + '" height="' + (Y(d.gap[2]) - Y(d.gap[3])) + '" fill="var(--hi)" opacity=".6"/>';
    if (d.line) o += '<path d="' + I([[14, Y(d.line)], [W - 14, Y(d.line)]]) + '" class="fl-line"/>';
    d.c.forEach(function (c, i) {
      var x = X(i), up = c[3] >= c[0], t = Y(Math.max(c[0], c[3])), b = Math.max(t + 3, Y(Math.min(c[0], c[3]))), R = [[x - w / 2, t], [x + w / 2, t], [x + w / 2, b], [x - w / 2, b]];
      o += '<path d="' + I(R, true, .7) + '" transform="translate(3 3)" fill="var(--' + (up ? "green" : "red") + ')"/><path class="fl-ink" d="' + I(R, true, .7) + I([[x, Y(c[1])], [x, t]], false, .7) + I([[x, b], [x, Y(c[2])]], false, .7) + '"/>';
    });
    if (d.dot != null) o += '<path class="fl-arrow" d="' + I([[X(d.dot) + 8, Y(24)], [X(d.dot) + 1, Y(47)]]) + I([[X(d.dot) - 9, Y(38)], [X(d.dot) + 1, Y(47)], [X(d.dot) + 13, Y(39)]]) + '"/>';
    return '<svg class="fl-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + { up: "Candles climbing, with each high and low above the last", fake: "Price pokes above a line, closes back below it and falls", fvg: "One big candle shoots up, with a shaded space between the wicks either side of it", retest: "Price breaks above a line, rises, then falls back to the line" }[k] + '">' + o + "</svg>";
  }
  // A staircase with a step per level, filled up to your level
  function stairs(n) {
    var T = LV.length, sw = 336 / LV.length, sh = 9, x0 = 12, y0 = 178, o = "", pts = [[x0, y0]], fill = [[x0, y0]];
    for (var i = 0; i < T; i++) { var x = x0 + i * sw, y = y0 - (i + 1) * sh; pts.push([x, y], [x + sw, y]); if (i < n) fill.push([x, y], [x + sw, y]); }
    fill.push([x0 + n * sw, y0]); pts.push([x0 + T * sw, y0]);
    var fx = x0 + (n - .5) * sw, fy = y0 - n * sh;
    o += '<path d="' + BXInk.wob(fill, true, .8) + '" transform="translate(4 4)" fill="var(--c)"/><path class="fl-ink" d="' + BXInk.wob(pts, true, .8) + '"/>';
    o += '<path d="' + BXInk.wob([[fx, fy - 46], [fx + 32, fy - 37], [fx, fy - 26]], true, .8) + '" fill="var(--hi)" class="fl-ink"/><path class="fl-ink" d="' + BXInk.wob([[fx, fy], [fx, fy - 46]], false, .8) + '"/>';
    return '<svg class="px-art fl-stairs" viewBox="0 -26 366 216" role="img" aria-label="Step ' + n + " of " + T + '">' + o + "</svg>";
  }

  function ask() {
    var g = Q[at], q = g.q[second ? 1 : 0], lv = level(g.lv); locked = false;
    root.innerHTML = '<div class="fl-top"><span>Question ' + (asked + 1) + '</span><div class="fl-bar" role="progressbar" aria-label="How far you\'ve got" aria-valuemin="0" aria-valuemax="' + Q.length + '" aria-valuenow="' + at + '">' + Q.map(function (_, i) { return '<i class="' + (i < at ? "on" : i === at ? "now" : "") + '"></i>'; }).join("") + "</div></div>" +
      (second ? '<p class="fl-second">One more on the same topic, to be sure.</p>' : "") +
      '<h2 class="fl-q" tabindex="-1">' + esc(q.q) + "</h2>" + (q.chart ? chart(q.chart) : "") +
      '<div class="fl-as">' + mix(q.a.map(function (t, i) { return [t, i]; })).map(function (x, i) { return '<button type="button" data-i="' + x[1] + '"><span>' + "ABCD"[i] + "</span>" + esc(x[0]).replace(/^-/, "−") + "</button>"; }).join("") + "</div>" +
      '<button type="button" class="fl-ns" data-i="-1">I\'m not sure</button><div class="fl-fb" role="status"></div>';
    root.dataset.lv = lv.n; if (asked) root.querySelector(".fl-q").focus({ preventScroll: true });
    var top = root.getBoundingClientRect().top; if (asked && top < 60) window.scrollTo({ top: window.pageYOffset + top - 100, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function answer(i) {
    if (locked) return; locked = true;
    var g = Q[at], q = g.q[second ? 1 : 0], ok = i === 0; asked++; log.push({ lv: g.lv, l: q.l, ok: ok });
    root.querySelectorAll(".fl-as button").forEach(function (b) { var k = +b.dataset.i; b.disabled = true; if (k === 0) b.classList.add("right"); else if (k === i) b.classList.add("wrong"); });
    root.querySelector(".fl-ns").hidden = true;
    var end = null;
    if (ok) { if (second) { shaky.push(g.lv); if (shaky.length > 1) end = shaky[0]; } at++; second = false; if (!end && at === Q.length) end = shaky[0] || "all"; }
    else if (second) end = at === 0 ? LV[0].id : shaky[0] || g.lv; else second = true;
    root.querySelector(".fl-fb").innerHTML = "<p><b>" + (ok ? "Right." : i < 0 ? "No problem." : "Not quite.") + "</b> " + esc(q.w) + '</p><button type="button" class="btn primary" id="fl-next">' + (end ? "See my level →" : "Next →") + "</button>";
    var nx = document.getElementById("fl-next"); nx.addEventListener("click", function () { if (end) result(end); else ask(); }); nx.focus({ preventScroll: true });
    var r = nx.getBoundingClientRect(); if (r.bottom > innerHeight - 80) window.scrollBy({ top: r.bottom - innerHeight + 110, behavior: "smooth" });
  }
  function result(id) {
    var all = id === "all", lv = all ? level("build-a-strategy") : level(id), miss = [], seen = {}, ok = [];
    log.forEach(function (x) { if (!x.ok && !seen[x.l]) { seen[x.l] = 1; miss.push(x.l); } });
    Q.forEach(function (g) { if ((all || level(g.lv).n < lv.n) && shaky.indexOf(g.lv) < 0 && log.some(function (x) { return x.lv === g.lv && x.ok; })) ok.push(level(g.lv).t); });
    try { localStorage.setItem(KEY, JSON.stringify({ id: lv.id, n: lv.n, at: Date.now() })); } catch (e) {}
    count("level-check-" + lv.n);
    var skip = LV.filter(function (l) { return l.n < lv.n && l.n !== 5 && !Q.some(function (g) { return g.lv === l.id; }) && l.n > 1; });
    root.className = "px px-hero fl-res"; root.style.setProperty("--c", lv.c);
    root.innerHTML = '<div class="px-lead">' + stairs(lv.n) + '<div><h2 tabindex="-1">' + (all ? "You know your stuff" : lv.n === 1 ? "Start at the beginning" : "Your level") + '</h2><p class="px-big"><span>Level ' + lv.n + '</span></p><p class="fl-name">' + esc(lv.t) + '</p><p class="px-sub">' + esc(all ? "You got through every topic. Now build your own strategy and find out if it works." : lv.b) + "</p></div></div>" +
      '<p class="fl-go"><a class="btn primary" href="/learn/' + lv.f + '">Start Level ' + lv.n + ' →</a><a class="btn" href="/learn/#' + lv.id + '">See its lessons</a></p>' +
      '<div class="px-top"><div>' + (ok.length ? "<h4>You already know</h4><ul class=\"fl-ok\">" + ok.map(function (t) { return "<li>" + BXInk.tick(true) + "<span>" + esc(t) + "</span></li>"; }).join("") + "</ul>" : "<h4>Good to know</h4><p>Everyone starts here. These lessons take about 5 minutes each, so you'll move up quickly.</p>") + "</div>" +
      "<div>" + (miss.length ? "<h4>" + (lv.n === 1 ? "Coming up in Level 2" : "Lessons to read first") + "</h4><ul class=\"fl-miss\">" + miss.slice(0, 5).map(function (l) { return '<li><a href="/learn/' + l + '">' + esc(D.t[l]) + " →</a></li>"; }).join("") + "</ul>" : "<h4>What next</h4><ul class=\"fl-miss\"><li><a href=\"/certificate\">Take the level tests →</a></li><li><a href=\"/backtester\">Test a strategy →</a></li></ul>") + "</div></div>" +
      (lv.n > 5 ? '<p class="px-note">Whatever your level, read <a href="/learn/#stay-safe">Level 5: Stay safe</a>. It covers scams and hidden costs, which catch experienced traders too.' + (skip.length ? " This check also didn't cover " + skip.map(function (l) { return '<a href="/learn/#' + l.id + '">' + esc(l.t) + "</a>"; }).join(", ").replace(/, (?=[^,]*$)/, " or ") + "." : "") + "</p>" : "") +
      '<p class="fl-foot">This is a quick guide, not an exam. <button type="button" id="fl-redo">Take it again</button></p>';
    document.getElementById("fl-redo").addEventListener("click", function () { at = 0; second = false; shaky = []; log = []; asked = 0; root.className = "fl"; root.style.removeProperty("--c"); ask(); });
    root.querySelector("h2").focus({ preventScroll: true }); window.scrollTo({ top: window.pageYOffset + root.getBoundingClientRect().top - 100, behavior: "auto" });
  }
  root.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) answer(+b.dataset.i); });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) return;
    var i = "abcd".indexOf(e.key.toLowerCase()); if (i < 0 || e.key.length > 1) i = "1234".indexOf(e.key); if (i >= 0 && e.key.length === 1 && !locked) { var b = root.querySelectorAll(".fl-as button")[i]; if (b) b.click(); }
  });
  document.getElementById("fl-start").addEventListener("click", function () { document.getElementById("fl-intro").remove(); root.hidden = false; ask(); root.querySelector(".fl-q").focus({ preventScroll: true }); count("level-check-start"); });
})();
