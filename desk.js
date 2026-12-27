// The tool desk (25 Dec 2026): every tool gets its own colour, a title band with binder tabs, controls on one side
// and the answer on the other. Loaded at the end of each tool page, after the tool's own scripts, because it only moves
// what they've already built (so nothing inside the tools has to change). Look: desk.css. See DESIGN.md, "The tool desk".
(function () {
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "");
  var RISK = { c: "#6b4216", tabs: [["size", "Your trade size", [".rk-mk", ".rk-grid"]], ["exit", "Exit plan and losing streaks", [".px-exit"]], ["how", "How it works", [".rk-how", ".mkp", ".mkp-more"]]] };
  var T = {
    "/journal": { c: "#17513b" },
    "/risk": RISK,
    "/tracker": { c: "#12474e", tabs: [["today", "Today", { l: [".add-trade", ".rules"], r: ["#daily-alert", ".px-eval", "#stats", ".bx-share"] }], ["progress", "Your progress", [".chart-box", "section.px:not(.px-eval)"]],
      ["trades", "Every trade", [".table-wrap", ".tracker-actions"]], ["accounts", "All accounts and fees", [".ta-all"]], ["account", "Account and rules", ["#setup"]]] },
    "/plan": { c: "#6a2536" },
    "/simulator": { c: "#1f3f66", side: ".sim-grid > .box", tabs: [["odds", "Your odds", ["#simHero", ".sm-say"]], ["better", "How to improve them", ["#helpBox", ".sm-risk"]], ["how", "How it works", [".how"]]] },
    "/prop-calculator": { c: "#6e2a1c", side: [".pc-basic", "#pcMore"], tabs: [["size", "Your size", ["#pcHero"]], ["run", "Losing runs", [".pc-runbox"]], ["converter", "Points to money", ["#converter"]], ["notes", "Notes", [".tool-notes"]]] },
    "/backtester": { c: "#3d4a1c", side: ".bt-side", tabs: [["result", "Result", [".bt-head", "#bt-verdict", "#bt-kpis", ".bt-eqbox"]], ["trust", "Can you trust it?", [".px-trust"]], ["when", "When it works", [".bt-when"]],
      ["trades", "Every trade", [".bt-tc", ".bt-all"]], ["how", "How it works", [".bt-how"]]] },
    "/sessions": { c: "#1d3450", tabs: [["now", "Right now", [".sc-hero", ".sc-day", "#sessions", ".sc-remind", ".sc-clocks", ".bx-share"]], ["busy", "When it moves", [".sc-move"]], ["news", "This week's news", ["#news-alert, .gloss-group, #tv-news, :scope > p"]]] },
    "/replay": { c: "#2c434e", slim: true }
  };
  if (/-(position|lot)-size-calculator$/.test(path)) T[path] = RISK;
  var C = T[path], host = document.querySelector("main.page, body > .wrap");
  if (!C || !host) return;
  var doc = document.documentElement; doc.style.setProperty("--dk", C.c); doc.classList.add("dk");
  function el(tag, cls, html) { var e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; }
  function all(sel) { return Array.prototype.slice.call(host.querySelectorAll(sel)); }
  if (C.slim) return;

  // ----- a few loose parts get a name first, so the tabs can pick them up -----
  function wrap(cls, nodes) { nodes = nodes.filter(Boolean); if (!nodes.length) return null; var b = el("div", cls); nodes[0].parentNode.insertBefore(b, nodes[0]); nodes.forEach(function (n) { b.appendChild(n); }); return b; }
  if (path === "/simulator") {
    var sb = host.querySelector(".sim-out > .box"), sw = all(".sim-out .sweep").filter(function (x) { return x.id !== "helpBox"; })[0];
    wrap("dk-card sm-say", [sb.querySelector(".sm-h"), document.getElementById("warns"), sb.querySelector(".chart-wrap")]);
    wrap("dk-card sm-risk", [sw, sb.querySelector(".btn-row")]);
    document.getElementById("helpBox").classList.add("dk-card");
  }
  if (path === "/prop-calculator") {
    var run = document.querySelector(".pc-run"), g = run && run.closest(".group"); if (g) { g.classList.add("dk-card", "pc-runbox"); }
    var cv = document.getElementById("converter"); if (cv) cv.classList.add("dk-card");
  }
  if (path === "/backtester") {
    var eq = document.getElementById("bt-eq"); if (eq) eq.closest(".bt-card").classList.add("bt-eqbox");
    var tb = document.getElementById("bt-trades"); if (tb) tb.closest(".bt-card").classList.add("bt-all");
    wrap("bt-when", [host.querySelector(".bt-split"), document.getElementById("bt-byhour").closest(".bt-card"), document.getElementById("bt-bymonth").closest(".bt-card")]);
  }

  // ----- the coloured band -----
  var top = el("div", "dk-top"), first = host.firstElementChild;
  host.insertBefore(top, first);
  [".crumbs", ".kicker", ".page-title", ".lead", ":scope > header", ".jump"].forEach(function (s) {
    var n = s === ".lead" || s === ".kicker" ? host.querySelector(":scope > " + s) : host.querySelector(s); if (n && !top.contains(n)) top.appendChild(n);
  });
  if (path === "/plan") top.classList.add("dk-open");

  // ----- tabs -----
  var tabs = [], nav;
  function show(id, focus) {
    if (!tabs.some(function (t) { return t.id === id; })) return false;
    tabs.forEach(function (t) { var on = t.id === id; t.pane.hidden = !on; t.b.setAttribute("aria-selected", on); t.b.tabIndex = on ? 0 : -1; if (on && focus) t.b.focus(); if (on && nav) nav.scrollLeft = t.b.offsetLeft - (nav.clientWidth - t.b.offsetWidth) / 2; });
    doc.dataset.dkTab = id;
    dispatchEvent(new Event("resize")); // charts drawn while hidden have no width: ask them to draw again
    return true;
  }
  function inside(n) { return tabs.filter(function (t) { return t.pane.contains(n); })[0]; }
  if (C.tabs) {
    nav = el("div", "dk-tabs"); nav.setAttribute("role", "tablist");
    var body = el("div", "dk-body" + (C.side ? " has-side" : "")), main = el("div", "dk-main");
    if (C.side) { var side = el("div", "dk-side"); [].concat(C.side).forEach(function (s) { all(s).forEach(function (n) { side.appendChild(n); }); }); body.appendChild(side); }
    body.appendChild(main); top.parentNode.insertBefore(body, top.nextSibling);
    C.tabs.forEach(function (t) {
      var pane = el("div", "dk-pane dk-p-" + t[0]), n = 0; pane.id = "dk-" + t[0]; pane.setAttribute("role", "tabpanel");
      function fill(box, list) { list.forEach(function (s) { all(s).forEach(function (x) { if (!top.contains(x) && !main.contains(x)) { box.appendChild(x); n++; } }); }); }
      if (Array.isArray(t[2])) fill(pane, t[2]);
      else { pane.classList.add("two"); var l = el("div", "dk-l"), r = el("div", "dk-r"); fill(l, t[2].l); fill(r, t[2].r); pane.appendChild(l); pane.appendChild(r); }
      if (!n) return;
      var b = el("button", "dk-tab", t[1]); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", pane.id); b.id = "dkt-" + t[0]; pane.setAttribute("aria-labelledby", b.id);
      nav.appendChild(b); main.appendChild(pane); tabs.push({ id: t[0], b: b, pane: pane });
      b.addEventListener("click", function () { show(t[0]); });
    });
    nav.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault();
      var i = tabs.findIndex(function (t) { return t.b === document.activeElement; }); show(tabs[(i + d + tabs.length) % tabs.length].id, true);
    });
    top.appendChild(nav);
    // boxes that are empty once their contents have moved
    all(".sim-grid,.bt-grid,main.grid").forEach(function (x) { if (!x.contains(body) && !x.querySelector("input,select,canvas,p,h2")) x.hidden = true; });
    show(tabs[0].id);
    var fromHash = function () { var h = location.hash.slice(1); if (!h || /[=&]/.test(h)) return; if (show(h)) return; var n = document.getElementById(h), t = n && inside(n); if (t) { show(t.id); n.scrollIntoView(); } };
    fromHash(); addEventListener("hashchange", fromHash);
    // links and the phone answer bar can point at something on another tab
    document.addEventListener("click", function (e) { if (e.target.closest(".ans-bar")) show(tabs[0].id); }, true);
    window.BXDesk = { show: show };
  }
  if (path === "/tracker") {
    var set = document.getElementById("setup"); if (set) { set.open = true; set.querySelector("summary").addEventListener("click", function (e) { e.preventDefault(); }); }
    var hero = host.querySelector(".px-eval");
    if (hero) { var go = el("p", "dk-hint", 'Is this your account? <button type="button">Pick your firm and size</button>'); hero.parentNode.insertBefore(go, hero.nextSibling); go.querySelector("button").addEventListener("click", function () { show("account"); scrollTo({ top: 0 }); }); }
  }
  if (path === "/backtester") {
    var list = document.getElementById("bt-trades"), tc = host.querySelector(".bt-tc");
    if (list && tc) list.addEventListener("click", function () { if (tc.getBoundingClientRect().top < 0) tc.scrollIntoView({ block: "start" }); });
  }
})();
