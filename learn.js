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
      var c = lv.querySelectorAll(".ls li.ok").length, el = lv.querySelector("[data-lv-done]");
      if (el) el.textContent = c;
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
          go.textContent = "Carry on: " + (row ? row.querySelector(".ls-t").textContent : "next lesson") + " →"; go.href = "/learn/" + next;
        } else { go.textContent = "Course complete ✓ Start again →"; go.href = "/learn/" + ids[0]; }
      }
    }
    // Lesson page: the little step dots
    document.querySelectorAll(".cdots .st").forEach(function (a) { a.classList.toggle("ok", !!d.done[a.dataset.id]); });
  }
  paint();
  window.addEventListener("storage", paint);

  // Quiz
  var qz = document.querySelector(".qz");
  if (!qz) return;
  var id = main.dataset.id, qsEls = qz.querySelectorAll(".qz-q"), doneMsg = qz.querySelector(".qz-done"), again = qz.querySelector(".qz-again");
  function check() {
    var answered = qz.querySelectorAll(".qz-q.answered").length, right = qz.querySelectorAll(".qz-q.right").length;
    if (answered < qsEls.length) return;
    if (right === qsEls.length) {
      var d = load(); d.done[id] = Date.now(); save(d); paint();
      doneMsg.hidden = false; again.hidden = true;
      if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "course-done-" + id, title: "Course: lesson done", event: true });
    } else { again.hidden = false; }
  }
  qsEls.forEach(function (q) {
    var c = +q.dataset.c, f = q.querySelector(".qz-f");
    q.querySelectorAll(".qz-o").forEach(function (b) {
      b.addEventListener("click", function () {
        if (q.classList.contains("answered")) return;
        var ok = +b.dataset.i === c, right = q.querySelectorAll(".qz-o")[c];
        q.classList.add("answered", ok ? "right" : "wrong");
        b.classList.add(ok ? "is-right" : "is-wrong"); right.classList.add("is-right");
        q.querySelectorAll(".qz-o").forEach(function (x) { x.setAttribute("aria-disabled", "true"); });
        f.textContent = ok ? "✓ Right" : "✗ Not quite. The answer is: " + right.textContent;
        check();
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
