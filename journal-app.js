// Backtesting journal: the page. The maths is in journal-calc.js, the look in journal.css.
// Saved on this device: trades (bxt-journal-v1), tests (bxt-journal-tests-v1), settings (bxt-journal-settings-v1). Pictures are in IndexedDB.
// Older trades keep working: every field added later is optional.
(function () {
  "use strict";
  var J = window.BXJ, KEY = "bxt-journal-v1", SKEY = "bxt-journal-settings-v1", LKEY = "bxt-journal-last-v1", WKEY = "bxt-journal-planned-v1", TKEY = "bxt-journal-tests-v1";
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
    tags: ["Liquidity sweep", "Fair value gap", "Order block", "Break of structure", "Support / resistance", "Trendline", "VWAP", "Volume"],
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

  // ======================= LOG A TRADE =======================
  var backTo = "", F = {}, pending = [], dropped = [], editId = null, fromWait = null, saving = false, before = null;
  var CONDS = ["Trending", "Ranging", "Choppy", "News"], TFS = ["1m", "2m", "3m", "5m", "15m", "30m", "1h", "4h", "1D"], EMOS = ["Calm", "Confident", "Patient", "Rushed", "Anxious", "FOMO", "Revenge", "Bored"];
  function blank() { return { test: "", dir: "Long", sess: "", autoSess: true, tf: "", cond: "", tags: [], mist: [], grade: "", emo: "", aligned: "", riskp: "", rr: null }; }
  function btns(id, list, names) { $(id).innerHTML = list.map(function (x, i) { return '<button type="button" data-v="' + esc(x) + '" aria-pressed="false">' + esc(names ? names[i] : x) + "</button>"; }).join(""); }
  btns("fTf", TFS); btns("fCond", CONDS); btns("fEmo", EMOS); btns("fSess", J.SESSIONS);
  function tagBtns(k) {
    var id = k === "tags" ? "fTags" : "fMist", list = cfg[k].concat(F[k].filter(function (x) { return cfg[k].indexOf(x) < 0; }));
    btns(id, list); $(id).insertAdjacentHTML("beforeend", '<button type="button" class="jx-add" data-new="' + k + '">+ Add your own</button>'); press($(id), F[k]);
  }
  function lists() {
    var m = {}; cfg.instruments.forEach(function (x) { m[x] = 1; }); trades.forEach(function (t) { if (t.inst) m[t.inst] = 1; });
    var o = function (g) { return Object.keys(g).map(function (x) { return '<option value="' + esc(x) + '">'; }).join(""); }; $("dlInst").innerHTML = o(m);
  }
  // Strategy buttons: the ones used most recently first, the rest behind "All"
  var allStrat = false;
  function testSelect() {
    if (F.test && !tests.some(function (x) { return x.id === F.test; })) F.test = "";
    var seen = {}, i; for (i = trades.length - 1; i >= 0; i--) if (trades[i].test && !seen[trades[i].test]) seen[trades[i].test] = trades.length - i;
    var l = tests.slice().sort(function (a, b) { return (seen[a.id] || 0) - (seen[b.id] || 0); }), max = 6, cut = !allStrat && l.length > max + 1, show = cut ? l.slice(0, max) : l;
    if (cut && F.test && !show.some(function (x) { return x.id === F.test; })) show.push(testOf(F.test));
    $("fStrat").innerHTML = show.map(function (x) { return '<button type="button" data-s="' + esc(x.id) + '" aria-pressed="' + (x.id === F.test) + '">' + esc(x.name) + "</button>"; }).join("") + (cut ? '<button type="button" class="jx-add" data-allstrat>All ' + l.length + "</button>" : "") + (tests.length ? '<button type="button" class="jx-add" data-newstrat>+ New strategy</button>' : "");
    if (!tests.length) $("fNewBox").hidden = false; stratLine();
  }
  function stratLine() {
    var x = tests.filter(function (y) { return y.id === F.test; })[0], p = $("fStratLine"); p.hidden = !x; if (!x) return; var s = J.stats(trades.filter(function (t) { return t.test === x.id && t.mode !== "missed"; })), l = J.link(x.link);
    p.innerHTML = "<span>" + (s.n ? many(s.n, "trade") + " so far, " + pc(s.wr) + " won" : "No trades yet") + "</span>" + (l ? '<a class="jx-link" id="fTestLink" href="' + esc(l) + '" target="_blank" rel="noopener noreferrer">' + (J.isFxr(l) ? "Open in FX Replay" : "Open session") + " ↗</a>" : "") + '<button type="button" class="jx-link" data-edittest="' + esc(x.id) + '">' + (x.rules || l ? "Edit" : "Add rules or an FX Replay link") + "</button>";
  }
  function addStrat() {
    var nm = $("fNew").value.trim(); if (!nm) { $("fNew").focus(); return null; }
    var x = tests.filter(function (y) { return y.name.toLowerCase() === nm.toLowerCase(); })[0]; if (!x) { x = { id: "s-" + encodeURIComponent(nm.toLowerCase()), name: nm, made: iso(new Date()) }; if (tests.some(function (y) { return y.id === x.id; })) x.id = newId(); tests.push(x); write(TKEY, tests); }
    $("fNew").value = ""; $("fNewBox").hidden = true; pickStrat(x.id); return x;
  }
  function rulesOf(x) { return x && x.rules ? String(x.rules).split("\n").map(function (l) { return l.trim().slice(0, 100); }).filter(Boolean).slice(0, 12) : []; }
  // The strategy's own rules sit under its name. Without any, the general checklist from Settings waits in More detail.
  function showRules() { var l = rulesOf(testOf(F.test)), own = l.length > 0; checklist(own ? l : cfg.steps); placeRules(own); }
  function placeRules(own) { var b = $("fRules"); b.hidden = false; b.firstChild.firstChild.textContent = own ? "Which of your rules did it meet? " : "Checklist "; if (own) $("fStratLine").after(b); else $("fRulesB").appendChild(b); }
  function stepNames() { return all("#fSteps label span").map(function (x) { return x.textContent; }); }
  function pickStrat(id) { F.test = id; var x = testOf(id); if (x && !editId) { if (x.inst) $("fInst").value = x.inst; if (x.tf) F.tf = x.tf; press($("fTf"), F.tf); } if (!editId) showRules(); testSelect(); fxrState(); live(); if (how === "days") dayOpen(); }
  function checklist(names, on) {
    $("fSteps").innerHTML = names.length ? names.map(function (s, i) { return '<label><input type="checkbox"' + (on && on[i] ? " checked" : "") + "><span>" + esc(s) + "</span></label>"; }).join("") : '<p class="jx-hint">No checklist yet. Add your steps in Settings.</p>';
  }
  function parseR(v) { v = String(v).trim().replace("−", "-").replace(",", ".").replace(/r$/i, "").replace(/^\+/, ""); return v === "" || !isFinite(+v) ? null : +v; }
  function n(id) { var v = String($(id).value).trim().replace(",", "."); return v === "" || !isFinite(+v) ? null : +v; }
  function showR() {
    var v = parseR($("fR").value); all("#fChips button").forEach(function (b) { b.setAttribute("aria-pressed", String(v !== null && +b.dataset.r === v)); });
    $("fSave").textContent = editId ? "Update trade" : v === null ? "Save trade" : "Save " + R(v) + " " + F.dir.toLowerCase();
  }
  // Fill in R from the prices, if there are enough of them
  function fromPrices() {
    var en = n("fEntry"), st = n("fStop"), tg = n("fTarget"), ex = n("fExitP"), out = $("fOut"), bits = []; F.rr = null; out.className = "jx-out";
    if (en === null || st === null) { out.textContent = ""; return; }
    if (J.risk(F.dir, en, st) === null) { out.className = "jx-out dn"; out.textContent = "For a " + F.dir.toLowerCase() + ", your stop should be " + (F.dir === "Long" ? "below" : "above") + " your entry."; return; }
    if (tg !== null) { F.rr = J.rFrom(F.dir, en, st, tg); if (F.rr > 0) bits.push("Your target was " + R(F.rr, true) + "."); else { F.rr = null; bits.push("Your target is on the wrong side of your entry."); } }
    if (ex !== null) { var r = J.rFrom(F.dir, en, st, ex); $("fR").value = r; bits.push("You made " + R(r) + ". It's filled in above."); showR(); }
    out.textContent = bits.join(" ");
  }
  function autoSess() {
    if (F.autoSess) F.sess = J.sessionAt($("fDate").value, $("fTime").value, cfg.tz);
    press($("fSess"), F.sess); $("fSessNote").innerHTML = "Times are in " + esc(zoneName(cfg.tz)) + '. <button type="button" class="jx-link" data-settings>Change</button>';
  }
  var ZONES = [["America/New_York", "New York time"], ["Europe/London", "UK time"], ["UTC", "UTC"]];
  function zoneName(z) { var f = ZONES.filter(function (x) { return x[0] === z; })[0]; return f ? f[1] : z.split("/").pop().replace(/_/g, " ") + " time"; }
  function zoneSel(id) { var l = ZONES.slice(); [J.here(), cfg.tz].forEach(function (z) { if (!l.some(function (x) { return x[0] === z; })) l.push([z, zoneName(z)]); }); $(id).innerHTML = l.map(function (x) { return '<option value="' + x[0] + '">' + esc(x[1]) + "</option>"; }).join(""); $(id).value = cfg.tz; }
  function linkNote(v) { v = v.trim(); return !v ? "" : !J.link(v) ? "That doesn't look like a link." : J.isFxr(v) ? "FX Replay link. You'll get a button that opens it." : J.picture(v) ? "Nice, that picture will show with your trade." : "Link saved with this trade."; }
  function fxrState() {
    var t = tests.filter(function (x) { return x.id === F.test; })[0], l = t && J.link(t.link), v = $("fFxr").value;
    $("fFxrOk").textContent = linkNote(v) || (l ? "Leave it empty to use the one saved on " + t.name + "." : ""); $("fPicOk").textContent = linkNote($("fLink").value);
    var two = !!$("fLink").value || fxrState.two; $("fLinkBox").hidden = !two; $("fLinkMore").hidden = two || !v.trim();
  }
  $("fLinkMore").onclick = function () { fxrState.two = true; fxrState(); $("fLink").focus(); };
  function counts() {
    var k = [n("fMfe"), n("fMae"), n("fDur")].filter(function (x) { return x !== null; }).length + (F.cond ? 1 : 0) + (F.tf ? 1 : 0) + F.tags.length + (all("#fSteps input:checked").length ? 1 : 0) + F.mist.length + [F.grade, F.emo, F.aligned, F.riskp, $("fExit").value, $("fLesson").value.trim(), $("fNotes").value.trim()].filter(Boolean).length;
    var m = $("fMode"); $("cMore").textContent = m.options[m.selectedIndex].text + (k ? ", " + k + " filled in" : "");
  }
  function paintForm() {
    press($("fDir"), F.dir); press($("fTf"), F.tf); press($("fCond"), F.cond); press($("fEmo"), F.emo); press($("fGrade"), F.grade || "x"); press($("fPlan"), F.aligned || "x"); press($("fRisk"), F.riskp || "x");
    tagBtns("tags"); tagBtns("mist"); testSelect(); showR(); autoSess(); fxrState(); counts(); $("fUsdBox").hidden = /backtest|missed/.test($("fMode").value) || !!editId; $("fQ").textContent = cfg.question;
  }
  var TEXT = ["fR", "fEntry", "fStop", "fTarget", "fExitP", "fTime", "fMfe", "fMae", "fDur", "fLesson", "fNotes", "fFxr", "fLink", "fUsd"];
  function clearForm(keep) {
    var old = F; F = blank(); if (keep) { F.dir = old.dir; F.tf = old.tf; F.test = old.test; if ($("fMode").value === "missed") $("fMode").value = "backtest"; } fxrState.two = false;
    TEXT.forEach(function (x) { $(x).value = ""; }); $("fExit").value = ""; $("fOut").textContent = ""; editId = null; $("jxEditing").hidden = true;
    pending.forEach(function (p) { if (!p.old) URL.revokeObjectURL(p.url); }); pending = []; dropped = []; thumbs(); showRules(); paintForm();
  }
  function sticky(l) {   // start from what was used last, so a run of trades is quick to log
    $("fDate").value = l && l.mode !== "live" && l.mode !== "paper" && l.date || iso(new Date()); $("fMode").value = l && l.mode || "backtest"; $("fInst").value = l && l.inst || cfg.instruments[0] || "";
    F.test = l && l.test && tests.some(function (x) { return x.id === l.test; }) ? l.test : ""; F.dir = l && l.dir === "Short" ? "Short" : "Long"; F.tf = l && l.tf || "";
  }
  $("jxForm").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var box = b.parentNode, v = b.dataset.v;
    if (b.dataset.s) { $("fNewBox").hidden = true; pickStrat(F.test === b.dataset.s ? "" : b.dataset.s); var again = all("#fStrat [data-s]").filter(function (x) { return x.dataset.s === b.dataset.s; })[0]; if (again) again.focus({ preventScroll: true }); return; }
    if (b.dataset.allstrat != null) { allStrat = true; testSelect(); return; }
    if (b.dataset.newstrat != null) { $("fNewBox").hidden = false; $("fNew").focus(); return; }
    if (b.id === "fNewGo") { addStrat(); return; }
    if (b.dataset.new) {
      var k = b.dataset.new, inp = document.createElement("input"); inp.type = "text"; inp.maxLength = 30; inp.className = "jx-newtag"; inp.placeholder = "Type it, press Enter"; inp.setAttribute("aria-label", "New " + (k === "tags" ? "reason" : "mistake")); b.replaceWith(inp); inp.focus();
      var done = false, add = function () { if (done) return; done = true; var x = inp.value.trim(); if (x) { if (cfg[k].indexOf(x) < 0) { cfg[k].push(x); saveCfg(); } if (F[k].indexOf(x) < 0) F[k].push(x); } tagBtns(k); counts(); };
      inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); add(); } }); inp.addEventListener("blur", add); return;
    }
    if (b.dataset.r != null) { $("fR").value = b.dataset.r; showR(); return; }
    if (v == null) return;
    if (box.id === "fDir") { F.dir = v; press(box, v); showR(); fromPrices(); return; }
    if (box.id === "fSess") { F.autoSess = false; F.sess = F.sess === v ? "" : v; if (!F.sess) F.autoSess = true; press(box, F.sess); return; }
    if (box.id === "fTags" || box.id === "fMist") { var a = F[box.id === "fTags" ? "tags" : "mist"], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); press(box, a); counts(); return; }
    var f = { fTf: "tf", fCond: "cond", fEmo: "emo", fGrade: "grade", fPlan: "aligned", fRisk: "riskp" }[box.id]; if (!f) return;
    F[f] = F[f] === v ? "" : v; press(box, F[f] || "x"); counts();
  });
  $("jxForm").addEventListener("input", function (e) {
    var id = e.target.id; if (id === "fR") showR(); if (/^f(Entry|Stop|Target|ExitP)$/.test(id)) fromPrices(); if (id === "fDate" || id === "fTime") autoSess(); if (id === "fFxr" || id === "fLink") fxrState(); counts();
  });
  $("jxForm").addEventListener("change", function (e) {
    var id = e.target.id; if (id === "fMode") $("fUsdBox").hidden = /backtest|missed/.test(e.target.value) || !!editId;
counts();
  });
  $("jxForm").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "fNew") { e.preventDefault(); addStrat(); return; } if (e.key === "Enter" && !e.defaultPrevented && (e.ctrlKey || e.metaKey || e.target.id === "fR")) { e.preventDefault(); submit(); } });
  $("jxForm").addEventListener("submit", function (e) { e.preventDefault(); if (how === "one") submit(); });
  $("fTickAll").onclick = function () { var b = all("#fSteps input"), on = b.every(function (x) { return x.checked; }); b.forEach(function (x) { x.checked = !on; }); counts(); };

  // pictures
  var MAX = 6;
  function thumbs() { $("fThumbs").innerHTML = pending.map(function (p, i) { return '<span class="jx-th"><button type="button" data-see="' + i + '" aria-label="Open screenshot ' + (i + 1) + '"><img src="' + p.url + '" alt=""></button><button type="button" class="x" data-x="' + i + '" aria-label="Remove screenshot ' + (i + 1) + '">×</button></span>'; }).join(""); }
  function addFiles(files) {
    files = Array.prototype.filter.call(files || [], function (f) { return f && /^image\//.test(f.type); }); if (!files.length) return;
    var room = MAX - pending.length; if (files.length > room) toast("You can add up to " + MAX + " screenshots to a trade.");
    files.slice(0, Math.max(0, room)).forEach(function (f) { shrink(f).then(function (b) { if (pending.length < MAX) { pending.push({ id: newId(), blob: b, url: URL.createObjectURL(b) }); thumbs(); } }, function (e) { toast(e.message); }); });
  }
  $("fPick").onclick = function () { $("fFile").click(); }; $("fFile").onchange = function () { addFiles(this.files); this.value = ""; };
  ["dragenter", "dragover", "dragleave", "drop"].forEach(function (v) { $("fDrop").addEventListener(v, function (e) { e.preventDefault(); $("fDrop").classList.toggle("over", v === "dragenter" || v === "dragover"); if (v === "drop") addFiles(e.dataTransfer && e.dataTransfer.files); }); });
  document.addEventListener("paste", function (e) {
    if (tab !== "log" || document.querySelector("dialog[open]")) return; var f = Array.prototype.map.call(e.clipboardData && e.clipboardData.items || [], function (x) { return x.kind === "file" ? x.getAsFile() : null; }).filter(function (x) { return x && /^image\//.test(x.type); });
    if (f.length) { e.preventDefault(); addFiles(f); }
  });
  $("fThumbs").onclick = function (e) {
    var b = e.target.closest("button"); if (!b) return; if (b.dataset.see != null) { zoom(pending.map(function (p) { return p.url; }), +b.dataset.see); return; }
    var p = pending.splice(+b.dataset.x, 1)[0]; if (p.old) dropped.push(p.id); else URL.revokeObjectURL(p.url); thumbs();
  };

  function submit() {
    if (saving) return; var r = parseR($("fR").value), msg = $("fMsg"); msg.className = "jx-msg dn";
    if (r === null) { msg.textContent = "Tap a result, or type it in R."; $("fR").focus(); return; }
    if (Math.abs(r) > 1000) { msg.textContent = "That result looks too big. It should be in R, not money."; $("fR").focus(); return; }
    if ($("fNew").value.trim() && !$("fNewBox").hidden) addStrat();   // typed a name but never pressed Add
    var st = testOf(F.test), ls = [$("fFxr").value, $("fLink").value].map(J.link).filter(Boolean), fx = ls.filter(J.isFxr)[0] || (ls.length > 1 ? ls[1] : ""), ln = ls.filter(function (x) { return x !== fx; })[0] || "";
    var mfe = n("fMfe"), mae = n("fMae"), steps = all("#fSteps input").map(function (x) { return x.checked; }), names = stepNames();
    var t = { date: $("fDate").value || iso(new Date()), time: $("fTime").value, tz: cfg.tz, sess: F.sess, inst: $("fInst").value.trim(), dir: F.dir, mode: $("fMode").value, test: F.test, tf: F.tf, setup: st ? st.name : "", r: r,
      entry: n("fEntry"), stop: n("fStop"), target: n("fTarget"), exitp: n("fExitP"), rr: F.rr, mfe: mfe === null ? null : Math.max(Math.abs(mfe), r, 0), mae: mae === null ? null : Math.abs(mae), dur: n("fDur"), cond: F.cond, tags: F.tags.slice(), mist: F.mist.slice(),
      aligned: F.aligned, grade: F.grade, emo: F.emo, riskp: F.riskp, exit: $("fExit").value, lesson: $("fLesson").value.trim(), notes: $("fNotes").value.trim(), fxr: fx, link: ln, steps: steps.some(Boolean) ? steps : [] };   // an untouched checklist is "skipped", not "missed"
    Object.keys(t).forEach(function (k) { if (t[k] === null) delete t[k]; });
    if (!editId) write(LKEY, { dir: t.dir, inst: t.inst, mode: t.mode === "missed" ? "backtest" : t.mode, setup: t.setup, test: t.test, tf: t.tf, date: t.date });
    saving = true; $("fSave").disabled = true; var fresh = pending.filter(function (p) { return !p.old; }), gone = dropped.slice(), bad = false;
    t.imgs = pending.map(function (p) { return p.id; });
    Promise.all(fresh.map(function (p) { return IMG.put(p.id, p.blob); })).then(function () { return IMG.del(gone); }).catch(function () { bad = true; t.imgs = pending.filter(function (p) { return p.old; }).map(function (p) { return p.id; }); }).then(function () {
      saving = false; $("fSave").disabled = false; var ed = editId, more = "";
      if (ed) {
        trades = trades.map(function (x) { if (x.id !== ed) return x; var y = {}; Object.keys(x).forEach(function (k) { y[k] = x[k]; }); ["entry", "stop", "target", "exitp", "rr", "mfe", "mae", "dur"].forEach(function (k) { delete y[k]; }); y.stepNames = names; Object.keys(t).forEach(function (k) { y[k] = t[k]; }); return y; });
      } else {
        t.id = newId(); t.q = cfg.question; t.stepNames = names; trades.push(t);
        if (fromWait) { var w = fromWait; fromWait = null; setWaiting(waiting().filter(function (x) { return x.id !== w; })); }
        var usd = n("fUsd"); if (usd !== null && !/backtest|missed/.test(t.mode)) try {
          var K = "bxt-eval-tracker-v1", E = JSON.parse(localStorage.getItem(K) || "null"); if (!E || !E.account || !Array.isArray(E.trades)) E = { account: { start: 50000, target: 3000, maxLoss: 2000 }, rules: [], trades: [] };
          E.trades.push({ id: t.id, date: t.date, market: t.inst, side: t.dir, result: usd, note: (t.notes ? t.notes + " " : "") + "(from journal, " + R(t.r) + ")" }); localStorage.setItem(K, JSON.stringify(E)); more = " It's in your eval tracker too.";
        } catch (e) {}
      }
      save(); clearForm(true); if (ed && before) { sticky(before); before = null; showRules(); paintForm(); } lists(); render();
      msg.className = "jx-msg " + (bad ? "dn" : "up"); msg.innerHTML = bad ? "Trade saved, but this browser wouldn't store the screenshots." : (ed ? "Trade updated." : "Saved. That's trade " + trades.length + "." + more) + ' <a href="#stats" data-tab="stats">See your dashboard</a>';
      clearTimeout(submit.t); submit.t = setTimeout(function () { msg.textContent = ""; }, 7000);
      if (ed && backTo) { backTo = ""; F.test = t.test; paintForm(); setHow("days"); } else if (ed) showTab("trades"); else if (matchMedia("(max-width:899px)").matches) $("p-log").scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }
  function edit(id) {
    var t = trades.filter(function (x) { return x.id === id; })[0]; if (!t) return; before = before || read(LKEY, null) || {}; backTo = tab === "log" && how === "days" ? "days" : ""; setHow("one"); clearForm(); editId = id; $("jxEditing").hidden = false;
    var s = J.sessOf(t); F = { test: t.test || "", dir: t.dir === "Short" ? "Short" : t.dir === "Long" ? "Long" : "", sess: s, autoSess: !t.sess, tf: t.tf || "", cond: t.cond || "", tags: (t.tags || []).slice(), mist: (t.mist || []).slice(), grade: t.grade || "", emo: t.emo || "", aligned: t.aligned || "", riskp: t.riskp || "", rr: t.rr || null };
    if (t.time) { F.autoSess = false; F.sess = s; }
    var m = { fR: "r", fEntry: "entry", fStop: "stop", fTarget: "target", fExitP: "exitp", fTime: "time", fMfe: "mfe", fMae: "mae", fDur: "dur", fLesson: "lesson", fNotes: "notes", fDate: "date", fInst: "inst", fMode: "mode", fExit: "exit" };
    Object.keys(m).forEach(function (k) { $(k).value = t[m[k]] == null ? "" : t[m[k]]; }); $("fFxr").value = t.fxr || t.link || ""; $("fLink").value = t.fxr && t.link ? t.link : "";
    if (t.tz && t.tz !== cfg.tz && t.time) { var c = J.clock(t.date, t.time, t.tz, cfg.tz); if (c) $("fTime").value = J.two(c.h) + ":" + J.two(c.m); }
    var own = rulesOf(testOf(t.test)), nm = t.stepNames && t.stepNames.length ? t.stepNames : own.length ? own : cfg.steps; checklist(nm, t.steps || []); placeRules(own.length > 0 && nm[0] === own[0]); paintForm(); $("fQ").textContent = t.q || cfg.question; $("fMore").open = /filled/.test($("cMore").textContent);
    (t.imgs || []).forEach(function (i) { var s = { id: i, url: "", old: true }; pending.push(s); IMG.url(i).then(function (u) { if (u) s.url = u; else pending = pending.filter(function (x) { return x !== s; }); thumbs(); }, function () {}); });
    showTab("log");
  }
  $("jxCancel").onclick = function () { clearForm(); if (before) { sticky(before); before = null; } showRules(); paintForm(); if (backTo) { backTo = ""; setHow("days"); } else showTab("trades"); };

  // ======================= DAY BY DAY =======================
  // Pick a start date and every day after it is listed, ready for one tap: no trade, or the result.
  // Days with no trade are kept on the strategy (x.none), so it knows which days have been tested.
  var how = "one", dFrom = 0, dTo = 0, dAdd = "";
  function dayNow() { return tests.filter(function (y) { return y.id === F.test; })[0]; }
  function dayList(x) {   // every date from the start up to today, at most ten years
    var o = [], d = new Date(x.start + "T12:00:00"), end = iso(new Date()), k; for (var i = 0; i < 3660; i++) { k = iso(d); if (k > end) break; if (x.week === 7 || d.getDay() % 6) o.push(k); d.setDate(d.getDate() + 1); } return o;
  }
  function onDay(x, d) { return trades.filter(function (t) { return t.test === x.id && t.date === d && t.mode !== "missed"; }); }
  function doneDays(x) { var o = {}; (x.none || []).forEach(function (d) { o[d] = 1; }); trades.forEach(function (t) { if (t.test === x.id && t.mode !== "missed") o[t.date] = 1; }); return o; }
  function dayOpen() {   // fill the boxes in and start the list where they left off
    var x = dayNow(); dAdd = ""; $("dSess").innerHTML = '<option value="">Not set</option>' + J.SESSIONS.map(function (v) { return "<option>" + v + "</option>"; }).join("");
    if (x) { $("dStart").value = x.start || ""; $("dWeek").value = x.week === 7 ? "7" : "5"; $("dInst").value = x.inst || $("fInst").value; $("dSess").value = x.sess || ""; }
    dayWindow(); days();
  }
  function dayWindow() { var x = dayNow(), l, o, last = -1; if (!x || !x.start) return; l = dayList(x); o = doneDays(x); l.forEach(function (d, i) { if (o[d]) last = i; }); dFrom = last > 14 ? last - 4 : 0; dTo = last + 11; }
  function days() {
    if (how !== "days") return; var x = dayNow(), h = $("dList"), nt = $("dNote"); $("dBox").classList.toggle("off", !x); nt.textContent = "";
    if (!x) { nt.textContent = tests.length ? "Pick a strategy above first." : "Name your strategy above first."; h.innerHTML = ""; return; }
    if (!x.start) { nt.textContent = "Put in the first day you're testing and I'll list the rest."; h.innerHTML = ""; return; }
    var l = dayList(x), o = doneDays(x), n = l.filter(function (d) { return o[d]; }).length, tr = l.filter(function (d) { return onDay(x, d).length; }).length;
    if (!l.length) { nt.textContent = x.start > iso(new Date()) ? "That date hasn't happened yet." : "No days to list from there yet."; h.innerHTML = ""; return; }
    nt.innerHTML = n ? "<b>" + many(n, "day") + " done.</b> You took a trade on " + tr + " of them." : "Tap what happened on each day. It saves as you go.";
    var opts = [["-1", "−1R", "dn"], ["0", "0", ""], ["1", "+1R", "up"], ["2", "+2R", "up"], ["3", "+3R", "up"]];
    function ask(d) { return '<div class="jx-dc"><button type="button" class="no" data-none="' + d + '">No trade</button>' + opts.map(function (q) { return '<button type="button" class="' + q[2] + '" data-dr="' + q[0] + '" data-d="' + d + '">' + q[1] + "</button>"; }).join("") + '<input type="text" inputmode="text" data-di="' + d + '" placeholder="Other" aria-label="Other result in R for ' + nice(d) + '"></div>'; }
    var from = Math.min(dFrom, l.length - 1), to = Math.min(dTo, l.length);
    h.innerHTML = (from > 0 ? '<button type="button" class="jx-link" data-early>Show the ' + many(from, "earlier day") + "</button>" : "") + '<ol class="jx-dl">' + l.slice(from, to).map(function (d) {
      var ts = onDay(x, d), none = !ts.length && (x.none || []).indexOf(d) > -1, nm = J.dim("day")[2]({ date: d }).slice(0, 3) + " " + nice(d);
      return '<li id="day-' + d + '"' + (ts.length || none ? ' class="done"' : "") + '><b class="dt">' + nm + "</b>" + (none ? '<span class="dv"><em>No trade</em><button type="button" class="jx-link" data-unnone="' + d + '">Change</button></span>' : ts.length ? '<div class="dts">' + ts.map(function (t) {
        return '<div class="dv"><em class="' + cls(t.r) + '">' + R(t.r) + '</em><span class="ls2" role="group" aria-label="Direction">' + ["Long", "Short"].map(function (v) { return '<button type="button" data-dd="' + v + '" data-id="' + esc(t.id) + '" aria-pressed="' + (t.dir === v) + '">' + v + "</button>"; }).join("") + '</span><button type="button" class="jx-link" data-det="' + esc(t.id) + '">Details</button><button type="button" class="jx-rm" data-rm="' + esc(t.id) + '" aria-label="Remove this result">✕</button></div>';
      }).join("") + (dAdd === d ? ask(d) : '<button type="button" class="jx-link" data-more-d="' + d + '">+ Another trade</button>') + "</div>" : ask(d)) + "</li>";
    }).join("") + "</ol>" + (to < l.length ? '<button type="button" class="jx-btn" data-later>Show more days</button>' : '<p class="jx-hint">That\'s every day up to today.</p>');
  }
  function daySet(d, r) {
    var x = dayNow(); if (!x) return; if (x.none) x.none = x.none.filter(function (q) { return q !== d; });
    trades.push({ id: newId(), date: d, tz: cfg.tz, sess: $("dSess").value, inst: $("dInst").value.trim(), dir: "", mode: "backtest", test: x.id, setup: x.name, tf: x.tf || "", r: r, tags: [], mist: [], aligned: "", grade: "", emo: "", riskp: "", exit: "", lesson: "", notes: "", fxr: "", link: "", steps: [], stepNames: [], q: cfg.question, imgs: [] });
    dAdd = ""; write(TKEY, tests); save(); dayDone(d);
  }
  function dayDone(d) {   // keep about two weeks of empty days in view, then move on to the next one
    var x = dayNow(), l = dayList(x), i = l.indexOf(d); dTo = Math.max(dTo, i + 11); days(); stratLine(); live(); $("logCnt").textContent = trades.length ? "(" + trades.length + ")" : "";
    var o = doneDays(x), nx = l.slice(i + 1).filter(function (q) { return !o[q]; })[0], el = nx && $("day-" + nx), b = el && el.querySelector("button"); if (!b) return; b.focus({ preventScroll: true });
    var box = el.getBoundingClientRect(), low = innerHeight - (matchMedia("(max-width:899px)").matches ? 90 : 20); if (box.bottom > low) scrollBy({ top: box.bottom - low + box.height, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  $("dBox").addEventListener("click", function (e) {
    var b = e.target.closest("button"), x = dayNow(); if (!b || !x) return; var v = b.dataset; e.stopPropagation();
    if (v.none) { x.none = (x.none || []).filter(function (q) { return q !== v.none; }).concat(v.none); write(TKEY, tests); dAdd = ""; dayDone(v.none); }
    else if (v.dr != null) daySet(v.d, +v.dr);
    else if (v.unnone) { x.none = x.none.filter(function (q) { return q !== v.unnone; }); write(TKEY, tests); days(); stratLine(); }
    else if (v.dd) { trades.forEach(function (t) { if (t.id === v.id) t.dir = t.dir === v.dd ? "" : v.dd; }); save(); days(); var k = all("#dList [data-id]").filter(function (q) { return q.dataset.id === v.id && q.dataset.dd === v.dd; })[0]; if (k) k.focus({ preventScroll: true }); }
    else if (v.det) edit(v.det); else if (v.rm) remove([v.rm]); else if (v.moreD) { dAdd = v.moreD; days(); }
    else if (v.early != null) { dFrom = Math.max(0, dFrom - 40); days(); } else if (v.later != null) { dTo += 20; days(); }
  });
  $("dBox").addEventListener("change", function (e) {
    var x = dayNow(), t = e.target; if (!x) return; e.stopPropagation();
    if (t.dataset.di) { var r = parseR(t.value); if (r === null || Math.abs(r) > 1000) { if (t.value.trim()) toast("Type the result in R, like 1.5 or -0.5."); return; } var dy = t.dataset.di, extra = dAdd === dy;
      // wait a moment, so a tap on another day (which is what ended the typing) lands before the list redraws
      setTimeout(function () { if (dayNow() === x && (extra || !doneDays(x)[dy])) daySet(dy, r); }, 220); return; }
    if (t.id === "dStart") { if (t.value && (t.value < "1970-01-01" || !/^\d{4}-/.test(t.value))) return; x.start = t.value; } if (t.id === "dWeek") x.week = +t.value; if (t.id === "dInst") x.inst = t.value.trim(); if (t.id === "dSess") x.sess = t.value;
    write(TKEY, tests); if (t.id === "dStart" || t.id === "dWeek") { dayWindow(); days(); }
  });
  $("dBox").addEventListener("input", function (e) { e.stopPropagation(); });
  $("dBox").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); e.stopPropagation(); e.target.blur(); } });
  function setHow(v) { how = v; $("jxForm").classList.toggle("days", v === "days"); all("#fHow button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.how === v)); }); $("hStrat").textContent = v === "days" ? "Which strategy are you testing?" : "Which strategy was it?"; if (v === "days") dayOpen(); }
  $("fHow").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; e.stopPropagation(); if (editId) { clearForm(); if (before) { sticky(before); before = null; } showRules(); paintForm(); } setHow(b.dataset.how); };

  // Trades sized on the risk calculator, waiting for a result
  function waiting() { var w = read(WKEY, []); return Array.isArray(w) ? w : []; }
  function setWaiting(w) { write(WKEY, w); showWaiting(); }
  function showWaiting() {
    var w = waiting(); $("jxWait").hidden = !w.length;
    $("jxWait").innerHTML = w.length ? "<h3>Waiting for a result</h3>" + w.map(function (t) { return '<div><span><b>' + esc(t.inst) + " " + esc(t.dir) + "</b><small>In at " + esc(t.entry) + ", stop " + esc(t.stop) + (t.size ? " · " + esc(t.size) : "") + '</small></span><button type="button" class="jx-btn" data-fin="' + esc(t.id) + '">Add result</button><button type="button" class="jx-link" data-drop="' + esc(t.id) + '">Remove</button></div>'; }).join("") : "";
  }
  $("jxWait").onclick = function (e) {
    var b = e.target.closest("button"); if (!b) return; if (b.dataset.drop) { setWaiting(waiting().filter(function (t) { return t.id !== b.dataset.drop; })); return; }
    var t = waiting().filter(function (x) { return x.id === b.dataset.fin; })[0]; if (!t) return; clearForm(true); fromWait = t.id; F.dir = t.dir === "Short" ? "Short" : "Long"; $("fInst").value = t.inst; $("fDate").value = t.date || iso(new Date()); if ($("fMode").value === "backtest") $("fMode").value = "paper";
    $("fEntry").value = t.entry; $("fStop").value = t.stop; if (t.size) $("fNotes").value = "Size: " + t.size; $("fPrices").open = true; paintForm(); $("fExitP").focus();
  };
  function live() { if (window.BXLive) { var id = F.test, l = J.order(trades.filter(function (t) { return t.mode !== "missed" && (!id || t.test === id); })); BXLive(l); var x = testOf(id), h = $("jrLive").querySelector("h2"); if (x && l.length) h.textContent = x.name; } }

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
    var ks = J.DIMS.filter(function (d) { return d[0] !== "date" && list.some(function (t) { return J.keys(t, d, { tz: cfg.tz }).length; }); }); if (!ks.some(function (d) { return d[0] === dimK; })) dimK = ks[0][0];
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
  function empty(h, p) { return '<div class="jx-empty"><h2>' + h + "</h2><p>" + p + '</p><p><button type="button" class="jx-btn go" data-tab="log">Log a trade</button> <button type="button" class="jx-btn" data-demo>See it with example trades</button></p></div>'; }

  // ======================= TRADES =======================
  var chosen = {}, shown = 60;
  function rows() {
    var q = find.trim().toLowerCase(), l = picked().reverse(); if (q) l = l.filter(function (t) { var x = testOf(t.test); return [t.notes, t.lesson, t.setup, t.inst, t.dir, t.tf, J.sessOf(t), t.emo, t.exit, t.cond, x && x.name, nice(t.date)].concat(t.tags || [], t.mist || []).join(" ").toLowerCase().indexOf(q) > -1; });
    if (sort === "best") l.sort(function (a, b) { return b.r - a.r; }); if (sort === "worst") l.sort(function (a, b) { return a.r - b.r; }); if (sort === "old") l.reverse(); return l;
  }
  function log() {
    var l = rows(), h = $("jxList"), took = real(l), s = J.stats(took), miss = l.length - took.length; all("#jxView button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === view)); }); $("jxTools").hidden = !T().length;
    $("jxCount").textContent = l.length ? many(took.length, "trade") + ", " + pc(s.wr) + " won, " + val(s.total) + (miss ? ", plus " + miss + " missed" : "") : "";
    if (!T().length) { h.innerHTML = empty("Every trade you log lands here", "Search them, flick through the screenshots, or look at them on a calendar."); sel(); return; }
    if (!l.length) { h.innerHTML = '<div class="jx-empty"><h2>No trades match</h2><p>Try a different search, or clear your filters.</p></div>'; sel(); return; }
    if (view === "cal" && took.length) { h.innerHTML = calendar(J.order(took)); sel(); return; }
    if (view === "pics") {
      var p = l.filter(hasPic); h.innerHTML = p.length ? '<div class="jx-gal">' + p.slice(0, shown).map(function (t) { return '<button type="button" data-open="' + esc(t.id) + '"><span class="j-im"><img data-pic="' + esc(t.id) + '" alt="" loading="lazy"></span><b class="' + cls(t.r) + '">' + val(t.r) + "</b><span>" + esc(t.inst) + " " + (t.dir || "").toLowerCase() + "</span><small>" + esc([nice(t.date), t.setup].filter(Boolean).join(", ")) + "</small></button>"; }).join("") + "</div>" + moreBtn(p.length) : '<div class="jx-empty"><h2>No screenshots yet</h2><p>Paste a chart when you log a trade and it shows up here. Looking back through your A-grade setups is the quickest way to learn what they look like.</p></div>';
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
    if (editId && set[editId]) { clearForm(); before = null; } trades = trades.filter(function (t) { return !set[t.id]; }); save(); render();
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
    shots = []; pics(t).then(function (l) { if (cur !== t) return; shots = l; $("jxShots").innerHTML = l.map(function (u, k) { return '<button type="button" data-zoom="' + k + '" aria-label="Open screenshot ' + (k + 1) + ' full size"><img src="' + esc(u) + '" alt="Chart screenshot ' + (k + 1) + '"></button>'; }).join(""); all("img", $("jxShots")).forEach(function (im) { im.onerror = function () { im.parentNode.remove(); }; }); });
  }
  $("jxTrade").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || !cur) return; if (b.dataset.go) { paintTrade(curList[curList.indexOf(cur) + +b.dataset.go].id); $("jxTrade").scrollTop = 0; } if (b.dataset.zoom) zoom(shots, +b.dataset.zoom);
    var a = b.dataset.act, id = cur.id; if (!a) return; $("jxTrade").close(); if (a === "edit") edit(id); if (a === "del") remove([id]); if (a === "share" && window.BXCard) BXCard.trade(cur, IMG);
  });
  $("jxTrade").addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, x = d && curList[curList.indexOf(cur) + d]; if (x) paintTrade(x.id); });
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
      return '<article class="jx-card"><h2>' + esc(x.name) + '</h2><p class="jx-sub">' + esc([x.inst, x.tf].filter(Boolean).join(", ") || "Any market") + '</p><p class="jx-prog"><i style="width:' + Math.min(100, s.n / g * 100) + '%"></i></p><p class="jx-pl"><b>' + s.n + "</b> of " + g + " trades" + (s.n ? '<span class="tag ' + v.k + '">' + v.h + "</span>" : "") + "</p>" + (x.none && x.none.length ? '<p class="jx-sub">' + many(s.days + x.none.length, "day") + " tested, traded on " + s.days + "</p>" : "") + (s.n ? spark(s) + '<dl class="jx-kpi four">' + tile("Win rate", pc(s.wr)) + tile("Average", val(s.avg), "", cls(s.avg)) + tile("Total", val(s.total), "", cls(s.total)) + tile("Biggest drop", val(-s.dd)) + "</dl>" : "") + (x.rules ? '<details class="jx-rules"><summary>The rules</summary><ul>' + rulesOf(x).map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul></details>" : "") +
        '<div class="jx-ta">' + (demo ? "" : '<button type="button" class="jx-btn go" data-logto="' + esc(x.id) + '">Log a trade</button>') + (ln ? '<a class="jx-btn" href="' + esc(ln) + '" target="_blank" rel="noopener noreferrer">' + (J.isFxr(ln) ? "Open in FX Replay" : "Open session") + " ↗</a>" : "") + (s.n ? '<button type="button" class="jx-btn" data-dash="' + esc(x.id) + '">Dashboard</button>' : "") + (demo ? "" : '<button type="button" class="jx-link" data-edittest="' + esc(x.id) + '">Edit</button>') + "</div></article>";
    }).join("") + "</div>";
  }
  function openTest(id) { testId = id || null; var x = testOf(id) || {}; $("tTitle").textContent = id ? "Edit strategy" : "New strategy"; $("tName").value = x.name || ""; $("tInst").value = x.inst || ""; $("tTf").innerHTML = '<option value="">Any</option>' + TFS.map(function (t) { return "<option>" + t + "</option>"; }).join(""); $("tTf").value = x.tf || ""; $("tGoal").value = x.goal || 100; $("tLink").value = x.link || ""; $("tRules").value = x.rules || ""; $("tDel").hidden = !id; $("tMsg").textContent = ""; $("jxTestD").showModal(); }
  $("tForm").addEventListener("submit", function (e) {
    e.preventDefault(); var nm = $("tName").value.trim(), lk = $("tLink").value.trim(); if (!nm) { $("tMsg").textContent = "Give your strategy a name."; return; } if (lk && !J.link(lk)) { $("tMsg").textContent = "That doesn't look like a link."; return; }
    var x = tests.filter(function (y) { return y.id === testId; })[0], isNew = !x; if (isNew) { x = { id: newId(), made: iso(new Date()) }; tests.push(x); }
    if (!isNew && x.name !== nm) { trades.forEach(function (t) { if (t.test === x.id) t.setup = nm; }); save(); }   // a rename carries over to its trades
    x.name = nm; x.inst = $("tInst").value.trim(); x.tf = $("tTf").value; x.goal = Math.max(10, Math.min(5000, parseInt($("tGoal").value, 10) || 100)); x.link = J.link(lk); x.rules = $("tRules").value.trim(); write(TKEY, tests); $("jxTestD").close(); testSelect(); if (isNew) useTest(x.id); else if (F.test === x.id && !editId) pickStrat(x.id); else testSelect(); render();
  });
  $("tDel").onclick = function () { var id = testId, x = testOf(id), k = trades.filter(function (t) { return t.test === id; }); if (!x) return; var was = tests.slice(); tests = tests.filter(function (y) { return y !== x; }); var names = k.map(function (t) { return t.setup; }); k.forEach(function (t) { t.test = t.setup = ""; }); write(TKEY, tests); save(); if (flt.test === id) flt.test = ""; testSelect(); fxrState(); $("jxTestD").close(); render(); toast("Strategy deleted. Its " + many(k.length, "trade") + (k.length === 1 ? " is" : " are") + " still in your journal.", function () { tests = was; k.forEach(function (t, i) { t.test = id; t.setup = names[i]; }); write(TKEY, tests); save(); testSelect(); render(); }); };
  function useTest(id) { if (editId) return; $("fMode").value = "backtest"; $("fNewBox").hidden = true; pickStrat(id); paintForm(); }

  // ======================= SETTINGS, BACKUP =======================
  function lines(id) { return $(id).value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function openSet() { zoneSel("sZone"); $("sRisk").value = cfg.risk || ""; $("sInst").value = cfg.instruments.join("\n"); $("sSteps").value = cfg.steps.join("\n"); $("sTags").value = cfg.tags.join("\n"); $("sMist").value = cfg.mist.join("\n"); $("sQ").value = cfg.question; $("jxSet").showModal(); }
  $("sForm").addEventListener("submit", function (e) { e.preventDefault(); cfg.tz = $("sZone").value; var r = parseFloat($("sRisk").value.replace(/[$,£\s]/g, "")); if (r > 0) cfg.risk = r; else { delete cfg.risk; unit = "R"; } cfg.instruments = lines("sInst"); if (!cfg.instruments.length) cfg.instruments = BASE.instruments.slice(); cfg.steps = lines("sSteps"); cfg.tags = lines("sTags"); cfg.mist = lines("sMist"); cfg.question = $("sQ").value.trim() || BASE.question; saveCfg(); $("jxSet").close(); if (!editId) showRules(); paintForm(); lists(); render(); toast("Settings saved."); });
  $("jxUnit").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.v === "$" && !(cfg.risk > 0)) { toast("Set what 1R is worth to you first."); openSet(); $("sRisk").focus(); return; } unit = b.dataset.v; render(); };
  function download(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function toData(b) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { ok(null); }; r.readAsDataURL(b); }); }
  $("xJson").onclick = function () { var ids = []; trades.forEach(function (t) { ids = ids.concat(t.imgs || []); }); Promise.all(ids.map(function (i) { return IMG.get(i).then(function (b) { return b ? toData(b) : null; }, function () { return null; }); })).then(function (d) { var im = {}; ids.forEach(function (i, k) { if (d[k]) im[i] = d[k]; }); download("bxtrades-journal-backup-" + iso(new Date()) + ".json", JSON.stringify({ app: "bxtrades-journal", version: 3, trades: trades, tests: tests, settings: cfg, images: im }), "application/json"); }); };
  $("xCsv").onclick = function () {
    var H = [["date", "date"], ["time", "time"], ["time_zone", "tz"], ["session", J.sessOf], ["market", "inst"], ["direction", "dir"], ["type", "mode"], ["strategy", function (t) { var x = tests.filter(function (y) { return y.id === t.test; })[0]; return x ? x.name : ""; }], ["timeframe", "tf"], ["result_R", "r"], ["entry", "entry"], ["stop", "stop"], ["target", "target"], ["exit_price", "exitp"], ["planned_R", "rr"], ["best_R", "mfe"], ["worst_R", "mae"], ["minutes", "dur"], ["condition", "cond"], ["confluences", function (t) { return (t.tags || []).join("; "); }], ["mistakes", function (t) { return (t.mist || []).join("; "); }], ["grade", "grade"], ["feeling", "emo"], ["exit", "exit"], ["followed_plan", "aligned"], ["risk_vs_plan", "riskp"], ["steps_ticked", function (t) { return (t.steps || []).filter(Boolean).length; }], ["steps_total", function (t) { return (t.steps || []).length; }], ["lesson", "lesson"], ["notes", "notes"], ["fx_replay_link", "fxr"], ["chart_link", "link"], ["screenshots", function (t) { return (t.imgs || []).length; }]];
    var q = function (v) { var s = typeof v === "string" && /^[=+@-]/.test(v) ? "'" + v : String(v == null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };   // a leading = or + would run as a formula in Excel
    download("bxtrades-journal-" + iso(new Date()) + ".csv", "\ufeff" + [H.map(function (h) { return h[0]; }).join(",")].concat(J.order(trades).map(function (t) { return H.map(function (h) { return q(typeof h[1] === "function" ? h[1](t) : t[h[1]]); }).join(","); })).join("\n"), "text/csv");
  };
  $("xIn").onclick = function () { $("xFile").click(); };
  $("xFile").onchange = function () {
    var f = this.files[0]; this.value = ""; if (!f) return; f.text().then(function (txt) {
      var raw = JSON.parse(txt), d = Array.isArray(raw) ? raw : raw.trades; if (!Array.isArray(d)) throw 0; if (demo) endDemo(); var have = {}, add = [], im = raw.images || {}; trades.forEach(function (t) { have[t.id] = 1; });
      d.forEach(function (t) { if (t && t.id && J.num(t.r) && /^\d{4}-\d\d-\d\d$/.test(t.date) && !have[t.id]) { trades.push(t); add.push(t); } }); (Array.isArray(raw.tests) ? raw.tests : []).forEach(function (x) { if (x && x.id && x.name && !tests.some(function (y) { return y.id === x.id; })) tests.push(x); });
      write(TKEY, tests); adopt(); save(); var jobs = []; add.forEach(function (t) { (t.imgs || []).forEach(function (i) { if (/^data:image\//.test(im[i])) jobs.push(fetch(im[i]).then(function (r) { return r.blob(); }).then(function (b) { return IMG.put(i, b); })); }); });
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
    if (tab === "stats") dash(); if (tab === "trades") { testView(); log(); } if (tab === "strategies") testView(); if (tab === "log") { live(); stratLine(); days(); } $("jxShareRow").hidden = tab !== "stats" || !trades.length || !!demo; if (tab === "trades" && demo) $("jxSel").hidden = true;
  }
  function showTab(id, quiet) {
    id = OLD[id] || id; if (TABS.indexOf(id) < 0) id = "log"; tab = id; TABS.forEach(function (t) { $("p-" + t).hidden = t !== id; }); all(".jump a").forEach(function (a) { a.setAttribute("aria-current", String(a.dataset.tab === id)); });
    try { history.replaceState(null, "", id === "log" ? location.pathname + location.search : "#" + id); } catch (e) {} render();
    if (!quiet) { var j = document.querySelector(".jump"), top = j.getBoundingClientRect().bottom + scrollY - ((document.querySelector(".topbar") || {}).offsetHeight || 0) - j.offsetHeight; if (scrollY > top) scrollTo({ top: Math.max(0, top) }); }
  }
  window.showTab = showTab;
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-tab],[data-demo],[data-newtest],[data-edittest],[data-logto],[data-dash],[data-settings]"); if (!a || !a.closest("main")) return; var d = a.dataset; e.preventDefault();
    if (d.tab) { if (d.tab !== "trades") drill = null; showTab(d.tab); } else if (d.demo != null) startDemo(); else if (d.newtest != null) openTest(); else if (d.edittest) openTest(d.edittest); else if (d.settings != null) openSet(); else if (d.logto) { useTest(d.logto); showTab("log"); } else if (d.dash) { flt.test = d.dash; drill = null; showTab("stats"); }
  });
  addEventListener("hashchange", function () { showTab(location.hash.slice(1), true); });
  var rz = null, rw = innerWidth; addEventListener("resize", function () { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rz); rz = setTimeout(function () { if (tab === "stats") dash(); }, 200); });

  // Used by import.js
  window.BXJournal = { all: function () { return trades; }, add: function (l) { if (demo) endDemo(); trades = trades.concat(l); adopt(); save(); lists(); render(); }, remove: function (ids) { trades = trades.filter(function (t) { return ids.indexOf(t.id) < 0; }); save(); render(); } };
  F = blank(); lists(); sticky(read(LKEY, null)); showRules(); paintForm(); showWaiting(); showTab(location.hash.slice(1), true);
  setTimeout(function () { IMG.keys().then(function (ks) { var u = {}; (read(KEY, []) || []).concat(trades).forEach(function (t) { (t.imgs || []).forEach(function (i) { u[i] = 1; }); }); pending.forEach(function (p) { u[p.id] = 1; }); var x = (ks || []).filter(function (k) { return !u[k]; }); if (x.length && !undo) IMG.del(x); }).catch(function () {}); }, 1500);
  addEventListener("load", function () {
    if (window.BXShare) BXShare.mount({ name: "journal", after: $("jxShareAt"), label: "Share my stats", text: function () { var l = real(picked()); if (!l.length || demo) return null; var s = J.stats(l); return "📓 My backtesting journal\n" + many(s.n, "trade") + " · " + pc(s.wr) + " wins · " + R(s.total) + "\nLast " + Math.min(10, s.n) + ": " + BXShare.dots(l.slice(-10).map(function (t) { return t.r; })) + "\nAverage " + R(s.avg) + " a trade · biggest drop " + R(s.dd, true) + "\nJournal yours free 👉 bxtrades.com/journal"; } });
  });
})();
