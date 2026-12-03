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

// Explore mega menu (button lives in each page's top bar; the panel is built here).
(function () {
  var btn = document.querySelector(".nav-explore"), bar = document.querySelector(".topbar");
  if (!btn || !bar) return;
  var COLS = [
    ["Before you trade", [["/calendar", "News calendar"], ["/sessions", "Session clock"], ["/prop-calculator", "Prop firm risk calculator"]]],
    ["Your eval", [["/tracker", "Eval tracker"], ["/simulator", "Eval pass simulator"], ["/journal", "Backtesting journal"]]],
    ["Practise", [["/replay", "Trade replay simulator"], ["/clash", "Candle Clash"]]],
    ["Learn", [["/videos", "Trading Made Simple videos"], ["/glossary", "Glossary"], ["/cheatsheet", "Cheat sheet"], ["/backtests", "Backtest examples"]]],
    ["Community", [["https://discord.gg/6UCdDEGptX", "BX Trading Floor Discord"], ["/community", "Community"], ["https://www.tiktok.com/@bxtrades_", "TikTok"], ["/#faq", "FAQ"], ["/media", "Media kit"]]]
  ];
  var here = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var panel = document.createElement("div");
  panel.className = "mega"; panel.id = "mega"; panel.hidden = true;
  panel.innerHTML = '<div class="mega-in"><div class="mega-cols">' + COLS.map(function (c) {
    return '<div class="mega-col"><p class="mega-h">' + c[0] + "</p><ul>" + c[1].map(function (l) {
      var ext = /^https?:/.test(l[0]);
      return '<li><a href="' + l[0] + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + (l[0] === here ? ' aria-current="page"' : "") + ">" + l[1] + (ext ? ' <span aria-hidden="true">↗</span>' : "") + "</a></li>";
    }).join("") + "</ul></div>";
  }).join("") + '</div><div class="mega-foot"><span>Every tool is free, with no sign-up.</span><a href="/tools">All tools →</a></div></div>';
  var mobile = window.matchMedia("(max-width: 900px)");
  function place() {
    if (mobile.matches) btn.insertAdjacentElement("afterend", panel);
    else bar.appendChild(panel);
  }
  place(); mobile.addEventListener("change", place);
  function setOpen(open) {
    panel.hidden = !open; btn.setAttribute("aria-expanded", open); document.body.classList.toggle("mega-open", open);
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(panel.hidden); });
  // Hover: open over the Explore button, stay open over the menu box, close
  // shortly after the mouse is anywhere else (other links, the page, off-window).
  var t, box = panel.querySelector(".mega-in");
  function hoverMode() { return !mobile.matches && window.matchMedia("(hover: hover)").matches; }
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse" || !hoverMode()) return;
    var onBtn = btn.contains(e.target), onBox = box.contains(e.target);
    clearTimeout(t);
    if (onBtn && panel.hidden) t = setTimeout(function () { setOpen(true); }, 120);
    else if (!onBtn && !onBox && !panel.hidden) t = setTimeout(function () { setOpen(false); }, 200);
  });
  document.documentElement.addEventListener("mouseleave", function () {
    if (hoverMode() && !panel.hidden) { clearTimeout(t); t = setTimeout(function () { setOpen(false); }, 200); }
  });
  document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== btn) setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); } });
  panel.addEventListener("focusout", function (e) { if (!mobile.matches && !panel.contains(e.relatedTarget) && e.relatedTarget !== btn) setOpen(false); });
})();

// Optional accounts (sign in to save progress across devices): see /account.js.
(function () { var s = document.createElement("script"); s.src = "/account.js?v=2"; s.defer = true; document.head.appendChild(s); })();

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
