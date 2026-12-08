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
      ["You", [["/progress", "My progress"], ["/league", "Weekly league"], ["/review", "Review my mistakes"], ["/certificate", "Course certificate"]]],
      ["Start here", [["/quiz", "What kind of trader are you?"], ["/today", "Today's market brief"], ["/learn/", "Free course"], ["/playground", "Playgrounds"], ["/glossary", "Glossary"], ["/cheatsheet", "Cheat sheet"]]],
      ["Plan a trade", [["/plan", "Trading plan builder"], ["/risk", "Risk calculator"], ["/calendar", "News calendar"], ["/sessions", "Session clock"], ["/templates", "Free templates"]]],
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
(function () { var s = document.createElement("script"); s.src = "/account.js?v=6"; s.defer = true; document.head.appendChild(s); })();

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

// ----- Site search: a magnifier in the top bar (or press "/") searches every tool, lesson and glossary term -----
(function () {
  var bar = document.querySelector(".topbar .bar");
  if (!bar) return;
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "srch-btn"; btn.setAttribute("aria-label", "Search the site"); btn.title = "Search (/)";
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var theme = bar.querySelector(".theme-btn");
  theme ? bar.insertBefore(btn, theme) : bar.appendChild(btn);

  var box = document.createElement("div");
  box.className = "srch"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Search");
  box.innerHTML = '<div class="srch-in"><div class="srch-top"><input type="search" placeholder="Search tools, lessons and terms" aria-label="Search" autocomplete="off"><button type="button" class="srch-x">Close</button></div><ul class="srch-res" role="listbox"></ul><p class="srch-tip"></p></div>';
  document.body.appendChild(box);
  var input = box.querySelector("input"), list = box.querySelector(".srch-res"), tip = box.querySelector(".srch-tip");
  var data = null, sel = 0, items = [];
  var POPULAR = ["/risk", "/learn/", "/today", "/calendar", "/journal", "/clash"];

  function load() {
    if (data) return Promise.resolve(data);
    return fetch("/data/search.json?v=5").then(function (r) { return r.json(); }).then(function (j) { data = j; return j; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function score(e, q, words) {
    var t = e.t.toLowerCase(), d = e.d.toLowerCase(), s = 0;
    if (t === q) s += 100; else if (t.indexOf(q) === 0) s += 60; else if (t.indexOf(q) > -1) s += 40;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (t.indexOf(w) > -1) s += 12; else if (d.indexOf(w) > -1) s += 4; else return 0;
    }
    if (e.k === "Tool") s += 3;
    return s;
  }
  function render() {
    var q = input.value.trim().toLowerCase();
    if (!data) { list.innerHTML = ""; tip.textContent = "Loading…"; return; }
    if (!q) {
      items = POPULAR.map(function (u) { return data.filter(function (e) { return e.u === u; })[0]; }).filter(Boolean);
      tip.textContent = "Popular. Try “risk”, “FVG” or “CPI”.";
    } else {
      var words = q.split(/\s+/);
      items = data.map(function (e) { return [score(e, q, words), e]; }).filter(function (x) { return x[0] > 0; })
        .sort(function (a, b) { return b[0] - a[0]; }).slice(0, 8).map(function (x) { return x[1]; });
      tip.textContent = items.length ? "" : "Nothing matches that. Try a shorter word.";
    }
    sel = 0;
    list.innerHTML = items.map(function (e, i) {
      return '<li role="option"' + (i === 0 ? ' aria-selected="true"' : "") + '><a href="' + esc(e.u) + '"><span class="srch-k">' + esc(e.k) + "</span><b>" + esc(e.t) + "</b><small>" + esc(e.d) + "</small></a></li>";
    }).join("");
  }
  function mark() { [].forEach.call(list.children, function (li, i) { li.setAttribute("aria-selected", i === sel ? "true" : "false"); if (i === sel) li.scrollIntoView({ block: "nearest" }); }); }
  function open() {
    box.hidden = false; document.body.classList.add("srch-open"); input.value = ""; render();
    load().then(render).catch(function () { tip.textContent = "Search couldn't load. Check your connection."; });
    setTimeout(function () { input.focus(); }, 20);
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "search-open", title: "Search opened", event: true });
  }
  function close() { box.hidden = true; document.body.classList.remove("srch-open"); btn.focus(); }
  btn.addEventListener("click", open);
  box.querySelector(".srch-x").addEventListener("click", close);
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  input.addEventListener("input", render);
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { sel = Math.min(sel + 1, items.length - 1); mark(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); mark(); e.preventDefault(); }
    else if (e.key === "Enter" && items[sel]) { location.href = items[sel].u; }
    else if (e.key === "Escape") close();
  });
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (e.key === "/" && box.hidden && tag !== "input" && tag !== "textarea" && tag !== "select" && !e.target.isContentEditable) { e.preventDefault(); open(); }
    else if (e.key === "Escape" && !box.hidden) close();
  });
})();

// ----- Phone tab bar: Home, Tools, Learn, Clash, Discord, always one tap away (phones only, not on /links) -----
(function () {
  var path = location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/";
  if (path === "/links" || !document.querySelector(".topbar")) return;
  var I = {
    home: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    tools: '<rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/>',
    learn: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="2"/>',
    clash: '<path d="M8 3v3M8 17v4M16 5v3M16 15v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="5.5" y="6" width="5" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="8" width="5" height="7" rx="1" fill="currentColor"/>',
    discord: '<path d="M18.6 5.6A15 15 0 0 0 14.9 4.5l-.5 1a13.8 13.8 0 0 0-4.8 0l-.5-1a15 15 0 0 0-3.7 1.1C3.1 9.2 2.5 12.7 2.8 16.2a15 15 0 0 0 4.6 2.3l1-1.6a9.8 9.8 0 0 1-1.6-.8l.4-.3a10.7 10.7 0 0 0 9.4 0l.4.3c-.5.3-1 .6-1.6.8l1 1.6a15 15 0 0 0 4.6-2.3c.4-4-.7-7.5-2.4-10.6zM9.3 14c-.9 0-1.7-.8-1.7-1.9s.7-1.9 1.7-1.9 1.7.9 1.7 1.9-.8 1.9-1.7 1.9zm5.4 0c-.9 0-1.7-.8-1.7-1.9s.7-1.9 1.7-1.9 1.7.9 1.7 1.9-.8 1.9-1.7 1.9z" fill="currentColor"/>'
  };
  var TABS = [
    ["home", "Home", "/", function (p) { return p === "/"; }],
    ["tools", "Tools", "/tools", function (p) { return /^\/(tools|risk|today|calendar|sessions|replay|journal|tracker|prop-calculator|simulator|backtests|cheatsheet)$/.test(p); }],
    ["learn", "Learn", "/learn/", function (p) { return p.indexOf("/learn") === 0 || p === "/glossary" || p === "/videos"; }],
    ["clash", "Clash", "/clash", function (p) { return p === "/clash"; }],
    ["discord", "Discord", "https://discord.gg/6UCdDEGptX", function (p) { return p === "/community"; }]
  ];
  var nav = document.createElement("nav");
  nav.className = "tabbar"; nav.setAttribute("aria-label", "Quick links");
  nav.innerHTML = TABS.map(function (t) {
    var ext = t[2].indexOf("http") === 0, on = t[3](path);
    return '<a href="' + t[2] + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + (on ? ' aria-current="page"' : "") +
      ' data-goatcounter-click="tabbar-' + t[0] + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + I[t[0]] + "</svg><span>" + t[1] + "</span></a>";
  }).join("");
  document.body.appendChild(nav);
  document.body.classList.add("has-tabbar");
})();

