// My progress: everything you've done on the site in one place. Reads what the tools already save (window.BXMe in site-extras.js).
(function () {
  "use strict";
  var box = document.getElementById("pg");
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function fmtR(x) { return (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(Math.round(x * 100) / 100) + "R"; }
  function key(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  // One square per day for the last 26 weeks: anything you did that day lights it up (the GitHub idea)
  function activity(sum) {
    var act = {};
    function add(k, n) { if (k) act[k] = (act[k] || 0) + (n || 1); }
    var daily = (get("daily-direction-v1", {}) || {}).daily || {};
    Object.keys(daily).forEach(function (k) { add(k); });
    var done = (get("bxt-course-v1", {}) || {}).done || {};
    Object.keys(done).forEach(function (id) { if (done[id] > 1e12) add(key(new Date(done[id]))); });
    if (window.BXStreak) Object.keys(BXStreak.days()).forEach(function (k) { if (!act[k]) add(k); });
    sum.journal.forEach(function (t) { add(t.date); });
    var mt = (get("bxt-mastery-v1", {}) || {})._t || {};
    Object.keys(mt).forEach(function (id) { add(key(new Date(mt[id]))); });
    var end = new Date(); end.setHours(12, 0, 0, 0);
    var start = new Date(end); start.setDate(start.getDate() - 7 * 26 + 1); start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    var cells = "", months = "", active = 0, lastM = -1, col = 0;
    for (var d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      var k = key(d), n = act[k] || 0, wd = (d.getDay() + 6) % 7;
      if (wd === 0) { if (d.getMonth() !== lastM) { months += '<span style="grid-column:' + (col + 1) + '">' + d.toLocaleDateString("en-GB", { month: "short" }) + "</span>"; lastM = d.getMonth(); } col++; }
      if (n) active++;
      cells += '<i class="a' + Math.min(n, 3) + '" style="grid-column:' + col + ";grid-row:" + (wd + 1) + '" title="' + d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + (n ? ": " + n + " thing" + (n === 1 ? "" : "s") + " done" : "") + '"></i>';
    }
    return '<div class="pg-card pg-wide"><div class="pg-ch"><h2>Your activity</h2><span>' + active + " active day" + (active === 1 ? "" : "s") + " in 6 months</span></div>" +
      '<div class="pg-grid-wrap"><div class="pg-months" style="grid-template-columns:repeat(' + col + ',1fr)">' + months + '</div><div class="pg-grid" style="grid-template-columns:repeat(' + col + ',1fr)">' + cells + "</div></div>" +
      '<p class="pg-key">Lessons, Bull Run, journal trades and reviews all count. <span><i class="a0"></i><i class="a1"></i><i class="a2"></i><i class="a3"></i> more</span></p></div>';
  }

  function draw(nl) {
    var sum = BXMe.summary(), L = sum.levels, next = L[sum.lv + 1], base = L[sum.lv] ? L[sum.lv][0] : 0;
    var pc = next ? Math.round(100 * (sum.xp - base) / (next[0] - base)) : 100;
    var jr = sum.journal.reduce(function (s, t) { return s + (typeof t.r === "number" ? t.r : 0); }, 0);
    var jw = sum.journal.filter(function (t) { return t.r > 0; }).length;
    var mastered = sum.mastery[3], total = (BXMe.count && BXMe.count.lessons) || 64, nTests = (BXMe.count && BXMe.count.levels) || 12;
    var steps = [];
    if (sum.clashDays && !sum.playedToday) steps.push(["/bullrun", "Play today's Bull Run", sum.streak ? "Keep your " + sum.streak + " day streak" : "2 minutes"]);
    else if (!sum.clashDays) steps.push(["/bullrun", "Play your first Bull Run", "7 quick trading questions"]);
    if (sum.due) steps.push(["/review", "Review " + sum.due + " mistake" + (sum.due === 1 ? "" : "s"), "Back on the day they're due"]);
    if (nl) steps.push(["/learn/" + nl[0], (nl[2] ? "Your path: " : "Next lesson: ") + nl[1], "+30 XP when you pass its quiz"]);
    if (!sum.plan && sum.done >= 5) steps.push(["/plan", "Write your trading plan", "Takes 5 minutes"]);

    var html =
      '<div class="pg-card pg-lv"><p class="pg-k">Level ' + (sum.lv + 1) + "</p><h2>" + esc(L[sum.lv] ? L[sum.lv][1] : "") + "</h2>" +
      '<div class="pg-bar"><i style="width:' + pc + '%"></i></div><p class="pg-sub">' + (next ? sum.xp + " / " + next[0] + " XP to " + esc(next[1]) : sum.xp + " XP. Top level.") + "</p></div>" +
      (steps.length ? '<div class="pg-card"><h2>Up next</h2><ul class="pg-next">' + steps.slice(0, 3).map(function (s) { return '<li><a href="' + s[0] + '"><b>' + esc(s[1]) + " ›</b><span>" + esc(s[2]) + "</span></a></li>"; }).join("") + "</ul></div>" : "") +
      '<section class="sk pg-wide" data-sk="progress" aria-label="Daily streak" hidden></section>' +
      saved() +
      activity(sum) +
      '<div class="pg-tiles">' +
        tile("/learn/", "Course", sum.done + "<small>/" + total + "</small>", "lessons done · " + mastered + " mastered") +
        tile("/learn/", "Level tests", sum.testsPassed + "<small>/" + nTests + "</small>", sum.testsPassed >= nTests ? "all passed" : "passed") +
        tile("/bullrun", "Bull Run streak", sum.streak + "<small> day" + (sum.streak === 1 ? "" : "s") + "</small>", sum.clashDays ? Math.round(sum.clashRight / sum.clashDays * 100) + "% finished up over " + sum.clashDays + " day" + (sum.clashDays === 1 ? "" : "s") : "not played yet") +
        tile("/league", "This week", sum.league.xp + "<small> XP</small>", sum.league.on ? "in the weekly league" : "join the weekly league") +
        tile("/journal#stats", "Journal", sum.journal.length + "<small> trades</small>", sum.journal.length ? fmtR(jr) + " total · " + Math.round(jw / sum.journal.length * 100) + "% wins" : "log your first trade") +
        tile("/review", "Review pile", sum.due + "<small> due</small>", ((get("bxt-review-v1", {}) || {})._m || 0) + " mistakes mastered") +
      "</div>" +
      '<div class="pg-card pg-mst"><div class="pg-ch"><h2>Course mastery</h2><a href="/learn/">Open the course ›</a></div>' +
        '<div class="pg-stack">' + [["Mastered", sum.mastery[3], "m3"], ["Proficient", sum.mastery[2], "m2"], ["Familiar", sum.mastery[1], "m1"], ["Attempted", sum.mastery[0], "m0"]].map(function (x) {
          return x[1] ? '<i class="' + x[2] + '" style="flex:' + x[1] + '" title="' + x[0] + ": " + x[1] + '"></i>' : "";
        }).join("") + '<i class="mn" style="flex:' + Math.max(0, total - sum.mastery.reduce(function (a, b) { return a + b; }, 0)) + '"></i></div>' +
        '<p class="pg-legend"><span><i class="m3"></i>' + sum.mastery[3] + ' mastered</span><span><i class="m2"></i>' + sum.mastery[2] + ' proficient</span><span><i class="m1"></i>' + sum.mastery[1] + ' familiar</span><span><i class="mn"></i>not started</span></p></div>' +
      (window.BXMarket ? '<p class="pg-note">Your market: <b>' + (BXMarket.get() ? BXMarket.all[BXMarket.get()].n : "not set") + '</b> · ' + Object.keys(BXMarket.all).map(function (k) { return '<button type="button" class="pg-mk' + (BXMarket.get() === k ? " on" : "") + '" data-mk="' + k + '">' + BXMarket.all[k].n + "</button>"; }).join("") + "</p>" : "") +
      '<p class="pg-note">' + (document.querySelector(".ac-btn.ac-in") ? "You're signed in, so this follows you to every device." : 'Saved on this device. <a href="#" class="pg-signin">Sign in</a> to keep it on every device.') + "</p>";
    box.innerHTML = html;
    if (window.BXStreak) BXStreak.card(box.querySelector("[data-sk]"));
    var si = box.querySelector(".pg-signin");
    if (si) si.addEventListener("click", function (e) { e.preventDefault(); if (window.BXAccount) BXAccount.open(); else { var b = document.querySelector(".ac-btn"); if (b) b.click(); } });
  }
  // Things you saved for later (lessons, words, tools)
  function saved() {
    var v = window.BXSaved ? BXSaved.all() : [];
    if (!v.length) return '<div class="pg-card pg-wide pg-sv"><div class="pg-ch"><h2>Saved for later</h2></div><p class="pg-sub" style="font-family:inherit">Tap the bookmark on any lesson, glossary word or tool to keep it here.</p></div>';
    return '<div class="pg-card pg-wide pg-sv"><div class="pg-ch"><h2>Saved for later</h2><span>' + v.length + " saved</span></div><ul>" + v.slice(0, 12).map(function (x) {
      return '<li><a href="' + esc(x.u) + '"><small>' + esc(x.k) + "</small>" + esc(x.t) + '</a><button type="button" class="pg-rm" data-u="' + esc(x.u) + '" aria-label="Remove ' + esc(x.t) + '">×</button></li>';
    }).join("") + "</ul></div>";
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest(".pg-rm"); if (b && window.BXSaved) { BXSaved.remove(b.dataset.u); go(); }
    if (e.target.closest("[data-mk]")) setTimeout(go, 0);
  });
  function tile(href, k, big, sub) { return '<a class="pg-t" href="' + href + '"><small>' + k + "</small><b>" + big + "</b><span>" + esc(sub) + "</span></a>"; }

  function go() {
    if (!window.BXMe) { setTimeout(go, 80); return; }
    draw(null);
    BXMe.lessons().then(function (all) {
      var lv = {}; all.forEach(function (x) { if (x[2]) lv[x[2]] = 1; });
      BXMe.count = { lessons: all.length, levels: Object.keys(lv).length || 12 };
      return BXMe.nextLesson(BXMe.summary());
    }).then(draw);
  }
  go();
})();
