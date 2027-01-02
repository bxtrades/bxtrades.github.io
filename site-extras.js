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

// Top bar dropdowns (computers only): Free course, Cheat sheets, Tools and News (the next big releases, live).
// They're normal links that also open a panel on hover.
(function () {
  var bar = document.querySelector(".topbar"), links = document.querySelector(".topbar nav.links");
  if (!bar || !links) return;
  var here = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var mobile = window.matchMedia("(max-width: 1010px)");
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
    if (!opts.clickOnly) document.addEventListener("pointerover", function (e) {
      if (e.pointerType !== "mouse" || !hoverMode()) return;
      var onT = trigger.contains(e.target) || (opts.caret && opts.caret.contains(e.target)), onBox = box.contains(e.target);
      if (onT || onBox) { clearTimeout(t); if (onT && panel.hidden) t = setTimeout(function () { m.set(true); }, 120); }
      else if (!panel.hidden) { clearTimeout(t); t = setTimeout(function () { m.set(false); }, 200); }
    });
    if (!opts.clickOnly) document.documentElement.addEventListener("mouseleave", function () { if (hoverMode() && !panel.hidden) { clearTimeout(t); t = setTimeout(function () { m.set(false); }, 200); } });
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

  // ----- Menu, top right: every page in one place (26 Dec 2026). Computers: a panel. Phones: the same list under the big links in the phone menu.
  // New page? Add it here and to the footer (_build/footer.html and shell.py).
  var ALL = [
    ["Learn", [["/learn/", "Free course"], ["/learn/find-your-level", "Find your level"], ["/quiz", "Which trader are you?"], ["/cheatsheet", "Cheat sheets"], ["/glossary", "Glossary"], ["/videos", "Videos"]]],
    ["Practise", [["/replay", "Trading simulator"], ["/learn/real-days", "Real days"], ["/bullrun", "Bull Run"], ["/playground", "Playgrounds"], ["/backtester", "Strategy backtester"], ["/review", "Review my mistakes"]]],
    ["Plan and track", [["/terminal", "BX Terminal"], ["/risk", "Risk calculator"], ["/plan", "Trading plan"], ["/journal", "Trade journal"], ["/templates", "Free templates"], ["/backtests", "Backtests"], ["/tools", "All tools"]]],
    ["Markets today", [["/today", "Today"], ["/calendar", "News calendar"], ["/week-ahead", "Week ahead"], ["/sessions", "Session clock"], ["/market-city", "Market City"]]],
    ["Prop firms", [["/prop-firms", "Compare firms"], ["/deals", "Deals and discounts"], ["/tracker", "Eval tracker"], ["/prop-calculator", "Prop calculator"], ["/simulator", "Pass simulator"], ["/consistency-rule-calculator", "Consistency calculator"]]],
    ["You and BX", [["/progress", "My progress"], ["/league", "Weekly league"], ["/certificate", "Certificate"], ["/about", "About BX"], ["/vote", "Vote on what's next"], ["/media", "Media kit"]]]
  ];
  var allHtml = '<div class="all-cols">' + ALL.map(function (g) {
    return '<section><h2 class="all-h">' + g[0] + "</h2><ul>" + g[1].map(function (l) { return "<li>" + a(l[0], l[1]) + "</li>"; }).join("") + "</ul></section>";
  }).join("") + "</div>";
  var inner = bar.querySelector(".bar");
  if (inner) {
    var allBtn = document.createElement("button");
    allBtn.type = "button"; allBtn.className = "all-btn"; allBtn.setAttribute("aria-label", "Menu: every page");
    allBtn.innerHTML = '<svg viewBox="0 0 20 16" width="17" height="14" aria-hidden="true"><path d="M1 2h18M1 8h18M1 14h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Menu</span>';
    inner.appendChild(allBtn);
    makeMenu(allBtn, "mega-all", allHtml, { desktopOnly: true, isButton: true, clickOnly: true, cls: "mega-all" });
    var phone = document.createElement("div"); phone.className = "links-all"; phone.innerHTML = allHtml; links.appendChild(phone);
  }

  // a card in a menu: link, picture (images/obj), a colour (unused by the look since Dec 2026), name, one short line
  function tile(t) { return '<a class="mm" href="' + t[0] + '" style="--c:' + t[2] + '"' + (t[0].split("#")[0] === here ? ' aria-current="page"' : "") + '><i data-art="' + t[1] + '" aria-hidden="true"></i><span><b>' + t[3] + "</b><small>" + t[4] + "</small></span></a>"; }
  function art(panel) { if (panel.dataset.art || !window.BXArt) return; panel.dataset.art = 1; BXArt(panel); }

  // ----- Tools: the twelve people use most -----
  var toolsLink = links.querySelector('a[href="/tools"]');
  if (toolsLink) {
    var TL = [["/risk", "risk", "#d0843a", "Risk calculator", "How big to trade"], ["/today", "today", "#e3b02e", "Today", "What's happening now"], ["/calendar", "calendar", "#4f7aa8", "News calendar", "Big news, in your time"],
      ["/journal", "journal", "#3f8f63", "Trade journal", "See what works"], ["/replay", "replay", "#4a8f6c", "Trading simulator", "Practise on real charts"], ["/sessions", "sessions", "#c9693f", "Session clock", "Which markets are open"],
      ["/plan", "plan", "#3a8a8a", "Trading plan", "Write your rules down"], ["/tracker", "tracker", "#3f8f63", "Eval tracker", "How close you are to passing"], ["/prop-firms", "prop-firms", "#a8506b", "Prop firms", "Six firms side by side"],
      ["/bullrun", "bullrun", "#c9693f", "Bull Run", "The daily quiz game"], ["/backtester", "backtester", "#3b7a5c", "Strategy backtester", "Test your rules"], ["/terminal", "terminal", "#3f8f63", "BX Terminal", "Your day on one screen"]];
    caretFor(toolsLink);
    makeMenu(toolsLink, "mega-tools", '<div class="mm-grid">' + TL.map(tile).join("") + '</div>' +
      '<div class="mega-foot"><span>All free, no sign-up.</span><a href="/tools">See every tool →</a></div>',
      { desktopOnly: true, cls: "mega-tools", onOpen: art });
  }

  // ----- Cheat sheets: one card each -----
  var sheetLink = links.querySelector('a[href="/cheatsheet"]');
  if (sheetLink) {
    var SH = [["/cheatsheet#basics", "cheatsheet", "#e3b02e", "The basics", "New to this? Start here"], ["/candlestick-patterns-cheat-sheet", "sheet-candles", "#c9693f", "Candlestick patterns", "12 candles worth knowing"], ["/order-types-cheat-sheet", "sheet-orders", "#a8506b", "Order types", "Limit, stop, market and more"], ["/risk-management-cheat-sheet", "sheet-risk", "#c27a3a", "Risk and money", "Sizing, R and losing streaks"],
      ["/chart-patterns-cheat-sheet", "sheet-charts", "#5a6fae", "Chart patterns", "And when each one is wrong"], ["/indicators-cheat-sheet", "sheet-indicators", "#3f8f63", "Indicators", "RSI, MACD, VWAP and more"], ["/smart-money-cheat-sheet", "sheet-smc", "#4a8f6c", "Smart money", "Sweeps, gaps and order blocks"],
      ["/trading-setups-cheat-sheet", "sheet-setups", "#d0843a", "Four setups", "Entry, stop and target"], ["/news-cheat-sheet", "sheet-news", "#4f7aa8", "Big news", "CPI, NFP, the Fed and more"], ["/market-correlation-cheat-sheet", "sheet-markets", "#a8506b", "What moves what", "Dollar, gold, rates and shares"], ["/volume-profile-cheat-sheet", "sheet-volume", "#3a8a8a", "Volume profile", "Busy prices and order flow"],
      ["/trading-sessions-cheat-sheet", "sheet-sessions", "#7a6bb0", "The trading day", "Session times in UK time"], ["/futures-contracts-cheat-sheet", "sheet-contracts", "#b98a2f", "Futures contracts", "What every point is worth"], ["/prop-firm-eval-cheat-sheet", "sheet-evals", "#5f8f52", "Prop firm evals", "Drawdown, traps and a plan"], ["/trading-psychology-cheat-sheet", "sheet-moment", "#c2573f", "In the moment", "When it goes wrong, do this"],
      ["/trading-slang-cheat-sheet", "sheet-slang", "#4f7aa8", "Trading slang", "36 bits of jargon decoded"], ["/win-rate-cheat-sheet", "sheet-win", "#3f8f63", "Win rate and reward", "Do your numbers make money?"], ["/uk-trading-cheat-sheet", "sheet-uk", "#a8506b", "UK trader essentials", "Tax, brokers and US times"]];
    caretFor(sheetLink);
    // Four short groups instead of a wall of eighteen cards (26 Dec 2026)
    var SHG = [["New to trading", ["cheatsheet", "sheet-orders", "sheet-slang", "sheet-uk"]], ["Read a chart", ["sheet-candles", "sheet-charts", "sheet-indicators", "sheet-smc", "sheet-volume"]],
      ["Plan a trade", ["sheet-setups", "sheet-sessions", "sheet-news", "sheet-markets", "sheet-contracts"]], ["Protect your money", ["sheet-risk", "sheet-win", "sheet-moment", "sheet-evals"]]];
    var shRow = function (k) { var t = SH.filter(function (x) { return x[1] === k; })[0]; return '<li><a class="sg" href="' + t[0] + '" style="--c:' + t[2] + '"' + (t[0].split("#")[0] === here ? ' aria-current="page"' : "") + '><i data-art="' + t[1] + '" aria-hidden="true"></i>' + t[3] + "</a></li>"; };
    makeMenu(sheetLink, "mega-sheets", '<div class="sg-cols">' + SHG.map(function (g) { return '<section><h2 class="all-h">' + g[0] + "</h2><ul>" + g[1].map(shRow).join("") + "</ul></section>"; }).join("") + "</div>" +
      '<div class="mega-foot"><span>One page each. Read them here or save the PDF.</span><a href="/cheatsheet">See all eighteen, with PDFs →</a></div>',
      { desktopOnly: true, cls: "mega-sheets", onOpen: art });
  }

  // ----- Bull Run: today's game and the three other modes, with your own scores -----
  var brLink = links.querySelector('a[href="/bullrun"]');
  if (brLink) {
    var drawBull = function (panel) {
      var days = {}, blitz = 0, d = {}, k = function (v) { return "$" + (Math.round(v / 100) / 10) + "k"; };
      try { days = (JSON.parse(localStorage.getItem("bxt-floor-v1")) || {}).days || {}; } catch (e) {}
      try { blitz = +localStorage.getItem("bxt-br-blitz") || 0; } catch (e) {}
      new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date()).forEach(function (p) { d[p.type] = +p.value; });
      var done = days[Math.round((Date.UTC(d.year, d.month - 1, d.day) - Date.UTC(2026, 11, 12)) / 864e5) + 1];
      panel.querySelector("[data-br-day]").textContent = done && done.bal ? "Done today: you finished on " + k(done.bal) : "7 questions, same for everyone today";
      panel.querySelector("[data-br-go]").textContent = done ? "See your result" : "Play today's";
      panel.querySelector("[data-br-blitz]").textContent = blitz ? "Your best: " + k(blitz) : "60 seconds, on your own";
    };
    caretFor(brLink);
    makeMenu(brLink, "mega-bull", '<div class="bm">' +
      '<a class="bm-day" href="/bullrun?play=daily"><img src="/images/obj/bullrun.webp?v=1" alt="" width="640" height="480" decoding="async" loading="lazy"><span class="bm-t"><b>Daily Charge</b><span data-br-day></span></span><span class="bm-go" data-br-go></span></a>' +
      '<div class="bm-m"><a href="/bullrun?play=blitz" style="--c:#c9693f"><i aria-hidden="true"><img src="/images/obj/blitz.webp?v=1" alt="" loading="lazy" decoding="async"></i><span><b>Blitz</b><small data-br-blitz></small></span></a><a href="/bullrun?play=bvb" style="--c:#3f8f63"><i aria-hidden="true"><img src="/images/obj/duel.webp?v=1" alt="" loading="lazy" decoding="async"></i><span><b>Bulls vs Bears</b><small>Live, one against one</small></span></a><a href="/bullrun?play=stampede" style="--c:#6d63a8"><i aria-hidden="true"><img src="/images/obj/stampede.webp?v=1" alt="" loading="lazy" decoding="async"></i><span><b>Stampede</b><small>Group race, 2 to 20 players</small></span></a></div></div>' +
      '<div class="mega-foot"><span>Right answers climb the mountain. Wrong ones meet the bear.</span><a href="/bullrun">Open Bull Run →</a></div>',
      { desktopOnly: true, cls: "mega-bull", onOpen: drawBull });
  }

  // ----- Market City: your portfolio first, then three other ways in (2 Jan 2027) -----
  var mcLink = links.querySelector('a[href="/market-city"]');
  if (mcLink) {
    var drawCity = function (panel) {
      art(panel); var n = 0;
      try { n = (JSON.parse(localStorage.getItem("marketcity-pf")) || []).length || 0; } catch (e) {}
      panel.querySelector("[data-mc-pf]").textContent = n ? "You have " + n + (n === 1 ? " company" : " companies") + " saved on this device" : "Add your shares and see them as a city";
      panel.querySelector("[data-mc-go]").textContent = n ? "See your portfolio" : "Add your shares";
    };
    caretFor(mcLink);
    makeMenu(mcLink, "mega-city", '<div class="bm">' +
      '<a class="bm-day" href="/market-city#portfolio"><img src="/images/market-city.webp?v=1" alt="" width="640" height="480" decoding="async" loading="lazy"><span class="bm-t"><b>Track your portfolio</b><span data-mc-pf></span></span><span class="bm-go" data-mc-go></span></a>' +
      '<div class="bm-m"><a href="/market-city#search" style="--c:#4f7aa8"><i data-art="glossary" aria-hidden="true"></i><span><b>Look up a company</b><small>Its sales, profit and risks</small></span></a><a href="/market-city#grow" style="--c:#3f8f63"><i data-art="tracker" aria-hidden="true"></i><span><b>Watch them grow</b><small>The biggest companies since 2009</small></span></a><a href="/market-city#mystery" style="--c:#6d63a8"><i data-art="quiz" aria-hidden="true"></i><span><b>Mystery tower</b><small>Guess today\'s hidden company</small></span></a></div></div>' +
      '<div class="mega-foot"><span>2,665 companies, from their official reports.</span><a href="/market-city">Open Market City →</a></div>',
      { desktopOnly: true, cls: "mega-bull mega-city", onOpen: drawCity });
  }

  // ----- Learn: your next lesson, plus every level with your progress -----
  var learnLink = links.querySelector('a[href="/learn/"]');
  if (learnLink) {
    var course = null;
    // the four stages, as on the course page ("stages" in data/course.json): name, drawing, colour; five levels each
    var STAGE = [["Beginner", "learn", "#3f8f63"], ["Intermediate", "backtester", "#5a6fae"], ["Advanced", "sessions", "#c9693f"], ["Trading for real", "plan", "#3a8a8a"]], PER = 5;
    function drawLearn(panel) {
      if (!course) return;
      var done = {}; try { done = (JSON.parse(localStorage.getItem("bxt-course-v1")) || {}).done || {}; } catch (e) {}
      var all = [], n = 0;
      course.levels.forEach(function (lv) { lv.lessons.forEach(function (l) { all.push(l); }); });
      var finished = all.filter(function (l) { return done[l.id]; }).length, next = all.filter(function (l) { return !done[l.id]; })[0];
      var go = panel.querySelector(".ml-go");
      go.innerHTML = '<div class="ml-bar"><i style="width:' + (100 * finished / all.length) + '%"></i></div><p class="mono">' + finished + " of " + all.length + " lessons done</p>" +
        (next ? '<a class="ml-next" href="/learn/' + next.id + '"><small>' + (finished ? "Carry on" : "Start here") + "</small>" + next.title + " →</a>" : '<a class="ml-next" href="/learn/">Course complete ✓</a>') +
        '<ul class="ml-links"><li>' + a("/progress", "My progress") + "</li><li>" + a("/glossary", "Glossary") + "</li><li>" + a("/playground", "Playgrounds") + "</li></ul>";
      panel.querySelector(".ml-lvls").innerHTML = STAGE.map(function (st, k) {
        var tot = 0, got = 0, rows = course.levels.slice(k * PER, k * PER + PER).map(function (lv, i) {
          var of = lv.lessons.length, c = lv.lessons.filter(function (l) { return done[l.id]; }).length; tot += of; got += c;
          return '<a class="ml-lv' + (c === of ? " is-done" : "") + (next && lv.lessons.indexOf(next) > -1 ? " is-next" : "") + '" href="/learn/#' + lv.id + '"><i style="--p:' + Math.round(100 * c / of) + '%"><u>' + (c === of ? "✓" : k * PER + i + 1) + "</u></i><b>" + lv.title + "</b><em>" + (c ? c + " of " + of : of + " lessons") + "</em></a>";
        }).join("");
        return '<section class="ml-st" style="--c:' + st[2] + '"><header><span data-art="' + st[1] + '" aria-hidden="true"></span><div><h3>' + st[0] + "</h3><p>" + got + " of " + tot + " lessons</p></div></header>" + rows + "</section>";
      }).join("");
      if (window.BXArt) BXArt(panel);
    }
    caretFor(learnLink);
    makeMenu(learnLink, "mega-learn",
      '<div class="ml-grid"><div class="ml-go"><p class="mono">Loading…</p></div><div><div class="ml-lvls"></div></div></div>' +
      '<div class="mega-foot"><span>Lessons with charts, practice and quizzes. Free, no sign-up.</span><a href="/learn/">Open the course →</a></div>',
      { desktopOnly: true, cls: "mega-learn", onOpen: function (panel) {
        if (!course) fetch("/data/course-menu.json").then(function (r) { return r.json(); }).then(function (j) { course = j; drawLearn(panel); }).catch(function () {});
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
      '<div class="mn-side"><div class="mm-grid mm-one">' + [["/calendar", "calendar", "#4f7aa8", "This month", "Every release"], ["/week-ahead", "week-ahead", "#c39a2c", "This week", "Day by day"], ["/sessions", "sessions", "#c9693f", "Session clock", "Which markets are open"]].map(tile).join("") + '</div><p class="mn-tip">Spreads widen and price can spike around red news. Check if your prop firm restricts news trading.</p></div></div>' +
      '<div class="mega-foot"><span>Dates from the BLS, BEA, Census Bureau and the Fed.</span><a href="/calendar">Open the full calendar →</a></div>',
      { desktopOnly: true, cls: "mega-news", onOpen: function (panel) {
        art(panel);
        if (!evs) fetch("/data/us-calendar.json").then(function (r) { return r.json(); }).then(function (j) {
          evs = j.events.filter(function (e) { return NAMES[e.k]; }).map(function (e) { return { name: NAMES[e.k] + (e.p ? " <i>" + e.p + "</i>" : ""), high: !!HIGH[e.k], ms: nyToMs(e.d, e.t) }; }).sort(function (x, y) { return x.ms - y.ms; });
          draw(panel);
        }).catch(function () {});
        draw(panel); clearInterval(iv); iv = setInterval(function () { if (panel.hidden) clearInterval(iv); else draw(panel); }, 1000);
      } });
  }
})();

// Optional accounts (sign in to save progress across devices): see /account.js.
(function () { var s = document.createElement("script"); s.src = "/account.js?v=17"; s.defer = true; document.head.appendChild(s); })();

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
      last = next; cancelAnimationFrame(raf); // a new answer always stops the old roll, or it could write an out-of-date number
      if (!b || isNaN(from) || isNaN(to) || from === to) return;
      var dec = (b[2].split(".")[1] || "").length, comma = b[2].indexOf(",") > -1, t0 = performance.now(), dur = 380;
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
    return fetch("/data/search.json?v=8").then(function (r) { return r.json(); }).then(function (j) { data = j; return j; });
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

// ----- Phone tab bar: Home, Tools, Learn, Market City, Discord, always one tap away (phones only, not on /links) -----
(function () {
  var path = location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/";
  if (path === "/links" || !document.querySelector(".topbar")) return;
  var I = {
    home: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    tools: '<rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/>',
    learn: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="2"/>',
    city: '<path d="M4 20V10h5v10M9 20V4h6v16M15 20v-8h5v8M2.5 20h19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 8v.01M12 12v.01M12 16v.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    discord: '<path d="M18.6 5.6A15 15 0 0 0 14.9 4.5l-.5 1a13.8 13.8 0 0 0-4.8 0l-.5-1a15 15 0 0 0-3.7 1.1C3.1 9.2 2.5 12.7 2.8 16.2a15 15 0 0 0 4.6 2.3l1-1.6a9.8 9.8 0 0 1-1.6-.8l.4-.3a10.7 10.7 0 0 0 9.4 0l.4.3c-.5.3-1 .6-1.6.8l1 1.6a15 15 0 0 0 4.6-2.3c.4-4-.7-7.5-2.4-10.6zM9.3 14c-.9 0-1.7-.8-1.7-1.9s.7-1.9 1.7-1.9 1.7.9 1.7 1.9-.8 1.9-1.7 1.9zm5.4 0c-.9 0-1.7-.8-1.7-1.9s.7-1.9 1.7-1.9 1.7.9 1.7 1.9-.8 1.9-1.7 1.9z" fill="currentColor"/>'
  };
  var TABS = [
    ["home", "Home", "/", function (p) { return p === "/"; }],
    ["tools", "Tools", "/tools", function (p) { return /^\/(tools|bullrun|terminal|risk|today|calendar|sessions|replay|backtester|journal|tracker|prop-calculator|prop-firms|simulator|backtests|cheatsheet|candlestick-patterns-cheat-sheet|chart-patterns-cheat-sheet|smart-money-cheat-sheet|order-types-cheat-sheet|indicators-cheat-sheet|trading-setups-cheat-sheet|news-cheat-sheet|volume-profile-cheat-sheet|futures-contracts-cheat-sheet|prop-firm-eval-cheat-sheet|trading-psychology-cheat-sheet|trading-slang-cheat-sheet|win-rate-cheat-sheet|uk-trading-cheat-sheet)$/.test(p); }],
    ["learn", "Learn", "/learn/", function (p) { return p.indexOf("/learn") === 0 || p === "/glossary" || p === "/videos"; }],
    ["city", "Market City", "/market-city", function (p) { return p === "/market-city"; }],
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
    backtester: ["Strategy backtester", "Test a whole strategy on real NQ data in seconds."],
    bullrun: ["Bull Run", "Today's Daily Charge or a 60-second Blitz."],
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
    "/risk": ["journal", "calendar"], "/plan": ["journal", "risk"], "/journal": ["replay", "risk"], "/replay": ["backtester", "journal"], "/backtester": ["replay", "journal"],
    "/clash": ["replay", "learn"], "/bullrun": ["learn", "replay"], "/today": ["calendar", "risk"], "/calendar": ["today", "sessions"],
    "/sessions": ["calendar", "today"], "/tracker": ["prop-calculator", "simulator"], "/prop-firms": ["prop-calculator", "simulator"],
    "/prop-calculator": ["simulator", "tracker"], "/consistency-rule-calculator": ["tracker", "simulator"], "/simulator": ["tracker", "risk"],
    "/glossary": ["learn", "bullrun"], "/cheatsheet": ["learn", "glossary"], "/candlestick-patterns-cheat-sheet": ["replay", "bullrun"], "/chart-patterns-cheat-sheet": ["replay", "bullrun"], "/smart-money-cheat-sheet": ["replay", "bullrun"], "/order-types-cheat-sheet": ["risk", "replay"], "/indicators-cheat-sheet": ["replay", "bullrun"], "/trading-setups-cheat-sheet": ["replay", "plan"], "/news-cheat-sheet": ["calendar", "today"], "/risk-management-cheat-sheet": ["risk", "plan"], "/trading-sessions-cheat-sheet": ["sessions", "calendar"], "/market-correlation-cheat-sheet": ["today", "replay"], "/volume-profile-cheat-sheet": ["replay", "bullrun"], "/futures-contracts-cheat-sheet": ["risk", "replay"], "/prop-firm-eval-cheat-sheet": ["tracker", "risk"], "/trading-psychology-cheat-sheet": ["journal", "replay"], "/trading-slang-cheat-sheet": ["glossary", "learn"], "/win-rate-cheat-sheet": ["journal", "risk"], "/uk-trading-cheat-sheet": ["sessions", "risk"], "/learn/real-days": ["replay", "learn"], "/backtests": ["journal", "replay"]
  };
  var picks = NEXT[path], foot = document.querySelector("body > footer, footer");
  if (!picks || !foot) return;
  var sec = document.createElement("section");
  sec.className = "nx"; sec.setAttribute("aria-labelledby", "nx-h");
  sec.innerHTML = '<h2 id="nx-h">What’s next?</h2><div class="nx-row">' + picks.map(function (k) {
    var href = k === "learn" ? "/learn/" : "/" + k, shot = k === "learn" ? "learn" : k;
    return '<a class="nx-card" href="' + href + '" data-goatcounter-click="next-' + path.slice(1) + "-" + k + '">' +
      '<span class="nx-art" data-art="' + shot + '" aria-hidden="true"></span>' +
      "<span><b>" + (T[k] || [k, ""])[0] + " ›</b><small>" + (T[k] || [k, ""])[1] + "</small></span></a>";
  }).join("") + "</div>";
  foot.parentNode.insertBefore(sec, foot);
})();

// ----- Pictures: one rendered object beside each page title, on the "What's next?" cards and in the menus -----
// The files come from _build/objects (Blender). A page not listed here has none (lessons and Bull Run on purpose).
(function () {
  var V = "1";
  var cache = {};
  function pic(k) { return '<img class="art" src="/images/obj/' + k + '.webp?v=' + V + '" alt="" width="640" height="480" decoding="async">'; }
  // fills every empty data-art spot with its picture
  window.BXArt = function (root) { root.querySelectorAll("[data-art]").forEach(function (el) { if (!el.firstChild) draw(el, el.dataset.art); }); };
  // the bull is bronze; everything else is a doodle (images/art, from _build/art.py)
  function draw(el, k) { if (k === "bullrun") { el.innerHTML = pic(k); return; } (cache[k] || (cache[k] = fetch("/images/art/" + k + ".svg?v=2").then(function (r) { if (!r.ok) throw 0; return r.text(); }))).then(function (t) { el.innerHTML = t; }).catch(function () {}); }
  BXArt(document);
  var P = { "/progress": "progress", "/community": "discord", "/league": "league", "/quiz": "quiz", "/about": "about", "/videos": "videos", "/playground": "playground", "/today": "today", "/cheatsheet": "cheatsheet", "/candlestick-patterns-cheat-sheet": "sheet-candles", "/chart-patterns-cheat-sheet": "sheet-charts", "/smart-money-cheat-sheet": "sheet-smc", "/order-types-cheat-sheet": "sheet-orders", "/indicators-cheat-sheet": "sheet-indicators", "/trading-setups-cheat-sheet": "sheet-setups", "/news-cheat-sheet": "sheet-news", "/risk-management-cheat-sheet": "sheet-risk", "/trading-sessions-cheat-sheet": "sheet-sessions", "/market-correlation-cheat-sheet": "sheet-markets", "/volume-profile-cheat-sheet": "sheet-volume", "/futures-contracts-cheat-sheet": "sheet-contracts", "/prop-firm-eval-cheat-sheet": "sheet-evals", "/trading-psychology-cheat-sheet": "sheet-moment", "/trading-slang-cheat-sheet": "sheet-slang", "/win-rate-cheat-sheet": "sheet-win", "/uk-trading-cheat-sheet": "sheet-uk",
    "/glossary": "glossary", "/journal": "journal", "/plan": "plan", "/risk": "risk", "/prop-firms": "prop-firms", "/prop-calculator": "prop-calculator", "/simulator": "simulator", "/tracker": "tracker", "/sessions": "sessions",
    "/calendar": "calendar", "/templates": "templates", "/vote": "vote", "/media": "media", "/backtester": "backtester", "/backtests": "backtests", "/week-ahead": "week-ahead" };
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, ""), k = document.querySelector("main.notfound") ? "lost" : P[path], h1 = document.querySelector("main h1, .wrap > header h1, h1");
  if (!k || !h1) return;
  (function () {
    var box = document.createElement("span"), host = h1.parentNode, prev = h1.previousElementSibling, first = prev && /kicker|eyebrow|qz-k/.test(prev.className) ? prev : h1;
    box.className = "pg-art"; box.setAttribute("aria-hidden", "true"); draw(box, k);
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.insertBefore(box, first);
    // sits to the right of the title; steps outside a narrow page, and gives way if it would touch any words
    function place() {
      box.classList.remove("is-out", "is-off", "is-sm"); if (path === "/quiz") { box.classList.add("is-top"); return; } box.style.top = Math.max(0, first.offsetTop - (innerWidth < 760 ? 30 : 14)) + "px";
      function hits() {
        var b = box.getBoundingClientRect(), r = document.createRange();
        return [first, h1, h1.nextElementSibling, h1.nextElementSibling && h1.nextElementSibling.nextElementSibling].some(function (e) {
          if (!e || e === box) return false;
          if (e !== first && e !== h1 && !/^(P|UL|DL)$/.test(e.tagName)) { var g = e.getBoundingClientRect(); return g.height > 0 && g.top < b.bottom - 6 && g.right > b.left; }
          r.selectNodeContents(e);
          return [].some.call(r.getClientRects(), function (q) { return q.width && q.right > b.left - 8 && q.left < b.right && q.bottom > b.top && q.top < b.bottom; });
        });
      }
      if (innerWidth < 760) { if (hits()) box.classList.add("is-off"); return; }
      if (hits()) box.classList.add("is-sm");
      if (hits()) { box.classList.remove("is-sm"); box.classList.add("is-out"); if (box.getBoundingClientRect().right > document.documentElement.clientWidth - 12) box.classList.add("is-off"); }
    }
    place(); addEventListener("resize", place); if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  })();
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
  function todayKey() { var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); return p.year + "-" + p.month + "-" + p.day; }  // UK date, same as Bull Run
  function brDay() { var a = todayKey().split("-").map(Number); return Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(2026, 11, 12)) / 864e5) + 1; }  // Bull Run day number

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
    var fl = (get("bxt-floor-v1", {}) || {}).days || {}, fdays = Object.keys(fl).length, fup = Object.keys(fl).filter(function (k) { return fl[k] && fl[k].bal > 50000; }).length;
    var ms = get("bxt-mastery-v1", {}) || {}, mlessons = Object.keys(ms).filter(function (k) { return ms[k] === 3; }).length;
    var rows = [
      ["Lessons finished", lessons, lessons * 30, "30 each"],
      ["Bull Run days played", fdays, fdays * 15 + fup * 10, "15 a day, +10 if you finish up"],
      ["Candle Clash days (old game)", days, days * 15 + right * 10, "15 a day, +10 if right"],
      ["Clash practice rounds (old game)", Math.min(prac, 50), Math.min(prac, 50) * 2, "2 each, up to 50"],
      ["Trades in your journal", Math.min(journal.length, 100), Math.min(journal.length, 100) * 5, "5 each, up to 100"],
      ["Trader style quiz", get("bxt-trader-type", null) ? 1 : 0, get("bxt-trader-type", null) ? 20 : 0, "20 once"],
      ["Level tests passed", tests, tests * 50, "50 each"],
      ["Mistakes mastered", mast, mast * 5, "5 each"],
      ["Lessons mastered", mlessons, mlessons * 20, "20 each"],
      ["Trading plan written", planDone ? 1 : 0, planDone ? 30 : 0, "30 once"]
    ];
    var xp = rows.reduce(function (s, r) { return s + r[2]; }, 0), lv = 0;
    while (lv + 1 < LEVELS.length && xp >= LEVELS[lv + 1][0]) lv++;
    return { xp: xp, lv: lv, rows: rows, playedToday: !!fl[brDay()], course: course, quiz: !!get("bxt-trader-type", null), journal: journal.length, due: due, plan: planDone };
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
    // New visitors (0 XP) don't see the level chip: it appears as a small reward after their first lesson, Bull Run day or quiz.
    chip.hidden = s.xp === 0;
  }
  function nextStep(s) {
    if (!s.playedToday) return ["/bullrun", "Play today's Bull Run", "+15 XP, +10 more if you finish up"];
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
    return ["/replay", "Practise in the trading simulator", "Keep your skills sharp"];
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
    if (!lessons) fetch("/data/lessons.json?v=5").then(function (r) { return r.json(); }).then(function (j) { lessons = j; if (!panel.hidden) paintPanel(compute()); }).catch(function () {});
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
  var WATCH = ["bxt-course-v1", "daily-direction-v1", "bxt-floor-v1", "bxt-journal-v1", "bxt-trader-type", "bxt-tests-v1", "bxt-review-v1", "bxt-plan-v1", "bxt-mastery-v1", "bxt-saved-v1", "bxt-market"], timer = null;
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

// ----- Learning paths: lessons picked for each trading style (from the /quiz result) -----
window.BX_PATHS = {
  s: ["what-is-trading", "candlesticks", "timeframes", "setting-up-your-charts", "pips-lots-and-spreads", "order-types", "stop-loss-placement", "position-sizing", "what-a-trade-really-costs", "trading-sessions", "the-opening-range", "fomo-and-overtrading", "a-daily-routine"],
  d: ["what-is-trading", "candlesticks", "support-and-resistance", "setting-up-your-charts", "position-sizing", "liquidity", "break-of-structure", "order-blocks", "trading-sessions", "previous-day-high-and-low", "trend-days-and-range-days", "setup-break-and-retest", "cpi-and-inflation", "trading-indices-and-futures", "a-daily-routine", "a-full-trade"],
  w: ["what-is-trading", "candlesticks", "trends-and-ranges", "support-and-resistance", "timeframes", "setting-up-your-charts", "risk-to-reward", "position-sizing", "trend-lines-and-channels", "fibonacci", "supply-and-demand", "setup-trend-pullback", "trading-forex", "trading-plan"],
  p: ["what-is-trading", "what-you-can-trade", "how-the-market-moves", "position-sizing", "leverage", "moving-averages", "interest-rates", "cpi-and-inflation", "risk-on-risk-off", "trading-gold", "losing-streaks"]
};
(function () {
  var anchor = document.querySelector("main.course [data-path-here]");
  if (!anchor) return;
  var NAMES = { s: "Scalper", d: "Day trader", w: "Swing trader", p: "Position trader" };
  var type = null, done = {};
  try { type = (JSON.parse(localStorage.getItem("bxt-trader-type")) || {}).t; } catch (e) {}
  try { done = (JSON.parse(localStorage.getItem("bxt-course-v1")) || {}).done || {}; } catch (e) {}
  var box = document.createElement("section");
  box.className = "lpath"; box.id = "your-path";
  anchor.parentNode.insertBefore(box, anchor);
  if (!type || !BX_PATHS[type]) {
    box.innerHTML = '<p class="lpath-k">Not sure where to start?</p><h2>Get your own learning path</h2><p>Take the 1-minute quiz and get lessons picked for the way you trade.</p><a class="lpath-go" href="/quiz">Take the quiz ›</a>';
    return;
  }
  var ids = BX_PATHS[type];
  fetch("/data/lessons.json?v=5").then(function (r) { return r.json(); }).then(function (all) {
    var T = {}; all.forEach(function (l) { T[l[0]] = l[1]; });
    var n = ids.filter(function (id) { return done[id]; }).length, next = ids.filter(function (id) { return !done[id]; })[0];
    box.innerHTML = '<p class="lpath-k">Your path · ' + NAMES[type] + '</p><h2>' + (next ? n + " of " + ids.length + " done" : "Path complete 🎉") + "</h2>" +
      '<div class="lpath-bar"><i style="width:' + (100 * n / ids.length) + '%"></i></div>' +
      '<ol class="lpath-list">' + ids.map(function (id) {
        return '<li class="' + (done[id] ? "done" : id === next ? "next" : "") + '"><a href="/learn/' + id + '">' + (T[id] || id) + "</a></li>";
      }).join("") + "</ol>" +
      (next ? '<a class="lpath-go" href="/learn/' + next + '">' + (n ? "Carry on: " : "Start: ") + (T[next] || next) + " ›</a>" : '<a class="lpath-go" href="/quiz">Retake the quiz for a new path ›</a>') +
      '<p class="lpath-small">Not your style? <a href="/quiz">Retake the quiz</a> or pick any level above.</p>';
  }).catch(function () { box.remove(); });
})();

// ----- Lesson, course and glossary extras live in /extras-learn.js, loaded only on those pages (saves every other page the download) -----
if (document.querySelector("main.lesson, main.course, .gl-tabs, [data-test], .l-toc")) {
  var xs = document.createElement("script"); xs.src = "/extras-learn.js?v=5"; xs.defer = true; document.body.appendChild(xs);
}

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
      if (!el) { el = document.createElement("p"); el.className = "mst-line"; var h1 = main.querySelector("h1"), hero = main.querySelector(".l-hero"); if (hero) hero.appendChild(el); else if (h1) h1.parentNode.insertBefore(el, h1.nextSibling); else return; }
      el.classList.toggle("is-new", v < 0);
      el.innerHTML = bar(v) + "<span><b>" + (v < 0 ? "Not started" : NAMES[v]) + "</b><span class=\"mst-hint\"> · " + (v < 0 ? "Take the quiz at the end to start." : HINT[v]) + "</span></span>";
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
    var cp = document.querySelector(".c-mst") || document.querySelector(".cprog");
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

// ----- Daily streak: "5 minutes a day". A day counts when you finish a lesson quiz, a review or a level test. -----
// Saved as a plain list of days (bxt-streak-v1), and everything else is worked out from it, so two devices can be joined safely.
// Rest days: you start with one and earn another every 5 days learned (2 at most). A missed day uses one up by itself.
(function () {
  var K = "bxt-streak-v1", MARKS = [3, 7, 14, 30, 50, 75, 100, 150, 200, 365];
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function key(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }  // the visitor's own day
  function noon(k) { var p = k.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }
  function shift(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function days() {
    var s = get(K), o = {}, d = s && s.d || {};
    Object.keys(d).forEach(function (k) { if (/^\d{4}-\d\d-\d\d$/.test(k)) o[k] = 1; });
    var done = (get("bxt-course-v1") || {}).done || {};   // lessons finished before the streak existed count too
    Object.keys(done).forEach(function (id) { if (done[id] > 1e12) o[key(new Date(done[id]))] = 1; });
    return o;
  }
  function store(o) { try { localStorage.setItem(K, JSON.stringify({ d: o })); } catch (e) {} }
  function work(o, now) {
    var today = key(now), all = Object.keys(o).filter(function (k) { return k <= today; }).sort();
    var r = { run: 0, best: 0, rest: 0, total: all.length, today: !!o[today], rested: {}, next: MARKS[0] };
    if (all.length) {
      for (var d = noon(all[0]); key(d) <= today; d = shift(d, 1)) {
        var k = key(d);
        if (o[k]) { if (!r.run) r.rest = 1; r.run++; if (r.run % 5 === 0) r.rest = Math.min(2, r.rest + 1); if (r.run > r.best) r.best = r.run; }
        else if (k === today) break;                        // today isn't over yet
        else if (r.run && r.rest) { r.rest--; r.rested[k] = 1; }
        else { r.run = 0; r.rest = 0; }
      }
    }
    r.next = MARKS.filter(function (m) { return m > r.run; })[0] || r.run + 100;
    return r;
  }
  function state() { return work(days(), new Date()); }
  function mark() {
    var o = days(), t = key(new Date()), s = get(K), fresh = !(s && s.d && s.d[t]);
    o[t] = 1; store(o);
    var r = work(o, new Date()); r.fresh = fresh; r.hit = fresh && MARKS.indexOf(r.run) > -1;
    if (fresh) {
      try { window.goatcounter && goatcounter.count && goatcounter.count({ path: "streak-day-" + (r.run > 30 ? "30plus" : r.run), title: "Streak day", event: true }); } catch (e) {}
      try { document.dispatchEvent(new CustomEvent("bx-streak")); } catch (e) {}
    }
    return r;
  }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function flame(on) {
    return '<svg class="sk-f' + (on ? " on" : "") + '" viewBox="0 0 48 56" aria-hidden="true" focusable="false"><path class="a" d="M25 3c1 9-4 13-9 19S7 32 7 38c0 9 7.500 15 17 15s17-6 17-15c0-7-4-11-6-16-1 4-3 6-6 7 2-9 1-19-4-26Z"/><path class="b" d="M24.500 30c.5 4-2 6-4.500 9-1.300 1.600-2 3-2 5 0 3.700 2.800 6 6.500 6s6.500-2.500 6.500-6.200c0-4.800-3.500-7.300-6.500-13.800Z"/></svg>';
  }
  function week(r) {
    var o = days(), now = new Date(), t = key(now), mon = shift(now, -((now.getDay() + 6) % 7)), h = "";
    for (var i = 0; i < 7; i++) {
      var d = shift(mon, i), k = key(d), c = o[k] ? "ok" : r.rested[k] ? "rest" : k === t ? "now" : k > t ? "next" : "";
      var say = o[k] ? "done" : r.rested[k] ? "rest day" : k === t ? "today, not done yet" : k > t ? "still to come" : "missed";
      h += '<li class="' + c + (k === t ? " td" : "") + '"><span aria-hidden="true">' + "MTWTFSS".charAt(i) + '</span><i aria-hidden="true"></i><span class="sr-only">' + d.toLocaleDateString("en-GB", { weekday: "long" }) + ": " + say + "</span></li>";
    }
    return '<ol class="sk-w" aria-label="This week">' + h + "</ol>";
  }
  function restLine(r) { return r.run ? (r.rest ? plural(r.rest, "rest day") + " saved, in case you miss one." : "No rest days left. Keep going to earn one.") : ""; }

  // A daily reminder in their own phone calendar: no app, no email, nothing sent to us
  function remind(hhmm) {
    var p = hhmm.split(":"), a = new Date(), D = function (d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + p[0] + p[1] + "00"; };
    if (+p[0] * 60 + +p[1] <= a.getHours() * 60 + a.getMinutes()) a = shift(a, 1);
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BXTrades//Daily lesson//EN", "BEGIN:VEVENT", "UID:bxtrades-streak-" + Date.now() + "@bxtrades.com",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), "DTSTART:" + D(a), "DURATION:PT5M", "RRULE:FREQ=DAILY;COUNT=60", "SUMMARY:5 minutes of trading practice",
      "DESCRIPTION:One lesson or one review keeps your streak going: https://bxtrades.com/learn/", "URL:https://bxtrades.com/learn/",
      "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:5 minutes of trading practice", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var l = document.createElement("a"), u = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    l.href = u; l.download = "bxtrades-daily-reminder.ics"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    try { window.goatcounter && goatcounter.count && goatcounter.count({ path: "streak-reminder", title: "Streak reminder added", event: true }); } catch (e) {}
  }

  // The card on the course page and My progress
  function card(el) {
    var r = state(), course = (get("bxt-course-v1") || {}).done || {}, rv = get("bxt-review-v1") || {}, now = Date.now();
    var due = Object.keys(rv).filter(function (k) { return k.charAt(0) !== "_" && rv[k].due <= now; }).length;
    var h = r.run ? plural(r.run, "day") + " in a row" : "5 minutes a day";
    var p = r.today ? "Done for today. Come back tomorrow for day " + (r.run + 1) + "."
      : r.run ? "Finish one lesson or review today to make it " + (r.run + 1) + "."
      : r.total ? "Your best is " + plural(r.best, "day") + ". Finish one lesson or review to start again." : "Finish one lesson today to light your first day.";
    el.innerHTML = '<div class="sk-l' + (r.run && !r.today ? " warm" : "") + '">' + flame(r.today) + '<div><h2>' + h + "</h2><p>" + p + "</p>" + (r.run ? "<small>" + restLine(r) + (r.best > r.run ? " Best: " + plural(r.best, "day") + "." : "") + "</small>" : "") + "</div></div>" +
      '<div class="sk-r">' + week(r) + '<div class="sk-act">' + (r.today ? "" : '<a class="btn sk-go" href="' + (due ? "/review" : "/learn/") + '">' + (due ? "Review " + due + " mistake" + (due === 1 ? "" : "s") : "Do today's lesson") + "</a>") +
      '<button type="button" class="sk-rem" aria-expanded="false">Remind me daily</button></div></div>' +
      '<form class="sk-form" hidden><label>Remind me at <input type="time" value="19:00" required></label><button type="submit" class="btn">Add to my calendar</button><p>Downloads a calendar file with a daily reminder for 60 days. Delete it from your calendar whenever you like.</p></form>';
    el.hidden = false;
    var go = el.querySelector(".sk-go"), rem = el.querySelector(".sk-rem"), form = el.querySelector(".sk-form");
    if (go && !due && window.BXMe) BXMe.nextLesson(BXMe.summary()).then(function (nl) { if (nl) go.href = "/learn/" + nl[0]; else { go.href = "/review"; go.textContent = "Do a review"; } });
    rem.addEventListener("click", function () { form.hidden = !form.hidden; rem.setAttribute("aria-expanded", String(!form.hidden)); if (!form.hidden) form.querySelector("input").focus(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); var v = form.querySelector("input").value; if (!/^\d\d:\d\d$/.test(v)) return; remind(v); form.querySelector("p").textContent = "Done. Open the file to add it to your calendar."; });
  }

  // The moment that matters: straight after a lesson, review or test
  function celebrate(after) {
    if (!after) return;
    var r = mark(), old = document.querySelector(".sk-done"); if (old) old.remove();
    var d = document.createElement("div"); d.className = "sk-done" + (r.fresh ? " new" : ""); d.setAttribute("role", "status");
    d.innerHTML = flame(true) + "<div><b>" + (r.hit ? plural(r.run, "day") + " in a row. Brilliant." : r.run === 1 ? "Day 1. You've started a streak." : "Day " + r.run + " in a row") + "</b><p>" +
      (r.fresh ? (r.run === 1 ? "Come back tomorrow and do one more to make it 2." : "Come back tomorrow for day " + (r.run + 1) + "." + (r.next > r.run + 1 ? " Next goal: " + r.next + " days." : "")) : "Today already counts. This one's a bonus.") + "</p>" + week(r) + "</div>";
    after.parentNode.insertBefore(d, after.nextSibling);
    if (r.hit && window.BXFx && BXFx.confetti) setTimeout(BXFx.confetti, 350);
    return r;
  }

  var had = days(); if (Object.keys(had).length && !get(K)) store(had);
  window.BXStreak = { state: state, mark: mark, card: card, celebrate: celebrate, days: days, _work: work };
  function mount() { [].forEach.call(document.querySelectorAll("[data-sk]"), card); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else setTimeout(mount, 0);
  document.addEventListener("bx-streak", mount);
})();

// ----- Level badges: load the picture maker only when someone asks for a badge -----
window.BXBadge = function (b) {
  if (window.BXCard && BXCard.badge) return BXCard.badge(b);
  var s = document.createElement("script"); s.src = "/share-card.js?v=4"; s.onload = function () { BXCard.badge(b); }; document.body.appendChild(s);
};

// ----- Your progress, in one place: the homepage "welcome back" card, the /progress page and the tab bar dots -----
(function () {
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function ukDay(off) {
    var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(Date.now() + (off || 0) * 864e5)).forEach(function (x) { p[x.type] = x.value; });
    return p.year + "-" + p.month + "-" + p.day;
  }
  var lessonsP = null;
  function lessons() { if (!lessonsP) lessonsP = fetch("/data/lessons.json?v=5").then(function (r) { return r.json(); }).catch(function () { return []; }); return lessonsP; }

  function summary() {
    var s = window.BXXP ? BXXP.compute() : { xp: 0, lv: 0, course: {}, due: 0, playedToday: false };
    // Bull Run (replaced Candle Clash in Dec 2026): days are keyed by day number
    var fl = (get("bxt-floor-v1", {}) || {}).days || {}, days = Object.keys(fl).map(Number).sort(function (a, b) { return a - b; });
    var streak = 0;
    if (days.length) { var last = days[days.length - 1], ago = 0; try { var a = ukDay(0).split("-").map(Number); ago = Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(2026, 11, 12)) / 864e5) + 1 - last; } catch (e) {} if (ago <= 1) { while (fl[last - streak]) streak++; } }
    var right = days.filter(function (k) { return fl[k] && fl[k].bal > 50000; }).length;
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
      // A lesson you're part way through comes first (saved by learn.js)
      var last = null; try { last = localStorage.getItem("bxt-last-lesson"); } catch (e) {}
      if (last && T[last] && !sum.course[last]) return [last, T[last], false];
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

  function plural(n) { return n + " day" + (n === 1 ? "" : "s"); }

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
    var sk = window.BXStreak ? BXStreak.state() : null, risk = sk && sk.run > 0 && !sk.today;
    dot("/learn/", sum.due > 0 || risk, sum.due ? sum.due + " to review" : "keep your streak going today");
    dot("/bullrun", sum.clashDays > 0 && !sum.playedToday, "today's Daily Charge not played");
  }
  dots();
  document.addEventListener("bx-xpchange", dots); document.addEventListener("bx-streak", dots);

  // Homepage: "Welcome back" card for people with progress, so they're one tap from where they left off
  var hero = document.querySelector("main.ah .ah-hero");
  if (hero) {
    var sum = summary();
    // The main button: new people go straight to lesson 1, everyone else to the lesson they're on
    var hb = hero.querySelector(".ah-cta .pill"), part = null; try { part = localStorage.getItem("bxt-last-lesson"); } catch (e) {}
    if (hb && (sum.done || part)) Promise.all([nextLesson(sum), fetch("/data/course-menu.json").then(function (r) { return r.json(); })]).then(function (r) {
      var l = r[0], n = "";
      if (l) r[1].levels.forEach(function (lv, i) { lv.lessons.forEach(function (x, k) { if (x.id === l[0]) n = i ? "Level " + (i + 1) + ", lesson " + (k + 1) : "Lesson " + (k + 1); }); });
      if (l && !n) return;
      if (n) { hb.textContent = "Carry on: " + n; hb.href = "/learn/" + l[0]; hb.setAttribute("data-goatcounter-click", "nh-hero-carry-on"); }
      else { hb.textContent = "Look back over the course"; hb.href = "/learn/"; }
    }).catch(function () {});
    if (sum.any) {
      var box = document.createElement("section");
      box.className = "wb"; box.setAttribute("aria-label", "Pick up where you left off");
      hero.parentNode.insertBefore(box, hero);
      var paint = function (nl) {
        var tiles = [];
        var sk = window.BXStreak ? BXStreak.state() : null;
        if (nl && sk && sk.run) tiles.push(["/learn/" + nl[0], "Day " + (sk.today ? sk.run : sk.run + 1) + (sk.today ? " done ✓" : " is waiting"), nl[1], plural(sk.run) + " in a row"]);
        else if (nl) tiles.push(["/learn/" + nl[0], nl[2] ? "Your path" : "Carry on", nl[1], "Lesson"]);
        if (sum.due) tiles.push(["/review", "Review", sum.due + " mistake" + (sum.due === 1 ? "" : "s") + " due", "5 min"]);
        tiles.push(["/bullrun", "Bull Run", sum.playedToday ? "Played today ✓" : "Today's Daily Charge", sum.streak ? sum.streak + " day streak" : "2 minutes"]);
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

// ----- Your market: one question, then the site opens on what you trade (bxt-market) -----
// Futures, forex, gold, crypto or stocks. Used by the risk calculator, the course ("For you" lesson) and the homepage.
(function () {
  var K = "bxt-market";
  var M = {
    futures: { n: "Futures", l: "trading-indices-and-futures", lt: "Indices and futures", tip: "NQ, ES and the micros" },
    forex: { n: "Forex", l: "trading-forex", lt: "Trading forex", tip: "EUR/USD, GBP/USD and more" },
    gold: { n: "Gold", l: "trading-gold", lt: "Trading gold", tip: "XAU/USD" },
    crypto: { n: "Crypto", l: "trading-crypto", lt: "Trading crypto", tip: "Bitcoin and friends" },
    stocks: { n: "Stocks", l: "trading-stocks", lt: "Trading single stocks", tip: "Shares in companies" }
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
    var h1 = main.querySelector("h1"), acts = main.querySelector(".l-acts"), spot = (acts && acts.lastElementChild) || main.querySelector(".mst-line") || h1;
    if (spot) spot.parentNode.insertBefore(btn({ u: location.pathname.replace(/\.html$/, ""), t: h1.textContent.trim(), k: "Lesson" }), spot.nextSibling);
  }
  // Glossary: a small bookmark on each term
  document.querySelectorAll("dl.gloss > div[id] > dt").forEach(function (dt) {
    var id = dt.parentNode.id, name = (dt.firstChild && dt.firstChild.nodeType === 3 ? dt.firstChild.textContent : dt.textContent).trim();
    dt.appendChild(btn({ u: "/glossary#" + id, t: name, k: "Word" }, true));
  });
  // Tools: on each tool's tile, and on the tool's own page next to its title
  var TOOLS = { "/journal": "Trade journal", "/risk": "Risk calculator", "/calendar": "News calendar", "/bullrun": "Bull Run", "/replay": "Trading simulator", "/backtester": "Strategy backtester",
    "/plan": "Trading plan builder", "/sessions": "Session clock", "/tracker": "Eval tracker", "/prop-calculator": "Prop firm calculator", "/prop-firms": "Prop firm comparison", "/simulator": "Pass simulator",
    "/templates": "Free templates", "/cheatsheet": "Cheat sheets", "/candlestick-patterns-cheat-sheet": "Candlestick patterns", "/chart-patterns-cheat-sheet": "Chart patterns", "/smart-money-cheat-sheet": "Smart money", "/order-types-cheat-sheet": "Order types", "/indicators-cheat-sheet": "Indicators", "/trading-setups-cheat-sheet": "Four setups", "/news-cheat-sheet": "Big news", "/risk-management-cheat-sheet": "Risk and money", "/trading-sessions-cheat-sheet": "The trading day", "/market-correlation-cheat-sheet": "What moves what", "/volume-profile-cheat-sheet": "Volume profile", "/futures-contracts-cheat-sheet": "Futures contracts", "/prop-firm-eval-cheat-sheet": "Prop firm evals", "/trading-psychology-cheat-sheet": "In the moment", "/trading-slang-cheat-sheet": "Trading slang decoder", "/win-rate-cheat-sheet": "Win rate and reward", "/uk-trading-cheat-sheet": "UK trader essentials", "/today": "Today", "/review": "Review my mistakes", "/league": "Weekly league" };
  document.querySelectorAll(".tl li > a[href]").forEach(function (a) {
    var u = a.getAttribute("href"); if (!TOOLS[u]) return;
    a.parentNode.classList.add("sv-host"); a.parentNode.appendChild(btn({ u: u, t: TOOLS[u], k: "Tool" }, true));
  });
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  if (TOOLS[path]) {
    var title = document.querySelector("main h1") || document.querySelector(".wrap > header h1, h1");
    if (title && !title.querySelector(".sv")) { var b = btn({ u: path, t: TOOLS[path], k: "Tool" }, true); b.classList.add("sv-h1"); title.appendChild(b); }
  }
})();

// ----- Tool colours (like Stripe's product pages): one soft colour per tool, used only in small places -----
(function () {
  var C = { "/journal": "#3f8f63", "/risk": "#c39a2c", "/calendar": "#4f7aa8", "/clash": "#b8574a", "/replay": "#7b62a6", "/backtester": "#7b62a6", "/plan": "#3a8a8a",
    "/sessions": "#c27a3a", "/tracker": "#9a6a8a", "/prop-calculator": "#9a6a8a", "/prop-firms": "#9a6a8a", "/simulator": "#9a6a8a", "/templates": "#8a7a52",
    "/learn": "#5a6fae", "/playground": "#5a6fae", "/glossary": "#6f7680", "/cheatsheet": "#6f7680", "/today": "#c39a2c", "/review": "#5a6fae", "/league": "#b38f0f", "/progress": "#3f8f63" };
  function key(h) { if (!h) return ""; h = h.replace(/\.html$/, "").replace(/[#?].*$/, ""); if (/^\/learn\//.test(h)) return "/learn"; return h.replace(/\/$/, ""); }
  var me = key(location.pathname);
  if (C[me]) { document.documentElement.style.setProperty("--tool", C[me]); document.body.classList.add("has-tool"); }
  // Tools page tiles and the Explore menu: a small coloured mark
  document.querySelectorAll(".tl li > a[href], #mega .mega-col a[data-never]").forEach(function (a) {
    var c = C[key(a.getAttribute("href"))]; if (c) { a.style.setProperty("--tool", c); a.classList.add("tool-mark"); }
  });
  // Tools page on phones: a clear icon in the tool's colour instead of a tiny screenshot (computers keep the screenshot)
  var IC = {
    "/today": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    "/learn": '<path d="M2.5 5.5c3-1.3 6.3-1.3 9.5.5 3.2-1.8 6.5-1.8 9.5-.5v13c-3-1.3-6.3-1.3-9.5.5-3.2-1.8-6.5-1.8-9.5-.5z"/><path d="M12 6v13"/>',
    "/plan": '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8.5 12l2.2 2.2 4.8-4.7"/>',
    "/risk": '<path d="M12 3v18M5 21h14M4 8h16"/><path d="M4 8l-2.5 6a3 3 0 0 0 5 0zM20 8l-2.5 6a3 3 0 0 0 5 0z"/>',
    "/calendar": '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><circle cx="12" cy="15" r="1.6" fill="currentColor" stroke="none"/>',
    "/sessions": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    "/replay": '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3 3v4.5h4.5"/><path d="M10 9v6l5-3z" fill="currentColor"/>',
    "/backtester": '<path d="M3 3v18h18"/><path d="M6.5 15l3.5-4 3 2.5 5-6.5"/><circle cx="18" cy="7" r="1.4" fill="currentColor" stroke="none"/>',
    "/clash": '<path d="M7 3v3M7 15v6M17 3v5M17 17v4"/><rect x="4.5" y="6" width="5" height="9" rx="1"/><rect x="14.5" y="8" width="5" height="9" rx="1"/>',
    "/journal": '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4M12 16h3"/>',
    "/templates": '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    "/tracker": '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    "/prop-calculator": '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6.5h8M8.5 11h1M11.5 11h1M14.5 11h1M8.5 14.5h1M11.5 14.5h1M14.5 14.5h1M8.5 18h1M11.5 18h1M14.5 18h1"/>',
    "/simulator": '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/>',
    "/glossary": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    "/cheatsheet": '<path d="M6 2.5h8l4.5 4.5v14.5H6z"/><path d="M14 2.5V7h4.5M9 12h6M9 15.5h6M9 19h4"/>',
    "/playground": '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="var(--card,#fbf9f4)"/><circle cx="15" cy="12" r="2" fill="var(--card,#fbf9f4)"/><circle cx="7" cy="18" r="2" fill="var(--card,#fbf9f4)"/>'
  };
  document.querySelectorAll(".tl li > a[href]").forEach(function (a) {
    var k = key(a.getAttribute("href")), ic = IC[k]; if (!ic || a.querySelector(".tl-ic")) return;
    var s = document.createElement("span"); s.className = "tl-ic"; s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ic + "</svg>";
    a.insertBefore(s, a.firstChild);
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
    // Only the newest count-up may write: typing fast starts a new one each keystroke, and an older one
    // finishing late used to put an out-of-date number back (e.g. "0.00 lots").
    var last = 0, run = 0;
    // Our own frames are thrown away with takeRecords(), never by comparing text: the first frame says "0", and a real
    // answer of 0 used to be mistaken for it, leaving the previous (too big) size on screen.
    var mo = new MutationObserver(function () {
      var me = ++run;
      var txt = big.textContent, m = txt.match(/^([\d,]*\.?\d+)(.*)$/); if (!m) { last = 0; return; }
      var to = parseFloat(m[1].replace(/,/g, "")), rest = m[2], dec = (m[1].split(".")[1] || "").length, from = last; last = to;
      if (!(to > 0) || from === to) return;
      var t0 = performance.now(), fmt = new Intl.NumberFormat("en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      (function step(now) {
        if (me !== run) return;
        var k = Math.min(1, (now - t0) / 320), v = from + (to - from) * (1 - Math.pow(1 - k, 3));
        big.textContent = k < 1 ? fmt.format(v) + rest : txt; mo.takeRecords();
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
    mo.observe(big, { childList: true, characterData: true, subtree: true });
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

// ----- Rows that scroll sideways (Tools filter, glossary tabs, homepage tabs): fade the edge when there's more to swipe to,
// like the half-hidden card at the end of a Netflix row -----
(function () {
  function watch(el) {
    if (el.dataset.fade) return; el.dataset.fade = 1;
    function upd() {
      var more = el.scrollWidth - el.clientWidth;
      el.classList.toggle("fade-r", more > 4 && el.scrollLeft < more - 4);
      el.classList.toggle("fade-l", more > 4 && el.scrollLeft > 4);
    }
    el.addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    upd(); setTimeout(upd, 600);
  }
  function scan() { document.querySelectorAll(".tg-filter, .gl-tabs, .ah-tabs").forEach(watch); }
  scan(); setTimeout(scan, 800);
})();

// ----- Phones: the answer follows you. On tools where the result sits below the boxes, a small bar above the tab bar
// shows the headline number live while you type (like the total at a checkout). Tap it to jump to the full result. -----
(function () {
  var CFG = {
    "/risk": { src: "#rk-big", label: "Trade size", skip: /^[–-]?$/ },
    "/prop-calculator": { src: "#contracts", unit: "#contractsUnit", label: "You can trade" },
    "/simulator": { src: "#passPct", label: "Chance of passing", skip: /^[–-]?$/ }
  };
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var c = CFG[path] || (document.getElementById("rk-big") ? CFG["/risk"] : null); if (!c) return;
  var src = document.querySelector(c.src); if (!src) return;
  var mq = matchMedia("(max-width: 760px)");
  var bar = document.createElement("button");
  bar.type = "button"; bar.className = "ans-bar"; bar.hidden = true;
  bar.setAttribute("aria-label", c.label + ": jump to the full result");
  bar.innerHTML = '<span class="ans-k"></span><b class="ans-v"></b><span class="ans-go" aria-hidden="true">See result ↓</span>';
  bar.querySelector(".ans-k").textContent = c.label;
  document.body.appendChild(bar);
  var below = false;
  function text() {
    var t = (src.textContent || "").replace(/\s+/g, " ").trim();
    if (c.unit) { var u = document.querySelector(c.unit); if (u) t += " " + u.textContent.trim(); }
    return t;
  }
  function upd() {
    var t = text(), bad = !t || (c.skip && c.skip.test(t));
    bar.querySelector(".ans-v").textContent = t;
    bar.hidden = !(mq.matches && below && !bad);
  }
  new MutationObserver(upd).observe(src, { childList: true, characterData: true, subtree: true });
  if (c.unit) { var u = document.querySelector(c.unit); u && new MutationObserver(upd).observe(u, { childList: true, characterData: true, subtree: true }); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { below = !e.isIntersecting && e.boundingClientRect.top > 0; });
      upd();
    }).observe(src);
  }
  mq.addEventListener && mq.addEventListener("change", upd);
  bar.addEventListener("click", function () {
    (src.closest("section, .panel, .box, .card") || src).scrollIntoView({ behavior: "smooth", block: "start" });
  });
  upd();
})();

// ----- Spring clean + motion (Dec 2026): top bar shadow on scroll, Menu/Close button, and a gentle reveal as things scroll into view -----
(function () {
  var root = document.documentElement;
  // 1. Soft shadow under the top bar once the page has scrolled
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { root.classList.toggle("bx-scrolled", window.scrollY > 8); ticking = false; });
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // 2. Phone menu button says "Close" while open, and the menu closes when you pick a link
  var mb = document.querySelector(".topbar .menu-btn");
  if (mb) {
    var sync = function () {
      var open = document.body.classList.contains("menu-open");
      mb.textContent = open ? "Close" : "Menu";
      mb.setAttribute("aria-expanded", open); mb.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    mb.addEventListener("click", function () { setTimeout(sync, 0); });
    document.querySelectorAll(".topbar .links a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("menu-open"); sync(); });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { document.body.classList.remove("menu-open"); sync(); mb.focus(); } });
    sync();
  }

  // 3. Scroll reveal. Only things that start below the screen get it, so nothing you can already see ever blinks.
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var SEL = [
    "main.ah > section > .k", "main.ah > section > h2", "main.ah > section > p",
    ".sig-card", ".sig-more", ".ah-tile", ".ah-deal", "#faq details",
    ".nx h2", ".nx-card", ".site-ft .ft-dir > div",
    ".tl li", ".tg > h2", ".lv-list > li", ".l-sec", ".l-recap", ".ask"
  ].join(",");
  function setup() {
    var vh = window.innerHeight, els = [].slice.call(document.querySelectorAll(SEL));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("bx-in"); io.unobserve(en.target);
        setTimeout(function () { en.target.classList.remove("bx-rv", "bx-in"); en.target.style.removeProperty("--rvd"); }, 1400);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    var lastParent = null, n = 0;
    els.forEach(function (el) {
      if (el.closest(".bx-rv") || el.getBoundingClientRect().top < vh) return;
      // siblings that come in together are staggered a little
      if (el.parentNode === lastParent) n++; else { n = 0; lastParent = el.parentNode; }
      el.style.setProperty("--rvd", Math.min(n, 4) * 0.07 + "s");
      el.classList.add("bx-rv"); io.observe(el);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup); else setup();
})();