// ----- "What's next?" at the bottom of each tool: two tools that naturally come after this one -----
(function () {
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var T = {
    risk: ["Risk calculator", "Size your trade from your stop."],
    journal: ["Trade journal", "Log the trade and watch your stats build."],
    replay: ["Replay simulator", "Practise the setup on real past charts."],
    clash: ["Candle Clash", "Today's chart: higher or lower?"],
    today: ["Today", "What moves the market today."],
    calendar: ["News calendar", "Check when the big news hits."],
    sessions: ["Session clock", "Which markets are open right now."],
    tracker: ["Eval tracker", "See how close you are to passing."],
    "prop-calculator": ["Prop calculator", "How many contracts your eval allows."],
    simulator: ["Pass simulator", "Your odds of passing, from 10,000 tries."],
    learn: ["Free course", "Short lessons with charts and drills."],
    plan: ["Trading plan", "Write your rules down before you trade."],
    glossary: ["Glossary", "Every trading word in plain English."]
  };
  var NEXT = {
    "/risk": ["journal", "calendar"], "/plan": ["journal", "risk"], "/journal": ["replay", "risk"], "/replay": ["journal", "clash"],
    "/clash": ["replay", "learn"], "/today": ["calendar", "risk"], "/calendar": ["today", "sessions"],
    "/sessions": ["calendar", "today"], "/tracker": ["prop-calculator", "simulator"],
    "/prop-calculator": ["simulator", "tracker"], "/simulator": ["tracker", "risk"],
    "/glossary": ["learn", "clash"], "/cheatsheet": ["learn", "glossary"], "/backtests": ["journal", "replay"]
  };
  var picks = NEXT[path], foot = document.querySelector("body > footer, footer");
  if (!picks || !foot) return;
  var sec = document.createElement("section");
  sec.className = "nx"; sec.setAttribute("aria-labelledby", "nx-h");
  sec.innerHTML = '<h2 id="nx-h">What’s next?</h2><div class="nx-row">' + picks.map(function (k) {
    var href = k === "learn" ? "/learn/" : "/" + k, shot = k === "learn" ? "learn" : k;
    return '<a class="nx-card" href="' + href + '" data-goatcounter-click="next-' + path.slice(1) + "-" + k + '">' +
      '<img src="/images/tools/shots/' + shot + '.webp?v=4" alt="" width="960" height="600" loading="lazy" decoding="async">' +
      "<span><b>" + T[k][0] + " ›</b><small>" + T[k][1] + "</small></span></a>";
  }).join("") + "</div>";
  foot.parentNode.insertBefore(sec, foot);
})();

// ----- XP and levels: worked out from progress the site already saves, so it's right from day one
// and follows signed-in users to every device. Nothing extra is stored except the last level you saw.
(function () {
  var bar = document.querySelector(".topbar .bar");
  if (!bar) return;
  var LEVELS = [[0, "New trader"], [50, "Chart reader"], [150, "Candle spotter"], [300, "Risk manager"], [500, "Setup hunter"],
    [800, "Planner"], [1200, "Disciplined"], [1700, "Consistent"], [2300, "Funded-ready"], [3000, "Pro mindset"]];
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function todayKey() { var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return p.year + "-" + p.month + "-" + p.day; }  // UK date, same as Candle Clash

  function compute() {
    var course = (get("bxt-course-v1", {}) || {}).done || {};
    var clash = get("daily-direction-v1", {}) || {}, daily = clash.daily || {}, prac = (clash.practice || {}).played || 0;
    var journal = get("bxt-journal-v1", []); if (!Array.isArray(journal)) journal = [];
    var lessons = Object.keys(course).length, days = Object.keys(daily).length;
    var tst = get("bxt-tests-v1", {}) || {}, tests = Object.keys(tst).filter(function (k) { return tst[k] >= 80; }).length;
    var rv = get("bxt-review-v1", {}) || {}, mast = rv._m || 0, now = Date.now();
    var due = Object.keys(rv).filter(function (k) { return k.charAt(0) !== "_" && rv[k].due <= now; }).length;
    var pl = get("bxt-plan-v1", null), planDone = !!(pl && pl.setup && pl.markets && pl.markets.length);
    var right = Object.keys(daily).filter(function (k) { return daily[k] && daily[k].correct; }).length;
    var ms = get("bxt-mastery-v1", {}) || {}, mlessons = Object.keys(ms).filter(function (k) { return ms[k] === 3; }).length;
    var rows = [
      ["Lessons finished", lessons, lessons * 30, "30 each"],
      ["Candle Clash days played", days, days * 15 + right * 10, "15 a day, +10 if right"],
      ["Clash practice rounds", Math.min(prac, 50), Math.min(prac, 50) * 2, "2 each, up to 50"],
      ["Trades in your journal", Math.min(journal.length, 100), Math.min(journal.length, 100) * 5, "5 each, up to 100"],
      ["Trader style quiz", get("bxt-trader-type", null) ? 1 : 0, get("bxt-trader-type", null) ? 20 : 0, "20 once"],
      ["Level tests passed", tests, tests * 50, "50 each"],
      ["Mistakes mastered", mast, mast * 5, "5 each"],
      ["Lessons mastered", mlessons, mlessons * 20, "20 each"],
      ["Trading plan written", planDone ? 1 : 0, planDone ? 30 : 0, "30 once"]
    ];
    var xp = rows.reduce(function (s, r) { return s + r[2]; }, 0), lv = 0;
    while (lv + 1 < LEVELS.length && xp >= LEVELS[lv + 1][0]) lv++;
    return { xp: xp, lv: lv, rows: rows, playedToday: !!daily[todayKey()], course: course, quiz: !!get("bxt-trader-type", null), journal: journal.length, due: due, plan: planDone };
  }

  window.BXXP = { compute: compute, levels: LEVELS };
  var chip = document.createElement("button");
  chip.type = "button"; chip.className = "xp-chip"; chip.setAttribute("aria-haspopup", "dialog"); chip.setAttribute("aria-expanded", "false");
  var srch = bar.querySelector(".srch-btn"), theme = bar.querySelector(".theme-btn");
  bar.insertBefore(chip, srch ? srch.nextSibling : theme);

  var panel = document.createElement("div");
  panel.className = "xp-pop"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Your level");
  document.body.appendChild(panel);
  var lessons = null;

  function paintChip(s) {
    var next = LEVELS[s.lv + 1], base = LEVELS[s.lv][0], pc = next ? Math.round(100 * (s.xp - base) / (next[0] - base)) : 100;
    chip.innerHTML = '<span class="xp-lv">Lv ' + (s.lv + 1) + '</span><span class="xp-pts">' + s.xp + ' XP</span><i style="width:' + pc + '%"></i>';
    chip.setAttribute("aria-label", "Level " + (s.lv + 1) + ", " + s.xp + " XP. Open your progress");
  }
  function nextStep(s) {
    if (!s.playedToday) return ["/clash", "Play today's Candle Clash", "+15 XP, +10 more if you're right"];
    if (s.due) return ["/review", "Review " + s.due + " mistake" + (s.due === 1 ? "" : "s"), "+5 XP for each one you master"];
    if (lessons) {
      var tt = (get("bxt-trader-type", {}) || {}).t, path = window.BX_PATHS && BX_PATHS[tt], T = {};
      lessons.forEach(function (x) { T[x[0]] = x[1]; });
      var pid = path && path.filter(function (id) { return !s.course[id]; })[0];
      if (pid) return ["/learn/" + pid, "Your path: " + (T[pid] || pid), "+30 XP when you pass its quiz"];
      var l = lessons.filter(function (x) { return !s.course[x[0]]; })[0]; if (l) return ["/learn/" + l[0], "Next lesson: " + l[1], "+30 XP when you pass its quiz"];
    }
    if (!s.quiz) return ["/quiz", "Take the trader style quiz", "+20 XP, takes a minute"];
    if (!s.plan && Object.keys(s.course).length >= 5) return ["/plan", "Write your trading plan", "+30 XP, takes 5 minutes"];
    if (s.journal < 100) return ["/journal", "Log a trade in your journal", "+5 XP per trade"];
    return ["/replay", "Practise in the replay simulator", "Keep your skills sharp"];
  }
  function paintPanel(s) {
    var next = LEVELS[s.lv + 1], base = LEVELS[s.lv][0], pc = next ? Math.round(100 * (s.xp - base) / (next[0] - base)) : 100, step = nextStep(s);
    panel.innerHTML = '<div class="xp-in"><p class="xp-k">Level ' + (s.lv + 1) + '</p><h2>' + LEVELS[s.lv][1] + "</h2>" +
      '<div class="xp-bar"><i style="width:' + pc + '%"></i></div><p class="xp-sub">' + (next ? s.xp + " / " + next[0] + " XP to <b>" + next[1] + "</b>" : s.xp + " XP. Top level reached.") + "</p>" +
      '<a class="xp-next" href="' + step[0] + '"><small>Your next step</small><b>' + step[1] + " ›</b><span>" + step[2] + "</span></a>" +
      '<a class="xp-league" href="/progress"><span>My progress</span><b>Everything in one place ›</b></a>' +
      '<a class="xp-league" href="/league"><span>Weekly league</span><b>' + (window.BXLeague ? BXLeague.week() : 0) + " XP this week ›</b></a>" +
      '<details class="xp-how"><summary>How you earn XP</summary><ul>' + s.rows.map(function (r) { return "<li><span>" + r[0] + " <em>(" + r[3] + ")</em></span><b>" + r[2] + "</b></li>"; }).join("") + "</ul>" +
      '<p>Worked out from your progress on this device. Sign in to keep it on every device.</p></details>' +
      '<button type="button" class="xp-theme">Switch dark mode</button></div>';
    panel.querySelector(".xp-theme").addEventListener("click", function () { var t = document.querySelector(".theme-btn"); if (t) t.click(); });
  }
  function place() {
    var r = chip.getBoundingClientRect(), w = Math.min(340, window.innerWidth - 24);
    panel.style.width = w + "px"; panel.style.top = (r.bottom + 8 + window.scrollY) + "px";
    panel.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w)) + "px";
  }
  function refresh() { var s = compute(); paintChip(s); if (!panel.hidden) paintPanel(s); return s; }
  function open() {
    var s = refresh(); paintPanel(s); panel.hidden = false; place(); chip.setAttribute("aria-expanded", "true");
    if (!lessons) fetch("/data/lessons.json?v=2").then(function (r) { return r.json(); }).then(function (j) { lessons = j; if (!panel.hidden) paintPanel(compute()); }).catch(function () {});
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "xp-open", title: "XP panel opened", event: true });
  }
  function close() { panel.hidden = true; chip.setAttribute("aria-expanded", "false"); }
  chip.addEventListener("click", function (e) { e.stopPropagation(); panel.hidden ? open() : close(); });
  document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== chip) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { close(); chip.focus(); } });
  window.addEventListener("resize", function () { if (!panel.hidden) place(); });

  // Level-up message, once per new level
  var s0 = refresh(), seen = get("bxt-xp-seen", null);
  if (seen === null) { try { localStorage.setItem("bxt-xp-seen", String(s0.lv)); } catch (e) {} }
  function checkUp() {
    var s = refresh(), was = get("bxt-xp-seen", s.lv);
    try { document.dispatchEvent(new CustomEvent("bx-xpchange", { detail: s })); } catch (e) {}
    if (s.lv > was) {
      try { localStorage.setItem("bxt-xp-seen", String(s.lv)); } catch (e) {}
      var t = document.createElement("div"); t.className = "xp-toast"; t.setAttribute("role", "status");
      t.innerHTML = "<b>Level up!</b> You're now Level " + (s.lv + 1) + ": " + LEVELS[s.lv][1];
      if (window.BXFx) BXFx.confetti();
      document.body.appendChild(t); setTimeout(function () { t.classList.add("on"); }, 30);
      setTimeout(function () { t.classList.remove("on"); setTimeout(function () { t.remove(); }, 400); }, 4200);
    }
  }
  checkUp();
  // Update straight away when a tool saves progress on this page, or another tab does
  var WATCH = ["bxt-course-v1", "daily-direction-v1", "bxt-journal-v1", "bxt-trader-type", "bxt-tests-v1", "bxt-review-v1", "bxt-plan-v1", "bxt-mastery-v1", "bxt-saved-v1", "bxt-market"], timer = null;
  var rawSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { rawSet.apply(this, arguments); if (this === localStorage && WATCH.indexOf(k) > -1) { clearTimeout(timer); timer = setTimeout(checkUp, 300); } };
  window.addEventListener("storage", function (e) { if (WATCH.indexOf(e.key) > -1) checkUp(); });
  document.addEventListener("bxt:xp", function () { setTimeout(checkUp, 300); });
})();

