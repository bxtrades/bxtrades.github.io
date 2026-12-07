// Small site-wide extras, loaded on every page.
(function () {
  // Skip-to-content link: jumps keyboard and screen-reader users past the menu.
  var target = document.querySelector("main") || document.querySelector(".hero") || document.querySelector(".wrap header, header.top") || document.querySelector("h1");
  if (target) {
    if (!target.id) target.id = "main";
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    var skip = document.createElement("a");
    skip.className = "skip-link"; skip.href = "#" + target.id; skip.textContent = "Skip to content";
    document.body.insertBefore(skip, document.body.firstChild);
  }

  // Back-to-top button on long pages.
  var btn = document.createElement("button");
  btn.className = "to-top"; btn.type = "button"; btn.setAttribute("aria-label", "Back to top"); btn.textContent = "↑";
  btn.addEventListener("click", function () {
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    if (target) target.focus({ preventScroll: true });
  });
  document.body.appendChild(btn);
  function check() {
    var long = document.documentElement.scrollHeight > window.innerHeight * 2.2;
    btn.classList.toggle("show", long && window.scrollY > window.innerHeight * 1.2);
  }
  window.addEventListener("scroll", check, { passive: true });
  window.addEventListener("resize", check);
  check();

  // "Last updated" date on pages whose footer doesn't already show it.
  if (!document.getElementById("updated") && !document.querySelector(".page-updated")) {
    var d = new Date(document.lastModified), foot = document.querySelector("footer");
    if (foot && !isNaN(d)) {
      var p = document.createElement("p");
      p.className = "page-updated";
      p.textContent = "Last updated " + d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
      foot.appendChild(p);
    }
  }
})();

