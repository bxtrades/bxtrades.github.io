// Free course: progress ticks and the quick-check quizzes.
// Progress is saved per lesson id (not position), so adding lessons later never mixes anything up.
(function () {
  var KEY = "bxt-course-v1";
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY)); return d && d.done ? d : { done: {} }; } catch (e) { return { done: {} }; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var main = document.querySelector("main.course, main.lesson");
  if (!main) return;
  var ids = (main.dataset.ids || "").split(" ").filter(Boolean);

  function paint() {
    var d = load(), done = ids.filter(function (id) { return d.done[id]; });
    // Course page
    document.querySelectorAll(".ls li[data-id]").forEach(function (li) {
      var ok = !!d.done[li.dataset.id];
      li.classList.toggle("ok", ok);
      var sr = li.querySelector(".ls-sr"); if (sr) sr.textContent = ok ? "(done)" : "";
    });
    document.querySelectorAll(".lv").forEach(function (lv) {
      var c = lv.querySelectorAll(".ls li.ok").length, t = lv.querySelectorAll(".ls li").length, el = lv.querySelector("[data-lv-done]");
      if (el) el.textContent = c;
      var tile = document.getElementById("lt-" + lv.dataset.level);
      if (tile) {
        var st = tile.querySelector("[data-lv-state]"), go = tile.querySelector(".lt-go-a");
        if (st) st.textContent = c === t ? "All " + t + " done" : c ? c + " of " + t + " done" : "Not started";
        // one little box per lesson, ticked in the lesson's own place
        lv.querySelectorAll(".ls li").forEach(function (li, i) { var bx = tile.querySelectorAll(".lt-x i")[i]; if (bx) bx.className = li.classList.contains("ok") ? "on" : ""; });
        if (go) go.textContent = c === t ? "Look back" : c ? "Carry on" : "Open";
        tile.classList.toggle("some", c > 0 && c < t);
        tile.style.setProperty("--p", c / t);
        tile.classList.toggle("done", c === t);
      }
    });
    // Course page: how far along each shelf is
    document.querySelectorAll("[data-shf]").forEach(function (p) {
      var bx = p.closest(".shf").querySelectorAll(".lt-x i"), on = p.closest(".shf").querySelectorAll(".lt-x i.on").length;
      p.textContent = on === bx.length ? "Stage complete" : on + " of " + bx.length + " lessons";
      // the matching stage card at the top fills up too
      var sc = document.querySelector('.stg-c[data-stage="' + p.closest(".shf").dataset.stage + '"]');
      if (sc) { sc.style.setProperty("--p", on / bx.length); sc.classList.toggle("done", on === bx.length); sc.querySelector("[data-stg]").textContent = on === bx.length ? "Done ✓" : on ? on + " of " + bx.length + " done" : ""; }
    });
    // Course page: each level's own Start / Carry on button
    document.querySelectorAll("[data-lv-go]").forEach(function (b) {
      var lv = b.closest(".lv"), rows = Array.prototype.slice.call(lv.querySelectorAll(".ls li[data-id]"));
      var todo = rows.filter(function (r) { return !d.done[r.dataset.id]; });
      if (!rows.length) return;
      if (!todo.length) { b.textContent = "Level done ✓ Review lesson 1 →"; b.href = "/learn/" + rows[0].dataset.id; b.classList.remove("primary"); }
      else if (todo.length === rows.length) { b.textContent = "Start with lesson " + parseInt(rows[0].querySelector(".ls-n").textContent, 10) + " →"; b.href = "/learn/" + rows[0].dataset.id; }
      else { b.textContent = "Carry on: " + todo[0].dataset.title + " →"; b.href = "/learn/" + todo[0].dataset.id; }
    });
    // Course page: the progress ring, "Up next" on the next lesson and a tag on each level tile
    var nx = ids.filter(function (id) { return !d.done[id]; })[0];
    document.querySelectorAll(".ls li[data-id]").forEach(function (li) { li.classList.toggle("next", li.dataset.id === nx); });
    var ring = document.querySelector(".c-ring-fg");
    if (ring) {
      var C = parseFloat(ring.getAttribute("stroke-dasharray")) || 326.7, pct = ids.length ? done.length / ids.length : 0;
      ring.style.strokeDashoffset = (C * (1 - pct)).toFixed(1);
      var pn = document.querySelector("[data-pct]"); if (pn) pn.textContent = Math.round(pct * 100);
    }
    var curLv = nx && document.querySelector('.ls li[data-id="' + nx + '"]');
    curLv = curLv ? curLv.closest(".lv").dataset.level : null;
    document.querySelectorAll(".lt").forEach(function (t) {
      var tag = t.querySelector("[data-lt-tag]"); if (!tag) return;
      var full = t.classList.contains("done"), here = t.dataset.level === curLv && done.length > 0;
      tag.textContent = full ? "Done" : here ? "You're here" : "";
      t.classList.toggle("here", here && !full);
    });
    var bar = document.querySelector(".cprog-bar");
    if (bar) {
      bar.querySelector("i").style.width = (100 * done.length / ids.length) + "%";
      bar.setAttribute("aria-valuenow", done.length);
      document.querySelector("[data-done]").textContent = done.length;
      var go = document.getElementById("c-go"), next = ids.filter(function (id) { return !d.done[id]; })[0];
      if (go) {
        if (!done.length) { go.textContent = "Start lesson 1 →"; go.href = "/learn/" + ids[0]; }
        else if (next) {
          var row = document.querySelector('.ls li[data-id="' + next + '"]');
          go.textContent = "Carry on: " + (row ? row.dataset.title : "next lesson") + " →"; go.href = "/learn/" + next;
        } else { go.textContent = "Course complete ✓ Start again →"; go.href = "/learn/" + ids[0]; }
      }
    }
    // Lesson page: the little step dots
    document.querySelectorAll(".cdots .st").forEach(function (a) { a.classList.toggle("ok", !!d.done[a.dataset.id]); });
    // ...and what's left before this level's badge (earned by passing the level test)
    var goal = document.querySelector(".l-goal");
    if (goal) {
      var st = document.querySelectorAll(".cdots .st"), left = [].filter.call(st, function (a) { return !d.done[a.dataset.id]; }).length, b = "Level " + goal.dataset.n + " badge", tests = {};
      try { tests = JSON.parse(localStorage.getItem("bxt-tests-v1")) || {}; } catch (e) {}
      var got = tests[goal.dataset.lv] >= 80;
      goal.parentNode.classList.toggle("got", got);
      if (got) goal.textContent = b + " earned \u2713";
      else if (!left) goal.textContent = "All " + st.length + " done. Take the test to earn your " + b;
      else if (left < st.length) goal.textContent = left + " to go, then the test for your " + b;
    }
  }
  paint();
  // Remember the lesson you're part way through, so the homepage can say "Carry on: Lesson 4" even if you skipped the quiz.
  // Only once you've read 40% of it or pressed play, so a quick look from Google doesn't count.
  if (main.classList.contains("lesson")) {
    var kept = false, keep = function () { if (kept) return; kept = true; try { localStorage.setItem("bxt-last-lesson", main.dataset.id); } catch (e) {} };
    window.addEventListener("scroll", function () { if (!kept && window.scrollY > 200 && -main.getBoundingClientRect().top > main.offsetHeight * 0.4) keep(); }, { passive: true });
    var lv0 = document.querySelector("video[data-clip]"); if (lv0) lv0.addEventListener("play", keep);
  }
  window.addEventListener("storage", paint);

  // Course page: level tiles work as tabs (one level's lessons at a time)
  var tiles = Array.prototype.slice.call(document.querySelectorAll(".lt"));
  if (tiles.length) {
    main.classList.add("js-tabs");
    var tabs = null;
    // The four stages are tabs too: only the shelf you're on shows, so the lessons sit right under it
    var stages = [].slice.call(document.querySelectorAll(".stg-c")), shelves = [].slice.call(document.querySelectorAll(".shf"));
    var stage = function (st) {
      shelves.forEach(function (s) { s.hidden = s.dataset.stage !== st; });
      stages.forEach(function (a) { if (a.dataset.stage === st) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    };
    // Opening a stage picks its first unfinished level
    var openStage = function (st) {
      var own = tiles.filter(function (t) { return t.closest(".shf").dataset.stage === st; });
      if (own.length) pick((own.filter(function (t) { return !t.classList.contains("done"); })[0] || own[0]).dataset.level);
    };
    var pick = function (id, focus) {
      var mine = document.getElementById("lt-" + id); if (mine) stage(mine.closest(".shf").dataset.stage);
      tiles.forEach(function (t) { var on = t.dataset.level === id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      document.querySelectorAll(".lv").forEach(function (p) {
        var show = p.dataset.level === id, was = !p.hidden;
        p.hidden = !show;
        if (show && !was) { p.classList.remove("lv-in"); void p.offsetWidth; p.classList.add("lv-in"); }
      });
      if (tabs) {
        var pn = document.getElementById("lv-" + id); if (pn) pn.appendChild(tabs);
        tabs.querySelectorAll("button").forEach(function (b) { if (b.dataset.tab === id) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      }
      try { history.replaceState(null, "", "#" + id); } catch (e) {}
    };
    var calm = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };
    var reveal = function (id) {
      var pn = document.getElementById("lv-" + id); if (!pn) return;
      pn.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
      pn.classList.remove("lv-flash"); void pn.offsetWidth; pn.classList.add("lv-flash");
      try { pn.focus({ preventScroll: true }); } catch (e) {}
    };
    tiles.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t.dataset.level); reveal(t.dataset.level); });
      t.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1;
        if (j < 0 && e.key !== "ArrowLeft") return; e.preventDefault();
        pick(tiles[(j + tiles.length) % tiles.length].dataset.level, true);
      });
    });
    stages.forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); openStage(a.dataset.stage); }); });
    // Previous / next level links inside a panel
    document.querySelectorAll("[data-lv-jump]").forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); pick(a.dataset.lvJump); reveal(a.dataset.lvJump); });
    });
    // Coloured tabs down the side of the open notebook (wide screens only): one per level
    tabs = document.createElement("nav"); tabs.className = "lv-tabs"; tabs.setAttribute("aria-label", "Jump to a level");
    tiles.forEach(function (t, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = i + 1; b.title = t.querySelector("b").textContent; b.dataset.tab = t.dataset.level;
      b.setAttribute("aria-label", "Level " + (i + 1) + ": " + b.title); b.style.setProperty("--lv", t.style.getPropertyValue("--lv"));
      b.addEventListener("click", function () { pick(t.dataset.level); reveal(t.dataset.level); }); tabs.appendChild(b);
    });
    // "All levels": back up to the level cards, on the one you were looking at
    document.querySelectorAll("[data-lv-all]").forEach(function (b) {
      b.addEventListener("click", function () {
        var box = document.querySelector(".lts-head") || document.querySelector(".lts");
        box.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
        var on = document.querySelector('.lt[aria-selected="true"]'); if (on) try { on.focus({ preventScroll: true }); } catch (e) {}
      });
    });
    // Start on the level in the address (#price-action), else the level with your next lesson
    var d0 = load(), nextId = ids.filter(function (id) { return !d0.done[id]; })[0] || ids[0];
    var nextRow = document.querySelector('.ls li[data-id="' + nextId + '"]');
    var start = location.hash.slice(1);
    var linked = !!document.getElementById("lt-" + start); // check before pick(), which writes the level into the address itself
    if (!linked) start = nextRow ? nextRow.closest(".lv").dataset.level : tiles[0].dataset.level;
    var toStage = /^stage-/.test(location.hash.slice(1)) && document.getElementById(location.hash.slice(1));
    if (toStage) { openStage(toStage.dataset.stage); setTimeout(function () { document.querySelector(".lts-head").scrollIntoView({ block: "start" }); }, 120); } else pick(start);
    // Arrived from a link to one level (e.g. the level badge on a lesson): open on that level's lessons
    if (linked) setTimeout(function () { reveal(start); }, 120);
    window.addEventListener("hashchange", function () { var h = location.hash.slice(1); if (document.getElementById("lt-" + h)) { pick(h); reveal(h); } else if (/^stage-/.test(h) && document.getElementById(h)) { openStage(h.slice(6)); document.querySelector(".lts-head").scrollIntoView({ block: "start" }); } });
  }

  // Quiz
  var qz = document.querySelector(".qz");
  if (!qz) return;
  var id = main.dataset.id, qsEls = qz.querySelectorAll(".qz-q"), doneMsg = qz.querySelector(".qz-done"), again = qz.querySelector(".qz-again");
  // "Lesson done. 3 left in this level."
  function leftMsg(d) {
    var lv = [].slice.call(document.querySelectorAll(".cdots .st")), left = lv.filter(function (a) { return !d.done[a.dataset.id]; }).length;
    return "\u2713 Lesson done. " + (left ? left + " to go for your " + "Level " + ((document.querySelector(".l-goal") || { dataset: {} }).dataset.n || "") + " badge." : "That's the whole level finished. The level test is next.");
  }
  function check() {
    var answered = qz.querySelectorAll(".qz-q.answered").length, right = qz.querySelectorAll(".qz-q.right").length;
    if (answered < qsEls.length) return;
    if (window.BXMastery) BXMastery.quiz(id, right === qsEls.length);
    if (right === qsEls.length) {
      var d = load(); d.done[id] = Date.now(); save(d); paint();
      doneMsg.textContent = leftMsg(d); doneMsg.hidden = false; again.hidden = true;
      if (window.BXStreak) BXStreak.celebrate(doneMsg);
      if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "course-done-" + id, title: "Course: lesson done", event: true });
    } else { again.hidden = false; }
  }
  // Review pile: wrong answers come back on /review, about a day later (shared format with the level tests)
  function bxReviewAdd(it) {
    try {
      var K = "bxt-review-v1", s = JSON.parse(localStorage.getItem(K)) || {}, k = it.l + "|" + it.q, due = Date.now() + 20 * 3600e3;
      if (!s[k]) s[k] = { q: it.q, a: it.a, c: it.c, l: it.l, t: it.t, e: it.e, box: 0, due: due }; else { if (it.e) s[k].e = it.e; s[k].box = 0; s[k].due = due; }
      localStorage.setItem(K, JSON.stringify(s));
    } catch (e) {}
  }
  var asked = {};  // first try only, once per page view
  qsEls.forEach(function (q, qi) {
    var c = +q.dataset.c, f = q.querySelector(".qz-f");
    q.querySelectorAll(".qz-o").forEach(function (b) {
      b.addEventListener("click", function () {
        if (q.classList.contains("answered")) return;
        var ok = +b.dataset.i === c, right = q.querySelectorAll(".qz-o")[c];
        q.classList.add("answered", ok ? "right" : "wrong");
        b.classList.add(ok ? "is-right" : "is-wrong"); right.classList.add("is-right");
        q.querySelectorAll(".qz-o").forEach(function (x) { x.setAttribute("aria-disabled", "true"); });
        f.textContent = ok ? "✓ Right" : "✗ Not quite. The answer is: " + right.textContent;
        // Why it's the answer, whether they got it right or wrong
        if (q.dataset.e) { var y = document.createElement("span"); y.className = "qz-e"; y.textContent = q.dataset.e; f.appendChild(y); }
        check();
        if (!ok) bxReviewAdd({ q: q.querySelector(".qz-t").textContent.replace(/^\d+\.\s*/, ""), a: [].map.call(q.querySelectorAll(".qz-o"), function (x) { return x.textContent; }),
          c: c, l: id, e: q.dataset.e || "", t: ((document.querySelector("main h1") || {}).textContent || "").trim() });
        // How everyone else did on this question (shown once 10+ people have answered it)
        if (window.BXStats && !asked[qi]) {
          asked[qi] = 1;
          BXStats.answer(id, qi, ok).then(function () { return BXStats.quiz(id); }).then(function (rows) {
            var r = (rows || []).filter(function (x) { return x.q === qi; })[0];
            if (!r || r.n < 10) return;
            var p = document.createElement("small"); p.className = "qz-crowd";
            p.textContent = r.pct + "% of traders got this right" + (ok && r.pct < 50 ? ". Nice one, most people miss it." : ".");
            f.appendChild(p);
          });
        }
      });
    });
  });
  again.addEventListener("click", function () {
    qsEls.forEach(function (q) {
      q.classList.remove("answered", "right", "wrong"); q.querySelector(".qz-f").textContent = "";
      q.querySelectorAll(".qz-o").forEach(function (x) { x.classList.remove("is-right", "is-wrong"); x.removeAttribute("aria-disabled"); });
    });
    again.hidden = true; qsEls[0].querySelector(".qz-o").focus();
  });
  if (load().done[id]) { doneMsg.hidden = false; doneMsg.textContent = "✓ You've done this lesson. You can still take the quiz again."; }
})();