// ----- "How you compare": anonymous quiz stats in Supabase (see _build/quiz-stats.sql).
// If the database functions aren't there yet, every call quietly does nothing.
(function () {
  var URL_ = "https://slodbtbaxiibgvtggasj.supabase.co/rest/v1/rpc/", KEY = "sb_publishable_Uh1EFWACwfNcZf9eVfhkZA_umjcXy_r";
  function secret() {
    var k = null; try { k = localStorage.getItem("bxt-voter-key"); } catch (e) {}
    if (!k || k.length < 24) {
      var a = new Uint8Array(18); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
      k = Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      try { localStorage.setItem("bxt-voter-key", k); } catch (e) {}
    }
    return k;
  }
  function rpc(fn, body) {
    return fetch(URL_ + fn, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.status === 204 ? null : r.json(); });
  }
  window.BXStats = {
    answer: function (quiz, q, ok) { return rpc("quiz_answer", { p_secret: secret(), p_quiz: quiz, p_q: q, p_correct: !!ok }).catch(function () {}); },
    quiz: function (quiz) { return rpc("quiz_stats", { p_quiz: quiz }).catch(function () { return null; }); },
    style: function (t) { return rpc("style_vote", { p_secret: secret(), p_style: t }).catch(function () {}); },
    styles: function () { return rpc("style_stats").catch(function () { return null; }); }
  };
})();

// ----- Learning paths: 8 lessons picked for each trading style (from the /quiz result) -----
window.BX_PATHS = {
  s: ["candlesticks", "setting-up-your-charts", "timeframes", "order-types", "pips-lots-and-spreads", "position-sizing", "stop-loss-placement", "trading-sessions", "fomo-and-overtrading", "a-daily-routine"],
  d: ["candlesticks", "setting-up-your-charts", "trading-sessions", "support-and-resistance", "liquidity", "break-of-structure", "order-blocks", "trading-indices-and-futures", "cpi-and-inflation", "position-sizing", "a-daily-routine", "a-full-trade"],
  w: ["candlesticks", "setting-up-your-charts", "timeframes", "trends-and-ranges", "support-and-resistance", "supply-and-demand", "trend-lines-and-channels", "fibonacci", "trading-forex", "risk-to-reward", "trading-plan"],
  p: ["what-you-can-trade", "how-the-market-moves", "interest-rates", "cpi-and-inflation", "risk-on-risk-off", "trading-gold", "moving-averages", "leverage", "position-sizing", "losing-streaks"]
};
(function () {
  var anchor = document.querySelector("main.course .lts-h");
  if (!anchor) return;
  var NAMES = { s: "Scalper", d: "Day trader", w: "Swing trader", p: "Position trader" };
  var type = null, done = {};
  try { type = (JSON.parse(localStorage.getItem("bxt-trader-type")) || {}).t; } catch (e) {}
  try { done = (JSON.parse(localStorage.getItem("bxt-course-v1")) || {}).done || {}; } catch (e) {}
  var box = document.createElement("section");
  box.className = "lpath"; box.id = "your-path";
  anchor.parentNode.insertBefore(box, anchor);
  if (!type || !BX_PATHS[type]) {
    box.innerHTML = '<p class="lpath-k">Not sure where to start?</p><h2>Get your own learning path</h2><p>Take the 1-minute quiz and get 8 lessons picked for the way you trade.</p><a class="lpath-go" href="/quiz">Take the quiz ›</a>';
    return;
  }
  var ids = BX_PATHS[type];
  fetch("/data/lessons.json?v=2").then(function (r) { return r.json(); }).then(function (all) {
    var T = {}; all.forEach(function (l) { T[l[0]] = l[1]; });
    var n = ids.filter(function (id) { return done[id]; }).length, next = ids.filter(function (id) { return !done[id]; })[0];
    box.innerHTML = '<p class="lpath-k">Your path · ' + NAMES[type] + '</p><h2>' + (next ? n + " of 8 done" : "Path complete 🎉") + "</h2>" +
      '<div class="lpath-bar"><i style="width:' + (100 * n / 8) + '%"></i></div>' +
      '<ol class="lpath-list">' + ids.map(function (id) {
        return '<li class="' + (done[id] ? "done" : id === next ? "next" : "") + '"><a href="/learn/' + id + '">' + (T[id] || id) + "</a></li>";
      }).join("") + "</ol>" +
      (next ? '<a class="lpath-go" href="/learn/' + next + '">' + (n ? "Carry on: " : "Start: ") + (T[next] || next) + " ›</a>" : '<a class="lpath-go" href="/quiz">Retake the quiz for a new path ›</a>') +
      '<p class="lpath-small">Not your style? <a href="/quiz">Retake the quiz</a> or pick any level below.</p>';
  }).catch(function () { box.remove(); });
})();

