// Extras for lessons, the course page, level tests and the glossary. Loaded by site-extras.js only on those pages.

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
    var links = main.querySelector(".la-links"), after = main.querySelector(".l-after .hp"); if (links) links.appendChild(p); else if (after) after.parentNode.insertBefore(p, after.nextSibling); else nav.parentNode.insertBefore(p, nav);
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
  c.innerHTML = passed >= total ? "Your certificate is ready <span>· download and share it ›</span>" : "Course certificate <span>· pass all " + total + " level tests to unlock it (" + passed + " of " + total + " so far) ›</span>";
  var note = main.querySelector(".c-note"); main.insertBefore(c, note || null);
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


// ----- Glossary on phones: each term is one line you tap to open (like the FAQ), so a group fits on a couple of screens -----
(function () {
  var dl = document.querySelectorAll(".gloss > div[id]"); if (!dl.length) return;
  var mq = matchMedia("(max-width: 700px)");
  document.body.classList.add("gl-fold");
  dl.forEach(function (d) {
    var dt = d.querySelector("dt"); if (!dt) return;
    dt.setAttribute("role", "button"); dt.tabIndex = 0; dt.setAttribute("aria-expanded", "false");
    function flip() { var o = !d.classList.contains("open"); d.classList.toggle("open", o); dt.setAttribute("aria-expanded", String(o)); }
    dt.addEventListener("click", function (e) { if (!mq.matches || e.target.closest("a, button")) return; flip(); });
    dt.addEventListener("keydown", function (e) { if (mq.matches && (e.key === "Enter" || e.key === " ") && e.target === dt) { e.preventDefault(); flip(); } });
  });
  // A link straight to a term (/glossary#fvg) opens it
  function fromHash() {
    var d = location.hash && document.getElementById(location.hash.slice(1));
    if (d && d.matches(".gloss > div")) { d.classList.add("open"); var t = d.querySelector("dt"); t && t.setAttribute("aria-expanded", "true"); }
  }
  fromHash(); addEventListener("hashchange", fromHash);
})();
