// BXTrades service worker: lets the site and tools open offline and install like an app.
// Pages: try the network first (so updates show straight away), fall back to the saved copy.
// Files like CSS, JS and images: show the saved copy instantly, refresh it in the background.
// Change VERSION whenever you want every visitor to drop their old saved copies.
const VERSION = "bxt-v205";
const CORE = [
  "/", "/tracker", "/prop-calculator", "/journal", "/terminal",
  "/sessions", "/calendar", "/calendar.css?v=32", "/calendar.js?v=30", "/data/us-calendar.json", "/glossary", "/cheatsheet", "/candlestick-patterns-cheat-sheet", "/risk-management-cheat-sheet", "/trading-sessions-cheat-sheet", "/market-correlation-cheat-sheet", "/chart-patterns-cheat-sheet", "/smart-money-cheat-sheet", "/order-types-cheat-sheet", "/indicators-cheat-sheet", "/trading-setups-cheat-sheet", "/news-cheat-sheet", "/volume-profile-cheat-sheet", "/futures-contracts-cheat-sheet", "/prop-firm-eval-cheat-sheet", "/trading-psychology-cheat-sheet", "/trading-slang-cheat-sheet", "/win-rate-cheat-sheet", "/uk-trading-cheat-sheet", "/cheatsheets.css?v=6", "/links", "/privacy", "/terms", "/404.html",
  "/videos", "/backtests", "/today", "/learn/", "/risk", "/pages.css?v=37", "/learn.js?v=22", "/course-fx.css?v=5", "/finish.css?v=8", "/art.css?v=8", "/notebook.css?v=9", "/hero-chart.js?v=8", "/chart-play.js?v=2", "/nl.js?v=7", "/lesson.css?v=7", "/course-fx.js?v=5", "/today.js?v=5", "/risk.js?v=7", "/data/course-menu.json", "/tools", "/community", "/replay",
  "/style.css?v=43", "/site-extras.css?v=61", "/site-extras.js?v=105", "/site-fx.css?v=6", "/site-fx.js?v=5", "/extras-learn.js?v=5", "/tools.css?v=6", "/tool-kit.css?v=2", "/script.js?v=41", "/share.js", "/firms.js?v=1", "/desk.css?v=4", "/desk.js?v=4", "/import.js?v=2", "/journal-live.js?v=1", "/journal.css?v=6", "/journal-calc.js?v=2", "/journal-app.js?v=7", "/journal-pro.js?v=3", "/pro-ink.js?v=1", "/pro.css?v=6", "/share-card.js?v=4", "/manifest.webmanifest",
  "/images/icon-192.png", "/images/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // Only handle our own site. TradingView, Discord, GoatCounter etc. go straight to the network.
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.endsWith(".mp4")) return;

  const isPage = url.pathname === "/data/results.json" || url.pathname === "/data/recap.json" || url.pathname.startsWith("/data/market-city/") || req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
  if (isPage) {
    e.respondWith(
      fetch(req, { cache: "no-cache" })
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(hit => hit || caches.match("/")))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      const fresh = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || fresh;
    })
  );
});