// Top bar dropdowns: Explore (everything), Tools (with screenshots) and News calendar (the next big releases, live).
// Explore is a button in each page's top bar; Tools and News calendar stay normal links that also open a panel on hover.
(function () {
  var bar = document.querySelector(".topbar"), links = document.querySelector(".topbar nav.links");
  if (!bar || !links) return;
  var here = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var mobile = window.matchMedia("(max-width: 900px)");
  function hoverMode() { return !mobile.matches && window.matchMedia("(hover: hover)").matches; }
  function a(href, text, cls) {
    var ext = /^https?:/.test(href);
    return '<a href="' + href + '"' + (cls ? ' class="' + cls + '"' : "") + (ext ? ' target="_blank" rel="noopener"' : "") + (href === here ? ' aria-current="page"' : "") + ">" + text + (ext ? ' <span aria-hidden="true">↗</span>' : "") + "</a>";
  }
  var menus = [];
  function closeAll(except) { menus.forEach(function (m) { if (m !== except) m.set(false); }); }

  function makeMenu(trigger, id, html, opts) {
    opts = opts || {};
    var panel = document.createElement("div");
    panel.className = "mega" + (opts.cls ? " " + opts.cls : ""); panel.id = id; panel.hidden = true;
    panel.innerHTML = '<div class="mega-in">' + html + "</div>";
    var box = panel.firstChild, t, m = { panel: panel };
    m.set = function (open) {
      if (open === !panel.hidden) return;
      if (open) { closeAll(m); if (opts.onOpen) opts.onOpen(panel); }
      panel.hidden = !open; trigger.setAttribute("aria-expanded", open);
      document.body.classList.toggle("mega-open", menus.some(function (x) { return !x.panel.hidden; }));
    };
    function place() {
      if (opts.desktopOnly) { if (!panel.parentNode) bar.appendChild(panel); if (mobile.matches) m.set(false); return; }
      if (mobile.matches) trigger.insertAdjacentElement("afterend", panel); else bar.appendChild(panel);
    }
    place(); mobile.addEventListener("change", place);
    trigger.setAttribute("aria-controls", id); trigger.setAttribute("aria-expanded", "false");
    if (opts.isButton) trigger.addEventListener("click", function (e) { e.stopPropagation(); m.set(panel.hidden); });
    // Hover: open over the trigger, stay open over the menu box, close shortly after the mouse is anywhere else.
    document.addEventListener("pointerover", function (e) {
      if (e.pointerType !== "mouse" || !hoverMode()) return;
      var onT = trigger.contains(e.target) || (opts.caret && opts.caret.contains(e.target)), onBox = box.contains(e.target);
      if (onT || onBox) { clearTimeout(t); if (onT && panel.hidden) t = setTimeout(function () { m.set(true); }, 120); }
      else if (!panel.hidden) { clearTimeout(t); t = setTimeout(function () { m.set(false); }, 200); }
    });
    document.documentElement.addEventListener("mouseleave", function () { if (hoverMode() && !panel.hidden) { clearTimeout(t); t = setTimeout(function () { m.set(false); }, 200); } });
    document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target) && !trigger.contains(e.target) && !(opts.caret && opts.caret.contains(e.target))) m.set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { m.set(false); (opts.caret || trigger).focus(); } });
    panel.addEventListener("focusout", function (e) { if (!mobile.matches && !panel.contains(e.relatedTarget) && e.relatedTarget !== trigger && e.relatedTarget !== opts.caret) m.set(false); });
    menus.push(m); return m;
  }
  // a small ▾ inside the nav link (decorative; the link still goes to its page)
  function caretFor(link) {
    var c = document.createElement("span"); c.className = "nav-caret"; c.setAttribute("aria-hidden", "true"); c.textContent = "▾";
    link.appendChild(c); return c;
  }

  // ----- Explore -----
  var exp = document.querySelector(".nav-explore");
  if (exp) {
    var COLS = [
      ["Start here", [["/today", "Today's market brief"], ["/learn/", "Free course"], ["/glossary", "Glossary"], ["/cheatsheet", "Cheat sheet"]]],
      ["Plan a trade", [["/risk", "Risk calculator"], ["/calendar", "News calendar"], ["/sessions", "Session clock"]]],
      ["Practise and review", [["/replay", "Replay simulator"], ["/clash", "Candle Clash"], ["/journal", "Trade journal"], ["/backtests", "Backtest examples"]]],
      ["Prop firm evals", [["/tracker", "Eval tracker"], ["/prop-calculator", "Prop firm calculator"], ["/simulator", "Pass simulator"]]],
      ["Community", [["https://discord.gg/6UCdDEGptX", "BX Trading Floor Discord"], ["/community", "Community"], ["/videos", "Videos"], ["https://www.tiktok.com/@bxtrades_", "TikTok"], ["/#faq", "FAQ"]]]
    ];
    makeMenu(exp, "mega", '<div class="mega-cols">' + COLS.map(function (c) {
      return '<div class="mega-col"><p class="mega-h">' + c[0] + "</p><ul>" + c[1].map(function (l) { return "<li>" + a(l[0], l[1]) + "</li>"; }).join("") + "</ul></div>";
    }).join("") + '</div><div class="mega-foot"><span>Every tool is free, with no sign-up.</span><a href="/tools">All tools →</a></div>', { isButton: true });
  }

  // ----- Tools: three featured tools with screenshots, then the rest -----
  var toolsLink = links.querySelector('a[href="/tools"]');
  if (toolsLink) {
    var shot = function (n) { return '<img src="/images/tools/shots/' + n + '.webp?v=3" alt="" width="960" height="600" loading="lazy" decoding="async">'; };
    var FEAT = [["/risk", "risk", "Risk calculator", "How big to trade, any market"], ["/today", "today", "Today", "What's happening today"], ["/calendar", "calendar", "News calendar", "Big news, in your time"]];
    var REST = [["/journal", "Trade journal", "See what works"], ["/replay", "Replay simulator", "Practise on old charts"], ["/sessions", "Session clock", "What's open now"], ["/clash", "Candle Clash", "Higher or lower?"], ["/tracker", "Eval tracker", "Prop firm evals"], ["/learn/", "Free course", "Lessons, charts and quizzes"]];
    caretFor(toolsLink);
    var toolsMenu = makeMenu(toolsLink, "mega-tools",
      '<div class="mt-feat">' + FEAT.map(function (f) {
        return '<a class="mt-card" href="' + f[0] + '"' + (f[0] === here ? ' aria-current="page"' : "") + '><span class="mt-shot">' + shot(f[1]) + "</span><b>" + f[2] + "</b><span>" + f[3] + "</span></a>";
      }).join("") + '</div><ul class="mt-list">' + REST.map(function (r) {
        return "<li>" + a(r[0], "<b>" + r[1] + "</b><span>" + r[2] + "</span>") + "</li>";
      }).join("") + '</ul><div class="mega-foot"><span>All free, no sign-up. Sign in only if you want your progress on every device.</span><a href="/tools">See every tool →</a></div>',
      { desktopOnly: true, cls: "mega-tools" });
  }

  // ----- Learn: your next lesson, plus every level with your progress -----
  var learnLink = links.querySelector('a[href="/learn/"]');
  if (learnLink) {
    var course = null;
    function drawLearn(panel) {
      if (!course) return;
      var done = {}; try { done = (JSON.parse(localStorage.getItem("bxt-course-v1")) || {}).done || {}; } catch (e) {}
      var all = [], n = 0;
      course.levels.forEach(function (lv) { lv.lessons.forEach(function (l) { all.push(l); }); });
      var finished = all.filter(function (l) { return done[l.id]; }).length, next = all.filter(function (l) { return !done[l.id]; })[0];
      var go = panel.querySelector(".ml-go");
      go.innerHTML = '<p class="mega-h">Free course</p><div class="ml-bar"><i style="width:' + (100 * finished / all.length) + '%"></i></div><p class="mono">' + finished + " of " + all.length + " lessons done</p>" +
        (next ? '<a class="ml-next" href="/learn/' + next.id + '"><small>' + (finished ? "Carry on" : "Start here") + "</small>" + next.title + " →</a>" : '<a class="ml-next" href="/learn/">Course complete ✓</a>');
      panel.querySelector(".ml-lvls").innerHTML = course.levels.map(function (lv, i) {
        var c = lv.lessons.filter(function (l) { return done[l.id]; }).length;
        return '<a class="ml-lv" href="/learn/#' + lv.id + '"><span>Level ' + (i + 1) + "</span><b>" + lv.title + "</b><em>" + c + "/" + lv.lessons.length + ' done</em><i><u style="width:' + (100 * c / lv.lessons.length) + '%"></u></i></a>';
      }).join("");
    }
    caretFor(learnLink);
    makeMenu(learnLink, "mega-learn",
      '<div class="ml-grid"><div class="ml-go"><p class="mega-h">Free course</p><p class="mono">Loading…</p></div><div><p class="mega-h">Levels</p><div class="ml-lvls"></div></div></div>' +
      '<div class="mega-foot"><span>Lessons with charts, practice and quizzes. Free, no sign-up.</span><a href="/learn/">Open the course →</a></div>',
      { desktopOnly: true, cls: "mega-learn", onOpen: function (panel) {
        if (!course) fetch("/data/course.json").then(function (r) { return r.json(); }).then(function (j) { course = j; drawLearn(panel); }).catch(function () {});
        drawLearn(panel);
      } });
  }

  // ----- News calendar: the next high-impact releases, in your time, with a live countdown -----
  var calLink = links.querySelector('a[href="/calendar"]');
  if (calLink) {
    var NAMES = { cpi: "CPI (inflation)", nfp: "Jobs report (NFP)", fomc: "FOMC rate decision", presser: "Fed press conference", pce: "PCE inflation", retail: "Retail sales", ppi: "PPI", jolts: "JOLTS job openings", gdp: "GDP" };
    var HIGH = { cpi: 1, nfp: 1, fomc: 1, presser: 1, pce: 1, retail: 1 };
    var TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London";
    var fDay = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
    var fTime = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    var evs = null, iv = 0;
    function nyToMs(d, t) {
      var x = d.split("-").map(Number), y = t.split(":").map(Number), want = Date.UTC(x[0], x[1] - 1, x[2], y[0], y[1]), g = want;
      for (var i = 0; i < 3; i++) {
        var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(g)).forEach(function (p) { o[p.type] = +p.value; });
        g += want - Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute);
      }
      return g;
    }
    function left(ms) { var s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + "d " + h + "h" : h ? h + "h " + String(m).padStart(2, "0") + "m" : m + "m " + String(s % 60).padStart(2, "0") + "s"; }
    function draw(panel) {
      var list = panel.querySelector(".mn-list"); if (!list || !evs) return;
      var now = Date.now(), up = evs.filter(function (e) { return e.ms > now - 15 * 60e3; }).slice(0, 6);
      list.innerHTML = up.length ? up.map(function (e, i) {
        return '<li class="' + (e.high ? "hi" : "md") + '"><a href="/calendar"><span class="mn-imp" aria-hidden="true"></span><span class="mn-when"><b>' + fDay.format(new Date(e.ms)) + "</b> " + fTime.format(new Date(e.ms)) + '</span><span class="mn-name">' + e.name + '</span><span class="mn-left">' + (e.ms <= now ? "out now" : "in " + left(e.ms - now)) + "</span></a></li>";
      }).join("") : '<li class="mn-empty">No confirmed releases yet. Check the full calendar.</li>';
    }
    caretFor(calLink);
    var calMenu = makeMenu(calLink, "mega-news",
      '<div class="mn-grid"><div><p class="mega-h">Next big releases · your time (' + TZ.replace(/_/g, " ") + ')</p><ul class="mn-list"><li class="mn-empty">Loading…</li></ul></div>' +
      '<div class="mn-side"><p class="mega-h">Calendar</p><ul><li>' + a("/calendar", "This month") + "</li><li>" + a("/sessions", "Session clock") + '</li></ul><p class="mn-tip">Spreads widen and price can spike around red news. Check if your prop firm restricts news trading.</p></div></div>' +
      '<div class="mega-foot"><span>Dates from the BLS, BEA, Census Bureau and the Fed.</span><a href="/calendar">Open the full calendar →</a></div>',
      { desktopOnly: true, cls: "mega-news", onOpen: function (panel) {
        if (!evs) fetch("/data/us-calendar.json").then(function (r) { return r.json(); }).then(function (j) {
          evs = j.events.filter(function (e) { return NAMES[e.k]; }).map(function (e) { return { name: NAMES[e.k] + (e.p ? " <i>" + e.p + "</i>" : ""), high: !!HIGH[e.k], ms: nyToMs(e.d, e.t) }; }).sort(function (x, y) { return x.ms - y.ms; });
          draw(panel);
        }).catch(function () {});
        draw(panel); clearInterval(iv); iv = setInterval(function () { if (panel.hidden) clearInterval(iv); else draw(panel); }, 1000);
      } });
  }
})();