// ----- Tap a word in a lesson to see what it means (terms from data/glossary.json) -----
(function () {
  var main = document.querySelector("main.lesson");
  if (!main) return;
  var SEL = ".l-idea, .l-box p:not(.l-h), .l-why, .l-sec > p, .l-sec li";
  fetch("/data/glossary.json?v=2").then(function (r) { return r.json(); }).then(function (terms) {
    var here = (main.dataset.id || "");
    var title = ((main.querySelector("h1") || {}).textContent || "").toLowerCase();
    // Longest phrases first, so "fair value gap" wins over "gap"; skip very short or generic words
    var list = [];
    terms.forEach(function (t) { (t.m || []).forEach(function (w) {
      if (w.length < 3 && !/^[A-Z]{2}$/.test(w)) return;
      if (/^(range|size|plan|journal|target|stops|short|long|contract|edge|session|candle|candles|1%|ES|NQ|index|ask|bid)$/i.test(w)) return;
      list.push([w, t]);
    }); });
    list.sort(function (a, b) { return b[0].length - a[0].length; });
    var used = {}, count = 0, MAX = 10;
    var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
    main.querySelectorAll(SEL).forEach(function (el) {
      if (count >= MAX || el.closest(".qz, .dr, figure, a")) return;
      list.forEach(function (pair) {
        var w = pair[0], t = pair[1];
        if (count >= MAX || used[t.id] || t.l === here || title.indexOf(t.t.toLowerCase()) > -1) return;
        var caseSens = /^[A-Z0-9]{2,5}s?$/.test(w);   // FVG, RSI, NFP: match capitals only
        var re = new RegExp("(^|[^\\w-])(" + esc(w) + ")(?![\\w-])", caseSens ? "" : "i");
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
          return n.parentNode.closest("a, button, .gl-term, code") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
        var node;
        while ((node = walker.nextNode())) {
          var m = re.exec(node.nodeValue);
          if (!m) continue;
          var start = m.index + m[1].length, word = m[2];
          var after = node.splitText(start); after.nodeValue = after.nodeValue.slice(word.length);
          var b = document.createElement("button");
          b.type = "button"; b.className = "gl-term"; b.textContent = word; b.dataset.term = t.id;
          b.setAttribute("aria-label", word + ": what does it mean?");
          after.parentNode.insertBefore(b, after);
          used[t.id] = 1; count++;
          break;
        }
      });
    });
    if (!count) return;
    var byId = {}; terms.forEach(function (t) { byId[t.id] = t; });
    var pop = document.createElement("div");
    pop.className = "gl-pop"; pop.hidden = true; pop.setAttribute("role", "dialog");
    document.body.appendChild(pop);
    var cur = null;
    function close() { pop.hidden = true; if (cur) cur.setAttribute("aria-expanded", "false"); cur = null; }
    main.addEventListener("click", function (e) {
      var b = e.target.closest(".gl-term"); if (!b) return;
      e.stopPropagation();
      if (cur === b) { close(); return; }
      var t = byId[b.dataset.term]; if (!t) return;
      cur = b; b.setAttribute("aria-expanded", "true");
      pop.innerHTML = "<b>" + t.t.replace(/</g, "&lt;") + "</b><p>" + t.d.replace(/</g, "&lt;") + "</p><p class=\"gl-links\">" +
        (t.l && t.l !== here ? '<a href="/learn/' + t.l + '">Lesson ›</a>' : "") + '<a href="/glossary#' + t.id + '">Glossary ›</a></p>';
      pop.hidden = false;
      var r = b.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 24);
      pop.style.width = w + "px";
      pop.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + "px";
      pop.style.top = (r.bottom + window.scrollY + 8) + "px";
      if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "term-" + t.id, title: "Term tapped: " + t.t, event: true });
    });
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }).catch(function () {});
})();

