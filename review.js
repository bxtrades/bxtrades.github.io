// Review my mistakes: questions you got wrong in lesson quizzes and level tests come back here.
// Simple spaced review: right -> back in 1, then 3, then 7 days, then it's mastered and leaves the pile. Wrong -> back tomorrow.
(function () {
  var box = document.getElementById("rv");
  if (!box) return;
  var K = "bxt-review-v1", DAYS = [1, 3, 7], SESSION = 5;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} }
  function items(s) { return Object.keys(s).filter(function (k) { return k.charAt(0) !== "_"; }); }
  function shuffle(a) { for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  function when(ms) {
    var d = Math.round((ms - Date.now()) / 864e5);
    return d <= 0 ? "later today" : d === 1 ? "tomorrow" : "in " + d + " days";
  }
  var queue = [], i = 0, right = 0, mastered = 0;

  function home() {
    var s = load(), all = items(s), now = Date.now();
    var due = all.filter(function (k) { return s[k].due <= now; });
    var mastAll = s._m || 0;
    var html = '<p class="tst-k">Free course · review</p><h1>Review my mistakes</h1>';
    if (!all.length) {
      html += '<p class="tst-lead">' + (mastAll ? "Your pile is empty. You've mastered " + mastAll + " question" + (mastAll === 1 ? "" : "s") + ". Nice work." :
        "Nothing here yet. Any question you get wrong in a lesson quiz or a level test lands here, then comes back a day later so it sticks.") + "</p>" +
        '<a class="tst-go" href="/learn/">Go to the course ›</a>';
    } else {
      var next = all.map(function (k) { return s[k].due; }).sort(function (a, b) { return a - b; })[0];
      html += '<p class="tst-lead">' + all.length + " question" + (all.length === 1 ? "" : "s") + " in your pile. Get one right three times, a few days apart, and it's mastered." + "</p>" +
        '<div class="rv-stats"><span><b>' + due.length + "</b> ready now</span><span><b>" + all.length + "</b> in the pile</span><span><b>" + mastAll + "</b> mastered</span></div>" +
        (due.length ? '<button type="button" class="tst-go" id="rv-go">Review ' + Math.min(SESSION, due.length) + " now</button>" :
          '<p class="tst-best">Next one is ready ' + when(next) + '.</p><button type="button" class="tst-again" id="rv-any">Review some anyway</button>');
    }
    html += '<p class="tst-small"><a href="/learn/">‹ Back to the course</a></p>';
    box.innerHTML = html;
    var go = document.getElementById("rv-go"), any = document.getElementById("rv-any");
    if (go) go.addEventListener("click", function () { begin(false); });
    if (any) any.addEventListener("click", function () { begin(true); });
  }
  function begin(anyway) {
    var s = load(), now = Date.now();
    var keys = items(s).filter(function (k) { return anyway || s[k].due <= now; }).sort(function (a, b) { return s[a].due - s[b].due; });
    queue = shuffle(keys.slice(0, SESSION)); i = 0; right = 0; mastered = 0;
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "review-start", title: "Review started", event: true });
    ask();
  }
  function ask() {
    var s = load(), it = s[queue[i]];
    if (!it) { i++; return i < queue.length ? ask() : done(); }
    var order = shuffle(it.a.map(function (_, k) { return k; })), c = order.indexOf(it.c);
    box.innerHTML =
      '<div class="tst-bar" aria-hidden="true"><i style="width:' + (100 * i / queue.length) + '%"></i></div>' +
      '<p class="tst-k">' + (i + 1) + " of " + queue.length + " · from " + esc(it.t || "a lesson") + "</p>" +
      '<h2 class="tst-q">' + esc(it.q) + "</h2>" +
      '<div class="tst-opts" role="group">' + order.map(function (k, j) { return '<button type="button" data-k="' + j + '">' + esc(it.a[k]) + "</button>"; }).join("") + "</div>" +
      '<p class="tst-f" role="status"></p><button type="button" class="tst-go tst-next" hidden>' + (i + 1 < queue.length ? "Next ›" : "Finish ›") + "</button>";
    var opts = box.querySelector(".tst-opts"), f = box.querySelector(".tst-f"), next = box.querySelector(".tst-next");
    opts.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || opts.dataset.done) return;
      opts.dataset.done = "1";
      var ok = +b.dataset.k === c, s2 = load(), x = s2[queue[i]];
      opts.querySelectorAll("button").forEach(function (y, j) { y.disabled = true; if (j === c) y.classList.add("ok"); });
      if (!ok) b.classList.add("bad");
      if (window.BXMastery && it.l) BXMastery.mixed(it.l, ok);
      if (x) {
        if (ok) {
          right++; x.box++;
          if (x.box >= DAYS.length) { delete s2[queue[i]]; s2._m = (s2._m || 0) + 1; mastered++; f.innerHTML = "✓ Right. Mastered, it's left your pile."; }
          else { x.due = Date.now() + DAYS[x.box - 1] * 864e5 - 4 * 3600e3; f.innerHTML = "✓ Right. Back " + (DAYS[x.box - 1] === 1 ? "tomorrow" : "in " + DAYS[x.box - 1] + " days") + " to make sure."; }
        } else {
          x.box = 0; x.due = Date.now() + 20 * 3600e3;
          f.innerHTML = "✗ It's: <b>" + esc(it.a[it.c]) + '</b>. Back tomorrow. <a href="/learn/' + esc(it.l) + '">Lesson ›</a>';
        }
        if (it.e) f.innerHTML += '<span class="qz-e">' + esc(it.e) + "</span>";
        save(s2);
      }
      f.className = "tst-f " + (ok ? "ok" : "bad");
      next.hidden = false; next.focus();
    });
    next.addEventListener("click", function () { i++; i < queue.length ? ask() : done(); window.scrollTo(0, 0); });
  }
  function done() {
    var s = load(), left = items(s).length;
    box.innerHTML = '<p class="tst-k">Review done</p><div class="tst-res pass"><p class="tst-big">' + right + "<span>/" + queue.length + "</span></p>" +
      "<h2>" + (right === queue.length ? "All right. Nice." : "Good practice.") + "</h2><p>" +
      (mastered ? mastered + " mastered and gone from your pile. " : "") + (left ? left + " left in your pile. They come back when they're due." : "Your pile is empty.") + "</p></div>" +
      '<div class="tst-acts"><a class="tst-go" href="/learn/">Back to the course</a><button type="button" class="tst-again" id="rv-home">Review page</button></div>';
    document.getElementById("rv-home").addEventListener("click", home);
    if (window.BXStreak && queue.length) BXStreak.celebrate(box.querySelector(".tst-res"));
    document.dispatchEvent(new CustomEvent("bxt:xp"));
  }
  home();
})();
