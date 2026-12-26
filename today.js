// Today page: a daily market brief built from the news calendar, session times and the course.
// Everything is shown in the visitor's own time zone and ticks every second.
(function () {
  var root = document.getElementById("today");
  if (!root) return;
  var TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London";
  var INFO = {
    cpi: ["CPI (inflation)", 3, "How fast prices are rising. Often moves markets hard."],
    nfp: ["Jobs report (NFP)", 3, "How many jobs the US added last month. A big mover."],
    fomc: ["Fed interest rate decision", 3, "The US central bank sets rates. Expect sharp moves."],
    presser: ["Fed press conference", 3, "The Fed chair answers questions. Moves can reverse."],
    pce: ["PCE inflation", 3, "The Fed's favourite inflation number."],
    retail: ["Retail sales", 3, "How much US shoppers spent."],
    ppi: ["PPI (producer prices)", 2, "An early hint for inflation."],
    jolts: ["JOLTS job openings", 2, "How many jobs are open."],
    gdp: ["GDP", 2, "How fast the US economy grew."],
    claims: ["Jobless claims", 2, "Weekly check on the jobs market."],
    durables: ["Durable goods orders", 2, "Orders for big-ticket goods."],
    trade: ["Trade balance", 1, "Usually a small mover."],
    productivity: ["Productivity", 1, "Rarely moves the market."],
    earnings: ["Real earnings", 1, "Comes out with CPI."],
    importprices: ["Import prices", 1, "A minor inflation number."]
  };
  var IMP = { 3: ["High", "h"], 2: ["Medium", "m"], 1: ["Low", "l"] };
  // US stock market closed / early-close days (keep in step with calendar.js MARKET)
  var MARKET = {
    "2026-12-24": ["early", "Christmas Eve: US stocks close early (1pm New York time)"], "2026-12-25": ["closed", "Christmas Day"],
    "2027-01-01": ["closed", "New Year's Day"], "2027-01-18": ["closed", "Martin Luther King Jr. Day"],
    "2027-02-15": ["closed", "Presidents' Day"], "2027-03-26": ["closed", "Good Friday"],
    "2027-05-31": ["closed", "Memorial Day"], "2027-06-18": ["closed", "Juneteenth"],
    "2027-07-05": ["closed", "Independence Day"], "2027-09-06": ["closed", "Labor Day"],
    "2027-11-25": ["closed", "Thanksgiving"], "2027-11-26": ["early", "Day after Thanksgiving: US stocks close early"],
    "2027-12-24": ["closed", "Christmas (observed)"]
  };
  var SESS = [
    { name: "Asia (Tokyo)", tz: "Asia/Tokyo", open: [9, 0], close: [18, 0] },
    { name: "London", tz: "Europe/London", open: [8, 0], close: [16, 30] },
    { name: "New York stocks", tz: "America/New_York", open: [9, 30], close: [16, 0], us: true }
  ];

  function parts(ms, tz) {
    var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(ms)).forEach(function (x) { o[x.type] = x.value; }); return o;
  }
  function zoned(y, m, d, h, mi, tz) {
    var want = Date.UTC(y, m - 1, d, h, mi), g = want;
    for (var i = 0; i < 3; i++) { var q = parts(g, tz); g += want - Date.UTC(+q.year, +q.month - 1, +q.day, +q.hour, +q.minute); }
    return g;
  }
  function key(ms, tz) { var q = parts(ms, tz || TZ); return q.year + "-" + q.month + "-" + q.day; }
  function wday(k) { var a = k.split("-").map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); }
  function addDays(k, n) { var a = k.split("-").map(Number), d = new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)); return d.toISOString().slice(0, 10); }
  function left(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    if (d) return d + "d " + h + "h";
    if (h) return h + "h " + String(m).padStart(2, "0") + "m";
    return m + "m " + String(x).padStart(2, "0") + "s";
  }
  var fTime = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  var fDay = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
  var fLong = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(id) { return document.getElementById(id); }

  function session(s, now) {
    var best = null;
    for (var k = -1; k < 8; k++) {
      var q = parts(now + k * 864e5, s.tz), y = +q.year, mo = +q.month, d = +q.day, kk = q.year + "-" + q.month + "-" + q.day, wd = wday(kk);
      if (wd === 0 || wd === 6 || (s.us && MARKET[kk] && MARKET[kk][0] === "closed")) continue;
      var close = s.close;
      if (s.us && MARKET[kk] && MARKET[kk][0] === "early") close = [13, 0];
      var o = zoned(y, mo, d, s.open[0], s.open[1], s.tz), c = zoned(y, mo, d, close[0], close[1], s.tz);
      if (now >= o && now < c) return { open: true, at: c };
      if (o > now && (!best || o < best.at)) best = { open: false, at: o };
    }
    return best || { open: false, at: now };
  }
  // Forex: Sunday 17:00 to Friday 17:00 New York time
  function forex(now) {
    var q = parts(now, "America/New_York"), kk = q.year + "-" + q.month + "-" + q.day, wd = wday(kk), h = +q.hour;
    var open = !(wd === 6 || (wd === 5 && h >= 17) || (wd === 0 && h < 17));
    if (open) { var toFri = (5 - wd + 7) % 7, f = addDays(kk, toFri).split("-").map(Number); return { open: true, at: zoned(f[0], f[1], f[2], 17, 0, "America/New_York") }; }
    var toSun = (7 - wd) % 7, s = addDays(kk, toSun).split("-").map(Number); return { open: false, at: zoned(s[0], s[1], s[2], 17, 0, "America/New_York") };
  }

  var events = [], lessons = [];
  function build(cal) {
    events = cal.events.filter(function (e) { return INFO[e.k]; }).map(function (e) {
      var a = e.d.split("-").map(Number), t = e.t.split(":").map(Number);
      return { k: e.k, p: e.p, rk: e.d + ":" + e.k, ms: zoned(a[0], a[1], a[2], t[0], t[1], "America/New_York") };
    });
    // weekly jobless claims: Thursdays 08:30 New York time
    var k0 = key(Date.now(), "America/New_York");
    for (var i = -7; i < 21; i++) {
      var k = addDays(k0, i);
      if (wday(k) === 4 && !(MARKET[k] && MARKET[k][0] === "closed")) { var a = k.split("-").map(Number); events.push({ k: "claims", rk: k + ":claims", ms: zoned(a[0], a[1], a[2], 8, 30, "America/New_York") }); }
    }
    events.sort(function (a, b) { return a.ms - b.ms || INFO[b.k][1] - INFO[a.k][1]; });
  }

  function evRow(e, now, showDay) {
    var inf = INFO[e.k], im = IMP[inf[1]], past = e.ms < now - 15 * 60e3;
    var when = e.ms <= now ? (past ? "out" : "just out") : "in " + left(e.ms - now);
    var res = e.ms <= now && RES[e.rk];
    return '<li class="' + (past && !res ? "past" : "") + (res ? " has-res" : "") + '"><span class="t">' + (showDay ? fDay.format(new Date(e.ms)) + "<br>" : "") + fTime.format(new Date(e.ms)) +
      '</span><span class="n"><b>' + esc(inf[0]) + "</b>" + (res ? resHtml(res) : "<small>" + esc(inf[2]) + '</small><span class="cd">' + when + "</span>") + '</span><span class="imp ' + im[1] + '">' + im[0] + "</span></li>";
  }
  // Results of releases that are out (data/results.json, filled in after each release)
  var RES = {}, VERD = { above: "Higher than expected", below: "Lower than expected", inline: "As expected" };
  function resHtml(r) {
    return '<span class="td-res"><span class="td-res-a">' + esc(r.a) + "</span>" + (r.f ? ' <span class="td-res-f">' + esc(r.f) + "</span>" : "") +
      (VERD[r.v] ? ' <em class="td-res-v ' + r.v + '">' + VERD[r.v] + "</em>" : "") + (r.s ? "<small>" + esc(r.s) + "</small>" : "") + "</span>";
  }

  function render() {
    var now = Date.now(), today = key(now), wd = wday(today), usKey = key(now, "America/New_York"), mk = MARKET[usKey];
    $("td-date").textContent = fLong.format(new Date(now));
    var todays = events.filter(function (e) { return key(e.ms) === today; });
    var big = todays.filter(function (e) { return INFO[e.k][1] === 3; });
    // Day type
    var day = $("td-day"), cls, txt;
    if (wd === 0 || wd === 6) { cls = "closed"; txt = "Weekend: stocks, futures and forex are closed. Crypto never closes."; }
    else if (mk && mk[0] === "closed") { cls = "closed"; txt = "US market holiday (" + mk[1] + "). Futures trade shorter hours. Expect a quiet day."; }
    else if (big.length) { cls = "news"; txt = "Big news day: " + INFO[big[0].k][0] + " at " + fTime.format(new Date(big[0].ms)) + ". Expect fast moves."; }
    else if (mk && mk[0] === "early") { cls = "calm"; txt = mk[1] + "."; }
    else { cls = "calm"; txt = "Normal day: no big US news."; }
    day.className = "td-day " + cls; day.querySelector("span").textContent = txt;
    // News today
    $("td-news").innerHTML = todays.length ? '<ul class="td-ev">' + todays.map(function (e) { return evRow(e, now); }).join("") + "</ul>"
      : '<p class="td-none">' + (wd === 0 || wd === 6 ? "Nothing at the weekend." : "No US news today. Price often moves less on days like this.") + "</p>";
    // Recent results (last 4 days, not today) so the page is useful the morning after big news
    var recent = events.filter(function (e) { return RES[e.rk] && key(e.ms) < today && e.ms > now - 4 * 864e5; }).reverse();
    var rb = $("td-recent");
    if (rb) { rb.hidden = !recent.length; rb.querySelector("div").innerHTML = recent.length ? '<ul class="td-ev">' + recent.map(function (e) { return evRow(e, now, true); }).join("") + "</ul>" : ""; }
    // Big ones this week
    var wk = events.filter(function (e) { return INFO[e.k][1] === 3 && key(e.ms) > today && e.ms < now + 7 * 864e5; });
    $("td-week").innerHTML = wk.length ? '<ul class="td-ev td-wk">' + wk.map(function (e) { return evRow(e, now, true); }).join("") + "</ul>" : '<p class="td-none">No big US news in the next 7 days.</p>';
    // Markets right now
    var rows = SESS.map(function (s) { var r = session(s, now); return [s.name, r]; });
    rows.push(["Forex", forex(now)]);
    $("td-sess").innerHTML = rows.map(function (x) {
      var r = x[1];
      return '<li class="' + (r.open ? "open" : "") + '"><b><i aria-hidden="true"></i>' + x[0] + '</b><span>' + (r.open ? "Open · closes in " : "Closed · opens in ") + left(r.at - now) + "</span></li>";
    }).join("") + '<li class="open"><b><i aria-hidden="true"></i>Crypto</b><span>Open · 24/7</span></li>';
  }

  function lessonOfDay() {
    if (!lessons.length) return;
    var n = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60e3) / 864e5), le = lessons[n % lessons.length];
    var done = {}; try { done = (JSON.parse(localStorage.getItem("bxt-course-v1")) || {}).done || {}; } catch (e) {}
    var next = lessons.filter(function (x) { return !done[x.id]; })[0];
    if (next && Object.keys(done).length) le = next; // if they've started, suggest their next lesson
    $("td-lesson").innerHTML = '<a class="td-lesson" href="/learn/' + le.id + '">' + (le.thumb ? '<img src="/images/videos/' + le.thumb + '" alt="" width="64" height="114" loading="lazy">' : '') + '<span><b>' + esc(le.title) + "</b><span>" + esc(le.idea) + "</span></span></a>";
    $("td-lesson-k").textContent = next && Object.keys(done).length ? "Your next lesson" : "Today's lesson";
  }

  fetch("/data/results.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (j) { RES = j.r || {}; if (events.length) render(); }).catch(function () {});
  fetch("/data/us-calendar.json").then(function (r) { return r.json(); }).then(function (j) { build(j); render(); setInterval(render, 1000); })
    .catch(function () { $("td-news").innerHTML = '<p class="td-none">Couldn\'t load the news. <a href="/calendar">Open the calendar</a>.</p>'; });
  fetch("/data/course-menu.json").then(function (r) { return r.json(); }).then(function (c) {
    c.levels.forEach(function (l) { l.lessons.forEach(function (x) { lessons.push(x); }); }); lessonOfDay();
  }).catch(function () {});
})();