// ----- Lessons: reading time, a thin reading-progress bar, and a share button -----
(function () {
  var main = document.querySelector("main.lesson");
  if (!main) return;
  // Reading time from the lesson text (not the quiz, drills or charts), at ~200 words a minute
  var words = 0;
  main.querySelectorAll(".l-idea, .l-box p, .l-why, .l-sec > p, .l-sec li").forEach(function (el) { words += (el.textContent.match(/\S+/g) || []).length; });
  var mins = Math.max(1, Math.round(words / 200));
  var kick = main.querySelector(".kicker");
  if (kick) kick.appendChild(document.createTextNode(" · " + mins + " min read"));
  // Reading progress bar under the top bar
  var bar = document.createElement("div");
  bar.className = "read-prog"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>";
  document.body.appendChild(bar);
  var fill = bar.firstChild, ticking = false;
  function upd() {
    ticking = false;
    var r = main.getBoundingClientRect(), total = r.height - window.innerHeight * 0.6;
    var pc = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    fill.style.transform = "scaleX(" + pc + ")";
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
  // Share this lesson, just above the previous / next lesson links
  var nav = main.querySelector(".l-nav");
  if (nav) {
    var title = ((main.querySelector("h1") || {}).textContent || "this lesson").trim();
    var p = document.createElement("p"); p.className = "l-share";
    p.innerHTML = '<button type="button">Share this lesson</button><span aria-live="polite"></span>';
    nav.parentNode.insertBefore(p, nav);
    var b = p.querySelector("button"), msg = p.querySelector("span");
    b.addEventListener("click", function () {
      var url = location.origin + location.pathname, text = title + ", explained simply with charts. Free lesson from BXTrades:";
      if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "share-lesson-" + (main.dataset.id || ""), title: "Lesson shared", event: true });
      if (navigator.share) { navigator.share({ title: title, text: text, url: url }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(function () { msg.textContent = "Link copied"; setTimeout(function () { msg.textContent = ""; }, 2200); });
    });
  }
})();

// ----- Glossary: one group per page, with tabs and Previous / Next. Links to a term (/glossary#fvg) open its page. -----
(function () {
  var tabs = document.querySelector(".gl-tabs");
  if (!tabs) return;
  var secs = [].slice.call(document.querySelectorAll(".gl-grp")), search = document.getElementById("gloss-search");
  function groupOf(hash) {
    var id = (hash || "").replace(/^#/, ""); if (!id) return null;
    var el = document.getElementById(id); if (!el) return null;
    var sec = el.closest(".gl-grp"); return sec ? sec.dataset.g : null;
  }
  var cur = groupOf(location.hash) || secs[0].dataset.g;
  var tb = document.querySelector(".topbar");
  function stick() { tabs.style.top = (tb ? tb.offsetHeight : 0) + "px"; }
  stick(); window.addEventListener("resize", stick);
  function toList() {   // back to the top of the list, just under the tabs
    var anchor = search || tabs, y = anchor.getBoundingClientRect().top + window.scrollY - (tb ? tb.offsetHeight : 0) - 12;
    if (window.scrollY > y) window.scrollTo(0, y);
  }
  function show(g, scrollTo) {
    cur = g;
    var searching = search && search.value.trim();
    secs.forEach(function (s) { s.classList.toggle("on", searching ? true : s.dataset.g === g); });
    tabs.querySelectorAll("a").forEach(function (a) { a.setAttribute("aria-current", !searching && a.dataset.g === g ? "page" : "false"); });
    document.body.classList.toggle("gl-searching", !!searching);
    if (scrollTo) {
      var t = document.getElementById(scrollTo);
      if (t) setTimeout(function () { t.scrollIntoView({ block: scrollTo.indexOf("g-") === 0 ? "start" : "center" }); }, 0);
    }
    var on = tabs.querySelector('[aria-current="page"]'); if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest", inline: "center" });
  }
  // Tabs and Previous / Next: switch page and go back to the top of the list
  document.addEventListener("click", function (e) {
    var a = e.target.closest(".gl-tabs a, .gl-pager a"); if (!a) return;
    e.preventDefault();
    if (search && search.value) { search.value = ""; search.dispatchEvent(new Event("input")); }
    var g = a.getAttribute("href").replace("#g-", "");
    history.replaceState(null, "", "#g-" + g);
    show(g); toList();
  });
  window.addEventListener("hashchange", function () { var g = groupOf(location.hash); if (g) show(g, location.hash.slice(1)); });
  if (search) search.addEventListener("input", function () { show(cur); });
  show(cur, location.hash ? location.hash.slice(1) : null);
})();

// ----- Level tests: show passed tests and best scores on the course page and lesson links -----
(function () {
  var links = document.querySelectorAll("[data-test]");
  if (!links.length) return;
  var t = {}; try { t = JSON.parse(localStorage.getItem("bxt-tests-v1")) || {}; } catch (e) {}
  links.forEach(function (a) {
    var best = t[a.dataset.test]; if (best == null) return;
    var res = a.querySelector("[data-test-res]");
    if (res) res.textContent = best >= 80 ? "✓ Passed · best " + best + "%" : "Best so far: " + best + "%";
    var tile = document.getElementById("lt-" + a.dataset.test);
    if (tile && best >= 80) tile.classList.add("tested");
  });
})();

// ----- Course page: mistakes ready to review, and the certificate -----
(function () {
  var main = document.querySelector("main.course"), anchor = main && (document.getElementById("your-path") || main.querySelector(".lts-h"));
  if (!anchor) return;
  var rv = {}, t = {}; try { rv = JSON.parse(localStorage.getItem("bxt-review-v1")) || {}; t = JSON.parse(localStorage.getItem("bxt-tests-v1")) || {}; } catch (e) {}
  var now = Date.now(), keys = Object.keys(rv).filter(function (k) { return k.charAt(0) !== "_"; }), due = keys.filter(function (k) { return rv[k].due <= now; }).length;
  if (keys.length) {
    var a = document.createElement("a"); a.className = "lv-review"; a.href = "/review";
    a.innerHTML = due ? "🔁 " + due + " mistake" + (due === 1 ? "" : "s") + " ready to review <span>· a few minutes ›</span>" : "🔁 Review my mistakes <span>· " + keys.length + " in your pile, next one due soon ›</span>";
    anchor.parentNode.insertBefore(a, anchor);
  }
  var passed = Object.keys(t).filter(function (k) { return t[k] >= 80; }).length, total = document.querySelectorAll(".lv-test").length || 9;
  var c = document.createElement("a"); c.className = "lv-review lv-cert"; c.href = "/certificate";
  c.innerHTML = passed >= total ? "🎓 Your certificate is ready <span>· download and share it ›</span>" : "🎓 Course certificate <span>· pass all " + total + " level tests to unlock it (" + passed + " of " + total + " so far) ›</span>";
  var note = main.querySelector(".c-note"); main.insertBefore(c, note || null);
})();

// ----- Mastery per lesson (the Khan Academy idea) -----
// Attempted → Familiar → Proficient → Mastered. A lesson quiz gets you to Familiar.
// Questions from that lesson in level tests and in Review my mistakes move it up one step when right,
// and down one step when wrong, so Mastered means you still know it later, not just on the day.
(function () {
  var K = "bxt-mastery-v1", NAMES = ["Attempted", "Familiar", "Proficient", "Mastered"];
  var HINT = ["Finish the lesson quiz to reach Familiar.", "Get its questions right in a level test or review to reach Proficient.", "Get it right again on another day to make it Mastered.", "You know this one. Wrong answers later can still drop it a step."];
  // Lessons finished before mastery existed count as Familiar (finishing meant passing the quiz)
  function load() {
    var s = {}, d = {}; try { s = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
    try { d = (JSON.parse(localStorage.getItem("bxt-course-v1")) || {}).done || {}; } catch (e) {}
    Object.keys(d).forEach(function (id) { if (typeof s[id] !== "number") s[id] = 1; });
    return s;
  }
  function store(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} try { window.dispatchEvent(new Event("bx-mastery")); } catch (e) {} }
  window.BXMastery = {
    NAMES: NAMES,
    get: function (l) { var v = load()[l]; return typeof v === "number" ? v : -1; },
    all: load,
    // Finished the lesson's own quiz
    quiz: function (l, allRight) {
      if (!l) return; var s = load(), v = typeof s[l] === "number" ? s[l] : -1;
      s[l] = allRight ? Math.max(v, 1) : (v >= 2 ? v - 1 : Math.max(v, 0)); store(s);
    },
    // A question from this lesson in a level test or a review
    mixed: function (l, ok) {
      if (!l) return; var s = load(), v = typeof s[l] === "number" ? s[l] : -1, t = s._t || (s._t = {}), now = Date.now();
      if (ok) {
        // One step up per lesson per day at most, so "Mastered" means you remembered it on different days
        if (v >= 1 && t[l] && now - t[l] < 20 * 3600e3) return;
        var nv = v >= 1 ? Math.min(v + 1, 3) : 1; if (nv !== v) { s[l] = nv; t[l] = now; }
      } else s[l] = Math.max(0, v - 1);
      store(s);
    }
  };
  function bar(v) { var h = ""; for (var i = 0; i < 4; i++) h += '<i' + (i <= v ? ' class="on m' + v + '"' : "") + "></i>"; return '<span class="mst-bar" aria-hidden="true">' + h + "</span>"; }

  function paint() {
    var s = load();
    // Lesson page: a small mastery line under the title
    var main = document.querySelector("main.lesson[data-id]");
    if (main) {
      var id = main.dataset.id, v = typeof s[id] === "number" ? s[id] : -1, el = main.querySelector(".mst-line");
      if (!el) { el = document.createElement("p"); el.className = "mst-line"; var h1 = main.querySelector("h1"); if (h1) h1.parentNode.insertBefore(el, h1.nextSibling); else return; }
      el.innerHTML = bar(v) + "<span><b>" + (v < 0 ? "Not started" : NAMES[v]) + "</b> · " + (v < 0 ? "Take the quiz at the end to start." : HINT[v]) + "</span>";
    }
    // Course page: dots on every lesson row, a count per level, and course mastery overall
    var rows = document.querySelectorAll(".ls li[data-id]");
    if (!rows.length) return;
    var pts = 0, n = 0, mastered = 0;
    rows.forEach(function (li) {
      var v = typeof s[li.dataset.id] === "number" ? s[li.dataset.id] : -1, a = li.querySelector("a"), m = li.querySelector(".mst-bar");
      n++; pts += v + 1; if (v === 3) mastered++;
      if (m) m.remove();
      if (a) { var tmp = document.createElement("span"); tmp.innerHTML = bar(v); var b = tmp.firstChild; b.title = v < 0 ? "Mastery: not started" : "Mastery: " + NAMES[v]; a.insertBefore(b, a.querySelector(".ls-v") || a.querySelector(".ls-s")); }
    });
    document.querySelectorAll(".lv").forEach(function (lv) {
      var c = 0; lv.querySelectorAll(".ls li[data-id]").forEach(function (li) { if (s[li.dataset.id] === 3) c++; });
      var p = lv.querySelector(".lv-p"); if (!p) return;
      var m = p.querySelector(".mst-c"); if (!m) { m = document.createElement("span"); m.className = "mst-c"; p.appendChild(m); }
      m.textContent = " · " + c + " mastered";
    });
    var cp = document.querySelector(".cprog");
    if (cp) {
      var line = cp.querySelector(".mst-all");
      if (!line) { line = document.createElement("p"); line.className = "mst-all mono"; var after = cp.querySelector("p"); cp.insertBefore(line, after ? after.nextSibling : null); }
      var pc = Math.round(pts / (n * 4) * 100);
      line.innerHTML = '<span class="mst-allbar"><i style="width:' + pc + '%"></i></span> Course mastery <b>' + pc + "%</b> · " + mastered + " mastered" +
        ' <button type="button" class="mst-why" aria-expanded="false">How it works</button><span class="mst-how" hidden>Each lesson goes Attempted, Familiar, Proficient, Mastered. The lesson quiz gets you to Familiar. Right answers on that lesson in level tests and <a href="/review">Review my mistakes</a> move it up, wrong ones move it down.</span>';
    }
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".mst-why"); if (!b) return;
    var h = b.nextElementSibling, open = h.hidden; h.hidden = !open; b.setAttribute("aria-expanded", String(open));
  });
  paint();
  window.addEventListener("bx-mastery", paint);
  window.addEventListener("storage", function (e) { if (!e.key || e.key === K) paint(); });
})();