// Optional accounts (sign in to save progress across devices): see /account.js.
(function () { var s = document.createElement("script"); s.src = "/account.js?v=4"; s.defer = true; document.head.appendChild(s); })();

// Result numbers roll to their new value when you change an input (risk calculator, eval simulator),
// so you can feel the result change. Always ends on the exact text the tool wrote.
(function () {
  if (!window.MutationObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var SEL = ["#contracts", "#lives", "#dailyLosses", "#winsNeeded", "#passPct"];
  var RE = /^(\D*?)(-?[\d,]*\.?\d+)(\D*)$/;
  SEL.forEach(function (s) {
    var el = document.querySelector(s); if (!el) return;
    var last = el.textContent.trim(), raf = 0, obs;
    obs = new MutationObserver(function () {
      var next = el.textContent.trim(), a = RE.exec(last), b = RE.exec(next);
      var from = a ? parseFloat(a[2].replace(/,/g, "")) : NaN, to = b ? parseFloat(b[2].replace(/,/g, "")) : NaN;
      last = next;
      if (!b || isNaN(from) || isNaN(to) || from === to) return;
      var dec = (b[2].split(".")[1] || "").length, comma = b[2].indexOf(",") > -1, t0 = performance.now(), dur = 380;
      cancelAnimationFrame(raf);
      function step(t) {
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3), v = from + (to - from) * e;
        var n = v.toFixed(dec); if (comma) n = Number(n).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
        el.textContent = p < 1 ? b[1] + n + b[3] : next; obs.takeRecords(); // ignore our own writes
        if (p < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    });
    obs.observe(el, { childList: true, characterData: true, subtree: true });
  });
})();