// Last night's NQ recap: the same recap the Discord bot posts every weekday evening,
// saved to /data/recap.json by that job.
(function () {
  // recap.json is written in UK time; add New York time next to it for the many US visitors
  function both(s, date) {
    var d = new Date(date + "T12:00:00Z"), h = function (z) { return +new Intl.DateTimeFormat("en-GB", { timeZone: z, hour: "numeric", hourCycle: "h23" }).format(d); };
    var gap = h("Europe/London") - h("America/New_York");
    return String(s).replace(/(\d{1,2})(:\d\d)?\s?(am|pm) UK/g, function (m, a, b, ap) {
      var x = (+a % 12 + (ap === "pm" ? 12 : 0) - gap + 24) % 24;
      return m + " / " + (x % 12 || 12) + (b || "") + (x < 12 ? "am" : "pm") + " New York";
    });
  }
  var box = document.getElementById("td-recap"), card = document.getElementById("recap");
  if (!box || !card) return;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var n = function (v) { return Number(v).toLocaleString("en-GB"); };
  var list = function (a) { return "<ul>" + a.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"; };
  fetch("/data/recap.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.close) return;
    var up = j.chg_pts >= 0, s = up ? "+" : "";
    var old = (Date.now() - Date.parse(j.updated)) > 4 * 864e5;
    box.innerHTML =
      '<p class="rc-k">' + esc(j.day) + (old ? " · the latest recap" : "") + "</p>" +
      '<p class="rc-top"><b>NQ closed ' + n(j.close) + '</b><span class="' + (up ? "up" : "dn") + '">' + s + j.chg_pct + "% · " + s + n(j.chg_pts) + " pts</span></p>" +
      '<dl class="rc-dl">' +
      "<div><dt>Day's range</dt><dd>" + n(j.range) + " pts</dd></div>" +
      "<div><dt>Biggest move</dt><dd>" + esc(both(j.move, j.date)) + (j.move_note ? "<small>" + esc(j.move_note) + "</small>" : "") + "</dd></div>" +
      "</dl>" +
      (j.why && j.why.length ? '<h3>Why it moved</h3>' + list(j.why) + (j.source ? '<p class="rc-src">Source: ' + esc(j.source) + "</p>" : "") : "") +
      (j.news && j.news.length ? "<h3>News that day</h3>" + list(j.news.map(function (t) { return both(t, j.date); })) : "") +
      "<h3>" + esc(j.next_label || "Next") + "</h3>" + (j.next && j.next.length ? list(j.next.map(function (t) { return both(t, j.date); })) : '<p class="td-none">No big US news.</p>') +
      "";
    card.hidden = false;
  }).catch(function () {});
})();