// Practice drills: click a candle, click a price level, or pick an answer.
(function () {
  document.querySelectorAll(".dr").forEach(function (dr) {
    var type = dr.dataset.type, ans = dr.dataset.ans.split(",").map(Number), tries = 0, done = false;
    var f = dr.querySelector(".dr-f"), ex = dr.querySelector(".dr-ex"), show = dr.querySelector(".dr-show"), hint = dr.querySelector(".dr-hint").textContent;
    var svgs = [].slice.call(dr.querySelectorAll("svg"));  // a wide drawing and a phone one: only one shows, both work
    function solve(byUser) {
      done = true; dr.classList.add("solved"); ex.hidden = false; show.hidden = true;
      f.className = "dr-f " + (byUser ? "ok" : "");
      f.textContent = byUser ? "✓ Right" + (tries ? "" : " first time") + "!" : "Here's the answer:";
      if (type === "candle") svgs.forEach(function (svg) { ans.forEach(function (i) { var g = svg.querySelector('g[data-i="' + i + '"]'); if (g) g.classList.add("ans"); }); });
      if (type === "choice") dr.querySelectorAll(".dr-os .qz-o").forEach(function (b) { if (+b.dataset.i === ans[0]) b.classList.add("is-right"); b.setAttribute("aria-disabled", "true"); });
      if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "drill-" + (byUser ? "solved" : "shown") + "-" + (document.querySelector("main.lesson") || {}).dataset.id, title: "Course drill", event: true });
    }
    function wrong(msg) {
      tries++;
      f.className = "dr-f bad";
      f.textContent = (msg || "Not quite.") + " Hint: " + hint;
      if (tries >= 2) show.hidden = false;
    }
    show.addEventListener("click", function () { solve(false); });
    if (type === "choice") {
      dr.querySelectorAll(".dr-os .qz-o").forEach(function (b) {
        b.addEventListener("click", function () {
          if (done || b.classList.contains("is-wrong")) return;
          if (+b.dataset.i === ans[0]) { b.classList.add("is-right"); solve(true); } else { b.classList.add("is-wrong"); wrong(); }
        });
      });
      return;
    }
    svgs.forEach(function (svg) {
    var meta = svg.querySelector(".meta"); if (!meta) return;
    var M = { x0: +meta.dataset.x0, w: +meta.dataset.w, n: +meta.dataset.n, y0: +meta.dataset.y0, h: +meta.dataset.h, lo: +meta.dataset.lo, hi: +meta.dataset.hi };
    var NS = "http://www.w3.org/2000/svg", hot = null, pick = null;
    function pt(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function idx(p) { return Math.max(0, Math.min(M.n - 1, Math.floor((p.x - M.x0) / (M.w / M.n)))); }
    function price(p) { return M.hi - (p.y - M.y0) / M.h * (M.hi - M.lo); }
    svg.classList.add("dr-svg");
    svg.addEventListener("pointermove", function (e) {
      if (done || type !== "candle") return;
      var g = svg.querySelector('g[data-i="' + idx(pt(e)) + '"]');
      if (hot && hot !== g) hot.classList.remove("hot");
      if (g) { g.classList.add("hot"); hot = g; }
    });
    svg.addEventListener("pointerleave", function () { if (hot) hot.classList.remove("hot"); });
    svg.addEventListener("click", function (e) {
      if (done) return;
      var p = pt(e);
      if (type === "candle") {
        var i = idx(p), g = svg.querySelector('g[data-i="' + i + '"]');
        svg.querySelectorAll("g.picked").forEach(function (x) { x.classList.remove("picked"); });
        if (g) g.classList.add("picked");
        if (ans.indexOf(i) > -1) solve(true); else wrong();
      } else {
        var y = Math.max(M.y0, Math.min(M.y0 + M.h, p.y)), pr = price({ y: y });
        if (!pick) { pick = document.createElementNS(NS, "line"); pick.setAttribute("class", "pick"); svg.appendChild(pick); }
        pick.setAttribute("x1", M.x0); pick.setAttribute("x2", M.x0 + M.w); pick.setAttribute("y1", y); pick.setAttribute("y2", y);
        if (pr >= ans[0] && pr <= ans[1]) solve(true); else wrong(pr > ans[1] ? "A bit too high." : "A bit too low.");
      }
    });
    });
  });
})();