// ----- Weekly league: XP earned since Monday (UK time), on an opt-in leaderboard (see _build/league.sql).
// The weekly count is kept on this device for everyone; it's only posted once you join on /league,
// under the same private player key and nickname as Candle Clash.
(function () {
  var K = "bxt-league-v1", API = "https://slodbtbaxiibgvtggasj.supabase.co/rest/v1/rpc/", PK = "sb_publishable_Uh1EFWACwfNcZf9eVfhkZA_umjcXy_r";
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(v) { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} }
  function weekKey() {
    var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day)); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
    return d.toISOString().slice(0, 10);
  }
  function secret() {
    var s = null; try { s = localStorage.getItem("cc-player-key"); } catch (e) {}
    if (!s || s.length < 24) {
      var a = new Uint8Array(24); crypto.getRandomValues(a);
      s = Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      try { localStorage.setItem("cc-player-key", s); } catch (e) {}
    }
    return s;
  }
  function rpc(fn, body) {
    return fetch(API + fn, { method: "POST", headers: { apikey: PK, Authorization: "Bearer " + PK, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.status === 204 ? null : r.json(); });
  }
  function state(total) {
    var L = get(K, null), wk = weekKey();
    if (typeof total !== "number") total = window.BXXP ? BXXP.compute().xp : 0;
    if (!L || L.week !== wk) { L = { week: wk, base: total, on: !!(L && L.on), sent: 0 }; put(L); }
    if (total < L.base) { L.base = total; put(L); }   // progress was reset or restored: start the week from here
    L.xp = total - L.base;
    return L;
  }
  var busy = false;
  function sync(total) {
    var L = state(total), nick = ""; try { nick = localStorage.getItem("cc-nick") || ""; } catch (e) {}
    if (!L.on || busy || !nick || L.xp <= (L.sent || 0)) return Promise.resolve(L);
    busy = true;
    return rpc("league_submit", { p_secret: secret(), p_nick: nick, p_xp: L.xp }).then(function () {
      var M = get(K, L); M.sent = L.xp; put(M); return L;
    }, function () { return L; }).then(function (r) { busy = false; return r; });
  }
  window.BXLeague = {
    week: function () { return state().xp; },
    state: state,
    join: function (nick) {
      nick = String(nick || "").trim().slice(0, 24); if (!nick) return Promise.reject(new Error("name"));
      try { localStorage.setItem("cc-nick", nick); } catch (e) {}
      var L = state(); L.on = true; L.sent = -1; put(L);
      return rpc("league_submit", { p_secret: secret(), p_nick: nick, p_xp: L.xp }).then(function () { var M = get(K, L); M.sent = L.xp; put(M); });
    },
    leave: function () { var L = state(); L.on = false; put(L); },
    board: function () { return rpc("league_board", { p_secret: secret() }); },
    sync: sync
  };
  document.addEventListener("bx-xpchange", function (e) { sync(e.detail && e.detail.xp); });
  if (window.BXXP) sync();
})();

// ----- Your progress, in one place: the homepage "welcome back" card, the /progress page and the tab bar dots -----
(function () {
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ukDay(off) {
    var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(Date.now() + (off || 0) * 864e5)).forEach(function (x) { p[x.type] = x.value; });
    return p.year + "-" + p.month + "-" + p.day;
  }
  var lessonsP = null;
  function lessons() { if (!lessonsP) lessonsP = fetch("/data/lessons.json?v=2").then(function (r) { return r.json(); }).catch(function () { return []; }); return lessonsP; }

  function summary() {
    var s = window.BXXP ? BXXP.compute() : { xp: 0, lv: 0, course: {}, due: 0, playedToday: false };
    var clash = get("daily-direction-v1", {}) || {}, daily = clash.daily || {}, days = Object.keys(daily).sort();
    var streak = 0, d = daily[ukDay(0)] ? 0 : 1;   // today not played yet still keeps yesterday's streak alive
    while (daily[ukDay(-d - streak)]) streak++;
    var right = days.filter(function (k) { return daily[k] && daily[k].correct; }).length;
    var j = get("bxt-journal-v1", []); if (!Array.isArray(j)) j = [];
    var ms = window.BXMastery ? BXMastery.all() : {}, mc = [0, 0, 0, 0];
    Object.keys(ms).forEach(function (k) { if (k.charAt(0) !== "_" && ms[k] >= 0 && ms[k] <= 3) mc[ms[k]]++; });
    var tests = get("bxt-tests-v1", {}) || {};
    var L = window.BXLeague ? BXLeague.state() : { xp: 0, on: false };
    return {
      xp: s.xp, lv: s.lv, levels: window.BXXP ? BXXP.levels : [], course: s.course || {}, done: Object.keys(s.course || {}).length,
      due: s.due || 0, playedToday: !!s.playedToday, clashDays: days.length, clashRight: right, streak: streak,
      journal: j, mastery: mc, testsPassed: Object.keys(tests).filter(function (k) { return tests[k] >= 80; }).length,
      league: L, plan: !!s.plan,
      any: days.length > 0 || Object.keys(s.course || {}).length > 0 || j.length > 0
    };
  }
  function nextLesson(sum) {
    return lessons().then(function (all) {
      var tt = (get("bxt-trader-type", {}) || {}).t, path = window.BX_PATHS && BX_PATHS[tt], T = {};
      all.forEach(function (x) { T[x[0]] = x[1]; });
      // Your market's lesson comes first once you've done the basics
      var mk = window.BXMarket && BXMarket.get(), ml = mk && BXMarket.all[mk].l;
      if (ml && !sum.course[ml] && sum.done >= 3 && T[ml]) return [ml, T[ml], true];
      var pid = path && path.filter(function (id) { return !sum.course[id]; })[0];
      if (pid) return [pid, T[pid] || pid, true];
      var l = all.filter(function (x) { return !sum.course[x[0]]; })[0];
      return l ? [l[0], l[1], false] : null;
    });
  }
  window.BXMe = { summary: summary, nextLesson: nextLesson, lessons: lessons };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Tab bar dots: mistakes due (Learn) and today's chart not played yet (Clash, only for people who play)
  function dots() {
    var bar = document.querySelector(".tabbar"); if (!bar) return;
    var sum = summary();
    function dot(href, on, label) {
      var a = bar.querySelector('a[href="' + href + '"]'); if (!a) return;
      a.classList.toggle("has-dot", !!on);
      var sr = a.querySelector(".sr-dot"); if (!sr) { sr = document.createElement("span"); sr.className = "sr-dot sr-only"; a.appendChild(sr); }
      sr.textContent = on ? " (" + label + ")" : "";
    }
    dot("/learn/", sum.due > 0, sum.due + " to review");
    dot("/clash", sum.clashDays > 0 && !sum.playedToday, "today's chart not played");
  }
  dots();
  document.addEventListener("bx-xpchange", dots);

  // Homepage: "Welcome back" card for people with progress, so they're one tap from where they left off
  var hero = document.querySelector("main.ah .ah-hero");
  if (hero) {
    var sum = summary();
    if (sum.any) {
      var box = document.createElement("section");
      box.className = "wb"; box.setAttribute("aria-label", "Pick up where you left off");
      hero.parentNode.insertBefore(box, hero);
      var paint = function (nl) {
        var tiles = [];
        if (nl) tiles.push(["/learn/" + nl[0], nl[2] ? "Your path" : "Carry on", nl[1], "Lesson"]);
        if (sum.due) tiles.push(["/review", "Review", sum.due + " mistake" + (sum.due === 1 ? "" : "s") + " due", "5 min"]);
        tiles.push(["/clash", "Candle Clash", sum.playedToday ? "Played today ✓" : "Today's chart", sum.streak ? sum.streak + " day streak" : "30 seconds"]);
        if (sum.league.on || sum.league.xp) tiles.push(["/league", "Weekly league", sum.league.xp + " XP this week", sum.league.on ? "See the table" : "Join free"]);
        if (sum.journal.length) tiles.push(["/journal#stats", "Journal", sum.journal.length + " trade" + (sum.journal.length === 1 ? "" : "s"), "Your stats"]);
        box.innerHTML = '<div class="wb-head"><h2>Welcome back</h2><a href="/progress">My progress ›</a></div><div class="wb-row">' +
          tiles.slice(0, 4).map(function (t) { return '<a class="wb-t" href="' + t[0] + '" data-goatcounter-click="wb-' + t[0].replace(/[^a-z]/g, "") + '"><small>' + esc(t[1]) + "</small><b>" + esc(t[2]) + "</b><span>" + esc(t[3]) + " ›</span></a>"; }).join("") + "</div>";
      };
      paint(null);
      nextLesson(sum).then(paint);
    }
  }

  // "/" opens search on computers (as on GitHub), unless you're typing somewhere
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = (t && t.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (t && t.isContentEditable)) return;
    var b = document.querySelector(".srch-btn"); if (!b) return;
    e.preventDefault(); b.click();
  });

  // Tools page: quick filter by what you're doing
  var groups = document.querySelectorAll("#tools section.tg");
  if (groups.length > 2) {
    var f = document.createElement("div"); f.className = "tg-filter"; f.setAttribute("role", "group"); f.setAttribute("aria-label", "Show tools for");
    f.innerHTML = '<button type="button" aria-pressed="true" data-g="">All</button>' + Array.prototype.map.call(groups, function (g, i) {
      return '<button type="button" aria-pressed="false" data-g="' + i + '">' + esc(g.querySelector("h2").textContent) + "</button>";
    }).join("");
    groups[0].parentNode.insertBefore(f, groups[0]);
    f.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      Array.prototype.forEach.call(f.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      Array.prototype.forEach.call(groups, function (g, i) { g.hidden = b.dataset.g !== "" && String(i) !== b.dataset.g; });
    });
  }
})();

