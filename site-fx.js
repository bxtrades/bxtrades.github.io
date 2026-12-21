// Site-wide premium touches: menu pill, page-title reveal, scroll easing, card glow, image fade-in, count-ups.
// Pure decoration: if anything here fails, or motion is turned off, every page works the same.
(function () {
  var root = document.documentElement;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  if (calm) return;
  root.classList.add("sfx");

  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    var main = document.querySelector("main") || document.querySelector("body > .wrap");
    var vh = window.innerHeight;
    // the course has its own, fuller version of these
    var course = !!document.querySelector("main.course, main.lesson");

    // ---------- menu: a soft pill glides to the link you point at ----------
    var links = document.querySelector(".topbar .links");
    if (links && fine) {
      var pill = document.createElement("span"); pill.className = "sfx-pill"; pill.setAttribute("aria-hidden", "true"); links.appendChild(pill);
      var moveTo = function (a) {
        var lr = links.getBoundingClientRect(), r = a.getBoundingClientRect(), padX = 12;
        pill.style.width = (r.width + padX * 2) + "px";
        pill.style.transform = "translate(" + (r.left - lr.left - padX) + "px," + (r.top - lr.top + r.height / 2 - 17) + "px)";
        pill.classList.add("on");
      };
      $$("a:not(.nav-dc), .nav-explore", links).forEach(function (a) { a.addEventListener("pointerenter", function () { moveTo(a); }); });
      links.addEventListener("pointerleave", function () { pill.classList.remove("on"); });
    }

    // ---------- footer on phones: fold the four link groups ----------
    var dir = document.querySelector(".site-ft .ft-dir");
    if (dir && window.matchMedia && matchMedia("(max-width: 700px)").matches) {
      dir.classList.add("sfx-fold");
      $$(":scope > div", dir).forEach(function (g) {
        var h = g.querySelector("h2"); if (!h) return;
        h.setAttribute("role", "button"); h.setAttribute("tabindex", "0"); h.setAttribute("aria-expanded", "false");
        var tog = function () { var on = g.classList.toggle("open"); h.setAttribute("aria-expanded", String(on)); };
        h.addEventListener("click", tog);
        h.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } });
      });
    }

    // ---------- images fade in once they've loaded ----------
    $$("main img").forEach(function (img) {
      if (img.complete && img.naturalWidth) return;
      if (img.getBoundingClientRect().top < vh) return;
      img.classList.add("sfx-load");
      var done = function () { img.classList.remove("sfx-load"); };
      img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true });
      setTimeout(done, 4000);
    });

    // ---------- page title: words rise in, the bits under it follow ----------
    if (main && !course && !main.classList.contains("ah")) {
      var h1 = main.querySelector("h1");
      // the save-for-later bookmark sits beside some titles: lift it out, animate the words, put it back
      var keep = h1 ? Array.prototype.slice.call(h1.querySelectorAll(".sv")) : [];
      keep.forEach(function (k) { k.remove(); });
      if (h1 && h1.getBoundingClientRect().top < vh && !h1.querySelector("input,button,a") && h1.textContent.trim().length < 90) {
        var n = 0, frag = document.createDocumentFragment();
        Array.prototype.slice.call(h1.childNodes).forEach(function (nd) {
          if (nd.nodeType === 3) {
            nd.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
              var o = document.createElement("span"), s = document.createElement("span");
              o.className = "sfx-w"; o.style.setProperty("--d", n++); s.textContent = w; o.appendChild(s); frag.appendChild(o);
            });
          } else if (nd.nodeType === 1) {
            var o2 = document.createElement("span"); o2.className = "sfx-w"; o2.style.setProperty("--d", n++); o2.appendChild(nd); frag.appendChild(o2);
          }
        });
        h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
        h1.textContent = ""; h1.appendChild(frag); h1.classList.add("sfx-hero");
        // the kicker above and the next few things below rise in after it
        var after = [], el = h1.previousElementSibling;
        if (el && /kicker|eyebrow|k\b/.test(el.className || "")) after.push(el);
        el = h1.nextElementSibling;
        while (el && after.length < 5) {
          var r = el.getBoundingClientRect();
          if (r.top > vh) break;
          if (r.height > 0 && r.height < vh * 0.6) after.push(el);
          el = el.nextElementSibling;
        }
        after.forEach(function (x, i) { x.classList.add("sfx-after"); x.style.setProperty("--d", i); });
      }
      keep.forEach(function (k) { h1.appendChild(k); k.classList.add("sfx-after"); k.style.setProperty("--d", 3); });
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add("sfx-go"); }); });

    // ---------- cards: lift and glow ----------
    var CARD = [".tl a", ".td-card", ".tp", ".ah-tile", ".sig-card", ".nx-card", ".tool", ".stat", ".gl-grp", ".c-play", ".lv-review", ".ah-game",
      ".rk-out", ".pg-card", ".cs-card", ".tmpl", ".vid", ".ep", ".l-try", ".lv-pdf", "main [class$='-card']:not(.qk-card)", ".gloss-group"].join(",");
    var cards = main ? $$(CARD, main).filter(function (c) { return !c.closest(".lv, .lts, .ls, .dr, .qz, .tst"); }) : [];
    cards.forEach(function (c) {
      c.classList.add("sfx-card");
      if (!fine) return;
      if (getComputedStyle(c).position === "static") c.classList.add("sfx-pos");
      var glow = null;
      c.addEventListener("pointermove", function (e) {
        if (!glow) { glow = document.createElement("span"); glow.className = "sfx-glow"; glow.setAttribute("aria-hidden", "true"); c.appendChild(glow); }
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });

    // ---------- things ease in as you scroll (only what starts below the screen, so nothing blinks) ----------
    if ("IntersectionObserver" in window && main) {
      var SEL = cards.concat($$("main h2, main .section > p, main .tg > p, main .td-grid > *, main .tp-grid > *, main .ah-grid > *, main details, main .gl-grp, main .share-row", document));
      var seen = new Set(), list = [];
      SEL.forEach(function (el) {
        if (seen.has(el) || el.closest(".bx-rv, .sfx-rv, .lv, .ls, .dr, .qz, .fx-card, [hidden]") || el.classList.contains("bx-rv")) return;
        if (course && !el.closest(".ask, .hp, .nl")) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh || r.height === 0) return;
        seen.add(el); list.push(el);
      });
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target); e.target.classList.add("sfx-in");
          var t = e.target; setTimeout(function () { t.classList.remove("sfx-rv", "sfx-in"); t.style.removeProperty("--rd"); }, 1500);
        });
      }, { rootMargin: "0px 0px -7% 0px", threshold: 0.06 });
      var lastP = null, k = 0;
      list.forEach(function (el) {
        var p = el.parentNode;
        if (p === lastP) k++; else { k = 0; lastP = p; }
        el.style.setProperty("--rd", (Math.min(k, 5) * 0.07) + "s");
        el.classList.add("sfx-rv"); io.observe(el);
      });
    }

    // ---------- numbers count up when you first see them ----------
    $$("[data-count], .ah-proof b, .stat b, .stat strong").forEach(function (el) {
      if (el.matches("#contracts,#lives,#dailyLosses,#winsNeeded,#passPct")) return; // site-extras.js already rolls these: two animations on one number froze it at 0
      if (el.hasAttribute("data-dc")) return; // live Discord numbers: filled in by script.js, never animated
      if (el.children.length) return;
      var m = el.textContent.trim().match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/); if (!m) return;
      var raw = m[2].replace(/,/g, ""), to = parseFloat(raw), dec = (raw.split(".")[1] || "").length, comma = m[2].indexOf(",") > -1;
      if (!isFinite(to) || Math.abs(to) < 2) return;
      var fmt = function (v) { var s = v.toFixed(dec); return comma ? Number(s).toLocaleString("en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s; };
      var run = function () {
        var t0 = null, last = null;
        requestAnimationFrame(function tick(t) {
          if (last !== null && el.textContent !== last) return; // something else updated it meanwhile: leave it alone
          if (!t0) t0 = t; var q = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - q, 3);
          el.textContent = last = (q < 1 ? m[1] + fmt(to * e) + m[3] : m[1] + m[2] + m[3]);
          if (q < 1) requestAnimationFrame(tick);
        });
      };
      if (!("IntersectionObserver" in window)) return;
      var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o.disconnect(); run(); } }, { threshold: 0.6 });
      o.observe(el);
    });
  });
})();