// 60-second version: swipe or tap through 4 cards
(function () {
  var q = document.querySelector(".qk"); if (!q) return;
  var open = q.querySelector(".qk-open"), deck = q.querySelector(".qk-deck"), track = q.querySelector(".qk-track"),
      cards = q.querySelectorAll(".qk-card"), next = q.querySelector(".qk-next"), prev = q.querySelector(".qk-prev"), bar = q.querySelector(".qk-bar i");
  var cur = 0;
  function ev(n) { try { window.goatcounter && goatcounter.count({ path: n, event: true }); } catch (e) {} }
  function show(i) {
    cur = Math.max(0, Math.min(cards.length - 1, i));
    track.scrollTo({ left: cur * track.clientWidth, behavior: "smooth" });
  }
  function sync() {
    var w = track.clientWidth || 1; cur = Math.round(track.scrollLeft / w);
    bar.style.width = ((cur + 1) / cards.length * 100) + "%";
    prev.disabled = cur === 0;
    next.hidden = cur === cards.length - 1;
    if (cur === cards.length - 1 && !q.dataset.done) { q.dataset.done = 1; ev("quick-done"); }
  }
  open.addEventListener("click", function () {
    var o = deck.hidden; deck.hidden = !o; open.setAttribute("aria-expanded", o);
    q.classList.toggle("on", o);
    if (o) { sync(); ev("quick-open"); cards[0].focus && track.focus(); }
  });
  track.tabIndex = 0;
  track.addEventListener("scroll", function () { clearTimeout(track._t); track._t = setTimeout(sync, 60); });
  track.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); });
  next.addEventListener("click", function () { show(cur + 1); });
  prev.addEventListener("click", function () { show(cur - 1); });
  q.querySelector('[data-qk="full"]').addEventListener("click", function () {
    deck.hidden = true; q.classList.remove("on"); open.setAttribute("aria-expanded", "false");
    var b = document.querySelector(".l-body .l-num"); b && b.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();

// "Ask about this lesson": copy a ready-made post title before opening the Discord channel
(function () {
  var a = document.querySelector("[data-ask]"); if (!a) return;
  a.addEventListener("click", function () {
    var t = a.getAttribute("data-ask");
    try { navigator.clipboard && navigator.clipboard.writeText(t + " - "); } catch (e) {}
    var tip = document.querySelector(".ask-tip"); if (tip) { tip.classList.add("done"); tip.textContent = "✓ Copied \u201c" + t + "\u201d. Paste it as your post title and pick the Beginner tag."; }
  });
})();

// "Was this lesson helpful?": counted with GoatCounter (helpful-yes-<lesson> / helpful-no-<lesson>), one answer per lesson per browser
(function () {
  var box = document.querySelector("[data-hp]"); if (!box) return;
  var id = box.getAttribute("data-hp"), KEY = "bxt-helpful-v1", all = {}, msg = box.querySelector(".hp-msg");
  try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function paint(v) {
    box.querySelectorAll("[data-hp-v]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-hp-v") === v)); });
    msg.innerHTML = v === "yes" ? "Thanks! Glad it helped." : v === "no" ? 'Thanks for saying. What was unclear? <a href="#ask-h">Ask about it below</a> and I\'ll use it to improve the lesson.' : "";
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-hp-v]"); if (!b) return;
    var v = b.getAttribute("data-hp-v");
    if (all[id] === v) return;
    if (!all[id]) { try { window.goatcounter && goatcounter.count({ path: "helpful-" + v + "-" + id, title: "Helpful " + v + ": " + id, event: true }); } catch (e2) {} }
    all[id] = v; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e3) {}
    paint(v);
  });
  if (all[id]) paint(all[id]);
})();