// ----- Lessons: highlight the section you're reading in the "In this lesson" list -----
(function () {
  var toc = document.querySelector(".l-toc"); if (!toc || !window.IntersectionObserver) return;
  var links = {}, cur = null;
  toc.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var id = e.target.id || (e.target.querySelector("h2[id]") || {}).id;
      if (!links[id] || cur === links[id]) return;
      if (cur) cur.classList.remove("on"); cur = links[id]; cur.classList.add("on");
    });
  }, { rootMargin: "-90px 0px -65% 0px" });
  Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el.closest("section") || el); });
})();

// ----- Your market: one question, then the site opens on what you trade (bxt-market) -----
// Futures, forex, gold, crypto or stocks. Used by the risk calculator, the course ("For you" lesson) and the homepage.
(function () {
  var K = "bxt-market";
  var M = {
    futures: { n: "Futures", l: "trading-indices-and-futures", lt: "Indices and futures", tip: "NQ, ES and the micros" },
    forex: { n: "Forex", l: "trading-forex", lt: "Trading forex", tip: "EUR/USD, GBP/USD and more" },
    gold: { n: "Gold", l: "trading-gold", lt: "Trading gold", tip: "XAU/USD" },
    crypto: { n: "Crypto", l: "trading-crypto", lt: "Trading crypto", tip: "Bitcoin and friends" },
    stocks: { n: "Stocks", l: "what-you-can-trade", lt: "What you can trade", tip: "Shares in companies" }
  };
  function get() { try { var v = localStorage.getItem(K); return M[v] ? v : ""; } catch (e) { return ""; } }
  function set(v) {
    try { if (v) localStorage.setItem(K, v); else localStorage.removeItem(K); } catch (e) {}
    try { if (window.goatcounter && goatcounter.count && v) goatcounter.count({ path: "market-" + v, title: "Market picked: " + v, event: true }); } catch (e) {}
    paint();
  }
  window.BXMarket = { get: get, set: set, all: M };

  function picker(cls) {
    var cur = get(), el = document.createElement("section");
    el.className = "mk " + cls; el.setAttribute("aria-label", "What do you trade?");
    return el;
  }
  function fill(el) {
    var cur = get();
    if (cur) {
      el.innerHTML = '<p class="mk-q">Set up for <b>' + M[cur].n + '</b>. The risk calculator and course start with ' + M[cur].n.toLowerCase() + '.</p>' +
        '<a class="mk-l" href="/learn/' + M[cur].l + '">For you: ' + M[cur].lt + ' ›</a><button type="button" class="mk-x" data-mk-change>Change</button>';
    } else {
      el.innerHTML = '<p class="mk-q">What do you trade?</p><div class="mk-row" role="group">' + Object.keys(M).map(function (k) {
        return '<button type="button" data-mk="' + k + '">' + M[k].n + "</button>";
      }).join("") + "</div>";
    }
  }
  var spots = [];
  function paint() {
    spots.forEach(function (el) { if (el.nodeType === 1) fill(el); });
    try { window.dispatchEvent(new Event("bx-market")); } catch (e) {}
    // Course page: a "For you" tag on your market's lesson
    document.querySelectorAll(".ls li[data-id] .mk-tag").forEach(function (t) { t.remove(); });
    var cur = get();
    if (cur) {
      var li = document.querySelector('.ls li[data-id="' + M[cur].l + '"] .ls-t');
      if (li) { var t = document.createElement("span"); t.className = "mk-tag"; t.textContent = "For you"; li.appendChild(t); }
    }
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-mk]"); if (b) { set(b.dataset.mk); return; }
    var c = e.target.closest("[data-mk-change]"); if (c) { set(""); var sp = c.closest(".mk"); if (sp) { var f = sp.querySelector("button"); if (f) f.focus(); } }
  });
  // Homepage: under the hero (or under the welcome back card). Today page: at the top.
  // Homepage: the existing "Tap a market" line remembers your choice, and its small print shows it
  var mkLine = document.querySelector(".ah-markets .ah-mk"), mkSub = document.querySelector(".ah-markets .ah-mk-sub");
  if (mkLine) {
    mkLine.addEventListener("click", function (e) {
      var a = e.target.closest("a[href*='m=']"); if (!a) return;
      var m = (a.getAttribute("href").match(/m=([a-z]+)/) || [])[1]; if (m === "indices") m = "futures";
      if (M[m]) { try { localStorage.setItem(K, m); } catch (x) {} }
    });
    var subFill = function () {
      var cur = get(); if (!mkSub) return;
      mkSub.innerHTML = cur ? 'Set up for ' + M[cur].n + ' · <a href="/learn/' + M[cur].l + '">For you: ' + M[cur].lt + '</a> · <button type="button" class="mk-x" data-mk-change style="margin:0">Change</button>' : "Tap a market to size a trade in it. We'll remember it.";
    };
    spots.push({ nodeType: 0 }); subFill(); window.addEventListener("bx-market", subFill);
  }
  var td = document.querySelector("main .td-grid, main #td-news");
  if (td && /\/today/.test(location.pathname)) { var g = td.closest(".td-grid") || td; var b2 = picker("mk-today"); g.parentNode.insertBefore(b2, g); spots.push(b2); }
  paint();
})();

