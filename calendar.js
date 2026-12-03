// BXTrades US news calendar: official US release dates shown in the visitor's own time zone.
// Data: /data/us-calendar.json (times in US Eastern). Weekly jobless claims are generated here.
(function () {
  var root = document.getElementById("cal");
  if (!root) return;

  var TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London";
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // What each release is, how much it tends to matter for ES/NQ, and where it's published.
  var INFO = {
    cpi: { name: "CPI (inflation)", imp: 3, src: "BLS", url: "https://www.bls.gov/cpi/",
      what: "The Consumer Price Index: how fast everyday prices are rising. The Fed watches inflation closely, so a number hotter or cooler than expected can move NQ and ES sharply within seconds." },
    nfp: { name: "Jobs report (NFP)", imp: 3, src: "BLS", url: "https://www.bls.gov/ces/",
      what: "Non-farm payrolls, the unemployment rate and wage growth for the month. Usually the first Friday. One of the biggest volatility events of the month." },
    fomc: { name: "FOMC rate decision", imp: 3, src: "Federal Reserve", url: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
      what: "The Fed announces interest rates and publishes its statement. Price often whips both ways in the first minutes, then again during the press conference." },
    presser: { name: "Fed chair press conference", imp: 3, src: "Federal Reserve", url: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",
      what: "Half an hour after the decision, the Fed chair takes questions. A single comment can reverse the move from the statement." },
    pce: { name: "PCE inflation", imp: 3, src: "BEA", url: "https://www.bea.gov/data/personal-consumption-expenditures-price-index",
      what: "Released with personal income and spending. Core PCE is the Fed's preferred inflation measure." },
    retail: { name: "Retail sales", imp: 3, src: "Census Bureau", url: "https://www.census.gov/retail/index.html",
      what: "How much US shoppers spent last month. Consumer spending is the biggest part of the US economy, so surprises move indices." },
    ppi: { name: "PPI (producer prices)", imp: 2, src: "BLS", url: "https://www.bls.gov/ppi/",
      what: "Prices businesses receive for their goods. Often seen as an early hint for where consumer inflation is heading." },
    jolts: { name: "JOLTS job openings", imp: 2, src: "BLS", url: "https://www.bls.gov/jlt/",
      what: "How many jobs are open and how many people quit or were hired. A read on how tight the jobs market is. Released at 10:00 ET, after the cash open." },
    gdp: { name: "GDP", imp: 2, src: "BEA", url: "https://www.bea.gov/data/gdp/gross-domestic-product",
      what: "How fast the US economy grew. The first (advance) estimate moves markets most; later estimates are revisions." },
    claims: { name: "Initial jobless claims", imp: 2, src: "Department of Labor", url: "https://oui.doleta.gov/unemploy/claims.asp",
      what: "How many people filed for unemployment benefits last week. Comes out every Thursday, so it's a quick weekly check on the jobs market." },
    durables: { name: "Durable goods orders", imp: 2, src: "Census Bureau", url: "https://www.census.gov/manufacturing/m3/",
      what: "Orders for long-lasting goods like machinery and aircraft. A read on business investment, but it jumps around a lot month to month." },
    trade: { name: "Trade balance", imp: 1, src: "BEA", url: "https://www.bea.gov/data/intl-trade-investment/international-trade-goods-and-services",
      what: "The gap between what the US exports and imports. Usually a small mover for ES and NQ." },
    productivity: { name: "Productivity and labour costs", imp: 1, src: "BLS", url: "https://www.bls.gov/lpc/",
      what: "Output per hour worked and the cost of labour per unit. The revised reading rarely moves the market much." },
    earnings: { name: "Real earnings", imp: 1, src: "BLS", url: "https://www.bls.gov/news.release/realer.toc.htm",
      what: "Wages after inflation. Released alongside CPI, so the CPI number drives the move." },
    importprices: { name: "Import and export prices", imp: 1, src: "BLS", url: "https://www.bls.gov/mxp/",
      what: "Price changes for goods coming into and leaving the US. A minor inflation input." }
  };
  var IMP = { 3: "High", 2: "Medium", 1: "Low" };
  // US federal holidays (weeks with one may see the jobless claims release moved)
  var HOLIDAYS = ["2026-12-25","2027-01-01","2027-01-18","2027-02-15","2027-05-31","2027-06-18","2027-07-05","2027-09-06","2027-10-11","2027-11-11","2027-11-25","2027-12-24"];

  // ---------- time helpers ----------
  function tzParts(ms, tz) {
    var p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(ms));
    var o = {}; p.forEach(function (x) { o[x.type] = +x.value; }); return o;
  }
  // US Eastern wall-clock time -> real moment (handles daylight saving on both sides)
  function etToMs(d, t) {
    var a = d.split("-").map(Number), b = t.split(":").map(Number);
    var want = Date.UTC(a[0], a[1] - 1, a[2], b[0], b[1]), guess = want;
    for (var i = 0; i < 3; i++) {
      var q = tzParts(guess, "America/New_York");
      var seen = Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute);
      guess += want - seen;
    }
    return guess;
  }
  function dayKey(ms) { var q = tzParts(ms, TZ); return q.year + "-" + String(q.month).padStart(2, "0") + "-" + String(q.day).padStart(2, "0"); }
  var fmtTime = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  var fmtET = new Intl.DateTimeFormat("en-GB", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  var fmtDay = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });
  var fmtLong = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
  function addDays(key, n) { var a = key.split("-").map(Number); var dt = new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)); return dt.toISOString().slice(0, 10); }
  function weekday(key) { var a = key.split("-").map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); }
  function mondayOf(key) { var w = weekday(key); return addDays(key, -((w + 6) % 7)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function left(ms) {
    var s = Math.max(0, Math.round(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    if (d) return d + "d " + h + "h " + m + "m";
    if (h) return h + "h " + String(m).padStart(2, "0") + "m";
    return m + "m " + String(x).padStart(2, "0") + "s";
  }

  // ---------- state ----------
  var events = [], data = null;
  var state = { range: "week", offset: 0, imp: { 3: true, 2: true, 1: false }, open: {} };
  try { var saved = JSON.parse(localStorage.getItem("bxt-cal") || "null"); if (saved && saved.imp) state.imp = saved.imp; if (saved && saved.range) state.range = saved.range; } catch (e) {}
  function save() { try { localStorage.setItem("bxt-cal", JSON.stringify({ imp: state.imp, range: state.range })); } catch (e) {} }

  var $ = function (id) { return document.getElementById(id); };
  var tbody = $("cal-body"), label = $("cal-label");

  function build(json) {
    data = json;
    events = json.events.map(function (e, i) {
      var info = INFO[e.k]; return { id: "e" + i, k: e.k, p: e.p, sep: !!e.sep, ms: etToMs(e.d, e.t), info: info };
    });
    // weekly jobless claims: Thursdays 08:30 ET from 2 weeks ago to 10 weeks ahead
    var today = dayKey(Date.now()), start = mondayOf(today), thu = addDays(start, 3 - 14);
    for (var w = 0; w < 13; w++) {
      var dkey = addDays(thu, w * 7), mon = addDays(dkey, -3), hol = false;
      for (var j = 0; j < 5; j++) if (HOLIDAYS.indexOf(addDays(mon, j)) >= 0) hol = true;
      events.push({ id: "c" + w, k: "claims", p: "weekly", ms: etToMs(dkey, "08:30"), info: INFO.claims, holiday: hol });
    }
    events.sort(function (a, b) { return a.ms - b.ms || b.info.imp - a.info.imp; });
    var conf = $("cal-confirmed");
    conf.innerHTML = Object.keys(json.confirmedThrough).map(function (k) {
      var a = json.confirmedThrough[k].split("-").map(Number);
      return "<li><b>" + esc(k) + "</b>: confirmed to " + esc(new Date(Date.UTC(a[0], a[1] - 1, a[2])).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })) + "</li>";
    }).join("");
    $("cal-updated").textContent = new Date(json.updated + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    render(); tick();
  }

  function rangeBounds() {
    var today = dayKey(Date.now());
    if (state.range === "week") { var m = addDays(mondayOf(today), state.offset * 7); return [m, addDays(m, 6)]; }
    if (state.range === "month") {
      var a = today.split("-").map(Number), d = new Date(Date.UTC(a[0], a[1] - 1 + state.offset, 1));
      var s = d.toISOString().slice(0, 10), e = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
      return [s, e];
    }
    return [today, "9999-12-31"];
  }

  function rangeLabel(b) {
    if (state.range === "all") return "Everything coming up";
    var s = new Date(b[0] + "T12:00:00Z"), e = new Date(b[1] + "T12:00:00Z");
    if (state.range === "month") return s.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
    var pre = state.offset === 0 ? "This week · " : state.offset === 1 ? "Next week · " : state.offset === -1 ? "Last week · " : "";
    return pre + s.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) + " to " + e.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  }

  function render() {
    var b = rangeBounds(), now = Date.now(), today = dayKey(now);
    label.textContent = rangeLabel(b);
    document.querySelectorAll("[data-range]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.range === state.range); });
    document.querySelectorAll("[data-imp]").forEach(function (x) { x.setAttribute("aria-pressed", !!state.imp[x.dataset.imp]); });
    $("cal-prev").hidden = $("cal-next").hidden = state.range === "all";
    $("cal-today").hidden = state.range === "all" || state.offset === 0;
    var list = events.filter(function (e) { var k = dayKey(e.ms); return k >= b[0] && k <= b[1] && state.imp[e.info.imp]; });
    if (state.range === "all") list = list.filter(function (e) { return e.ms > now - 3600e3; });
    if (!list.length) {
      var lastConf = Object.keys(data.confirmedThrough).map(function (k) { return data.confirmedThrough[k]; }).sort()[0];
      tbody.innerHTML = '<tr class="cal-empty"><td colspan="5">' + (b[0] > lastConf
        ? "No confirmed releases here yet. The BLS and BEA publish their 2027 dates later, and they'll appear as soon as they do."
        : "Nothing at these impact levels in this range. Try switching on Medium or Low.") + "</td></tr>";
      return;
    }
    var html = "", lastDay = "";
    var firstGap = Object.keys(data.confirmedThrough).map(function (k) { return data.confirmedThrough[k]; }).sort()[0];
    if (b[1] > firstGap) html += '<tr class="cal-gap"><td colspan="5">Some 2027 dates aren\'t out yet: CPI, the jobs report, PPI, JOLTS, GDP and PCE appear here as soon as the BLS and BEA publish them.</td></tr>';
    list.forEach(function (e) {
      var k = dayKey(e.ms);
      if (k !== lastDay) {
        lastDay = k;
        html += '<tr class="cal-day' + (k === today ? " is-today" : "") + '"><th colspan="5" scope="rowgroup">' + esc(fmtLong.format(new Date(e.ms))) + (k === today ? ' <span class="cal-tag">Today</span>' : "") + "</th></tr>";
      }
      var past = e.ms + 15 * 60e3 < now, live = !past && e.ms - 60 * 60e3 < now, open = !!state.open[e.id];
      var name = e.info.name + (e.p && e.p !== "weekly" ? " <span class=\"cal-per\">" + esc(e.p) + "</span>" : "");
      var extra = (e.sep ? ' <span class="cal-flag">with projections</span>' : "") + (e.holiday ? ' <span class="cal-flag">holiday week, may move</span>' : "");
      html += '<tr class="cal-row imp' + e.info.imp + (past ? " is-past" : "") + (live ? " is-soon" : "") + '" data-id="' + e.id + '">' +
        '<td class="c-time"><b>' + esc(fmtTime.format(new Date(e.ms))) + "</b><span>" + esc(fmtET.format(new Date(e.ms))) + " ET</span></td>" +
        '<td class="c-imp"><span class="imp-ico imp' + e.info.imp + '" title="' + IMP[e.info.imp] + ' impact"><span class="sr">' + IMP[e.info.imp] + " impact</span></span></td>" +
        '<td class="c-cur">USD</td>' +
        '<td class="c-ev"><button class="cal-more" type="button" aria-expanded="' + open + '" aria-controls="x-' + e.id + '">' + name + "</button>" + extra +
          (live ? ' <span class="cal-soon" data-ms="' + e.ms + '"></span>' : past ? ' <span class="cal-done">Out</span>' : "") + "</td>" +
        '<td class="c-act"><a href="' + e.info.url + '" target="_blank" rel="noopener">' + (past ? "Results" : "Source") + ' <span aria-hidden="true">↗</span></a>' +
          (!past ? '<button class="cal-ics" type="button" data-ics="' + e.id + '" aria-label="Add ' + esc(e.info.name) + ' to your calendar" title="Add to calendar">+ Cal</button>' : "") + "</td></tr>" +
        '<tr class="cal-x" id="x-' + e.id + '"' + (open ? "" : " hidden") + '><td colspan="5"><p>' + esc(e.info.what) + '</p><p class="cal-src">Published by ' + esc(e.info.src) + ". " + IMP[e.info.imp] + " impact for ES and NQ, in my view.</p></td></tr>";
    });
    tbody.innerHTML = html;
    tick();
  }

  // ---------- next big release + live countdowns ----------
  function tick() {
    var now = Date.now();
    var next = events.filter(function (e) { return e.info.imp === 3 && e.ms > now - 60e3; })[0];
    var card = $("cal-next-card");
    if (next) {
      card.hidden = false;
      $("nx-name").textContent = next.info.name + (next.p && next.p !== "weekly" ? ", " + next.p : "");
      $("nx-when").textContent = fmtLong.format(new Date(next.ms)) + " at " + fmtTime.format(new Date(next.ms)) + " your time";
      $("nx-left").textContent = next.ms > now ? left(next.ms - now) : "Out now";
    } else card.hidden = true;
    document.querySelectorAll(".cal-soon").forEach(function (s) {
      var ms = +s.dataset.ms; s.textContent = ms > now ? "in " + left(ms - now) : "out now";
    });
  }
  setInterval(tick, 1000);
  setInterval(render, 60000);

  // ---------- add to calendar (.ics) ----------
  function ics(e) {
    var stamp = function (ms) { return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""); };
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BXTrades//US news calendar//EN", "BEGIN:VEVENT",
      "UID:" + e.id + "-" + e.ms + "@bxtrades.com", "DTSTAMP:" + stamp(Date.now()), "DTSTART:" + stamp(e.ms), "DTEND:" + stamp(e.ms + 15 * 60e3),
      "SUMMARY:USD " + e.info.name + (e.p && e.p !== "weekly" ? " (" + e.p + ")" : ""),
      "DESCRIPTION:" + IMP[e.info.imp] + " impact. " + e.info.what.replace(/[,;]/g, "\\$&") + "\\nbxtrades.com/calendar",
      "URL:" + e.info.url, "BEGIN:VALARM", "TRIGGER:-PT10M", "ACTION:DISPLAY", "DESCRIPTION:" + e.info.name + " in 10 minutes", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
    a.download = "bxtrades-" + e.k + ".ics"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // ---------- controls ----------
  root.addEventListener("click", function (ev) {
    var t = ev.target.closest("button"); if (!t) return;
    if (t.dataset.range) { state.range = t.dataset.range; state.offset = 0; save(); render(); }
    else if (t.dataset.imp) { var k = t.dataset.imp; state.imp[k] = !state.imp[k]; save(); render(); }
    else if (t.id === "cal-prev") { state.offset--; render(); }
    else if (t.id === "cal-next") { state.offset++; render(); }
    else if (t.id === "cal-today") { state.offset = 0; render(); }
    else if (t.classList.contains("cal-more")) {
      var id = t.getAttribute("aria-controls").slice(2), row = $("x-" + id), open = t.getAttribute("aria-expanded") !== "true";
      state.open[id] = open; t.setAttribute("aria-expanded", open); row.hidden = !open;
    } else if (t.dataset.ics) { var e = events.filter(function (x) { return x.id === t.dataset.ics; })[0]; if (e) ics(e); }
  });
  $("cal-tz").textContent = TZ.replace(/_/g, " ");

  fetch("/data/us-calendar.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(build)
    .catch(function () { tbody.innerHTML = '<tr class="cal-empty"><td colspan="5">The calendar couldn\'t load. Check your connection and refresh.</td></tr>'; });
})();
