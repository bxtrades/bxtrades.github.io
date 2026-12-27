// Backtesting journal: the page. The maths is in journal-calc.js, the look in journal.css.
// Saved on this device: trades (bxt-journal-v1), tests (bxt-journal-tests-v1), settings (bxt-journal-settings-v1). Pictures are in IndexedDB.
// Older trades keep working: every field added later is optional.
(function () {
  "use strict";
  var J = window.BXJ, KEY = "bxt-journal-v1", SKEY = "bxt-journal-settings-v1", LKEY = "bxt-journal-last-v1", WKEY = "bxt-journal-planned-v1", TKEY = "bxt-journal-tests-v1", DKEY = "bxt-journal-drafts-v1";
  function $(id) { return document.getElementById(id); }
  function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function many(n, w) { return n.toLocaleString("en-GB") + " " + w + (n === 1 ? "" : "s"); }
  function pc(x) { return Math.round(x * 100) + "%"; }
  function iso(d) { return d.getFullYear() + "-" + J.two(d.getMonth() + 1) + "-" + J.two(d.getDate()); }
  function nice(d, y) { var p = d.split("-"); return +p[2] + " " + J.MONTHS[p[1] - 1] + (y === false ? "" : " " + p[0]); }

  // ---------- what's saved ----------
  var BASE = {
    steps: ["Higher timeframe bias is clear", "Price is at a key level", "Entry signal confirmed", "Stop loss and target set before entry", "Risk is within my plan"],
    question: "Did you follow your plan?", instruments: ["NQ", "ES", "EUR/USD", "GBP/USD", "Gold", "NAS100", "US500", "BTC"],
    tags: ["Liquidity sweep", "SMT divergence", "Fair value gap", "Order block", "Break of structure", "Support / resistance", "Trendline", "VWAP", "Volume"],
    mist: ["Entered early", "Chased it", "Moved my stop", "No confirmation", "Cut it short", "Held too long", "Against the trend", "One trade too many"]
  };
  var cfg = read(SKEY, null) || {};
  ["steps", "instruments", "tags", "mist"].forEach(function (k) { if (!Array.isArray(cfg[k])) cfg[k] = BASE[k].slice(); });
  if (typeof cfg.question !== "string" || !cfg.question) cfg.question = BASE.question;
  if (!cfg.tz) cfg.tz = J.here();
  function saveCfg() { write(SKEY, cfg); }
  var trades = read(KEY, []); if (!Array.isArray(trades)) trades = [];
  trades = trades.filter(function (t) { return t && J.num(t.r) && /^\d{4}-\d\d-\d\d/.test(t.date); });
  var tests = read(TKEY, []); if (!Array.isArray(tests)) tests = [];
  var demo = null, demoTests = null;
  function T() { return demo || trades; }
  function TS() { return demoTests || tests; }
  function save() { if (!write(KEY, trades)) toast("This browser wouldn't save that. Its storage may be full, so download a backup."); }
  function testOf(id) { return TS().filter(function (x) { return x.id === id; })[0]; }

  // Older trades only had a setup name. Each name becomes a strategy (same id on every device, so syncing never doubles it up).
  function adopt() {
    var had = tests.length, ch = false; trades.forEach(function (t) { var nm = t.setup && String(t.setup).trim(); if (!nm || t.test) return; var x = tests.filter(function (y) { return y.name.toLowerCase() === nm.toLowerCase(); })[0]; if (!x) { x = { id: "s-" + encodeURIComponent(nm.toLowerCase()), name: nm }; tests.push(x); } t.test = x.id; ch = true; });
    if (tests.length > had) write(TKEY, tests); if (ch) save();
  }
  adopt();

  // Pictures live in IndexedDB, because localStorage would fill up after a handful
  var IMG = (function () {
    var dbp = null, urls = {};
    function db() {
      return dbp || (dbp = new Promise(function (ok, no) {
        if (!window.indexedDB) return no(new Error("no IndexedDB"));
        var r = indexedDB.open("bxt-journal", 1); r.onupgradeneeded = function () { r.result.createObjectStore("images"); };
        r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
      }));
    }
    function run(mode, fn) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction("images", mode), q = fn(t.objectStore("images")); t.oncomplete = function () { ok(q ? q.result : undefined); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
    return {
      put: function (id, b) { return run("readwrite", function (s) { s.put(b, id); }); },
      get: function (id) { return run("readonly", function (s) { return s.get(id); }); },
      del: function (ids) { ids = [].concat(ids || []); ids.forEach(function (id) { if (urls[id]) { URL.revokeObjectURL(urls[id]); delete urls[id]; } }); return ids.length ? run("readwrite", function (s) { ids.forEach(function (id) { s.delete(id); }); }) : Promise.resolve(); },
      keys: function () { return run("readonly", function (s) { return s.getAllKeys(); }); },
      url: function (id) { if (/^demo:/.test(id)) return Promise.resolve(demoPic(id)); if (urls[id]) return Promise.resolve(urls[id]); return this.get(id).then(function (b) { return b ? (urls[id] = URL.createObjectURL(b)) : null; }); }
    };
  })();
  function shrink(file) {   // longest side 1600px, so a chart is about 150 to 300 KB
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? ok(b) : no(new Error("I couldn't read that image.")); }, "image/jpeg", .85);
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error("That file isn't an image this browser can open.")); }; im.src = u;
    });
  }
  // Everything a trade can show: saved pictures first, then a chart link that has a picture behind it
  function pics(t) {
    return Promise.all((t.imgs || []).map(function (id) { return IMG.url(id).catch(function () { return null; }); })).then(function (l) { l = l.filter(Boolean); [t.link, t.fxr].forEach(function (x) { var p = J.picture(x); if (p) l.push(p); }); return l; });
  }
  function hasPic(t) { return !!((t.imgs || []).length || J.picture(t.link) || J.picture(t.fxr)); }
  function fillPics(root) {
    all("[data-pic]", root).forEach(function (im) {
      var t = T().filter(function (x) { return x.id === im.dataset.pic; })[0]; if (!t) return;
      im.onerror = function () { im.classList.add("gone"); };
      pics(t).then(function (l) { if (l[0]) im.src = l[0]; else im.classList.add("gone"); });
    });
  }

  // ---------- numbers on screen: R or money ----------
  var unit = "R";
  function R(x, plain) { x = Math.round(x * 100) / 100; return (plain ? "" : x > 0 ? "+" : "") + (x < 0 ? "−" : "") + Math.abs(x) + "R"; }
  function val(x, plain) { if (unit === "R" || !(cfg.risk > 0)) return R(x, plain); var m = Math.round(x * cfg.risk); return (plain ? "" : m > 0 ? "+" : "") + (m < 0 ? "−" : "") + "$" + Math.abs(m).toLocaleString("en-US"); }
  function cls(x) { return x > .004 ? "up" : x < -.004 ? "dn" : ""; }

  // ---------- small parts ----------
  var toastT = null, undo = null;
  function toast(text, onUndo, onGone) { finish(); $("jxToastT").textContent = text; $("jxUndo").hidden = !onUndo; $("jxToast").hidden = false; undo = { go: onUndo, gone: onGone }; toastT = setTimeout(finish, onUndo ? 8000 : 3500); }
  function finish() { clearTimeout(toastT); $("jxToast").hidden = true; var u = undo; undo = null; if (u && u.gone) u.gone(); }
  $("jxUndo").onclick = function () { var u = undo; undo = null; clearTimeout(toastT); $("jxToast").hidden = true; if (u && u.go) u.go(); };
  addEventListener("pagehide", finish);
  function press(box, v) { all("button[data-v]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(Array.isArray(v) ? v.indexOf(b.dataset.v) > -1 : b.dataset.v === v)); }); }
  all("dialog.jx-dlg").forEach(function (d) { d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) d.close(); }); });

  // ======================= LOG =======================
  // One place for everything. There's one run of days (dia, kept in the settings) for every strategy: go through it one day at a
  // time (cD) with Back and Next, and say which strategy each trade was. curS is the last one picked, so it's already chosen next time.
  // The day you're on always has every box showing. Picking a result is what saves it as a trade; until then it's a draft.
  // A draft with something in it is kept (drafts, on this device only), so nothing typed is lost by moving to another day.
  // There's one editor (#jxEd). It's moved to whichever trade is open, here or in the trade pop-up, and it saves by itself.
  // Days with no trade are kept in dia.none. Why you sat out, with any screenshots and link, is in dia.why[date]. The same editor fills it in: a draft with nt set shows only those boxes.
  var curS = "", F = {}, pending = [], editId = null, cD = "", dSetOpen = false, draft = null, drafts = read(DKEY, {}) || {};
  var CONDS = ["Trending", "Ranging", "Choppy", "News"], TFS = ["1m", "2m", "3m", "5m", "15m", "30m", "1h", "4h", "1D"], EMOS = ["Calm", "Confident", "Patient", "Rushed", "Anxious", "FOMO", "Revenge", "Bored"];
  var OPTS = [["-1", "−1R", "dn"], ["0", "0", ""], ["1", "+1R", "up"], ["2", "+2R", "up"], ["3", "+3R", "up"]];
  function btns(id, list) { $(id).innerHTML = list.map(function (x) { return '<button type="button" data-v="' + esc(x) + '" aria-pressed="false">' + esc(x) + "</button>"; }).join(""); }
  btns("fTf", TFS); btns("fCond", CONDS); btns("fEmo", EMOS); btns("fSess", J.SESSIONS);
  $("dSess").innerHTML = '<option value="">Not set</option>' + J.SESSIONS.map(function (v) { return "<option>" + v + "</option>"; }).join("");
  function tradeBy(id) { if (draft && draft.id === id) return draft; return trades.filter(function (t) { return t.id === id; })[0]; }
  var dia = cfg.days && typeof cfg.days === "object" ? cfg.days : null, hadDays = !!dia; dia = dia || {}; if (!Array.isArray(dia.none)) dia.none = []; if (!dia.why || typeof dia.why !== "object") dia.why = {};
  function saveDia() { cfg.days = dia; saveCfg(); }
  function pull(l) {   // each strategy used to have its own days: join them into one run
    l.forEach(function (x) {
      if (!x) return; if (x.start && (!dia.start || x.start < dia.start)) dia.start = x.start; if (x.week === 7) dia.week = 7; if (x.start && x.inst && (!dia.inst || x.inst.length > dia.inst.length)) dia.inst = x.inst; if (x.start && x.sess && !dia.sess) dia.sess = x.sess;
      (Array.isArray(x.none) ? x.none : []).forEach(function (d) { if (dia.none.indexOf(d) < 0 && !trades.some(function (t) { return t.date === d; })) dia.none.push(d); if (x.why && x.why[d] && !dia.why[d]) dia.why[d] = x.why[d]; });
    });
    if (dia.start) saveDia();
  }
  if (!hadDays) pull(tests);
  function draftKey(d) { return drafts[d] ? d : Object.keys(drafts).filter(function (k) { return k.slice(-11) === "|" + d; })[0] || d; }   // older ones were kept by strategy too
  function stratNow() { return tests.filter(function (y) { return y.id === curS; })[0]; }
  function lists() {
    var m = {}; cfg.instruments.forEach(function (x) { m[x] = 1; }); trades.forEach(function (t) { if (t.inst) m[t.inst] = 1; });
    $("dlInst").innerHTML = Object.keys(m).map(function (x) { return '<option value="' + esc(x) + '">'; }).join("");
  }
  // "NQ and ES" or "NQ, ES" is two markets, so each trade gets to pick one
  function marketsOf(x) {   // NQ/ES is two as well, but EUR/USD is one
    var o = []; (x && x.inst || "").split(/\s*(?:,|&|\+|\band\b)\s*/i).forEach(function (q) { q = q.trim(); (/^[a-z]{3,5}\s*\/\s*(usd[tc]?|eur|gbp|jpy|chf|cad|aud|nzd)$/i.test(q) ? [q] : q.split("/")).forEach(function (m) { m = m.trim(); if (m && o.indexOf(m) < 0) o.push(m); }); }); return o.slice(0, 4);
  }
  function marketsFor(id) { return marketsOf({ inst: [dia.inst, (testOf(id) || {}).inst].filter(Boolean).join(",") }); }
  var SMT = "SMT divergence";
  function rulesOf(x) { return x && x.rules ? String(x.rules).split("\n").map(function (l) { return l.trim().slice(0, 100); }).filter(Boolean).slice(0, 12) : []; }
  function parseR(v) { v = String(v).trim().replace("−", "-").replace(",", ".").replace(/r$/i, "").replace(/^\+/, ""); return v === "" || !isFinite(+v) ? null : +v; }
  function n(id) { var v = String($(id).value).trim().replace(",", "."); return v === "" || !isFinite(+v) ? null : +v; }
  var ZONES = [["America/New_York", "New York time"], ["Europe/London", "UK time"], ["UTC", "UTC"]];
  function zoneName(z) { var f = ZONES.filter(function (x) { return x[0] === z; })[0]; return f ? f[1] : z.split("/").pop().replace(/_/g, " ") + " time"; }
  function zoneSel(id) { var l = ZONES.slice(); [J.here(), cfg.tz].forEach(function (z) { if (!l.some(function (x) { return x[0] === z; })) l.push([z, zoneName(z)]); }); $(id).innerHTML = l.map(function (x) { return '<option value="' + x[0] + '">' + esc(x[1]) + "</option>"; }).join(""); $(id).value = cfg.tz; }

  // ---------- strategies ----------
  var allStrat = false;
  function shownS() { return editId ? F.test || "" : curS; }
  function testSelect() {   // always in the same order, so the buttons don't move about. With lots of them: the latest used, and the rest behind "All"
    if (curS && !stratNow()) curS = ""; if (!curS) { var u = trades.filter(function (t) { return t.test && testOf(t.test); }).pop(); curS = u ? u.test : tests.length === 1 ? tests[0].id : ""; }
    var on = shownS(), seen = {}, i, max = 6, l = tests, cut = !allStrat && tests.length > max + 1; for (i = trades.length - 1; i >= 0; i--) if (trades[i].test && !seen[trades[i].test]) seen[trades[i].test] = trades.length - i;
    if (cut) { var top = tests.slice().sort(function (a, b) { return (seen[a.id] || 1e9) - (seen[b.id] || 1e9); }).slice(0, max); l = tests.filter(function (x) { return top.indexOf(x) > -1 || x.id === on; }); }
    $("fStrat").innerHTML = l.map(function (x) { return '<button type="button" data-s="' + esc(x.id) + '" aria-pressed="' + (x.id === on) + '">' + esc(x.name) + "</button>"; }).join("") + (cut ? '<button type="button" class="jx-add" data-allstrat>All ' + tests.length + "</button>" : "") + (tests.length ? '<button type="button" class="jx-add" data-newstrat>+ New strategy</button>' : "");
    if (!tests.length) $("fNewBox").hidden = false; stratLine();
  }
  function stratLine() {
    var x = testOf(shownS()), p = $("fStratLine"); p.hidden = !x || !!demo; if (p.hidden) return; var s = J.stats(trades.filter(function (t) { return t.test === x.id && t.mode !== "missed"; })), l = J.link(x.link);
    p.innerHTML = "<span>" + (s.n ? many(s.n, "trade") + " so far, " + pc(s.wr) + " won" : "No trades yet") + "</span>" + (l ? '<a class="jx-link" id="fTestLink" href="' + esc(l) + '" target="_blank" rel="noopener noreferrer">' + (J.isFxr(l) ? "Open in FX Replay" : "Open session") + " ↗</a>" : "") + '<button type="button" class="jx-link" data-edittest="' + esc(x.id) + '">Edit or delete</button>';
  }
  function addStrat() {
    var nm = $("fNew").value.trim(); if (!nm) { $("fNew").focus(); return; }
    var x = tests.filter(function (y) { return y.name.toLowerCase() === nm.toLowerCase(); })[0]; if (!x) { x = { id: "s-" + encodeURIComponent(nm.toLowerCase()), name: nm, made: iso(new Date()) }; if (testOf(x.id)) x.id = newId(); tests.push(x); write(TKEY, tests); }
    $("fNew").value = ""; setStrat(x.id);
  }
  function choose(id) { curS = id; write(LKEY, { test: id }); }
  function setStrat(id) {   // which strategy the open trade was
    var t = tradeBy(editId), x = testOf(id); if (!t || !x) return; var old = testOf(F.test); if (!F.tf || (old && F.tf === old.tf)) F.tf = x.tf || ""; F.test = id; choose(id); $("fNewBox").hidden = true;
    clearTimeout(keep.t); commit(); showRules(t); paintEd(); say(); count(); var k = all("#fStrat [data-s]").filter(function (b) { return b.dataset.s === id; })[0]; if (k) k.focus({ preventScroll: true });
  }
  function pickStrat(id) { shut(true); choose(id); cD = ""; testSelect(); }   // the next empty day, with this one already picked
  $("jxStratBox").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.s) setStrat(b.dataset.s); else if (b.dataset.allstrat != null) { allStrat = true; testSelect(); } else if (b.dataset.newstrat != null) { $("fNewBox").hidden = false; $("fNew").focus(); } else if (b.id === "fNewGo") addStrat();
  });
  $("fNew").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); addStrat(); } });

  // ---------- the list of days ----------
  function onDay(d) { return trades.filter(function (t) { return t.date === d; }); }
  function doneDays() { var o = {}; dia.none.forEach(function (d) { o[d] = 1; }); trades.forEach(function (t) { o[t.date] = 1; }); return o; }
  function dayList() {   // the first day up to today (ten years at most), plus any other day that already has something on it
    var o = doneDays(), d = new Date(dia.start + "T12:00:00"), end = iso(new Date()), k; for (var i = 0; i < 3660; i++) { k = iso(d); if (k > end) break; if (dia.week === 7 || d.getDay() % 6 || k === dia.start) o[k] = 1; d.setDate(d.getDate() + 1); } return Object.keys(o).sort();
  }
  function daySet() {
    if (!dia.start && trades.length) { dia.start = trades.map(function (t) { return t.date; }).sort()[0]; saveDia(); }
    if (dia.inst == null) dia.inst = cfg.instruments[0] || ""; $("dStart").value = dia.start || ""; $("dWeek").value = dia.week === 7 ? "7" : "5"; $("dInst").value = dia.inst; $("dSess").value = dia.sess || "";
  }
  function rowOf(t) {   // a saved trade: one line when closed, the editor when open
    if (t.id === editId) return '<div class="jx-tr on" data-tr="' + esc(t.id) + '"><div class="slot"></div></div>'; var k = (t.imgs || []).length + (J.picture(t.link) ? 1 : 0);
    return '<div class="jx-tr" data-tr="' + esc(t.id) + '"><button type="button" class="op" data-op="' + esc(t.id) + '"><em class="' + cls(t.r) + '">' + R(t.r) + "</em><span>" + sumOf(t, k) + '</span><u>Open</u></button></div>';
  }
  function full(t) { return !!(t.notes || t.dir || t.fxr || t.link || t.lesson || t.time || t.entry != null || (t.imgs || []).length || (t.tags || []).length || (t.mist || []).length); }
  function nextDay(l) { var o = doneDays(), at = l.indexOf(dia.at), i; if (at < 0) l.forEach(function (d, k) { if (o[d]) at = k; }); for (i = at + 1; i < l.length; i++) if (!o[l[i]]) return l[i]; return ""; }
  function begin(d, mk) {   // a fresh page for a day, or the one left half finished
    var x = stratNow() || {}, m = marketsFor(x.id), last = trades.filter(function (t) { return x.id && t.test === x.id && m.indexOf(t.inst) > -1; }).pop(), old = trades[trades.length - 1], sat = dia.none.indexOf(d) > -1 && !onDay(d).length, w = sat ? dia.why[d] || {} : {};
    draft = !sat && drafts[draftKey(d)] || { id: newId(), date: d, tz: cfg.tz, sess: dia.sess || "", inst: m.length > 1 ? (last ? last.inst : "") : m[0] || "", dir: "", mode: old && old.mode !== "missed" ? old.mode : "backtest", test: x.id || "", setup: x.name || "", tf: x.tf || "", tags: [], mist: [], aligned: "", grade: "", emo: "", riskp: "", exit: "", lesson: "", notes: "", fxr: "", link: "", steps: [], stepNames: [], q: cfg.question, imgs: [] };
    if (mk) draft.inst = mk; if (sat) { draft.nt = true; draft.notes = w.notes || ""; draft.fxr = w.fxr || ""; draft.link = w.link || ""; draft.imgs = (w.imgs || []).slice(); } editId = draft.id;
  }
  function sumOf(t, k) { return "<b>" + esc((testOf(t.test) ? testOf(t.test).name + ", " : "") + [t.mode === "missed" ? "Missed" : "", t.inst, (t.dir || "").toLowerCase()].filter(Boolean).join(" ") + ((t.tags || []).indexOf(SMT) > -1 ? ", SMT" : "")) + "</b>" + (t.notes ? "<i>" + esc(t.notes.slice(0, 120)) + "</i>" : "") + (k ? "<small>" + many(k, "picture") + "</small>" : ""); }
  // The week you're in: what each day came to, and a tap to go to it
  function week() {
    var h = $("dWk"); if (!h || !cD) return; var mon = function (d) { var q = new Date(d + "T12:00:00"); q.setDate(q.getDate() - (q.getDay() + 6) % 7); return iso(q); }, m = mon(cD);
    h.innerHTML = dayList().filter(function (d) { return mon(d) === m; }).map(function (d) {
      var ts = onDay(d), took = ts.filter(function (t) { return t.mode !== "missed"; }), sum = took.reduce(function (a, t) { return a + t.r; }, 0), none = !ts.length && dia.none.indexOf(d) > -1, half = !none && drafts[draftKey(d)], nm = took.map(function (t) { return testOf(t.test) ? testOf(t.test).name : ""; }).filter(function (q, i, a) { return q && a.indexOf(q) === i; }), nn = nm.length > 1 ? many(nm.length, "strategy").replace("ys", "ies") : nm[0] || "", w = took.length ? R(sum) : ts.length ? "Missed" : none ? "No trade" : half ? "Started" : "To do";
      return '<button type="button" data-go="' + d + '"' + (d === cD ? ' aria-current="date"' : "") + ' aria-label="' + esc(J.dim("day")[2]({ date: d }) + " " + nice(d) + ", " + w + (nn ? ", " + nn : "")) + '"><span>' + J.dim("day")[2]({ date: d }).slice(0, 3) + " " + +d.slice(8) + '</span><b class="' + (took.length ? cls(sum) : ts.length || none ? "" : "td") + '">' + w + "</b>" + (nn ? "<small>" + esc(nn) + "</small>" : "") + "</button>";
    }).join("");
    var l = dayList(), o = doneDays(), k = l.filter(function (d) { return o[d]; }).length, tr = l.filter(function (d) { return onDay(d).some(function (t) { return t.mode !== "missed"; }); }).length, nd = nextDay(l);
    $("dNote").innerHTML = "<b>" + k + " of " + many(l.length, "day") + " done.</b> " + (tr ? "You took a trade on " + tr + "." : "No trades yet.") + (nd && nd !== cD ? ' <button type="button" class="jx-link" data-go="' + nd + '">Go to ' + nice(nd) + ", the next one to fill in</button>" : "");
  }
  function days() {
    var h = $("dList"), act = document.activeElement, inEd = $("jxEd").contains(act), here = h.contains($("jxEd"));
    if (!dSetOpen) daySet(); if (here) $("edHome").appendChild($("jxEd"));
    var ready = !!dia.start; $("dSet").hidden = $("dH").hidden = ready && !dSetOpen; $("dLine").hidden = !ready || dSetOpen; $("dDone").hidden = !ready;
    $("dLine").innerHTML = ready ? "<span>" + esc([dia.inst, dia.sess, dia.week === 7 ? "every day" : "Mon to Fri", "from " + nice(dia.start)].filter(Boolean).join(", ")) + '</span><button type="button" class="jx-link" data-set>Change</button>' : "";
    var l = ready ? dayList() : []; $("dJumpBox").hidden = !l.length; if (!l.length) { h.innerHTML = ""; $("dNote").textContent = ready ? "That date hasn't happened yet. Pick today or earlier." : ""; return; }
    if (editId && here && tradeBy(editId)) cD = tradeBy(editId).date;   // its date may have been changed
    if (l.indexOf(cD) < 0) cD = nextDay(l) || l[l.length - 1];
    var ts = onDay(cD); if (draft && editId === draft.id && ts.length && !draft.more && !full(draft)) editId = draft = null;   // a deleted trade was put back
    if (!editId) { if (!ts.length) begin(cD); else if (ts.length === 1) editId = ts[0].id; }
    var i = l.indexOf(cD), dr = draft && draft.date === cD, nt = dr && draft.nt; $("dJump").min = l[0]; $("dJump").max = l[l.length - 1]; $("dJump").value = cD;
    h.innerHTML = '<div class="jx-day" id="day-' + cD + '"><div class="jx-nav"><button type="button" class="jx-btn" data-go="' + (l[i - 1] || "") + '"' + (i ? "" : " disabled") + '><i aria-hidden="true">‹</i> Back</button><h2 class="dt" aria-live="polite">' + J.dim("day")[2]({ date: cD }) + " <span>" + nice(cD) + '</span></h2><button type="button" class="jx-btn" data-go="' + (l[i + 1] || "") + '"' + (i < l.length - 1 ? "" : " disabled") + '>Next <i aria-hidden="true">›</i></button></div>' +
      '<div class="jx-wk" id="dWk" role="group" aria-label="This week"></div>' +
      (dr && !ts.length ? '<div class="jx-q took"><span id="lTook">Did you take a trade?</span><div class="jx-chips" role="group" aria-labelledby="lTook"><button type="button" data-unnone="' + cD + '" aria-pressed="' + !nt + '">Yes</button><button type="button" data-none="' + cD + '" aria-pressed="' + !!nt + '">No trade</button></div></div>' : "") +
      '<div class="dts">' + ts.map(rowOf).join("") + (dr ? '<div class="jx-tr on" data-tr="' + esc(draft.id) + '"><div class="slot"></div></div>' : editId ? "" : '<button type="button" class="jx-btn" data-more="' + cD + '">' + (drafts[draftKey(cD)] ? "Finish the other trade" : "Add another trade") + "</button>") + "</div></div>";
    week();
    var s = h.querySelector(".jx-tr.on .slot"); if (!s) { if (here) editId = draft = null; return; }
    if (here && $("jxEd").dataset.id === editId) { s.appendChild($("jxEd")); if (inEd && act.isConnected) act.focus({ preventScroll: true }); } else open(editId, s);
  }
  function count() { $("logCnt").textContent = trades.length ? "(" + trades.length + ")" : ""; stratLine(); live(); week(); }
  function calm() { return matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"; }
  function toDay() {   // after saving from the bottom of a day, back up to the top of the next one
    var a = $("dList").firstChild; if (!a) return; var y = a.getBoundingClientRect().top - ((document.querySelector(".topbar") || {}).offsetHeight || 60) - 14; if (y < 0) scrollBy({ top: y, behavior: calm() });
  }
  function dayNone(d) {   // saved as no trade straight away, and the day stays open to say why
    if (!draft || draft.date !== d || draft.nt) return; clearTimeout(keep.t); $("fR").value = "";
    draft.nt = true; dia.none = dia.none.filter(function (q) { return q !== d; }).concat(d); dia.at = d; commit(); days(); satUI(); say(); count(); sat(d);
  }
  function dayTook(d) {   // changed your mind: what you wrote carries over to the trade
    if (!draft || draft.date !== d || !draft.nt) return; clearTimeout(keep.t); commit(); draft.nt = false;
    dia.none = dia.none.filter(function (q) { return q !== d; }); delete dia.why[d]; saveDia(); commit(); days(); satUI(); say(); count(); sat(d);
  }
  function sat(d) { var b = $("day-" + d); b = b && b.querySelector(".took [aria-pressed=true]"); if (b) b.focus({ preventScroll: true }); }
  function satUI() {   // which boxes show: all of them, or just the ones that say why there was no trade
    var on = !!(draft && editId === draft.id && draft.nt); $("jxEd").classList.toggle("nt", on); $("lNotes").textContent = on ? "Why no trade?" : "Description"; $("fNotes").placeholder = on ? "e.g. No pullback into my entry" : "What did you see, and why did you take it?";
  }
  function keepWhy(t) {
    var w = {}; ["notes", "fxr", "link"].forEach(function (k) { if (t[k]) w[k] = t[k]; }); if ((t.imgs || []).length) w.imgs = t.imgs.slice();
    if (Object.keys(w).length) dia.why[t.date] = w; else delete dia.why[t.date]; saveDia();
  }
  function goDay(d) { shut(true); cD = d; days(); count(); }
  $("dBox").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || $("jxEd").contains(b)) return; var v = b.dataset;
    if (v.go) { var side = b.closest(".jx-nav") ? (b === b.parentNode.firstChild ? "firstChild" : "lastChild") : ""; goDay(v.go); var nx = side ? $("dList").querySelector(".jx-nav")[side] : $("dWk").querySelector("[aria-current]"); if (nx) nx.focus({ preventScroll: true }); }
    else if (v.none) dayNone(v.none); else if (v.more) addMore(v.more);
    else if (v.unnone) dayTook(v.unnone);
    else if (v.op) { shut(true); editId = v.op; days(); }
    else if (v.set != null) { dSetOpen = true; days(); $("dStart").focus(); } else if (b.id === "dDone") { dSetOpen = false; days(); }
    else if (b.id === "dToday") { dia.start = iso(new Date()); setDays(); }
  });
  function addMore(d, mk) { shut(true); cD = d; begin(d, mk); draft.more = true; days(); count(); toDay(); }
  function setDays() { saveDia(); cD = ""; dSetOpen = false; days(); }
  $("dBox").addEventListener("change", function (e) {
    var t = e.target; if ($("jxEd").contains(t)) return;
    if (t.id === "dJump") { if (!t.value) return; var l = dayList(); goDay(l.filter(function (d) { return d >= t.value; })[0] || l[l.length - 1]); return; }
    if (t.id === "dStart") { if (!t.value || t.value < "1970-01-01") return; dia.start = t.value; var had = dSetOpen; shut(true); saveDia(); cD = ""; dSetOpen = had; days(); return; }
    if (t.id === "dWeek") dia.week = +t.value; if (t.id === "dInst") dia.inst = t.value.trim(); if (t.id === "dSess") dia.sess = t.value; saveDia(); if (dia.start) { if (draft && !full(draft) && !draft.nt) { draft = null; editId = null; $("edHome").appendChild($("jxEd")); } else shut(true); days(); }
  });
  $("dBox").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT" && !$("jxEd").contains(e.target)) { e.preventDefault(); e.target.blur(); } });
  $("jxForm").addEventListener("submit", function (e) { e.preventDefault(); });

  // ---------- the editor ----------
  function open(id, slot) {
    var t = tradeBy(id), pop = !!slot && $("jxTrade").contains(slot); if (!t || !slot) return; editId = id; $("jxEd").dataset.id = id; slot.appendChild($("jxEd")); $("eMove").hidden = $("eDel").hidden = t === draft; if (pop) $("eDel").hidden = true; $("eDone").textContent = pop ? "Done" : "Save and next day"; $("eMore").hidden = pop; $("eSaved").className = ""; satUI();
    F = { test: testOf(t.test) ? t.test : "", dir: t.dir || "", sess: J.sessOf(t), tf: t.tf || "", cond: t.cond || "", tags: (t.tags || []).slice(), mist: (t.mist || []).slice(), grade: t.grade || "", emo: t.emo || "", aligned: t.aligned || "", riskp: t.riskp || "", rr: t.rr || null, two: !!(t.fxr && t.link) };
    var m = { fR: "r", fEntry: "entry", fStop: "stop", fTarget: "target", fExitP: "exitp", fTime: "time", fMfe: "mfe", fMae: "mae", fDur: "dur", fLesson: "lesson", fNotes: "notes", fDate: "date", fInst: "inst", fMode: "mode", fExit: "exit" };
    Object.keys(m).forEach(function (k) { $(k).value = t[m[k]] == null ? "" : t[m[k]]; }); $("fFxr").value = t.fxr || t.link || ""; $("fLink").value = t.fxr && t.link ? t.link : ""; $("fUsd").value = ""; $("fOut").textContent = ""; $("eSaved").textContent = "";
    if (t.tz && t.tz !== cfg.tz && t.time) { var c = J.clock(t.date, t.time, t.tz, cfg.tz); if (c) $("fTime").value = J.two(c.h) + ":" + J.two(c.m); }
    $("fNewBox").hidden = tests.length > 0; $("fNew").value = ""; showRules(t); if (!pop) live(); $("fMore").open = false; $("fPrices").open = t.entry != null; paintEd();
    pending = (t.imgs || []).map(function (i) { return { id: i, url: "" }; }); var mine = pending; thumbs(); mine.forEach(function (p) { IMG.url(p.id).then(function (u) { p.url = u || ""; if (pending === mine) thumbs(); }, function () {}); });
  }
  function shut(quiet) {   // close whatever is open, with everything typed so far saved
    if (!editId) return; clearTimeout(keep.t); commit(); editId = draft = null; pending = []; $("edHome").appendChild($("jxEd")); if (!quiet && tab === "log") days();
  }
  function showRules(t) {
    var own = rulesOf(testOf(t.test)), nm = (t.steps || []).some(Boolean) && (t.stepNames || []).length ? t.stepNames : own.length ? own : cfg.steps, b = $("fRules"), top = own.length > 0;
    $("fSteps").innerHTML = nm.length ? nm.map(function (s, i) { return '<label><input type="checkbox"' + ((t.steps || [])[i] ? " checked" : "") + "><span>" + esc(s) + "</span></label>"; }).join("") : '<p class="jx-hint">No checklist yet. Add your steps in Settings.</p>';
    b.firstChild.firstChild.textContent = top ? "Which of your rules did it meet? " : "Checklist "; $(top ? "fRulesA" : "fRulesB").appendChild(b);
  }
  function tagBtns(k) {
    var id = k === "tags" ? "fTags" : "fMist", list = cfg[k].concat(F[k].filter(function (x) { return cfg[k].indexOf(x) < 0; }));
    btns(id, list); $(id).insertAdjacentHTML("beforeend", '<button type="button" class="jx-add" data-new="' + k + '">+ Add your own</button>'); press($(id), F[k]);
  }
  function paintEd() {
    var t = tradeBy(editId), mk = marketsFor(F.test); testSelect(); press($("fDir"), F.dir); press($("fTf"), F.tf); press($("fCond"), F.cond); press($("fEmo"), F.emo); press($("fGrade"), F.grade || "x"); press($("fPlan"), F.aligned || "x"); press($("fRisk"), F.riskp || "x"); press($("fSess"), F.sess);
    $("fMkBox").hidden = mk.length < 2; if (mk.length > 1) { btns("fMk", mk); press($("fMk"), $("fInst").value); } $("fSmt").setAttribute("aria-pressed", String(F.tags.indexOf(SMT) > -1));
    tagBtns("tags"); tagBtns("mist"); showR(); links(); $("fQ").textContent = t.q || cfg.question; $("fSessNote").innerHTML = "Times are in " + esc(zoneName(cfg.tz)) + '. <button type="button" class="jx-link" data-settings>Change</button>'; usd();
  }
  function usd() { var t = tradeBy(editId); $("fUsdBox").hidden = /backtest|missed/.test($("fMode").value) || !t || !!t.sent; }
  function showR() { var v = parseR($("fR").value); all("#fChips button").forEach(function (b) { b.setAttribute("aria-pressed", String(v !== null && +b.dataset.r === v)); }); }
  // Fill in R from the prices, if there are enough of them
  function fromPrices() {
    var en = n("fEntry"), st = n("fStop"), tg = n("fTarget"), ex = n("fExitP"), out = $("fOut"), bits = [], dir = F.dir || (en !== null && st !== null ? (st < en ? "Long" : "Short") : ""); F.rr = null; out.className = "jx-out";
    if (en === null || st === null) { out.textContent = ""; return; }
    if (!F.dir) { F.dir = dir; press($("fDir"), dir); }
    if (J.risk(dir, en, st) === null) { out.className = "jx-out dn"; out.textContent = "For a " + dir.toLowerCase() + ", your stop should be " + (dir === "Long" ? "below" : "above") + " your entry."; return; }
    if (tg !== null) { F.rr = J.rFrom(dir, en, st, tg); if (F.rr > 0) bits.push("Your target was " + R(F.rr, true) + "."); else { F.rr = null; bits.push("Your target is on the wrong side of your entry."); } }
    if (ex !== null) { var r = J.rFrom(dir, en, st, ex); $("fR").value = r; bits.push("You made " + R(r) + "."); showR(); }
    out.textContent = bits.join(" ");
  }
  function linkNote(v) { v = v.trim(); return !v ? "" : !J.link(v) ? "That doesn't look like a link." : J.isFxr(v) ? "FX Replay link. You'll get a button that opens it." : J.picture(v) ? "Nice, that picture will show with your trade." : "Link saved with this trade."; }
  function links() { var v = $("fFxr").value; $("fFxrOk").textContent = linkNote(v); $("fPicOk").textContent = linkNote($("fLink").value); $("fLinkBox").hidden = !F.two; $("fLinkMore").hidden = F.two || !v.trim(); }

  function commit() {   // copy the editor into the trade
    var t = tradeBy(editId); if (!t) return; var r = parseR($("fR").value), st = testOf(F.test), ls = [$("fFxr").value, $("fLink").value].map(J.link).filter(Boolean), fx = ls.filter(J.isFxr)[0] || (ls.length > 1 ? ls[1] : ""), ln = ls.filter(function (x) { return x !== fx; })[0] || "";
    if (r !== null && Math.abs(r) <= 1000) t.r = r; else if (t === draft) delete t.r; var mfe = n("fMfe"), mae = n("fMae"), bx = all("#fSteps input").map(function (x) { return x.checked; });
    var o = { time: $("fTime").value, tz: cfg.tz, sess: F.sess, inst: $("fInst").value.trim(), dir: F.dir, mode: $("fMode").value || "backtest", test: st ? st.id : "", setup: st ? st.name : "", tf: F.tf, entry: n("fEntry"), stop: n("fStop"), target: n("fTarget"), exitp: n("fExitP"), rr: F.rr, mfe: mfe === null ? null : Math.max(Math.abs(mfe), t.r || 0, 0), mae: mae === null ? null : Math.abs(mae), dur: n("fDur"),
      cond: F.cond, tags: F.tags.slice(), mist: F.mist.slice(), aligned: F.aligned, grade: F.grade, emo: F.emo, riskp: F.riskp, exit: $("fExit").value, lesson: $("fLesson").value.trim(), notes: $("fNotes").value.trim(), fxr: fx, link: ln, steps: bx.some(Boolean) ? bx : [], stepNames: all("#fSteps label span").map(function (x) { return x.textContent; }) };   // an untouched checklist is "skipped", not "missed"
    if (/^\d{4}-\d\d-\d\d$/.test($("fDate").value)) t.date = $("fDate").value;
    Object.keys(o).forEach(function (k) { if (o[k] === null) delete t[k]; else t[k] = o[k]; });
    if (t === draft && t.nt) { delete t.r; if (drafts[draftKey(t.date)]) { delete drafts[draftKey(t.date)]; write(DKEY, drafts); } keepWhy(t); return; }
    if (t === draft) {   // a result turns the draft into a trade
      var k = draftKey(t.date); if (!J.num(t.r)) { if (full(t)) drafts[k] = t; else delete drafts[k]; write(DKEY, drafts); return; }
      delete drafts[k]; write(DKEY, drafts); delete t.nt; delete t.more; trades.push(t); draft = null; dia.none = dia.none.filter(function (q) { return q !== t.date; }); dia.at = t.date; saveDia(); $("eDel").hidden = !!$("jxTrade").contains($("jxEd")); $("eMove").hidden = false; var nb = $("dList").querySelector("[data-none]"); if (nb) nb.disabled = true;
    }
    save();
  }
  function say() { var t = tradeBy(editId), two = t && marketsFor(t.test).length > 1 && !t.inst, no = t && !t.test; $("eSaved").className = ""; $("eSaved").textContent = !t ? "" : t === draft && !t.nt ? (full(t) ? "Kept. Pick a result to save the trade." : "") : !t.nt && no ? "Saved. Say which strategy it was too." : two && !t.nt ? "Saved. Tap which market it was too." : "Saved"; }
  function needR() {
    if (!F.test && $("fNew").value.trim() && !(draft && draft.nt)) addStrat(); commit(); var t = tradeBy(editId); if (t.nt) return false;
    if (!t.test) { $("eSaved").className = "dn"; $("eSaved").textContent = tests.length ? "Pick which strategy it was first." : "Name your strategy first."; (tests.length ? $("fStrat").querySelector("button") : $("fNew")).focus(); return true; } if (t !== draft) return false; $("eSaved").className = "dn"; $("eSaved").textContent = "Pick a result first, or tap No trade."; $("fChips").querySelector("button").focus(); return true; }
  function keep(now) { clearTimeout(keep.t); keep.t = setTimeout(function () { if (!editId) return; commit(); say(); count(); }, now ? 0 : 350); }
  addEventListener("pagehide", function () { if (editId) commit(); });
  $("jxEd").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var box = b.parentNode, v = b.dataset.v;
    if (b.id === "eDone") { if ($("jxTrade").contains(b)) { endEdit(); return; } clearTimeout(keep.t); if (needR()) return; var l = dayList(), nx = l[l.indexOf(cD) + 1]; if (!nx) { say(); toast("Saved. That's every day up to today."); return; } goDay(nx); toDay(); return; }
    if (b.id === "eMore") { clearTimeout(keep.t); if (needR()) return; var c = tradeBy(editId), ms = marketsFor(c.test), had = onDay(c.date).filter(function (t) { return t.test === c.test; }).map(function (t) { return t.inst; }), left = ms.filter(function (m) { return had.indexOf(m) < 0; })[0]; addMore(c.date, left); return; }
    if (b.id === "eDel") { remove([editId]); return; }
    if (b.id === "fLinkMore") { F.two = true; links(); $("fLink").focus(); return; }
    if (b.id === "fSmt") { var sm = F.tags.indexOf(SMT); if (sm < 0) F.tags.push(SMT); else F.tags.splice(sm, 1); b.setAttribute("aria-pressed", String(sm < 0)); tagBtns("tags"); keep(1); return; }
    if (b.id === "fUsdGo") { sendUsd(); return; } if (b.id === "fTickAll") { var bx = all("#fSteps input"), on = bx.every(function (x) { return x.checked; }); bx.forEach(function (x) { x.checked = !on; }); keep(1); return; }
    if (b.dataset.new) {
      var k = b.dataset.new, inp = document.createElement("input"); inp.type = "text"; inp.maxLength = 30; inp.className = "jx-newtag"; inp.placeholder = "Type it, press Enter"; inp.setAttribute("aria-label", "New " + (k === "tags" ? "reason" : "mistake")); b.replaceWith(inp); inp.focus();
      var done = false, add = function () { if (done) return; done = true; var x = inp.value.trim(); if (x) { if (cfg[k].indexOf(x) < 0) { cfg[k].push(x); saveCfg(); } if (F[k].indexOf(x) < 0) F[k].push(x); } tagBtns(k); keep(1); };
      inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); add(); } }); inp.addEventListener("blur", add); return;
    }
    if (b.dataset.r != null) { $("fR").value = b.dataset.r; showR(); keep(1); return; } if (v == null) return;
    if (box.id === "fMk") { $("fInst").value = v; press(box, v); keep(1); return; }
    if (box.id === "fTags" || box.id === "fMist") { var a = F[box.id === "fTags" ? "tags" : "mist"], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); press(box, a); if (v === SMT) $("fSmt").setAttribute("aria-pressed", String(i < 0)); keep(1); return; }
    var f = { fDir: "dir", fSess: "sess", fTf: "tf", fCond: "cond", fEmo: "emo", fGrade: "grade", fPlan: "aligned", fRisk: "riskp" }[box.id]; if (!f) return;
    F[f] = F[f] === v ? "" : v; press(box, F[f] || "x"); if (f === "dir") fromPrices(); keep(1);
  });
  $("jxEd").addEventListener("input", function (e) {
    var id = e.target.id; if (id === "fDate" || id === "fNew" || id === "fFile" || id === "fUsd" || e.target.className === "jx-newtag") return; $("eSaved").textContent = "";
    if (id === "fR") showR(); if (/^f(Entry|Stop|Target|ExitP)$/.test(id)) fromPrices(); if (id === "fTime" && e.target.value) { F.sess = J.sessionAt($("fDate").value, e.target.value, cfg.tz); press($("fSess"), F.sess); } if (id === "fFxr" || id === "fLink") links(); if (id === "fMode") usd(); if (id === "fInst") press($("fMk"), e.target.value); keep();
  });
  $("jxEd").addEventListener("change", function (e) {   // a new date moves the trade to another day
    var t = tradeBy(editId); if (!t || e.target.id !== "fDate") return; if (!e.target.value) { e.target.value = t.date; return; } var was = t.date; commit();
    if (tab === "log" && !$("jxTrade").open) { days(); if (t.date !== was) toast("Moved to " + nice(t.date) + "."); } say(); count();
  });
  $("jxEd").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT" && !e.defaultPrevented && e.target.type !== "checkbox") e.preventDefault(); });
  function sendUsd() {   // paper and live results can go to the eval tracker as money
    var v = n("fUsd"), t = tradeBy(editId); if (v === null || !t) { $("fUsd").focus(); return; } commit();
    try { var K = "bxt-eval-tracker-v1", E = JSON.parse(localStorage.getItem(K) || "null"); if (!E || !E.account || !Array.isArray(E.trades)) E = { account: { start: 50000, target: 3000, maxLoss: 2000 }, rules: [], trades: [] };
      E.trades.push({ id: t.id, date: t.date, market: t.inst, side: t.dir || "Long", result: v, note: (t.notes ? t.notes + " " : "") + "(from journal, " + R(t.r) + ")" }); localStorage.setItem(K, JSON.stringify(E)); t.sent = true; save(); usd(); toast("Added to your eval tracker."); } catch (e) {}
  }

  // ---------- pictures: saved the moment they're added ----------
  var MAX = 6;
  function whyPics(l) { var o = []; (l || []).forEach(function (x) { Object.keys(x && x.why || {}).forEach(function (d) { o = o.concat(x.why[d].imgs || []); }); }); return o; }
  function thumbs() { $("fThumbs").innerHTML = pending.map(function (p, i) { return '<span class="jx-th"><button type="button" data-see="' + i + '" aria-label="Open screenshot ' + (i + 1) + '">' + (p.url ? '<img src="' + p.url + '" alt="">' : "") + '</button><button type="button" class="x" data-x="' + i + '" aria-label="Remove screenshot ' + (i + 1) + '">×</button></span>'; }).join(""); }
  function addFiles(files) {
    var t = tradeBy(editId); files = Array.prototype.filter.call(files || [], function (f) { return f && /^image\//.test(f.type); }); if (!files.length || !t) return; if (!t.imgs) t.imgs = [];
    var room = MAX - t.imgs.length; if (files.length > room) toast("You can add up to " + MAX + " screenshots each time.");
    files.slice(0, Math.max(0, room)).forEach(function (f) {
      shrink(f).then(function (b) { var id = newId(); return IMG.put(id, b).then(function () { if (t.nt && !tradeBy(t.id) && t.imgs.length < MAX) { t.imgs.push(id); keepWhy(t); days(); return; } if (!tradeBy(t.id) || t.imgs.length >= MAX) return IMG.del(id); t.imgs.push(id); if (t === draft) commit(); else save(); return IMG.url(id).then(function (u) { if (editId === t.id) { pending.push({ id: id, url: u }); thumbs(); keep(1); } }); }, function () { toast("This browser wouldn't store that screenshot. Try a TradingView link instead."); }); }, function (e) { toast(e.message); });
    });
  }
  $("fPick").onclick = function () { $("fFile").click(); }; $("fFile").onchange = function () { addFiles(this.files); this.value = ""; };
  ["dragenter", "dragover", "dragleave", "drop"].forEach(function (v) { $("fDrop").addEventListener(v, function (e) { e.preventDefault(); $("fDrop").classList.toggle("over", v === "dragenter" || v === "dragover"); if (v === "drop") addFiles(e.dataTransfer && e.dataTransfer.files); }); });
  document.addEventListener("paste", function (e) {
    var f = Array.prototype.map.call(e.clipboardData && e.clipboardData.items || [], function (x) { return x.kind === "file" ? x.getAsFile() : null; }).filter(function (x) { return x && /^image\//.test(x.type); }); if (!f.length) return;
    if (editId) { e.preventDefault(); addFiles(f); } 
  });
  $("fThumbs").onclick = function (e) {
    var b = e.target.closest("button"), t = tradeBy(editId); if (!b || !t) return; if (b.dataset.see != null) { var l = pending.filter(function (p) { return p.url; }); if (l.length) zoom(l.map(function (p) { return p.url; }), Math.max(0, l.indexOf(pending[+b.dataset.see]))); return; }
    var p = pending.splice(+b.dataset.x, 1)[0]; t.imgs = t.imgs.filter(function (i) { return i !== p.id; }); IMG.del(p.id).catch(function () {}); thumbs(); keep(1);
  };

  // Trades sized on the risk calculator, waiting for a result
  function waiting() { var w = read(WKEY, []); return Array.isArray(w) ? w : []; }
  function setWaiting(w) { write(WKEY, w); showWaiting(); }
  function showWaiting() {
    var w = waiting(); $("jxWait").hidden = !w.length;
    $("jxWait").innerHTML = w.length ? "<h3>Waiting for a result</h3>" + w.map(function (t) { return '<div><span><b>' + esc(t.inst) + " " + esc(t.dir) + "</b><small>In at " + esc(t.entry) + ", stop " + esc(t.stop) + (t.size ? " · " + esc(t.size) : "") + '</small></span><button type="button" class="jx-link" data-drop="' + esc(t.id) + '">Remove</button><div class="jx-dc five">' + OPTS.map(function (q) { return '<button type="button" class="' + q[2] + '" data-wr="' + q[0] + '" data-w="' + esc(t.id) + '">' + q[1] + "</button>"; }).join("") + "</div></div>"; }).join("") : "";
  }
  $("jxWait").onclick = function (e) {
    var b = e.target.closest("button"); if (!b) return; var id = b.dataset.drop || b.dataset.w, w = waiting().filter(function (x) { return x.id === id; })[0]; setWaiting(waiting().filter(function (t) { return t.id !== id; })); if (b.dataset.drop || !w) return;
    var x = stratNow(), t = { id: newId(), date: /^\d{4}-\d\d-\d\d$/.test(w.date) ? w.date : iso(new Date()), tz: cfg.tz, sess: "", inst: w.inst || "", dir: w.dir === "Short" ? "Short" : "Long", mode: "paper", test: x ? x.id : "", setup: x ? x.name : "", tf: "", r: +b.dataset.wr, tags: [], mist: [], steps: [], stepNames: [], q: cfg.question, imgs: [], notes: w.size ? "Size: " + w.size : "" };
    ["entry", "stop"].forEach(function (k) { if (isFinite(parseFloat(w[k]))) t[k] = parseFloat(w[k]); }); shut(); trades.push(t); save(); render(); openTrade(t.id, [t]); startEdit(t.id);
  };
  function live() { if (window.BXLive) { var id = shownS(), l = J.order(trades.filter(function (t) { return t.mode !== "missed" && (!id || t.test === id); })); BXLive(l); var x = testOf(id), h = $("jrLive").querySelector("h2"); if (x && l.length) h.textContent = x.name; } }

  // ======================= FILTERS =======================
  var flt = { test: "", mode: "", inst: "", sess: "", dir: "", from: "", to: "" }, drill = null, find = "", sort = "new", view = "list";
  function match(t) {
    return (!flt.test || t.test === flt.test) && (!flt.mode || t.mode === flt.mode) && (!flt.inst || t.inst === flt.inst) && (!flt.sess || J.sessOf(t) === flt.sess) && (!flt.dir || t.dir === flt.dir) && (!flt.from || t.date >= flt.from) && (!flt.to || t.date <= flt.to) &&
      (!drill || J.keys(t, J.dim(drill.k), { tz: cfg.tz }).indexOf(drill.v) > -1);
  }
  function picked() { return J.order(T().filter(match)); }
  function real(l) { return flt.mode === "missed" ? l : l.filter(function (t) { return t.mode !== "missed"; }); }
  function active() { return Object.keys(flt).filter(function (k) { return flt[k]; }).length; }
  function filterBar() {
    var u = { inst: {}, sess: {} }; T().forEach(function (t) { if (t.inst) u.inst[t.inst] = 1; var s = J.sessOf(t); if (s) u.sess[s] = 1; });
    Object.keys(u).forEach(function (k) { if (flt[k]) u[k][flt[k]] = 1; });
    function sel(k, label, opts) { return '<label><span>' + label + '</span><select data-f="' + k + '"><option value="">All</option>' + opts.map(function (o) { o = [].concat(o); return '<option value="' + esc(o[0]) + '"' + (flt[k] === o[0] ? " selected" : "") + ">" + esc(o[1] || o[0]) + "</option>"; }).join("") + "</select></label>"; }
    var a = active(), open = $("jxFilters").querySelector("details"), was = open ? open.open : false, more = a - (flt.test ? 1 : 0);
    $("jxFilters").innerHTML = '<div class="jx-f1">' + sel("test", "Strategy", TS().map(function (x) { return [x.id, x.name]; })).replace(">All<", ">All strategies<") + "</div><details" + (was ? " open" : "") + "><summary>More filters" + (more ? " (" + more + " on)" : "") + '</summary><div class="jx-fl">' + sel("mode", "Type", [["backtest", "Backtest"], ["paper", "Paper"], ["live", "Live / eval"], ["missed", "Missed"]]) + sel("inst", "Market", Object.keys(u.inst).sort()) +
      sel("sess", "Session", J.SESSIONS.filter(function (s) { return u.sess[s]; })) + sel("dir", "Direction", ["Long", "Short"]) + '<label><span>From</span><input type="date" data-f="from" value="' + flt.from + '"></label><label><span>To</span><input type="date" data-f="to" value="' + flt.to + '"></label></div></details>' +
      (a || drill ? '<p class="jx-on">' + (drill ? "<b>" + esc(J.dim(drill.k)[1]) + ": " + esc(drill.k === "date" ? nice(drill.v) : drill.v) + "</b> " : "") + '<button type="button" class="jx-link" data-clear>Clear filters</button></p>' : "");
  }
  $("jxFilters").addEventListener("change", function (e) { var k = e.target.dataset.f; if (!k) return; flt[k] = e.target.value; render(); var x = $("jxFilters").querySelector('[data-f="' + k + '"]'); if (x) x.focus(); });
  $("jxFilters").addEventListener("click", function (e) { if (e.target.closest("[data-clear]")) { Object.keys(flt).forEach(function (k) { flt[k] = ""; }); drill = null; render(); } });

  // ======================= DASHBOARD =======================
  var part = "over", dimK = "setup", calM = null, simPct = 1, eqList = [];
  function path(a, x, y) { return a.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join(""); }
  function nicest(span, k) { var s = span / k, p = Math.pow(10, Math.floor(Math.log10(s))), m = s / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function grid(lo, hi, W, L, y, f) { var st = nicest(hi - lo, 4), o = ""; for (var v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) { v = Math.round(v * 1e6) / 1e6; o += '<path class="' + (v === 0 ? "z" : "g") + '" d="M' + L + " " + y(v).toFixed(1) + "H" + W + '"/><text x="' + (L - 8) + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="end">' + f(v) + "</text>"; } return o; }
  function width(el, min) { return Math.max(min || 300, Math.round(el.clientWidth || 600)); }
  function eqChart(host, s, list) {
    var W = width(host), H = W < 520 ? 230 : 290, L = 48, B = 56, x = function (i) { return L + (W - L - 10) * i / Math.max(1, s.eq.length - 1); }, hi = Math.max.apply(null, s.eq), lo = Math.min.apply(null, s.eq), pad = (hi - lo || 1) * .06; hi += pad; lo -= pad;
    var top = H - B - 12, y = function (v) { return 8 + top * (hi - v) / (hi - lo); }, dy = function (v) { return H - B + 14 + (B - 18) * (s.dd ? -v / s.dd : 0); }, end = s.eq.length - 1;
    host.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" height="' + H + '" role="img" aria-label="Running total over ' + s.n + " trades, ending at " + val(s.total) + '. Biggest drop ' + val(s.dd, true) + '.">' + grid(lo, hi, W - 4, L, y, function (v) { return val(v, true); }) +
      '<path d="' + path(s.eq, x, y) + "L" + x(end) + " " + y(Math.max(lo, Math.min(hi, 0))) + "L" + x(0) + " " + y(Math.max(lo, Math.min(hi, 0))) + 'Z" class="fill ' + cls(s.total) + '"/><path d="' + path(s.eq, x, y) + '" class="line ' + cls(s.total) + '"/>' +
      '<path d="' + path(s.under, x, dy) + "L" + x(end) + " " + dy(0) + "L" + x(0) + " " + dy(0) + 'Z" class="under"/><text x="' + (L - 8) + '" y="' + (dy(0) + 9) + '" text-anchor="end">Drop</text>' +
      '<g class="cur" hidden><path/><circle r="5"/></g><circle class="end ' + cls(s.total) + '" cx="' + x(end) + '" cy="' + y(s.total) + '" r="4.5"/></svg><div class="jx-tip" hidden></div>';
    var tip = host.querySelector(".jx-tip"), cur = host.querySelector(".cur");
    function at(i) { i = Math.max(1, Math.min(end, i)); at.i = i; var t = list[i - 1]; cur.removeAttribute("hidden"); cur.firstChild.setAttribute("d", "M" + x(i) + " 8V" + (H - 2)); cur.lastChild.setAttribute("cx", x(i)); cur.lastChild.setAttribute("cy", y(s.eq[i]));
      tip.hidden = false; tip.innerHTML = "<b>" + val(s.eq[i]) + "</b> after trade " + i + "<br>" + nice(t.date) + ", " + esc(t.inst) + " " + (t.dir || "").toLowerCase() + ' <b class="' + cls(t.r) + '">' + val(t.r) + "</b>"; tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, x(i) - tip.offsetWidth / 2)) + "px"; }
    function off() { tip.hidden = true; cur.setAttribute("hidden", ""); }
    host.onpointermove = host.onpointerdown = function (e) { var b = host.getBoundingClientRect(); at(Math.round((e.clientX - b.left - L) / (W - L - 10) * end)); }; host.onpointerleave = off; host.onclick = function () { if (at.i && !tip.hidden && matchMedia("(hover:hover)").matches) openTrade(list[at.i - 1].id, list); };
    host.tabIndex = 0; host.onkeydown = function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); at((at.i || (d > 0 ? 0 : end + 1)) + d); } else if (e.key === "Enter" && at.i) openTrade(list[at.i - 1].id, list); }; host.onblur = off;
  }
  function tile(label, v, note, c) { return '<div><dt>' + label + '</dt><dd class="' + (c || "") + '">' + v + "</dd>" + (note ? "<dd class='s'>" + note + "</dd>" : "") + "</div>"; }
  function card(title, sub, body, id, wide) { return '<section class="jx-card' + (wide ? " wide" : "") + '"><h2>' + title + "</h2>" + (sub ? '<p class="jx-sub">' + sub + "</p>" : "") + '<div' + (id ? ' id="' + id + '"' : "") + ">" + body + "</div></section>"; }
  function rangeBar(s) {
    var lo = Math.min(s.lo, 0), hi = Math.max(s.hi, 0), p = (hi - lo || 1) * .12; lo -= p; hi += p; var x = function (v) { return ((v - lo) / (hi - lo) * 100).toFixed(1) + "%"; };
    return '<div class="jx-range" role="img" aria-label="Your true average is probably between ' + R(s.lo) + " and " + R(s.hi) + '"><i class="band" style="left:' + x(s.lo) + ";right:calc(100% - " + x(s.hi) + ')"></i><i class="zero" style="left:' + x(0) + '"></i><i class="dot" style="left:' + x(s.avg) + '"></i></div><p class="jx-rl">Your true average is probably between <b>' + val(s.lo) + "</b> and <b>" + val(s.hi) + "</b> a trade.</p>";
  }
  function dash() {
    var host = $("jxDash"), all0 = picked(), list = eqList = real(all0), s = J.stats(list); $("jxPart").hidden = true;
    if (!list.length) { host.innerHTML = T().length ? '<div class="jx-empty"><h2>No trades match those filters</h2><p>Clear a filter or two to see more.</p></div>' : empty("Your dashboard builds itself", "Log your first trade and this page fills up: win rate, average R, your best session, your worst mistake, and whether your strategy is any good."); return; }
    press($("jxPart"), part); $("jxPart").hidden = false;
    if (part === "over") {
      host.innerHTML = '<section class="jx-card wide jx-hero"><div class="jx-head"><div><h2>Total result</h2><p class="jx-huge ' + cls(s.total) + '">' + val(s.total) + "</p><p>" + nice(list[0].date) + " to " + nice(list[list.length - 1].date) + '</p></div><dl class="jx-kpi">' + tile("Trades", s.n.toLocaleString("en-GB"), many(s.days, "trading day")) + tile("Win rate", pc(s.wr), s.wins + " won, " + s.losses + " lost" + (s.be ? ", " + s.be + " even" : "")) + tile("Average trade", val(s.avg), s.n >= 30 ? "" : "early days", cls(s.avg)) + tile("Profit factor", s.pf === null ? "–" : s.pf.toFixed(2), s.pf === null ? "no losses yet" : "made per 1 lost") + '</dl></div><div class="jx-chart" id="cEq"></div></section>' +
        card("What your trades are telling you", "", tells(list)) + card("Strategy score", "", scoreView(list, s)) + rulesCard(list, s) +
        '<section class="jx-card wide"><h2>More numbers</h2><dl class="jx-kpi eight">' + tile("Average win", s.wins ? val(s.avgW) : "–", s.best && s.best.r > 0 ? "best " + val(s.best.r) : "", "up") + tile("Average loss", s.losses ? val(-s.avgL) : "–", s.worst && s.worst.r < 0 ? "worst " + val(s.worst.r) : "", "dn") + tile("Biggest drop", val(-s.dd), s.ddNow > .004 ? "now " + val(s.ddNow, true) + " below your high" : "at your high now") + tile("Longest losing run", s.lossRun, "longest winning run " + s.winRun) +
        tile("Win rate you need", s.need === null ? "–" : pc(s.need), s.need === null ? "needs a win and a loss" : "to break even. You're " + (s.wrd > s.need ? "above" : "below") + " it") + tile("Green days", pc(s.greenDays / s.days), s.greenDays + " of " + s.days) + (s.hold ? tile("Time in a trade", s.hold < 60 ? Math.round(s.hold) + "m" : (s.hold / 60).toFixed(1) + "h", "on average") : "") + (s.plan ? tile("Planned reward", R(s.plan, true), "average target") : "") + "</dl></section>" + card("Calendar", "", "", "cCal", true);
      eqChart($("cEq"), s, list); $("cCal").innerHTML = calendar(list);
    } else if (part === "works") {
      host.innerHTML = ruleTable(list) + card("Break it down", "Tap a row to see those trades.", "", "cDim", true) + card("Best time to trade", "Average result for each session and day.", heatmap(list)) + card("Where your results land", "How many trades finished at each result.", histo(J.bins(list.map(function (t) { return t.r; })), list)) + '<div class="wide" id="cPro"></div>';
      breakdown(list);
      if (window.BXJournalPro) BXJournalPro({ host: $("cPro"), list: list, fmtR: val, esc: esc, hourName: function (t) { var h = parseInt(t, 10); return J.two(h) + ":00 to " + J.two((h + 1) % 24) + ":00"; } });
      trimPro();
    } else {
      host.innerHTML = card("Did you aim too close or too far?", "What if you'd left every trade alone until a fixed target or your full stop?", targetView(J.targets(list))) + card("Is your stop too wide?", "How far your winners went against you before they worked.", heatView(J.heat(list))) + card("What the next 100 trades could look like", "Your own results, shuffled 1,000 times. The dark band is the middle half of what came out.", futureView(J.future(list.map(function (t) { return t.r; }), 100, 1000), list.length), "cFut", true) + card("Trades you didn't take", "", missedView(all0), "", true);
    }
  }
  function why(f) {   // one finding, in plain words
    var n = f.k, d = f.dim, nm = d === "dir" ? n + "s" : d === "day" ? n + "s" : d === "tf" ? "The " + n + " chart" : d === "cond" ? (n === "News" ? "Trading the news" : n + " markets") : d === "emo" ? "Feeling " + n.toLowerCase() : n, plural = d === "dir" || d === "day" || (d === "cond" && n !== "News");
    var btn = '<button type="button" class="jx-link" data-drill="' + esc(f.t === "leak" ? "Broke a rule" : n) + '" data-in="' + (f.t === "leak" ? "broke" : d) + '">See those trades</button>';
    if (f.t === "leak") return '<li class="bad"><h3>Breaking your rules cost you ' + val(-f.s.total, true) + "</h3><p>" + many(f.s.n, "trade") + " where you slipped up averaged " + val(f.s.avg) + ". When you kept to your rules it was " + val(f.rest.avg) + ".</p>" + btn + "</li>";
    if (f.t === "bad") return '<li class="bad"><h3>' + esc(nm) + (plural ? " are" : " is") + " holding you back</h3><p>" + many(f.s.n, "trade") + " averaged " + val(f.s.avg) + ". Everything else averaged " + val(f.rest.avg) + ".</p>" + btn + "</li>";
    return '<li class="good"><h3>' + esc(nm) + (plural ? " are" : " is") + " working best</h3><p>" + many(f.s.n, "trade") + " averaged " + val(f.s.avg) + ", against " + val(f.rest.avg) + " for the rest.</p>" + btn + "</li>";
  }
  function tells(list) {
    var f = J.findings(list, { tz: cfg.tz }); if (!f) return '<p class="jx-need">Log ' + many(20 - list.length, "more trade") + " and I'll point out what's working and what's costing you.</p>";
    return f.length ? '<ul class="jx-tells">' + f.map(why).join("") + '</ul><p class="jx-hint">These are patterns, not proof. Check them on new trades before you change anything big.</p>' : '<p class="jx-need">Nothing stands out yet. No session, day or market is clearly better or worse than the others.</p>';
  }
  function scoreView(list, s) {
    var o = J.score(list), v = J.verdict(s), h = '<div class="jx-verdict ' + v.k + '"><h3>' + v.h + "</h3><p>" + v.p + "</p></div>"; if (!o) return h + '<p class="jx-hint">Your score out of 100 appears at 20 trades.</p>';
    var C = 2 * Math.PI * 42; return '<div class="jx-score"><svg viewBox="0 0 100 100" role="img" aria-label="Score ' + o.v + ' out of 100"><circle cx="50" cy="50" r="42" class="tr"/><circle cx="50" cy="50" r="42" class="ar" stroke-dasharray="' + (C * o.v / 100).toFixed(1) + " " + C.toFixed(1) + '" transform="rotate(-90 50 50)"/><text x="50" y="59" text-anchor="middle">' + o.v + "</text></svg>" + h + '</div><dl class="jx-parts">' + o.parts.map(function (p) { return "<div><dt>" + p[0] + '</dt><dd><i style="width:' + Math.round(p[1] * 100) + '%"></i></dd><dd class="n">' + Math.round(p[1] * 100) + "</dd></div>"; }).join("") + '</dl><details class="jx-plain"><summary>How it\'s worked out</summary><p>The score is the average of these parts:</p><ul>' + o.parts.map(function (p) { return "<li><b>" + p[0] + ":</b> " + p[2] + "</li>"; }).join("") + "</ul>" + rangeBar(s) + "</details>";
  }
  // Two lines: what happened, and the same trades without the ones where a rule was broken
  function rulesCard(list, s) {
    var L = J.leak(list); if (L.known < 10 || !L.broke.n) return ""; var only = list.map(function (t) { return J.broke(t) === true ? 0 : t.r; }), sum = 0, a = s.eq, b = [0].concat(only.map(function (x) { return sum += x; }));
    var W = Math.max(290, ($("jxDash").clientWidth || 700) - (innerWidth < 560 ? 40 : 60)), H = 210, hi = Math.max.apply(null, a.concat(b)), lo = Math.min.apply(null, a.concat(b)), x = function (i) { return 48 + (W - 58) * i / (a.length - 1); }, y = function (v) { return 10 + (H - 20) * (hi - v) / (hi - lo || 1); }, gap = sum - s.total;
    return card("What if you'd kept every rule?", "The same trades, with and without the ones where you broke a rule or made a mistake.", '<p class="jx-key"><span><i class="k1"></i>What happened <b>' + val(s.total) + '</b></span><span><i class="k2"></i>Rules kept only <b>' + val(sum) + '</b></span></p><svg viewBox="0 0 ' + W + " " + H + '" height="' + H + '" role="img" aria-label="What happened: ' + val(s.total) + ". Rules kept only: " + val(sum) + '.">' + grid(lo, hi, W - 4, 48, y, function (v) { return val(v, true); }) + '<path class="line k1" d="' + path(a, x, y) + '"/><path class="line k2" d="' + path(b, x, y) + '"/></svg><p>You kept your rules on <b>' + pc(L.rate) + "</b> of " + many(L.known, "trade") + ". " + (gap > .004 ? "The other " + L.broke.n + " cost you <b>" + val(gap, true) + "</b>." : "The other " + L.broke.n + " made <b>" + val(-gap, true) + "</b>, so your rules may be too strict. Check a few of them.") + "</p>", "cKept", true);
  }
  function ruleTable(list) {
    var x = testOf(flt.test) || (TS().length === 1 ? TS()[0] : null), nm = rulesOf(x); if (!nm.length) return ""; var rs = J.rules(list.filter(function (t) { return t.test === x.id; }), nm).filter(function (r) { return r.rate !== null; }); if (!rs.length) return "";
    return card("Which rules matter?", "How " + esc(x.name) + " did when each rule was met, and when it wasn't.", '<div class="jx-scroll"><table class="jx-t jx-rt"><thead><tr><th>Rule</th><th class="r">Met</th><th class="r">With it</th><th class="r">Without it</th></tr></thead><tbody>' + rs.map(function (r) { function c(s) { return '<td class="r ' + (s.n ? cls(s.avg) : "") + '">' + (s.n ? val(s.avg) + "<small>" + many(s.n, "trade") + "</small>" : "–") + "</td>"; } return '<tr><th scope="row">' + esc(r.name) + '</th><td class="r">' + pc(r.rate) + "</td>" + c(r.met) + c(r.miss) + "</tr>"; }).join("") + '</tbody></table></div><p class="jx-hint">If a rule makes no difference after plenty of trades, you may not need it.</p>', "", true);
  }
  function missedView(l) {
    var m = l.filter(function (t) { return t.mode === "missed"; }), s = J.stats(J.order(m)); return m.length ? '<p class="jx-big">' + many(m.length, "missed trade") + " would have made <b>" + val(s.total) + "</b></p><p>" + pc(s.wr) + " would have won, averaging " + val(s.avg) + ". " + (s.avg > 0 ? "If you keep seeing good trades and not taking them, that's worth working on." : "Skipping these was the right call.") + "</p>" : '<p class="jx-need">Saw a setup but didn\'t take it? Log it and set Type to Missed. It stays out of your stats, and shows here.</p>';
  }
  // The leak report ends with its own luck check, which the top card already covers
  function trimPro() { all("#cPro h3,#cPro h2").forEach(function (h) { if (/real, or luck/.test(h.textContent)) h.closest(".px").remove(); }); }
  function breakdown(list) {
    var ks = J.DIMS.filter(function (d) { return d[0] !== "date" && (d[0] !== "smt" || list.some(function (t) { return (t.tags || []).indexOf(SMT) > -1; })) && list.some(function (t) { return J.keys(t, d, { tz: cfg.tz }).length; }); }); if (!ks.some(function (d) { return d[0] === dimK; })) dimK = ks[0][0];
    var rows = J.by(list, dimK, { tz: cfg.tz }), mx = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.s.avg); }).concat(.01)), d = J.dim(dimK);
    $("cDim").innerHTML = '<div class="jx-chips" role="group" aria-label="Break down by">' + ks.map(function (k) { return '<button type="button" data-dim="' + k[0] + '" aria-pressed="' + (k[0] === dimK) + '">' + k[1] + "</button>"; }).join("") + '</div><div class="jx-scroll"><table class="jx-t"><thead><tr><th>' + d[1] + (dimK === "hour" ? " (" + zoneName(cfg.tz) + ")" : "") + '</th><th class="r">Trades</th><th class="r">Win rate</th><th class="bar">Average trade</th><th class="r">Profit factor</th><th class="r">Total</th></tr></thead><tbody>' +
      rows.map(function (r) { var s = r.s, w = Math.abs(s.avg) / mx * 50, lab = dimK === "month" ? J.MONTHS[r.k.slice(5) - 1] + " " + r.k.slice(0, 4) : r.k; return '<tr' + (s.n < 10 ? ' class="few"' : "") + '><th scope="row"><button type="button" data-drill="' + esc(r.k) + '">' + esc(lab) + '</button></th><td class="r">' + s.n + '</td><td class="r">' + pc(s.wr) + '</td><td class="bar"><span class="jx-bar"><i class="' + cls(s.avg) + '" style="' + (s.avg < 0 ? "right" : "left") + ":50%;width:" + w.toFixed(1) + '%"></i></span><b class="' + cls(s.avg) + '">' + val(s.avg) + '</b></td><td class="r">' + (s.pf === null ? "–" : s.pf.toFixed(2)) + '</td><td class="r ' + cls(s.total) + '">' + val(s.total) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      (rows.some(function (r) { return r.s.n < 10; }) ? '<p class="jx-hint">Faded rows have fewer than 10 trades, so don\'t read much into them.</p>' : "") + (dimK === "tags" || dimK === "mist" ? '<p class="jx-hint">A trade with two of these counts in both rows.</p>' : "");
  }
  function heatmap(list) {
    var l = list.filter(function (t) { return J.sessOf(t); }); if (l.length < 5) return '<p class="jx-need">Add a time or a session to your trades and your best slots show up here.</p>';
    var g = {}, days = J.DAYS.slice(1, 6), mx = .01; l.forEach(function (t) { var k = J.sessOf(t) + "|" + J.dim("day")[2](t); (g[k] = g[k] || []).push(t.r); }); Object.keys(g).forEach(function (k) { if (g[k].length > 1) mx = Math.max(mx, Math.abs(J.sum(g[k]) / g[k].length)); });
    var ss = J.SESSIONS.filter(function (s) { return l.some(function (t) { return J.sessOf(t) === s; }); });
    return '<table class="jx-heat"><thead><tr><td></td>' + days.map(function (d) { return '<th scope="col">' + d.slice(0, 3) + "</th>"; }).join("") + "</tr></thead><tbody>" + ss.map(function (s) { return '<tr><th scope="row">' + s + "</th>" + days.map(function (d) { var a = g[s + "|" + d]; if (!a) return '<td class="none">–</td>'; var m = J.sum(a) / a.length; return '<td class="' + cls(m) + '" style="--a:' + Math.round(8 + 42 * Math.min(1, Math.abs(m) / mx)) + '%"><b>' + val(m) + "</b><small>" + a.length + "</small></td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table><p class="jx-hint">The small number is how many trades are behind it.</p>';
  }
  function histo(b, list) {
    var big = list.filter(function (t) { return t.r < -1.05; }), overs = big.length ? '<p class="jx-ov">' + many(big.length, "trade") + " lost more than the 1R you planned. Sticking to your stop would have saved about <b>" + val(-J.sum(big.map(function (t) { return t.r + 1; })), true) + "</b>.</p>" : "";
    var mx = Math.max.apply(null, b.map(function (x) { return x.n; })); return '<div class="jx-hist" role="img" aria-label="Spread of results in R">' + b.map(function (x) { var a = x.x <= -3.5 ? "below −3R" : x.x >= 6 ? "6R or more" : R(x.x) + " to " + R(x.x + .5); return '<div title="' + many(x.n, "trade") + ", " + a + '"><span>' + (x.n || "") + '</span><i class="' + (x.x > 0 ? "up" : x.x < 0 ? "dn" : "ev") + '" style="height:' + (x.n / mx * 100).toFixed(1) + '%"></i><em>' + (x.x % 1 === 0 ? (x.x < 0 ? "−" : "") + Math.abs(x.x) : "") + "</em></div>"; }).join("") + '</div><p class="jx-hint">Results in R. Each bar covers half an R, and the grey one includes breakevens.</p>' + overs;
  }
  function targetView(g) {
    if (!g.pts) return '<p class="jx-need">Fill in "Furthest it went your way" on ' + (g.n ? (10 - g.n) + " more" : "10") + " trades and this finds the target that would have made you the most.</p>";
    var mx = Math.max.apply(null, g.pts.map(function (p) { return p.avg; }).concat(g.now, .01)), mn = Math.min.apply(null, g.pts.map(function (p) { return p.avg; }).concat(g.now, 0)), W = Math.max(270, Math.round(($("jxDash").clientWidth || 700) / (innerWidth < 900 ? 1 : 2)) - (innerWidth < 900 ? 40 : 70)), H = 200, x = function (v) { return 44 + (W - 54) * (v - .5) / 5.5; }, y = function (v) { return 10 + (H - 40) * (mx - v) / (mx - mn); };
    return '<p class="jx-big">' + (g.best.avg > 0 ? "Best target: <b>" + R(g.best.x, true) + "</b>" : "No fixed target made money") + '</p><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Average result for each target">' + grid(mn, mx, W - 4, 44, y, function (v) { return val(v, true); }) + '<path class="ref" d="M44 ' + y(g.now) + "H" + (W - 4) + '"/><path class="line acc" d="' + g.pts.map(function (p, i) { return (i ? "L" : "M") + x(p.x).toFixed(1) + " " + y(p.avg).toFixed(1); }).join("") + '"/><circle class="end acc" cx="' + x(g.best.x) + '" cy="' + y(g.best.avg) + '" r="5"/>' + [1, 2, 3, 4, 5, 6].map(function (v) { return '<text x="' + x(v) + '" y="' + (H - 6) + '" text-anchor="middle">' + v + "R</text>"; }).join("") + "</svg><p>" +
      (g.best.avg > 0 ? "A fixed " + R(g.best.x, true) + " target would have won " + pc(g.best.wr) + " of the time and averaged <b>" + val(g.best.avg) + "</b>. The way you exited averaged <b>" + val(g.now) + "</b> (dashed line)." : "Your exits averaged <b>" + val(g.now) + "</b>.") + '</p><p class="jx-hint">From ' + many(g.n, "trade") + ". The best target on old trades is always a bit flattering, so test it on new ones.</p>";
  }
  function heatView(h) {
    if (!h.p90 && h.p90 !== 0) return '<p class="jx-need">Fill in "Furthest it went against you" on ' + (h.n ? (10 - h.n) + " more" : "10") + " winning trades and I'll show how much room your winners really need.</p>";
    return '<p class="jx-big">9 in 10 winners never went past <b>−' + (Math.round(h.p90 * 100) / 100) + 'R</b></p><div class="jx-stop" role="img" aria-label="Half of winners stayed within ' + h.mid.toFixed(2) + "R, nine in ten within " + h.p90.toFixed(2) + 'R of a 1R stop"><i class="b" style="width:' + Math.min(100, h.p90 * 100) + '%"></i><i class="a" style="width:' + Math.min(100, h.mid * 100) + '%"></i></div><p class="jx-ends"><span>Entry</span><span>Your stop (−1R)</span></p><p>Half stayed within −' + (Math.round(h.mid * 100) / 100) + "R. " + (h.p90 < .7 ? "There may be room for a tighter stop, which would make each win worth more R." : "They use most of the room you give them, so a tighter stop would knock out good trades.") + '</p><p class="jx-hint">From ' + many(h.n, "winning trade") + ".</p>";
  }
  function futureView(f, k) {
    if (!f) return '<p class="jx-need">Log ' + many(20 - k, "more trade") + " and I'll show the good runs and bad runs to expect.</p>";
    var W = Math.max(300, Math.min(1180, ($("jxDash").clientWidth || 700) - 60)), H = 230, a = f.band, hi = Math.max.apply(null, a[4].concat(0)), lo = Math.min.apply(null, a[0].concat(0)), x = function (i) { return 48 + (W - 58) * i / 100; }, y = function (v) { return 8 + (H - 32) * (hi - v) / (hi - lo || 1); };
    function area(t, b) { return path(t, x, y) + b.slice().reverse().map(function (v, i) { return "L" + x(100 - i).toFixed(1) + " " + y(v).toFixed(1); }).join("") + "Z"; }
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Range of possible results over the next 100 trades. Middle outcome ' + val(a[2][100]) + '.">' + grid(lo, hi, W - 4, 48, y, function (v) { return val(v, true); }) + '<path class="b1" d="' + area(a[4], a[0]) + '"/><path class="b2" d="' + area(a[3], a[1]) + '"/><path class="line acc" d="' + path(a[2], x, y) + '"/>' + [0, 25, 50, 75, 100].map(function (v) { return '<text x="' + x(v) + '" y="' + (H - 4) + '" text-anchor="' + (v === 100 ? "end" : v ? "middle" : "start") + '">' + (v === 0 ? "Now" : v + (v === 100 && W > 520 ? " trades" : "")) + "</text>"; }).join("") + '</svg><dl class="jx-kpi four">' +
      tile("Chance of being up", f.up > .995 ? "over 99%" : f.up < .005 ? "under 1%" : pc(f.up), "after 100 trades") + tile("Middle result", val(a[2][100]), "from " + val(a[0][100]) + " to " + val(a[4][100]), cls(a[2][100])) + tile("Losing run to expect", f.streak + " in a row", "1 in 20 times, " + f.streak95 + " or more") + tile("Drop to expect", val(f.dd, true), "1 in 20 times, " + val(f.dd95, true) + " or more") +
      '</dl><p class="jx-risk"><label for="jxPct">If you risk</label> <input id="jxPct" inputmode="decimal" value="' + simPct + '"> % a trade, a normal bad patch would cost about <b id="jxPctA">' + (f.dd * simPct).toFixed(1) + '%</b> of your account, and a rough one <b id="jxPctB">' + (f.dd95 * simPct).toFixed(1) + '%</b>.</p><p class="jx-hint">This only knows the trades you\'ve logged. Markets change, so treat it as a guide, not a forecast.</p>' + (futureView.f = f, "");
  }
  function calendar(list) {
    var d = {}; list.forEach(function (t) { var o = d[t.date] || (d[t.date] = { r: 0, n: 0 }); o.r += t.r; o.n++; }); var last = list[list.length - 1].date.slice(0, 7); if (!calM || (calM !== last && !calendar.moved)) calM = last;
    var y = +calM.slice(0, 4), m = +calM.slice(5) - 1, lead = (new Date(y, m, 1).getDay() + 6) % 7, dim = new Date(y, m + 1, 0).getDate(), c = "", tot = 0, k = 0;
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(function (x) { c += '<span class="h">' + x + "</span>"; }); for (var i = 0; i < lead; i++) c += "<span></span>";
    for (i = 1; i <= dim; i++) { var key = calM + "-" + J.two(i), v = d[key]; if (v) { tot += v.r; k += v.n; } c += v ? '<button type="button" class="' + cls(v.r) + '" data-date="' + key + '" aria-label="' + nice(key) + ", " + val(v.r) + ", " + many(v.n, "trade") + '"><em>' + i + "</em><b>" + val(v.r) + "</b><small>" + many(v.n, "trade") + "</small></button>" : '<span class="d"><em>' + i + "</em></span>"; }
    return '<div class="jx-calh"><button type="button" class="jx-btn" data-cal="-1" aria-label="Previous month">‹</button><b>' + J.MONTHS[m] + " " + y + '</b><button type="button" class="jx-btn" data-cal="1" aria-label="Next month">›</button><span>' + (k ? val(tot) + " from " + many(k, "trade") : "No trades this month") + '</span></div><div class="jx-cal">' + c + "</div>";
  }
  function onCal(e) {
    var b = e.target.closest("[data-cal],[data-date]"); if (!b) return false;
    if (b.dataset.date) { drill = { k: "date", v: b.dataset.date }; view = "list"; showTab("trades"); return true; }
    var d = new Date(+calM.slice(0, 4), +calM.slice(5) - 1 + +b.dataset.cal, 1), step = b.dataset.cal; calM = d.getFullYear() + "-" + J.two(d.getMonth() + 1); calendar.moved = true; var box = b.closest("#cCal,#jxList"); box.innerHTML = calendar(real(picked())); box.querySelector('[data-cal="' + step + '"]').focus(); return true;
  }
  $("jxDash").addEventListener("click", function (e) {
    if (onCal(e)) return; var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.dim) { dimK = b.dataset.dim; breakdown(eqList); $("cDim").querySelector('[data-dim="' + dimK + '"]').focus({ preventScroll: true }); }
    else if (b.dataset.drill) { drill = { k: b.dataset.in || dimK, v: b.dataset.drill }; view = "list"; showTab("trades"); }
  });
  $("jxPart").onclick = function (e) { var b = e.target.closest("button"); if (b) { part = b.dataset.v; dash(); } };
  $("jxDash").addEventListener("input", function (e) { if (e.target.id !== "jxPct") return; var p = parseFloat(e.target.value.replace(",", ".")); if (!(p > 0)) return; simPct = p; $("jxPctA").textContent = (futureView.f.dd * p).toFixed(1) + "%"; $("jxPctB").textContent = (futureView.f.dd95 * p).toFixed(1) + "%"; });
  function empty(h, p) { return '<div class="jx-empty"><h2>' + h + "</h2><p>" + p + '</p><p><button type="button" class="jx-btn go" data-tab="log">Go to the Log</button> <button type="button" class="jx-btn" data-demo>See it with example trades</button></p></div>'; }

  // ======================= TRADES =======================
  var chosen = {}, shown = 60;
  function rows() {
    var q = find.trim().toLowerCase(), l = picked().reverse(); if (q) l = l.filter(function (t) { var x = testOf(t.test); return [t.notes, t.lesson, t.setup, t.inst, t.dir, t.tf, J.sessOf(t), t.emo, t.exit, t.cond, x && x.name, nice(t.date)].concat(t.tags || [], t.mist || []).join(" ").toLowerCase().indexOf(q) > -1; });
    if (sort === "best") l.sort(function (a, b) { return b.r - a.r; }); if (sort === "worst") l.sort(function (a, b) { return a.r - b.r; }); if (sort === "old") l.reverse(); return l;
  }
  function log() {
    var l = rows(), h = $("jxList"), took = real(l), s = J.stats(took), miss = l.length - took.length; all("#jxView button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === view)); }); $("jxTools").hidden = !T().length;
    $("jxCount").textContent = l.length ? many(took.length, "trade") + ", " + pc(s.wr) + " won, " + val(s.total) + (miss ? ", plus " + miss + " missed" : "") : "";
    if (!T().length) { h.innerHTML = empty("Nothing to look back on yet", "Trades you add in the Log tab show up here, so you can search them, flick through your screenshots and see them on a calendar."); sel(); return; }
    if (!l.length) { h.innerHTML = '<div class="jx-empty"><h2>No trades match</h2><p>Try a different search, or clear your filters.</p></div>'; sel(); return; }
    if (view === "cal" && took.length) { h.innerHTML = calendar(J.order(took)); sel(); return; }
    if (view === "pics") {
      var p = l.filter(hasPic); h.innerHTML = p.length ? '<div class="jx-gal">' + p.slice(0, shown).map(function (t) { return '<button type="button" data-open="' + esc(t.id) + '"><span class="j-im"><img data-pic="' + esc(t.id) + '" alt="" loading="lazy"></span><b class="' + cls(t.r) + '">' + val(t.r) + "</b><span>" + esc(t.inst) + " " + (t.dir || "").toLowerCase() + "</span><small>" + esc([nice(t.date), t.setup].filter(Boolean).join(", ")) + "</small></button>"; }).join("") + "</div>" + moreBtn(p.length) : '<div class="jx-empty"><h2>No screenshots yet</h2><p>Add one to a trade in the Log and it shows up here. Looking back through your A-grade setups is the quickest way to learn what they look like.</p></div>';
      fillPics(h); sel(); return;
    }
    h.innerHTML = '<ul class="jx-log">' + l.slice(0, shown).map(function (t) {
      var x = testOf(t.test), a = [x ? x.name : t.setup, J.sessOf(t)].filter(Boolean), tg = (t.mode === "missed" ? "<i>Missed</i>" : "") + (t.mist || []).map(function (k) { return '<i class="m">' + esc(k) + "</i>"; }).join("");
      return "<li" + (chosen[t.id] ? ' class="on"' : "") + '><input type="checkbox" data-pick-t="' + esc(t.id) + '"' + (chosen[t.id] ? " checked" : "") + ' aria-label="Select ' + esc(t.inst) + " " + nice(t.date) + '"><button type="button" data-open="' + esc(t.id) + '"><b class="res ' + cls(t.r) + '">' + val(t.r) + '</b><span class="j-main"><strong>' + esc(t.inst) + " " + (t.dir || "").toLowerCase() + "</strong><small>" + esc([nice(t.date) + (t.time ? " " + t.time : "")].concat(a).join(" · ")) + "</small>" + (tg ? '<span class="j-tg">' + tg + "</span>" : "") + "</span>" + (hasPic(t) ? '<span class="j-im"><img data-pic="' + esc(t.id) + '" alt="" loading="lazy"></span>' : "") + "</button></li>";
    }).join("") + "</ul>" + moreBtn(l.length); fillPics(h); sel();
  }
  function moreBtn(k) { return k > shown ? '<p class="jx-more"><button type="button" class="jx-btn" data-more>Show ' + Math.min(60, k - shown) + " more</button></p>" : ""; }
  function sel() { var k = Object.keys(chosen).length; $("jxSel").hidden = !k; $("jxSelN").textContent = many(k, "trade") + " selected"; }
  $("jxList").addEventListener("click", function (e) { if (onCal(e)) return; var b = e.target.closest("[data-open],[data-more]"); if (!b) return; if (b.dataset.open) openTrade(b.dataset.open, view === "pics" ? rows().filter(hasPic) : rows()); else { shown += 60; log(); } });
  $("jxList").addEventListener("change", function (e) { var id = e.target.dataset.pickT; if (!id) return; if (e.target.checked) chosen[id] = 1; else delete chosen[id]; e.target.closest("li").classList.toggle("on", e.target.checked); sel(); });
  $("jxView").onclick = function (e) { var b = e.target.closest("button"); if (b) { view = b.dataset.v; shown = 60; log(); } };
  $("jxFind").oninput = function () { find = this.value; shown = 60; log(); }; $("jxSort").onchange = function () { sort = this.value; log(); };
  $("jxDelSel").onclick = function () { remove(Object.keys(chosen)); }; $("jxClrSel").onclick = function () { chosen = {}; log(); };
  $("jxMoveSel").onchange = function () { var to = this.value; if (!to || demo) { this.value = ""; return; } var k = 0; trades.forEach(function (t) { if (chosen[t.id]) { t.test = to; t.setup = testOf(to).name; k++; } }); this.value = ""; chosen = {}; save(); render(); toast(many(k, "trade") + " moved to " + testOf(to).name + "."); };
  function remove(ids) {
    if (demo) { toast("These are example trades. Close the example first."); return; } var set = {}; ids.forEach(function (i) { set[i] = 1; delete chosen[i]; }); finish(); var gone = trades.filter(function (t) { return set[t.id]; }), was = trades.slice(); if (!gone.length) return;
    if (editId && set[editId]) { editId = draft = null; $("edHome").appendChild($("jxEd")); } trades = trades.filter(function (t) { return !set[t.id]; }); save(); render();
    toast(many(gone.length, "trade") + " deleted.", function () { trades = was.concat(trades.filter(function (t) { return was.indexOf(t) < 0; })); save(); render(); }, function () { var im = []; gone.forEach(function (t) { im = im.concat(t.imgs || []); }); IMG.del(im).catch(function () {}); });
  }

  // One trade, opened up
  var cur = null, curList = [], shots = [];
  function fact(k, v, c) { return v == null || v === "" ? "" : "<div><dt>" + k + '</dt><dd class="' + (c || "") + '">' + esc(v) + "</dd></div>"; }
  function openTrade(id, list) { curList = list; paintTrade(id); if (!$("jxTrade").open) $("jxTrade").showModal(); }
  function paintTrade(id) {
    var t = cur = curList.filter(function (x) { return x.id === id; })[0], i = curList.indexOf(t), x = testOf(t.test), fx = J.link(t.fxr) || (x && J.link(x.link)) || "", ln = J.link(t.link), st = t.steps || [], miss = st.map(function (v, k) { return v ? null : (t.stepNames || [])[k]; }).filter(Boolean);
    $("jxTradeB").innerHTML = '<div class="jx-dh"><h2><b class="' + cls(t.r) + '">' + val(t.r) + "</b> " + esc(t.inst) + " " + (t.dir || "").toLowerCase() + "</h2><p>" + esc(J.dim("day")[2](t) + " " + nice(t.date) + (t.time ? ", " + t.time + " " + zoneName(t.tz || J.here()) : "")) + '</p></div><div id="jxShots"></div>' +
      (fx || ln ? '<p class="jx-links">' + (fx ? '<a class="jx-btn go" href="' + esc(fx) + '" target="_blank" rel="noopener noreferrer">' + (J.isFxr(fx) ? "Open in FX Replay" : "Open session") + " ↗</a>" : "") + (ln ? '<a class="jx-btn" href="' + esc(ln) + '" target="_blank" rel="noopener noreferrer">Open chart ↗</a>' : "") + "</p>" : "") +
      '<dl class="jx-facts">' + fact("Strategy", x ? x.name : t.setup) + fact("Session", J.sessOf(t)) + fact("Timeframe", t.tf) + fact("Type", J.dim("mode")[2](t)) + fact("Market", t.cond) + fact("Entry", t.entry) + fact("Stop", t.stop) + fact("Target", t.target == null ? "" : t.target + (t.rr ? " (" + R(t.rr, true) + ")" : "")) + fact("Exit", t.exitp) + fact("Went your way", t.mfe == null ? "" : R(t.mfe)) + fact("Went against you", t.mae == null ? "" : R(-t.mae)) + fact("Time in trade", t.dur == null ? "" : t.dur + " min") + fact("How it ended", t.exit) + fact("Grade", t.grade) + fact("Feeling", t.emo) + fact(t.q || "Followed plan", t.aligned === "yes" ? "Yes" : t.aligned === "no" ? "No" : "") + fact("Risked", { more: "More than planned", less: "Less than planned", plan: "What you planned" }[t.riskp]) + fact("Checklist", st.length ? st.filter(Boolean).length + " of " + st.length : "") + "</dl>" +
      ((t.tags || []).length ? '<p class="jx-tl"><b>Reasons</b> ' + t.tags.map(function (k) { return "<i>" + esc(k) + "</i>"; }).join(" ") + "</p>" : "") + ((t.mist || []).length ? '<p class="jx-tl"><b>Mistakes</b> ' + t.mist.map(function (k) { return '<i class="m">' + esc(k) + "</i>"; }).join(" ") + "</p>" : "") + (miss.length && st.some(Boolean) ? '<p class="jx-note"><b>Checklist missed:</b> ' + esc(miss.join(", ")) + "</p>" : "") + (t.lesson ? '<p class="jx-note"><b>Lesson:</b> ' + esc(t.lesson) + "</p>" : "") + (t.notes ? '<p class="jx-note">' + esc(t.notes) + "</p>" : "") +
      '<div class="jx-da"><button type="button" class="jx-btn" data-go="-1"' + (i < 1 ? " disabled" : "") + '>‹ Previous</button><button type="button" class="jx-btn" data-go="1"' + (i >= curList.length - 1 ? " disabled" : "") + ">Next ›</button>" + (demo ? "" : '<span></span><button type="button" class="jx-btn" data-act="edit">Edit</button><button type="button" class="jx-btn" data-act="share">Share</button><button type="button" class="jx-link dn" data-act="del">Delete</button>') + "</div>";
    shots = []; pics(t).then(function (l) { if (cur !== t || !$("jxShots")) return; shots = l; $("jxShots").innerHTML = l.map(function (u, k) { return '<button type="button" data-zoom="' + k + '" aria-label="Open screenshot ' + (k + 1) + ' full size"><img src="' + esc(u) + '" alt="Chart screenshot ' + (k + 1) + '"></button>'; }).join(""); all("img", $("jxShots")).forEach(function (im) { im.onerror = function () { im.parentNode.remove(); }; }); });
  }
  // Editing from here uses the same editor as the Log tab, inside this pop-up
  function startEdit(id) { var t = tradeBy(id); if (!t) return; shut(true); $("jxTradeB").innerHTML = '<div class="jx-dh"><h2>Edit trade</h2><p>' + nice(t.date) + '</p></div><div class="slot"></div>'; open(id, $("jxTradeB").querySelector(".slot")); $("jxTrade").scrollTop = 0; }
  function endEdit() { var id = editId; shut(true); curList = curList.map(function (t) { return tradeBy(t.id) || t; }); render(); paintTrade(id); $("jxTrade").scrollTop = 0; }
  $("jxTrade").addEventListener("close", function () { if (editId && $("jxTrade").contains($("jxEd"))) { shut(true); render(); } });
  $("jxTrade").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || !cur || $("jxEd").contains(b)) return; if (b.dataset.go) { paintTrade(curList[curList.indexOf(cur) + +b.dataset.go].id); $("jxTrade").scrollTop = 0; } if (b.dataset.zoom) zoom(shots, +b.dataset.zoom);
    var a = b.dataset.act, id = cur.id; if (!a) return; if (a === "edit") { startEdit(id); return; } $("jxTrade").close();  if (a === "del") remove([id]); if (a === "share" && window.BXCard) BXCard.trade(cur, IMG);
  });
  $("jxTrade").addEventListener("keydown", function (e) { if (editId) return; var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, x = d && curList[curList.indexOf(cur) + d]; if (x) paintTrade(x.id); });
  var zl = [], zi = 0;
  function zoom(l, i) { zl = l; zi = i; pz(); $("jxZoom").showModal(); }
  function pz() { $("jxZoomI").src = zl[zi]; all("#jxZoom [data-z]").forEach(function (b) { b.hidden = zl.length < 2; }); }
  $("jxZoom").addEventListener("click", function (e) { var b = e.target.closest("[data-z]"); if (b) { zi = (zi + +b.dataset.z + zl.length) % zl.length; pz(); } else $("jxZoom").close(); });
  $("jxZoom").addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { zi = (zi + d + zl.length) % zl.length; pz(); } });

  // ======================= TESTS =======================
  var testId = null;
  function spark(s) { if (s.n < 2) return ""; var hi = Math.max.apply(null, s.eq), lo = Math.min.apply(null, s.eq), x = function (i) { return 2 + 296 * i / (s.eq.length - 1); }, y = function (v) { return 4 + 62 * (hi - v) / (hi - lo || 1); }; return '<svg viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true"><path class="z" d="M0 ' + y(0) + 'H300"/><path class="line ' + cls(s.total) + '" d="' + path(s.eq, x, y) + '"/></svg>'; }
  // Side by side, best average first, so a strategy you rarely trade is judged fairly
  function rank(l) {
    var r = l.map(function (x) { var a = J.order(T().filter(function (t) { return t.test === x.id && t.mode !== "missed"; })); return { x: x, s: J.stats(a), o: J.score(a) }; }).filter(function (q) { return q.s.n; }).sort(function (a, b) { return b.s.avg - a.s.avg; }); if (r.length < 2) return "";
    return '<section class="jx-card jx-rank"><h2>Side by side</h2><p class="jx-sub">Best average trade first.</p><div class="jx-scroll"><table class="jx-t"><thead><tr><th>Strategy</th><th class="r">Average</th><th class="r">Win rate</th><th class="r">Trades</th><th class="r">Profit factor</th><th class="r">Biggest drop</th><th class="r">Score</th></tr></thead><tbody>' + r.map(function (q) { var s = q.s; return "<tr" + (s.n < 30 ? ' class="few"' : "") + '><th scope="row"><button type="button" data-dash="' + esc(q.x.id) + '">' + esc(q.x.name) + '</button></th><td class="r ' + cls(s.avg) + '">' + val(s.avg) + '</td><td class="r">' + pc(s.wr) + '</td><td class="r">' + s.n + '</td><td class="r">' + (s.pf === null ? "–" : s.pf.toFixed(2)) + '</td><td class="r">' + val(-s.dd) + '</td><td class="r"><b>' + (q.o ? q.o.v : "–") + "</b></td></tr>"; }).join("") + "</tbody></table></div>" + (r.some(function (q) { return q.s.n < 30; }) ? '<p class="jx-hint">Faded ones have fewer than 30 trades, so it\'s too early to compare them.</p>' : "") + "</section>";
  }
  function testView() {
    var l = TS(), h = $("jxTests"); $("jxMoveSel").innerHTML = '<option value="">Move to a strategy</option>' + tests.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name) + "</option>"; }).join(""); $("jxMoveSel").hidden = !tests.length;
    if (!l.length) { h.innerHTML = '<div class="jx-empty"><h2>Name your first strategy</h2><p>Give it a name, like "NY open sweep", and log trades under it. Around 100 trades in, you\'ll know if it works.</p><p><button type="button" class="jx-btn go" data-newtest>New strategy</button> <button type="button" class="jx-btn" data-demo>See it with example trades</button></p></div>'; return; }
    h.innerHTML = '<p class="jx-bar1"><span>Aim for 100 trades on each one before you trust it.</span>' + (demo ? "" : '<button type="button" class="jx-btn go" data-newtest>New strategy</button>') + '</p>' + rank(l) + '<div class="jx-tests">' + l.map(function (x) {
      var s = J.stats(J.order(T().filter(function (t) { return t.test === x.id && t.mode !== "missed"; }))), v = J.verdict(s), g = x.goal || 100, ln = J.link(x.link);
      return '<article class="jx-card"><h2>' + esc(x.name) + '</h2><p class="jx-sub">' + esc([x.inst, x.tf].filter(Boolean).join(", ") || "Any market") + '</p><p class="jx-prog"><i style="width:' + Math.min(100, s.n / g * 100) + '%"></i></p><p class="jx-pl"><b>' + s.n + "</b> of " + g + " trades" + (s.n ? '<span class="tag ' + v.k + '">' + v.h + "</span>" : "") + "</p>" + (s.n ? spark(s) + '<dl class="jx-kpi four">' + tile("Win rate", pc(s.wr)) + tile("Average", val(s.avg), "", cls(s.avg)) + tile("Total", val(s.total), "", cls(s.total)) + tile("Biggest drop", val(-s.dd)) + "</dl>" : "") + (x.rules ? '<details class="jx-rules"><summary>The rules</summary><ul>' + rulesOf(x).map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul></details>" : "") +
        '<div class="jx-ta">' + (demo ? "" : '<button type="button" class="jx-btn go" data-logto="' + esc(x.id) + '">Log a trade</button>') + (ln ? '<a class="jx-btn" href="' + esc(ln) + '" target="_blank" rel="noopener noreferrer">' + (J.isFxr(ln) ? "Open in FX Replay" : "Open session") + " ↗</a>" : "") + (s.n ? '<button type="button" class="jx-btn" data-dash="' + esc(x.id) + '">Dashboard</button>' : "") + (demo ? "" : '<button type="button" class="jx-link" data-edittest="' + esc(x.id) + '">Edit or delete</button>') + "</div></article>";
    }).join("") + "</div>";
  }
  function openTest(id) { testId = id || null; var x = testOf(id) || {}; $("tTitle").textContent = id ? "Edit strategy" : "New strategy"; $("tName").value = x.name || ""; $("tInst").value = x.inst || ""; $("tTf").innerHTML = '<option value="">Any</option>' + TFS.map(function (t) { return "<option>" + t + "</option>"; }).join(""); $("tTf").value = x.tf || ""; $("tGoal").value = x.goal || 100; $("tLink").value = x.link || ""; $("tRules").value = x.rules || ""; $("tDel").hidden = !id; $("tMsg").textContent = ""; $("jxTestD").showModal(); }
  $("tForm").addEventListener("submit", function (e) {
    e.preventDefault(); var nm = $("tName").value.trim(), lk = $("tLink").value.trim(); if (!nm) { $("tMsg").textContent = "Give your strategy a name."; return; } if (lk && !J.link(lk)) { $("tMsg").textContent = "That doesn't look like a link."; return; }
    var x = tests.filter(function (y) { return y.id === testId; })[0], isNew = !x; if (isNew) { x = { id: newId(), made: iso(new Date()) }; tests.push(x); }
    if (!isNew && x.name !== nm) { trades.forEach(function (t) { if (t.test === x.id) t.setup = nm; }); save(); }   // a rename carries over to its trades
    x.name = nm; x.inst = $("tInst").value.trim(); x.tf = $("tTf").value; x.goal = Math.max(10, Math.min(5000, parseInt($("tGoal").value, 10) || 100)); x.link = J.link(lk); x.rules = $("tRules").value.trim(); write(TKEY, tests); $("jxTestD").close(); if (isNew) choose(x.id); testSelect(); render(); if (tab === "log" && editId) { showRules(tradeBy(editId)); paintEd(); say(); }
  });
  $("tDel").onclick = function () { var id = testId, x = testOf(id), k = trades.filter(function (t) { return t.test === id; }); if (!x) return; shut(true); var was = tests.slice(); tests = tests.filter(function (y) { return y !== x; }); var names = k.map(function (t) { return t.setup; }); k.forEach(function (t) { t.test = t.setup = ""; }); write(TKEY, tests); save(); if (flt.test === id) flt.test = ""; testSelect(); $("jxTestD").close(); render(); toast("Strategy deleted. Its " + many(k.length, "trade") + (k.length === 1 ? " is" : " are") + " still in your journal.", function () { shut(true); tests = was; k.forEach(function (t, i) { t.test = id; t.setup = names[i]; }); write(TKEY, tests); save(); testSelect(); render(); }); };

  // ======================= SETTINGS, BACKUP =======================
  function lines(id) { return $(id).value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function openSet() { zoneSel("sZone"); $("sRisk").value = cfg.risk || ""; $("sInst").value = cfg.instruments.join("\n"); $("sSteps").value = cfg.steps.join("\n"); $("sTags").value = cfg.tags.join("\n"); $("sMist").value = cfg.mist.join("\n"); $("sQ").value = cfg.question; $("jxSet").showModal(); }
  $("sForm").addEventListener("submit", function (e) { e.preventDefault(); cfg.tz = $("sZone").value; var r = parseFloat($("sRisk").value.replace(/[$,£\s]/g, "")); if (r > 0) cfg.risk = r; else { delete cfg.risk; unit = "R"; } cfg.instruments = lines("sInst"); if (!cfg.instruments.length) cfg.instruments = BASE.instruments.slice(); cfg.steps = lines("sSteps"); cfg.tags = lines("sTags"); cfg.mist = lines("sMist"); cfg.question = $("sQ").value.trim() || BASE.question; saveCfg(); $("jxSet").close(); if (editId) paintEd(); lists(); render(); toast("Settings saved."); });
  $("jxUnit").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.v === "$" && !(cfg.risk > 0)) { toast("Set what 1R is worth to you first."); openSet(); $("sRisk").focus(); return; } unit = b.dataset.v; render(); };
  function download(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function toData(b) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { ok(null); }; r.readAsDataURL(b); }); }
  $("xJson").onclick = function () { var ids = whyPics(tests.concat(dia));  trades.forEach(function (t) { ids = ids.concat(t.imgs || []); }); Promise.all(ids.map(function (i) { return IMG.get(i).then(function (b) { return b ? toData(b) : null; }, function () { return null; }); })).then(function (d) { var im = {}; ids.forEach(function (i, k) { if (d[k]) im[i] = d[k]; }); download("bxtrades-journal-backup-" + iso(new Date()) + ".json", JSON.stringify({ app: "bxtrades-journal", version: 3, trades: trades, tests: tests, settings: cfg, images: im }), "application/json"); }); };
  $("xCsv").onclick = function () {
    var H = [["date", "date"], ["time", "time"], ["time_zone", "tz"], ["session", J.sessOf], ["market", "inst"], ["direction", "dir"], ["type", "mode"], ["strategy", function (t) { var x = tests.filter(function (y) { return y.id === t.test; })[0]; return x ? x.name : ""; }], ["timeframe", "tf"], ["result_R", "r"], ["entry", "entry"], ["stop", "stop"], ["target", "target"], ["exit_price", "exitp"], ["planned_R", "rr"], ["best_R", "mfe"], ["worst_R", "mae"], ["minutes", "dur"], ["condition", "cond"], ["confluences", function (t) { return (t.tags || []).join("; "); }], ["mistakes", function (t) { return (t.mist || []).join("; "); }], ["grade", "grade"], ["feeling", "emo"], ["exit", "exit"], ["followed_plan", "aligned"], ["risk_vs_plan", "riskp"], ["steps_ticked", function (t) { return (t.steps || []).filter(Boolean).length; }], ["steps_total", function (t) { return (t.steps || []).length; }], ["lesson", "lesson"], ["notes", "notes"], ["fx_replay_link", "fxr"], ["chart_link", "link"], ["screenshots", function (t) { return (t.imgs || []).length; }]];
    var q = function (v) { var s = typeof v === "string" && /^[=+@-]/.test(v) ? "'" + v : String(v == null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };   // a leading = or + would run as a formula in Excel
    download("bxtrades-journal-" + iso(new Date()) + ".csv", "\ufeff" + [H.map(function (h) { return h[0]; }).join(",")].concat(J.order(trades).map(function (t) { return H.map(function (h) { return q(typeof h[1] === "function" ? h[1](t) : t[h[1]]); }).join(","); })).join("\n"), "text/csv");
  };
  $("xIn").onclick = function () { $("xFile").click(); };
  $("xFile").onchange = function () {
    var f = this.files[0]; this.value = ""; if (!f) return; f.text().then(function (txt) {
      var raw = JSON.parse(txt), d = Array.isArray(raw) ? raw : raw.trades; if (!Array.isArray(d)) throw 0; if (demo) endDemo(); var have = {}, add = [], im = raw.images || {}; trades.forEach(function (t) { have[t.id] = 1; });
      d.forEach(function (t) { if (t && t.id && J.num(t.r) && /^\d{4}-\d\d-\d\d$/.test(t.date) && !have[t.id]) { trades.push(t); add.push(t); } }); (Array.isArray(raw.tests) ? raw.tests : []).forEach(function (x) { if (!x || !x.id || !x.name) return; var y = testOf(x.id); if (!y) { tests.push(x); return; }
        });
      var rd = raw.settings && raw.settings.days; write(TKEY, tests); adopt(); save(); pull(rd ? [rd] : raw.tests || []); var jobs = []; add.concat({ imgs: whyPics((raw.tests || []).concat(rd || [])) }).forEach(function (t) { (t.imgs || []).forEach(function (i) { if (/^data:image\//.test(im[i])) jobs.push(fetch(im[i]).then(function (r) { return r.blob(); }).then(function (b) { return IMG.put(i, b); })); }); });
      return Promise.all(jobs).catch(function () {}).then(function () { testSelect(); lists(); render(); toast(many(add.length, "trade") + " restored."); });
    }).catch(function () { toast("That isn't a BXTrades journal backup. Choose the .json file you downloaded."); });
  };
  $("jxWeek").onclick = function () { var l = real(picked()); if (window.BXCard && l.length) BXCard.week(l); };

  // ======================= EXAMPLE TRADES (never saved) =======================
  function demoPic(id) {   // a small made-up chart, so the gallery has something in it
    var p = id.split(":"), rnd = J.rng(+p[1]), win = p[2] === "w", up = (p[3] === "L") === win, c = [], v = 0, i; for (i = 0; i < 34; i++) { var o = v; v += (rnd() - .5) * 9 + (i > 15 ? (up ? 2.6 : -2.6) : 0); c.push([o, v, Math.max(o, v) + rnd() * 4, Math.min(o, v) - rnd() * 4]); }
    var hi = Math.max.apply(null, c.map(function (x) { return x[2]; })), lo = Math.min.apply(null, c.map(function (x) { return x[3]; })), y = function (z) { return (20 + 260 * (hi - z) / (hi - lo)).toFixed(1); }, e = c[16][0], s = p[3] === "L" ? 14 : -14;
    return "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 300" width="1120" height="600"><rect width="560" height="300" fill="#fbfbf8"/><rect x="262" y="' + Math.min(y(e), y(e + s * 2)) + '" width="290" height="' + Math.abs(y(e) - y(e + s * 2)) + '" fill="#17694a" opacity=".12"/><rect x="262" y="' + Math.min(y(e), y(e - s)) + '" width="290" height="' + Math.abs(y(e) - y(e - s)) + '" fill="#a8362a" opacity=".12"/>' + c.map(function (k, j) { var x = 14 + j * 16, g = k[1] >= k[0] ? "#17694a" : "#a8362a"; return '<path d="M' + x + " " + y(k[2]) + "V" + y(k[3]) + '" stroke="' + g + '" stroke-width="1.5"/><rect x="' + (x - 5) + '" y="' + Math.min(y(k[0]), y(k[1])) + '" width="10" height="' + Math.max(1.5, Math.abs(y(k[0]) - y(k[1]))) + '" fill="' + g + '"/>'; }).join("") + '<text x="14" y="24" font-family="sans-serif" font-size="13" fill="#6a645a">Example chart</text></svg>');
  }
  function startDemo() {
    finish(); var rnd = J.rng(41), pick = function (a) { return a[Math.floor(rnd() * a.length)]; }, d = new Date(2026, 5, 1), i = 0; demo = []; chosen = {};
    demoTests = [{ id: "d1", name: "NY open sweep", inst: "NQ", tf: "5m", goal: 100, link: "https://app.fxreplay.com/", rules: "Opening 15 minute range is marked\nPrice sweeps one side of it\nCandle closes back inside\nStop goes past the sweep" }, { id: "d2", name: "London breakout", inst: "GBP/USD", tf: "15m", goal: 100, link: "", rules: "Asia range is marked\n15 minute close outside it\nStop at the middle of the range" }];
    while (i < 132) {
      if (d.getDay() % 6) for (var k = Math.floor(rnd() * 3); k-- && i < 132; i++) {
        var a = rnd() < .62, mis = rnd() < .22, p = (a ? .47 : .31) - (mis ? .3 : 0) + (a && d.getDay() === 2 ? .1 : 0) - (d.getDay() === 5 ? .1 : 0), w = rnd() < p, be = !w && rnd() < .1, r = w ? pick([2, 2, 2, 1.5, 3, 2.4]) : be ? 0 : mis && rnd() < .3 ? -1.4 : -1, m = Math.floor(rnd() * 60), late = a && rnd() < .3, dir = rnd() < .55 ? "Long" : "Short";
        demo.push({ id: "demo" + i, test: a ? "d1" : "d2", date: iso(d), time: a ? J.two(late ? 13 : 9 + (m < 32 ? 1 : 0)) + ":" + J.two(m) : J.two(3 + Math.floor(rnd() * 4)) + ":" + J.two(m), tz: "America/New_York", inst: a ? "NQ" : "GBP/USD", tf: a ? "5m" : "15m", dir: dir, mode: "backtest", setup: a ? "NY open sweep" : "London breakout", r: r, rr: 2, mfe: Math.round((w ? r + rnd() * 1.8 : rnd() * 1.7) * 10) / 10, mae: Math.round((w ? rnd() * rnd() * .95 : 1) * 100) / 100, dur: Math.round(8 + rnd() * 70), cond: pick(["Trending", "Trending", "Ranging", "Choppy"]), steps: a ? [true, !mis || rnd() < .5, !mis, true] : [true, !mis, true], stepNames: rulesOf(demoTests[a ? 0 : 1]), tags: ["Liquidity sweep", "Fair value gap", "Order block", "Volume"].filter(function () { return rnd() < .4; }), mist: mis ? [pick(["Entered early", "Chased it", "No confirmation"])] : [], grade: mis ? "C" : rnd() < .5 ? "A" : "B", emo: mis ? pick(["FOMO", "Rushed"]) : pick(["Calm", "Patient", "Confident"]), aligned: mis ? "no" : "yes", exit: w ? "Target hit" : be ? "Moved to breakeven" : "Stop hit", lesson: mis ? "Wait for the candle to close." : "", imgs: rnd() < .4 ? ["demo:" + (i + 3) + ":" + (r > 0 ? "w" : "l") + ":" + dir.charAt(0)] : [] });
      }
      d.setDate(d.getDate() + 1);
    }
    demo.slice(20, 26).forEach(function (t, k) { var y = {}; Object.keys(t).forEach(function (q) { y[q] = t[q]; }); y.id = "demom" + k; y.mode = "missed"; y.r = [2, -1, 2, 2, -1, 3][k]; y.imgs = []; y.mist = []; demo.push(y); });
    Object.keys(flt).forEach(function (k) { flt[k] = ""; }); drill = null; calM = null; calendar.moved = false; part = "over"; showTab("stats");
  }
  function endDemo() { demo = demoTests = null; Object.keys(flt).forEach(function (k) { flt[k] = ""; }); drill = null; calM = null; calendar.moved = false; }
  $("jxDemoX").onclick = function () { endDemo(); showTab("log"); };

  // ======================= TABS =======================
  var TABS = ["log", "stats", "trades", "strategies"], OLD = { "add-trade": "log", "trade-log": "trades", tests: "strategies" }, tab = "log";
  function render() {
    $("logCnt").textContent = trades.length ? "(" + trades.length + ")" : ""; $("jxDemo").hidden = !demo;  press($("jxUnit"), unit); var data = tab === "stats" || tab === "trades"; $("jxCtl").hidden = !data || !T().length; if (data) filterBar();
    if (tab === "stats") dash(); if (tab === "trades") { testView(); log(); } if (tab === "strategies") testView(); if (tab === "log") { testSelect(); days(); live(); } $("jxShareRow").hidden = tab !== "stats" || !trades.length || !!demo; if (tab === "trades" && demo) $("jxSel").hidden = true;
  }
  function showTab(id, quiet) {
    id = OLD[id] || id; if (editId && !$("jxTrade").open) shut(true); if (TABS.indexOf(id) < 0) id = "log"; tab = id; TABS.forEach(function (t) { $("p-" + t).hidden = t !== id; }); all(".jump a").forEach(function (a) { a.setAttribute("aria-current", String(a.dataset.tab === id)); });
    try { history.replaceState(null, "", id === "log" ? location.pathname + location.search : "#" + id); } catch (e) {} render();
    if (!quiet) { var j = document.querySelector(".jump"), top = j.getBoundingClientRect().bottom + scrollY - ((document.querySelector(".topbar") || {}).offsetHeight || 0) - j.offsetHeight; if (scrollY > top) scrollTo({ top: Math.max(0, top) }); }
  }
  window.showTab = showTab;
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-tab],[data-demo],[data-newtest],[data-edittest],[data-logto],[data-dash],[data-settings]"); if (!a || !a.closest("main")) return; var d = a.dataset; e.preventDefault();
    if (d.tab) { if (d.tab !== "trades") drill = null; showTab(d.tab); } else if (d.demo != null) startDemo(); else if (d.newtest != null) openTest(); else if (d.edittest) openTest(d.edittest); else if (d.settings != null) openSet(); else if (d.logto) { pickStrat(d.logto); showTab("log"); } else if (d.dash) { flt.test = d.dash; drill = null; showTab("stats"); }
  });
  addEventListener("hashchange", function () { showTab(location.hash.slice(1), true); });
  var rz = null, rw = innerWidth; addEventListener("resize", function () { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rz); rz = setTimeout(function () { if (tab === "stats") dash(); }, 200); });

  // Used by import.js
  window.BXJournal = { all: function () { return trades; }, add: function (l) { if (demo) endDemo(); trades = trades.concat(l); adopt(); save(); lists(); render(); }, remove: function (ids) { trades = trades.filter(function (t) { return ids.indexOf(t.id) < 0; }); save(); render(); } };
  lists(); curS = (read(LKEY, null) || {}).test || ""; testSelect(); showWaiting(); showTab(location.hash.slice(1), true);
  setTimeout(function () { IMG.keys().then(function (ks) { var u = {}; Object.keys(drafts).forEach(function (k) { (drafts[k].imgs || []).forEach(function (i) { u[i] = 1; }); }); whyPics((read(TKEY, []) || []).concat(tests, dia, (read(SKEY, null) || {}).days || [])).forEach(function (i) { u[i] = 1; }); if (draft) draft.imgs.forEach(function (i) { u[i] = 1; }); (read(KEY, []) || []).concat(trades).forEach(function (t) { (t.imgs || []).forEach(function (i) { u[i] = 1; }); }); var x = (ks || []).filter(function (k) { return !u[k]; }); if (x.length && !undo) IMG.del(x); }).catch(function () {}); }, 1500);
  addEventListener("load", function () {
    if (window.BXShare) BXShare.mount({ name: "journal", after: $("jxShareAt"), label: "Share my stats", text: function () { var l = real(picked()); if (!l.length || demo) return null; var s = J.stats(l); return "📓 My backtesting journal\n" + many(s.n, "trade") + " · " + pc(s.wr) + " wins · " + R(s.total) + "\nLast " + Math.min(10, s.n) + ": " + BXShare.dots(l.slice(-10).map(function (t) { return t.r; })) + "\nAverage " + R(s.avg) + " a trade · biggest drop " + R(s.dd, true) + "\nJournal yours free 👉 bxtrades.com/journal"; } });
  });
})();