// ----- Save for later (like Airbnb wishlists): lessons, glossary terms and tools. Listed on /progress -----
(function () {
  var K = "bxt-saved-v1";
  function all() { try { var v = JSON.parse(localStorage.getItem(K)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function put(v) { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} try { window.dispatchEvent(new Event("bx-saved")); } catch (e) {} }
  function has(u) { return all().some(function (x) { return x.u === u; }); }
  function toggle(item) {
    var v = all(), i = -1;
    v.forEach(function (x, j) { if (x.u === item.u) i = j; });
    if (i >= 0) v.splice(i, 1); else v.unshift({ u: item.u, t: item.t, k: item.k, ts: Date.now() });
    put(v.slice(0, 200));
    try { if (window.goatcounter && goatcounter.count && i < 0) goatcounter.count({ path: "save-" + item.k, title: "Saved: " + item.t, event: true }); } catch (e) {}
    return i < 0;
  }
  window.BXSaved = { all: all, has: has, toggle: toggle, remove: function (u) { put(all().filter(function (x) { return x.u !== u; })); } };
  var ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.2-6 4.2z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function btn(item, small) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "sv" + (small ? " sv-s" : "");
    function show() { var on = has(item.u); b.setAttribute("aria-pressed", String(on)); b.innerHTML = ICON + (small ? '<span class="sr-dot">' + (on ? "Saved" : "Save") + "</span>" : "<span>" + (on ? "Saved" : "Save for later") + "</span>"); b.title = on ? "Saved. Click to remove" : "Save for later"; }
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); toggle(item); show(); b.classList.remove("sv-pop"); void b.offsetWidth; b.classList.add("sv-pop"); });
    window.addEventListener("bx-saved", show);
    show(); return b;
  }
  // Lessons: next to the mastery line under the title
  var main = document.querySelector("main.lesson[data-id]");
  if (main) {
    var h1 = main.querySelector("h1"), spot = main.querySelector(".mst-line") || h1;
    if (spot) spot.parentNode.insertBefore(btn({ u: location.pathname.replace(/\.html$/, ""), t: h1.textContent.trim(), k: "Lesson" }), spot.nextSibling);
  }
  // Glossary: a small bookmark on each term
  document.querySelectorAll("dl.gloss > div[id] > dt").forEach(function (dt) {
    var id = dt.parentNode.id, name = (dt.firstChild && dt.firstChild.nodeType === 3 ? dt.firstChild.textContent : dt.textContent).trim();
    dt.appendChild(btn({ u: "/glossary#" + id, t: name, k: "Word" }, true));
  });
  // Tools: on each tool's tile, and on the tool's own page next to its title
  var TOOLS = { "/journal": "Trade journal", "/risk": "Risk calculator", "/calendar": "News calendar", "/clash": "Candle Clash", "/replay": "Replay simulator",
    "/plan": "Trading plan builder", "/sessions": "Session clock", "/tracker": "Eval tracker", "/prop-calculator": "Prop firm calculator", "/simulator": "Pass simulator",
    "/templates": "Free templates", "/cheatsheet": "Cheat sheet", "/today": "Today", "/review": "Review my mistakes", "/league": "Weekly league" };
  document.querySelectorAll(".tl li > a[href]").forEach(function (a) {
    var u = a.getAttribute("href"); if (!TOOLS[u]) return;
    a.parentNode.classList.add("sv-host"); a.parentNode.appendChild(btn({ u: u, t: TOOLS[u], k: "Tool" }, true));
  });
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  if (TOOLS[path]) {
    var title = document.querySelector("main h1");
    if (title && !title.querySelector(".sv")) { var b = btn({ u: path, t: TOOLS[path], k: "Tool" }, true); b.classList.add("sv-h1"); title.appendChild(b); }
  }
})();

// ----- Tool colours (like Stripe's product pages): one soft colour per tool, used only in small places -----
(function () {
  var C = { "/journal": "#3f8f63", "/risk": "#c39a2c", "/calendar": "#4f7aa8", "/clash": "#b8574a", "/replay": "#7b62a6", "/plan": "#3a8a8a",
    "/sessions": "#c27a3a", "/tracker": "#9a6a8a", "/prop-calculator": "#9a6a8a", "/simulator": "#9a6a8a", "/templates": "#8a7a52",
    "/learn": "#5a6fae", "/playground": "#5a6fae", "/glossary": "#6f7680", "/cheatsheet": "#6f7680", "/today": "#c39a2c", "/review": "#5a6fae", "/league": "#b38f0f", "/progress": "#3f8f63" };
  function key(h) { if (!h) return ""; h = h.replace(/\.html$/, "").replace(/[#?].*$/, ""); if (/^\/learn\//.test(h)) return "/learn"; return h.replace(/\/$/, ""); }
  var me = key(location.pathname);
  if (C[me]) { document.documentElement.style.setProperty("--tool", C[me]); document.body.classList.add("has-tool"); }
  // Tools page tiles and the Explore menu: a small coloured mark
  document.querySelectorAll(".tl li > a[href], #mega .mega-col a[href]").forEach(function (a) {
    var c = C[key(a.getAttribute("href"))]; if (c) { a.style.setProperty("--tool", c); a.classList.add("tool-mark"); }
  });
})();

// ----- Small touches: a tiny buzz on right answers (Android), numbers that count up, a burst of confetti on big moments -----
(function () {
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function buzz(p) { try { if (!calm && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".qz-o, .tst-opts button, .rv-opts button, .rv-o"); if (!b) return;
    setTimeout(function () { if (b.classList.contains("is-right") || b.classList.contains("ok")) buzz(14); }, 40);
  }, true);
  window.BXFx = {
    confetti: function () {
      if (calm) return;
      var box = document.createElement("div"); box.className = "fx-conf"; box.setAttribute("aria-hidden", "true");
      var cols = ["#f6d64a", "#1f7a4d", "#b5392b", "#4f7aa8", "#c27a3a"];
      for (var i = 0; i < 46; i++) {
        var p = document.createElement("i");
        p.style.cssText = "left:" + (40 + Math.random() * 20) + "%;background:" + cols[i % cols.length] + ";--x:" + Math.round((Math.random() - .5) * 760) + "px;--y:" + Math.round(-220 - Math.random() * 380) + "px;--r:" + Math.round(Math.random() * 720) + "deg;animation-delay:" + Math.round(Math.random() * 120) + "ms";
        box.appendChild(p);
      }
      document.body.appendChild(box); setTimeout(function () { box.remove(); }, 1900);
    }
  };
  // Risk calculator: the size counts up to its new value instead of jumping
  var big = document.getElementById("rk-big");
  if (big && !calm && window.MutationObserver) {
    var busy = false, last = 0;
    new MutationObserver(function () {
      if (busy) return;
      var txt = big.textContent, m = txt.match(/^([\d,]*\.?\d+)(.*)$/); if (!m) { last = 0; return; }
      var to = parseFloat(m[1].replace(/,/g, "")), rest = m[2], dec = (m[1].split(".")[1] || "").length, from = last; last = to;
      if (!(to > 0) || from === to) return;
      var t0 = performance.now(), fmt = new Intl.NumberFormat("en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      (function step(now) {
        var k = Math.min(1, (now - t0) / 320), v = from + (to - from) * (1 - Math.pow(1 - k, 3));
        busy = true; big.textContent = fmt.format(v) + rest; busy = false;
        if (k < 1 && big.textContent.slice(-rest.length || undefined) === rest) requestAnimationFrame(step); else { busy = true; big.textContent = txt; busy = false; }
      })(t0);
    }).observe(big, { childList: true, characterData: true, subtree: true });
  }
})();

// ----- Homepage scroll-story: switch the picture to match the step in the middle of the screen -----
(function () {
  var st = document.querySelector(".st"); if (!st || !window.IntersectionObserver) { if (st) st.querySelectorAll(".st-step").forEach(function (x) { x.classList.add("on"); }); return; }
  var steps = st.querySelectorAll(".st-step"), pics = st.querySelectorAll(".st-pic"), cur = -1;
  function show(i) {
    if (i === cur) return; cur = i;
    pics.forEach(function (p) { p.classList.toggle("on", +p.dataset.s === i); });
    steps.forEach(function (s) { s.classList.toggle("on", +s.dataset.s === i); });
    if (i === steps.length - 1) try { if (window.goatcounter && goatcounter.count && !show.done) { show.done = 1; goatcounter.count({ path: "nh-story-end", title: "Story read to the end", event: true }); } } catch (e) {}
  }
  show(0);
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) show(+e.target.dataset.s); }); }, { rootMargin: "-45% 0px -45% 0px" });
  steps.forEach(function (s) { io.observe(s); });
})();
