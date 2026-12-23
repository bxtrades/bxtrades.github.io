// Level test: 10 random questions from the level's lesson quizzes, answers shuffled, pass with 8.
// Inlined into each /learn/test-<level> page by _build/course.py (data comes from window.BX_TEST).
(function () {
  var T = window.BX_TEST, box = document.getElementById("tst");
  if (!T || !box) return;
  var KEY = "bxt-tests-v1", N = Math.min(10, T.qs.length), PASS = Math.ceil(N * 0.8);
  var picked = [], i = 0, right = 0, missed = [], hist = [];
  // Keys 1-4 or A-D answer the current question
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return;
    var opts = box.querySelector(".tst-opts"); if (!opts || opts.dataset.done) return;
    var k = "1234".indexOf(e.key); if (k < 0) k = "abcd".indexOf(String(e.key).toLowerCase());
    var b = k >= 0 && opts.querySelectorAll("button")[k]; if (b) { e.preventDefault(); b.click(); }
  });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // Review pile: wrong answers come back on /review, about a day later (shared format with the level tests)
  function bxReviewAdd(it) {
    try {
      var K = "bxt-review-v1", s = JSON.parse(localStorage.getItem(K)) || {}, k = it.l + "|" + it.q, due = Date.now() + 20 * 3600e3;
      if (!s[k]) s[k] = { q: it.q, a: it.a, c: it.c, l: it.l, t: it.t, box: 0, due: due }; else { s[k].box = 0; s[k].due = due; }
      localStorage.setItem(K, JSON.stringify(s));
    } catch (e) {}
  }
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function shuffle(a) { for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }

  function start() {
    var best = store()[T.id], passed = best != null && best >= 80;
    box.innerHTML =
      '<div class="tst-card">' +
      '<div class="tst-top"><span class="tst-num mono" aria-hidden="true">' + (T.n < 10 ? "0" : "") + T.n + "</span>" + (T.glyph || "") + "</div>" +
      '<p class="tst-k">Free course · Level ' + T.n + " test</p>" +
      "<h1>" + esc(T.title) + "</h1>" +
      '<p class="tst-lead">' + N + " questions picked at random from this level's lessons. Get " + PASS + " right to pass. Every try is different.</p>" +
      '<ul class="tst-pills mono"><li>' + N + " questions</li><li>" + PASS + " to pass</li><li>~" + Math.max(3, Math.round(N * 0.4)) + " min</li></ul>" +
      (best != null ? '<p class="tst-best' + (passed ? " ok" : "") + '">' + (passed ? (T.icon ? '<span class="tst-seal">' + T.icon + "</span>" : "") + "Passed · " : "") + "Your best so far: <b>" + best + "%</b></p>" : "") +
      '<button type="button" class="tst-go" id="tst-start">' + (best != null ? "Take it again" : "Start the test") + " →</button>" +
      "</div>" +
      (T.ls && T.ls.length ? '<div class="tst-cover"><p class="tst-k">Questions come from</p><ol>' + T.ls.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol></div>" : "") +
      '<p class="tst-small"><a href="/learn/#' + T.id + '">‹ Back to the Level ' + T.n + " lessons</a></p>";
    document.getElementById("tst-start").addEventListener("click", begin);
  }
  function begin() {
    picked = shuffle(T.qs.slice()).slice(0, N).map(function (q) {
      var order = shuffle(q.a.map(function (_, k) { return k; }));
      return { q: q.q, a: order.map(function (k) { return q.a[k]; }), c: order.indexOf(q.c), l: q.l, t: q.t };
    });
    i = 0; right = 0; missed = []; hist = []; ask();
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "test-start-" + T.id, title: "Level test started", event: true });
  }
  function ask() {
    var q = picked[i];
    box.innerHTML =
      '<div class="tst-seg" aria-hidden="true">' + picked.map(function (_, j) { return '<i class="' + (j < i ? (hist[j] ? "ok" : "bad") : j === i ? "now" : "") + '"></i>'; }).join("") + "</div>" +
      '<p class="tst-k">Question ' + (i + 1) + " of " + N + ' · <span class="tst-score">' + right + " right</span></p>" +
      '<h2 class="tst-q">' + esc(q.q) + "</h2>" +
      '<div class="tst-opts" role="group">' + q.a.map(function (a, k) { return '<button type="button" data-k="' + k + '"><span class="tst-l mono" aria-hidden="true">' + "ABCDEF".charAt(k) + "</span>" + esc(a) + "</button>"; }).join("") + "</div>" +
      '<p class="tst-f" role="status"></p><button type="button" class="tst-go tst-next" hidden>' + (i + 1 < N ? "Next question ›" : "See my score ›") + "</button>";
    var opts = box.querySelector(".tst-opts"), f = box.querySelector(".tst-f"), next = box.querySelector(".tst-next");
    opts.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || opts.dataset.done) return;
      opts.dataset.done = "1";
      var k = +b.dataset.k, ok = k === q.c;
      hist[i] = ok;
      if (ok) right++; else { missed.push(q); bxReviewAdd(q); }
      if (window.BXMastery) BXMastery.mixed(q.l, ok);
      opts.querySelectorAll("button").forEach(function (x, j) { x.disabled = true; if (j === q.c) x.classList.add("ok"); });
      if (!ok) b.classList.add("bad");
      f.innerHTML = ok ? "✓ Right" : "✗ Not quite. It's: <b>" + esc(q.a[q.c]) + '</b> <a href="/learn/' + q.l + '">Lesson ›</a>';
      f.className = "tst-f " + (ok ? "ok" : "bad");
      next.hidden = false; next.focus();
    });
    next.addEventListener("click", function () { i++; i < N ? ask() : finish(); window.scrollTo(0, 0); });
  }
  function finish() {
    var pct = Math.round(100 * right / N), passed = right >= PASS, s = store(), was = s[T.id];
    if (was == null || pct > was) { s[T.id] = pct; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    var firstPass = passed && !(was >= 80);
    if (passed && window.BXFx) setTimeout(BXFx.confetti, 250);
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "test-" + (passed ? "pass" : "fail") + "-" + T.id, title: "Level test " + (passed ? "passed" : "failed"), event: true });
    var lessons = {}; missed.forEach(function (q) { lessons[q.l] = q.t; });
    box.innerHTML =
      '<p class="tst-k">Level ' + T.n + " test · " + esc(T.title) + "</p>" +
      '<div class="tst-res ' + (passed ? "pass" : "fail") + '"><p class="tst-big">' + right + "<span>/" + N + "</span></p>" +
      '<div class="tst-seg tst-seg-end" aria-hidden="true">' + hist.map(function (h) { return '<i class="' + (h ? "ok" : "bad") + '"></i>'; }).join("") + "</div>" +
      "<h2>" + (passed ? (right === N ? "Perfect score! Level " + T.n + " passed." : "Passed! Level " + T.n + " done.") : "Not quite. You need " + PASS + " to pass.") + "</h2>" +
      "<p>" + (passed ? (firstPass ? "+50 XP. " : "") + (T.next ? "On to Level " + T.next.n + ": " + esc(T.next.title) + "." : "That's the whole course. Brilliant work.") : "Have another look at the lessons below, then try again. You'll get different questions.") + "</p></div>" +
      (missed.length ? '<div class="tst-miss"><h3>Worth another look</h3><ul>' + Object.keys(lessons).map(function (id) { return '<li><a href="/learn/' + id + '">' + esc(lessons[id]) + " ›</a></li>"; }).join("") + '</ul><p class="tst-rev">The ' + (missed.length === 1 ? "question you missed is" : missed.length + " questions you missed are") + ' in your <a href="/review">review pile</a>. They\'ll come back tomorrow so they stick.</p></div>' : "") +
      (passed && (function () { var all = store(); return (T.levels || []).every(function (id) { return all[id] >= 80; }); })() ? '<a class="l-test" href="/certificate"><span>Every level passed</span><b>🎓 Get your certificate ›</b><small>Download it with your name on, and share it</small></a>' : "") +
      '<div class="tst-acts">' +
      (passed && T.next ? '<a class="tst-go" href="/learn/' + T.next.first + '">Start Level ' + T.next.n + " ›</a>" : "") +
      (passed ? '<button type="button" class="tst-again tst-badge" id="tst-badge">Share your badge</button>' : "") +
      '<button type="button" class="tst-again" id="tst-again">' + (passed ? "Try for a better score" : "Try again") + "</button>" +
      '<a class="tst-again" href="/learn/">All levels</a></div>';
    var bg = document.getElementById("tst-badge"); if (bg) bg.addEventListener("click", function () { BXBadge({ n: T.n, title: T.title, pct: Math.max(pct, was || 0), ink: T.ink, glyph: T.glyph }); });
    document.getElementById("tst-again").addEventListener("click", begin);
    if (window.BXStreak) BXStreak.celebrate(box.querySelector(".tst-res"));
    if (passed) document.dispatchEvent(new CustomEvent("bxt:xp"));
  }
  start();
})();
