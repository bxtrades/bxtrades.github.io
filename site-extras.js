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