// "Guess first": one quick question before the lesson. No score: guessing first helps the answer stick.
(function () {
  var g = document.querySelector(".gs"); if (!g) return;
  var c = +g.dataset.c, a = g.querySelector(".gs-a"), bs = g.querySelectorAll(".gs-os button");
  bs.forEach(function (b) {
    b.addEventListener("click", function () {
      if (g.classList.contains("did")) return;
      var ok = +b.dataset.i === c;
      g.classList.add("did"); bs[c].classList.add("r"); if (!ok) b.classList.add("w");
      bs.forEach(function (x) { x.setAttribute("aria-disabled", "true"); });
      a.textContent = "";
      var s = document.createElement("b"); s.textContent = ok ? "Good guess. " : "Not quite. ";
      a.appendChild(s); a.appendChild(document.createTextNode(a.dataset.r));
      try { window.goatcounter && goatcounter.count({ path: "guess-" + g.dataset.id, title: "Guess first answered", event: true }); } catch (e) {}
    });
  });
})();

// The highlighter draws itself across each key line as you reach it
(function () {
  var ms = document.querySelectorAll("main.lesson .mk-l");
  if (!ms.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove("wait"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
  ms.forEach(function (m) { if (m.getBoundingClientRect().top > innerHeight) { m.classList.add("wait"); io.observe(m); } });
})();

// Explainer videos: count who presses play and who gets to the end (GoatCounter: clip-play-<lesson>, clip-end-<lesson>)
(function () {
  var v = document.querySelector("video[data-clip]"); if (!v) return;
  var did = {};
  function hit(k) { if (did[k]) return; did[k] = 1; try { window.goatcounter && goatcounter.count({ path: "clip-" + k + "-" + v.dataset.clip, title: "Lesson video " + k, event: true }); } catch (e) {} }
  // Big play button first, the browser's own controls once it's running
  var b = v.parentNode.querySelector(".lclip-b");
  if (b) { v.controls = false; b.hidden = false; b.addEventListener("click", function () { v.controls = true; b.hidden = true; v.focus(); v.play(); }); }
  v.addEventListener("play", function () { hit("play"); });
  v.addEventListener("timeupdate", function () { if (v.duration && v.currentTime > v.duration * 0.9) hit("end"); });
})();
