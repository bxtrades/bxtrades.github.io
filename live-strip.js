// Homepage live strip: the next high-impact US release and which sessions are open,
// ticking every second. Real information only, so the movement means something.
(function () {
  var el = document.getElementById("live-strip");
  if (!el) return;
  var NAMES = { cpi: "CPI", nfp: "Jobs report (NFP)", fomc: "FOMC decision", presser: "Fed press conference", pce: "PCE inflation", retail: "Retail sales" };
  var SESS = [
    { name: "Asia", tz: "Asia/Tokyo", open: [9, 0], close: [18, 0] },
    { name: "London", tz: "Europe/London", open: [8, 0], close: [16, 30] },
    { name: "New York", tz: "America/New_York", open: [9, 30], close: [16, 0] }
  ];
  // US stock market closed days (keep in step with calendar.js MARKET)
  var NY_CLOSED = ["2026-12-25", "2027-01-01", "2027-01-18", "2027-02-15", "2027-03-26", "2027-05-31", "2027-06-18", "2027-07-05", "2027-09-06", "2027-11-25", "2027-12-24"];
  var TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London";
  function parts(ms, tz) {
    var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short" })
      .formatToParts(new Date(ms)).forEach(function (x) { o[x.type] = x.value; }); return o;
  }
  // wall-clock time in a zone -> real moment
  function zoned(y, m, d, h, mi, tz) {
    var want = Date.UTC(y, m - 1, d, h, mi), g = want;
    for (var i = 0; i < 3; i++) { var q = parts(g, tz); g += want - Date.UTC(+q.year, +q.month - 1, +q.day, +q.hour, +q.minute); }
    return g;
  }
  function left(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    if (d) return d + "d " + h + "h " + String(m).padStart(2, "0") + "m";
    if (h) return h + "h " + String(m).padStart(2, "0") + "m";
    return m + "m " + String(x).padStart(2, "0") + "s";
  }
  // next open/close for a session, skipping weekends (and US holidays for New York)
  function session(s, now) {
    var best = null;
    for (var k = -1; k < 8; k++) {
      var q = parts(now + k * 864e5, s.tz), y = +q.year, mo = +q.month, d = +q.day;
      var key = q.year + "-" + q.month + "-" + q.day, wd = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
      if (wd === 0 || wd === 6 || (s.tz === "America/New_York" && NY_CLOSED.indexOf(key) > -1)) continue;
      var o = zoned(y, mo, d, s.open[0], s.open[1], s.tz), c = zoned(y, mo, d, s.close[0], s.close[1], s.tz);
      if (now >= o && now < c) return { open: true, at: c };
      if (o > now && (!best || o < best.at)) best = { open: false, at: o };
    }
    return best || { open: false, at: now };
  }
  var events = [];
  var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  fetch("/data/us-calendar.json").then(function (r) { return r.json(); }).then(function (j) {
    events = j.events.filter(function (e) { return NAMES[e.k]; }).map(function (e) {
      var a = e.d.split("-").map(Number), t = e.t.split(":").map(Number);
      return { name: NAMES[e.k] + (e.p ? " (" + e.p + ")" : ""), ms: zoned(a[0], a[1], a[2], t[0], t[1], "America/New_York") };
    }).sort(function (a, b) { return a.ms - b.ms; });
    tick();
  }).catch(function () {});
  function tick() {
    var now = Date.now(), html = "";
    var nx = events.filter(function (e) { return e.ms > now - 10 * 60e3; })[0];
    if (nx) {
      var soon = nx.ms - now < 3600e3, live = nx.ms <= now;
      html += '<a class="ls-item ls-news' + (soon ? " is-soon" : "") + '" href="/calendar"><span class="ls-k">Next high-impact news</span><b>' + nx.name + '</b><span class="ls-when">' + fmt.format(new Date(nx.ms)) + '</span><span class="ls-t">' + (live ? "Out now" : left(nx.ms - now)) + "</span></a>";
    }
    SESS.forEach(function (s) {
      var st = session(s, now);
      html += '<a class="ls-item ls-sess' + (st.open ? " is-open" : "") + '" href="/sessions"><span class="ls-dot" aria-hidden="true"></span><b>' + s.name + (st.open ? ' <span class="ls-open">open</span>' : "") + '</b><span class="ls-state">' + (st.open ? "closes in" : "opens in") + '</span><span class="ls-t">' + left(st.at - now) + "</span></a>";
    });
    el.innerHTML = html; el.hidden = false;
  }
  setInterval(function () { if (!document.hidden && events) tick(); }, 1000);
  tick();
})();

// Featured tool demo video: plays only while on screen, never for people who turn motion off.
(function () {
  var v = document.querySelector(".tf-vid"); if (!v) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { v.removeAttribute("loop"); return; }
  if (!("IntersectionObserver" in window)) { v.play().catch(function () {}); return; }
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { v.preload = "auto"; v.play().catch(function () {}); } else v.pause(); });
  }, { threshold: 0.25 }).observe(v);
})();
