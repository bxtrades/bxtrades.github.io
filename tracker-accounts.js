// Eval tracker: several accounts, what they cost and what they paid out.
// The open account still lives in bxt-eval-tracker-v1 (script.js, the journal and imports all use that). This file keeps
// a copy of every account in bxt-eval-accounts-v1 and swaps the open one through BXTracker.load(). T.acc says which is open.
// Nothing is written until a second account or a payment is added, so people with one account keep the simple tool.
(function () {
  var KEY = "bxt-eval-accounts-v1", B = window.BXTracker, EV = window.BXEval; if (!B || !EV || !document.getElementById("t-add")) return;
  var KINDS = { fee: "Evaluation fee", reset: "Reset", act: "Activation fee", month: "Monthly fee", pay: "Payout" }, A = null;
  function read() { try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.list)) { o.money = o.money || []; o.gone = o.gone || {}; return o; } } catch (e) {} return null; }
  function save() { try { var s = JSON.stringify(A); if (s !== localStorage.getItem(KEY)) localStorage.setItem(KEY, s); } catch (e) {} }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return (n < 0 ? "−$" : "$") + Math.round(Math.abs(n)).toLocaleString("en-US"); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function today() { return new Date().toLocaleDateString("en-CA"); }
  function autoName(acc) { var f = EV.FIRMS[acc.firm], s = +acc.start; return (f ? f[0].split(/ [–-] /)[0] : "My") + " " + (s >= 1000 ? Math.round(s / 1000) + "K" : "$" + s) + (f ? "" : " account"); }
  function unique(n) { var i = 2, base = n.replace(/ #\d+$/, ""), out = base; while (A && A.list.some(function (x) { return x.name === out; })) out = base + " #" + i++; return out; }
  function count(id) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "tracker-" + id, title: "Eval tracker: " + id, event: true }); } catch (e) {} }

  // The list starts with the account they already have
  function ensure() {
    if (A) return A;
    var T = B.get(), id = T.acc || uid(); A = { on: id, list: [{ id: id, name: autoName(T.account), stage: "eval", T: copy(T) }], money: [], gone: {} };
    if (!T.acc) { T.acc = id; A.list[0].T.acc = id; B.load(T); }
    save(); return A;
  }
  // Keep the saved copy of the open account the same as what's on screen
  function pull() {
    if (!A) return; var T = B.get();
    if (!T.acc) { T.acc = A.on; try { localStorage.setItem("bxt-eval-tracker-v1", JSON.stringify(T)); } catch (e) {} }
    var x = A.list.filter(function (y) { return y.id === T.acc; })[0];
    if (!x) { x = { id: T.acc, name: unique(autoName(T.account)), stage: "eval" }; A.list.push(x); }
    if (x.auto) x.name = autoName(T.account) === x.name.replace(/ #\d+$/, "") ? x.name : unique(autoName(T.account));
    x.T = copy(T); A.on = T.acc; save();
  }
  function info(x) {
    var c = EV.compute(x.T), dead = c.failed >= 0, won = c.pnl >= x.T.account.target;
    var st = x.stage === "closed" ? "Closed" : dead ? "Failed" : x.stage === "passed" ? "Passed" : x.stage === "funded" ? "Funded" : won ? "Target hit" : "Evaluation";
    return { c: c, st: st, live: st === "Funded" || st === "Target hit" || st === "Evaluation", left: Math.max(0, c.room) / x.T.account.maxLoss };
  }
  function one(id) { return A && A.list.filter(function (x) { return x.id === id; })[0]; }
  function open(id) { var x = one(id); if (x) { pull(); B.load(copy(x.T)); } }
  function add(x, paid) { ensure(); pull(); x.id = uid(); x.name = unique(x.name); x.T.acc = x.id; A.list.push(x); if (paid > 0) A.money.push({ id: uid(), acc: x.id, d: today(), k: "fee", amt: paid }); save(); B.load(copy(x.T)); }
  function again() { ensure(); pull(); var x = one(A.on); count("new-attempt"); add({ name: x.name, stage: x.stage === "funded" ? "funded" : "eval", T: { account: copy(x.T.account), rules: copy(x.T.rules || []), trades: [] } }); }

  // ----- the row of accounts above the tabs' contents -----
  var bar = document.createElement("div"); bar.className = "ta-bar";
  function paintBar() {
    var T = B.get(), list = A ? A.list : [{ id: "", name: autoName(T.account), stage: "eval", T: T }], on = A ? A.on : "", me = null;
    var html = list.map(function (x) { var i = info(x); if (x.id === on) me = i; if (!i.live && x.id !== on) return ""; return '<button type="button" class="ta-chip" data-open="' + x.id + '" aria-pressed="' + (x.id === on) + '"><i style="--p:' + Math.round((i.live ? Math.min(1, i.left) : 0) * 100) + "%;--k:" + (i.left > .5 ? "#3f8f63" : i.left > .25 ? "#e08a2c" : "var(--red)") + '"></i><span><b>' + esc(x.name) + "</b><small>" + (i.live ? money(i.c.can) + " to lose today" : i.st) + "</small></span></button>"; }).join("");
    bar.innerHTML = '<div class="ta-chips" role="group" aria-label="Your accounts">' + html + "</div>" + (me && me.st === "Failed" ? '<button type="button" class="btn primary small-btn" data-do="again">Start a new attempt</button>' : "") + '<button type="button" class="ta-add" data-do="add">+ Add an account</button>';
    var row = bar.firstChild, cur = row.querySelector("[aria-pressed=true]"); if (cur) row.scrollLeft = cur.offsetLeft - row.offsetLeft - 20;
    var h = document.querySelector(".add-trade h3"); if (h) h.innerHTML = "Log a trade" + (A && A.list.length > 1 ? "<small>to " + esc((one(on) || {}).name || "") + "</small>" : "");
  }

  // ----- the All accounts tab -----
  var sec = document.createElement("div"); sec.className = "ta-all"; document.querySelector(".table-wrap").before(sec);
  sec.innerHTML = '<div class="px px-hero ta-sum" style="--c:#3f8f63"></div><div class="ta-cards"></div><div class="ta-money"><div class="ta-form"><h2>Add a fee or payout</h2><form class="form-grid"><label class="wide">What was it?<select name="k">' +
    Object.keys(KINDS).map(function (k) { return '<option value="' + k + '">' + KINDS[k] + "</option>"; }).join("") + '</select></label><label>Amount ($)<input name="amt" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 49"></label><label>Date<input name="d" type="date"></label><label class="wide">Account<select name="acc"></select></label></form>' +
    '<button type="button" class="btn primary" data-do="pay">Add it</button><p class="small" role="status"></p></div><div class="px ta-pay"><h2>Statement</h2><div class="ta-log"></div></div></div>';
  var sum = sec.querySelector(".ta-sum"), cards = sec.querySelector(".ta-cards"), form = sec.querySelector("form"), log = sec.querySelector(".ta-log"), note = sec.querySelector("[role=status]");
  form.d.value = today(); form.addEventListener("submit", function (e) { e.preventDefault(); addPay(); });
  function totals(rows) { var o = { out: 0, back: 0 }; rows.forEach(function (m) { if (m.k === "pay") o.back += +m.amt; else o.out += +m.amt; }); o.net = o.back - o.out; return o; }
  var INKS = ["#1c6870", "#29496c", "#8a4b24", "#2b6d4c", "#8f3d53", "#56661f", "#3d5a68", "#6a4a3a"];
  function ink(x) { var i = Object.keys(EV.FIRMS).indexOf(x.T.account.firm); return INKS[i < 0 ? 6 : i % INKS.length]; }
  function nice(d, o) { return new Date(d + "T12:00:00").toLocaleDateString("en-GB", o); }
  function byDay(a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }
  // Running total of payouts minus fees, as a stepped line
  function curve(M) {
    var v = [0], n = 0; M.slice().sort(byDay).forEach(function (m) { n += m.k === "pay" ? +m.amt : -m.amt; v.push(n); });
    if (v.length < 4) return "";
    var hi = Math.max.apply(null, v), lo = Math.min.apply(null, v), W = 520, H = 190, x = function (i) { return 8 + i / (v.length - 1) * (W - 24); }, y = function (z) { return 14 + (hi - z) / (hi - lo || 1) * (H - 28); };
    var p = v.map(function (z, i) { return i ? "H" + x(i).toFixed(1) + "V" + y(z).toFixed(1) : "M" + x(0) + " " + y(z).toFixed(1); }).join("");
    return '<figure class="ta-curve"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Your running total after fees, from the first payment to now: ' + money(n) + '"><clipPath id="ta-u"><path d="M0 0H' + W + "V" + y(0).toFixed(1) + 'H0Z"/></clipPath><clipPath id="ta-d"><path d="M0 ' + y(0).toFixed(1) + "H" + W + "V" + H + 'H0Z"/></clipPath>' + ["u", "d"].map(function (k) { return '<path class="ar ' + k + '" clip-path="url(#ta-' + k + ')" d="' + p + "V" + y(0).toFixed(1) + "H" + x(0) + 'Z"/>'; }).join("") + '<path class="zr" d="M8 ' + y(0).toFixed(1) + "H" + (W - 8) + '"/><path class="ln" d="' + p + '"/><circle cx="' + x(v.length - 1).toFixed(1) + '" cy="' + y(n).toFixed(1) + '" r="6"/></svg><figcaption>Running total since your first payment. The dashed line is break even.</figcaption></figure>';
  }
  // Where the balance sits between failing and passing
  function track(c, T) {
    var lo = c.floor, hi = T.start + T.target, f = function (z) { return Math.max(0, Math.min(100, (z - lo) / (hi - lo || 1) * 100)); };
    return '<div class="ta-track" role="img" aria-label="Balance ' + money(c.bal) + ", fails at " + money(lo) + ", target " + money(hi) + '"><i style="width:' + f(c.bal) + '%"></i><u style="left:' + f(T.start) + '%"></u><b style="left:' + f(c.bal) + '%"></b></div><p class="ta-ends"><span>Fails<b>' + money(lo) + "</b></span><span>Target<b>" + money(hi) + "</b></span></p>";
  }
  function paintAll() {
    var T = B.get(), list = A ? A.list : [{ id: "", name: autoName(T.account), stage: "eval", T: T }], L = list.map(function (x) { return { x: x, i: info(x) }; }), M = A ? A.money : [], t = totals(M);
    var live = L.filter(function (l) { return l.i.live; }), passed = list.filter(function (x) { return x.stage === "passed"; }).length, lost = L.filter(function (l) { return l.i.st === "Failed" && l.x.stage !== "funded"; }).length, tried = passed + lost, cv = curve(M);
    var cell = function (k, v, c) { return "<div><span>" + k + '</span><b class="' + (c || "") + '">' + v + "</b></div>"; };
    sum.className = "px px-hero ta-sum" + (cv ? " has-c" : "");
    sum.innerHTML = '<div class="ta-net"><h2>' + (M.length ? t.net >= 0 ? "You're up this much with prop firms" : "Prop firms have cost you this much" : "Are prop firms paying you?") + '</h2><p class="px-big ' + (t.net < 0 ? "bad" : "") + '"><span>' + (M.length ? money(Math.abs(t.net)) : "$0") + '</span></p><p class="px-sub">' +
      (M.length ? "Payouts minus every fee. Profit inside an evaluation isn't counted, because you can't take it out." : "Add what you paid for each account below, and any payouts. You'll see your real total after fees.") + "</p></div>" + cv +
      '<div class="ta-cells">' + cell("Fees paid", money(t.out)) + cell("Paid out to you", money(t.back), t.back ? "px-up" : "") + cell("Accounts running", live.length) + cell("Evaluations passed", tried ? passed + " of " + tried : "None finished") + (passed && t.out ? cell("Fees for each pass", money(t.out / passed)) : "") + "</div>";
    var rank = function (l) { return l.i.live ? l.i.left : 9; };
    cards.innerHTML = L.sort(function (a, b) { return rank(a) - rank(b); }).map(function (l) {
      var x = l.x, i = l.i, c = i.c, on = !A || x.id === A.on, tt = totals(M.filter(function (m) { return m.acc === x.id; })), goal = x.T.account.target - c.pnl, tight = i.live && i.left <= .25;
      return '<article class="ta-card' + (i.live ? "" : " done") + (on ? " on" : "") + '" style="--f:' + ink(x) + '"><header><p class="ta-top"><b>' + esc(x.name) + '</b><span class="ta-st">' + i.st + '</span></p><p class="ta-bal">' + money(c.bal) + '</p><p class="ta-pl">' + (c.pnl > 0 ? "+" : "") + money(c.pnl) + " from " + c.trades.length + (c.trades.length === 1 ? " trade" : " trades") + "</p></header><div class=\"ta-in\">" +
        (i.live ? track(c, x.T.account) + '<p class="ta-room' + (tight ? " tight" : "") + '">' + money(Math.max(0, c.room)) + " before it fails" + (goal > 0 ? ", " + money(goal) + " to go" : ". Target hit") + "</p>" : '<p class="ta-room">' + (i.st === "Passed" ? "You passed this one." : i.st === "Failed" ? "Hit the drawdown on " + nice(c.trades[c.failed].date, { day: "numeric", month: "long" }) + "." : "Closed.") + "</p>") +
        '<p class="ta-fee">' + (tt.out || tt.back ? money(tt.out) + " in fees, " + money(tt.back) + " paid out" : "No fees or payouts added") + "</p>" +
        '<div class="ta-btns">' + (on ? '<span class="ta-on">Open now</span>' : '<button type="button" class="btn small-btn" data-open="' + x.id + '">Open</button>') + (x.stage === "eval" && i.live && goal <= 0 ? '<button type="button" class="btn primary small-btn" data-pass="' + x.id + '">I passed</button>' : "") +
        '<details class="ta-more"><summary aria-label="More for ' + esc(x.name) + '">More</summary><div><button type="button" data-name="' + x.id + '">Rename</button>' + (i.live ? '<button type="button" data-close="' + x.id + '">Close account</button>' : x.stage === "closed" ? '<button type="button" data-back="' + x.id + '">Reopen</button>' : "") + (list.length > 1 ? '<button type="button" data-del="' + x.id + '">Delete</button>' : "") + "</div></details></div></div></article>";
    }).join("");
    var was = form.acc.value; form.acc.innerHTML = list.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + "</option>"; }).join("");
    if (list.some(function (x) { return x.id === was; })) form.acc.value = was; else if (A) form.acc.value = A.on;
    var mo = "";
    log.innerHTML = M.length ? M.map(function (m, i) { return [m, i]; }).sort(function (a, b) { return byDay(b[0], a[0]) || b[1] - a[1]; }).map(function (z) {
      var m = z[0], k = m.d.slice(0, 7), up = m.k === "pay", h = k === mo ? "" : '<h3>' + nice(m.d, { month: "long", year: "numeric" }) + "</h3>"; mo = k;
      return h + '<div class="ta-row"><i class="' + (up ? "in" : "") + '" aria-hidden="true">' + (up ? "↓" : "↑") + "</i><span><b>" + KINDS[m.k] + "</b><small>" + esc((one(m.acc) || { name: "–" }).name) + " · " + nice(m.d, { day: "numeric", month: "short" }) + '</small></span><strong class="' + (up ? "px-up" : "") + '">' + (up ? "+" : "−") + money(+m.amt) + '</strong><button type="button" data-unpay="' + m.id + '" aria-label="Delete this ' + KINDS[m.k].toLowerCase() + '">×</button></div>'; }).join("") : '<p class="ta-none">Nothing here yet. Your fees and payouts will list here by month, like a bank statement.</p>';
  }
  document.addEventListener("click", function (e) { sec.querySelectorAll(".ta-more[open]").forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });
  function paint() { pull(); paintBar(); paintAll(); }
  function addPay() {
    var v = parseFloat(form.amt.value); if (!(v > 0)) { note.textContent = "Type how much it was first."; form.amt.focus(); return; }
    var acc = form.acc.value, k = form.k.value; ensure(); A.money.push({ id: uid(), acc: acc || A.on, d: form.d.value || today(), k: k, amt: v }); save(); form.amt.value = ""; note.textContent = KINDS[k] + " added."; count(k === "pay" ? "payout" : "fee"); paint();
    setTimeout(function () { note.textContent = ""; }, 2500);
  }

  // ----- adding an account -----
  var dlg = document.createElement("dialog"); dlg.className = "ta-dlg"; dlg.setAttribute("aria-labelledby", "ta-h");
  dlg.innerHTML = '<form method="dialog"><h2 id="ta-h">Add an account</h2><p class="small">Your other accounts stay saved. Switch between them at the top of the page.</p><div class="form-grid"><label>Prop firm<select name="firm"><option value="">My own account or another firm</option>' +
    Object.keys(EV.FIRMS).filter(function (k) { return !/old$/.test(k); }).map(function (k) { return '<option value="' + k + '">' + esc(EV.FIRMS[k][0]) + "</option>"; }).join("") + '</select></label><label>Account size<select name="size"></select></label><label>Which stage?<select name="stage"><option value="eval">Evaluation</option><option value="funded">Funded</option></select></label>' +
    '<label>What you paid ($)<input name="paid" type="number" inputmode="decimal" min="0" step="any" placeholder="Leave blank to skip"></label><label class="wide">Name<input name="name" type="text" maxlength="40" placeholder="Named after the firm if you leave this blank"></label></div><p class="small ta-tip"></p>' +
    '<div class="ta-btns"><button type="submit" class="btn primary small-btn" value="ok">Add account</button><button type="submit" class="btn small-btn" value="" formnovalidate>Cancel</button></div></form>';
  document.body.appendChild(dlg); var df = dlg.querySelector("form");
  function sizes() {
    var f = EV.FIRMS[df.firm.value]; df.size.disabled = !f; df.size.innerHTML = f ? Object.keys(f[3]).map(function (s) { return '<option value="' + s + '">' + s / 1000 + "K</option>"; }).join("") : "<option>Set it on the next screen</option>"; if (f && f[3][50000]) df.size.value = 50000;
    tip();
  }
  function tip() { dlg.querySelector(".ta-tip").textContent = df.stage.value === "funded" ? "Funded accounts often have different limits from the evaluation. Check them under Account and rules." : EV.FIRMS[df.firm.value] ? "The target and limits are filled in for you." : ""; }
  df.firm.addEventListener("change", sizes); df.stage.addEventListener("change", tip);
  dlg.addEventListener("close", function () {
    if (dlg.returnValue !== "ok") return;
    var k = df.firm.value, f = EV.FIRMS[k], acc = { start: 50000, target: 3000, maxLoss: 2000 }, s, r;
    if (f) { s = +df.size.value; r = f[3][s]; acc = { start: s, target: r[0], maxLoss: r[1], daily: r[2] || 0, firm: k, dd: f[1], soft: !!f[2], lock: !!f[4], risk: 0, cons: 0 }; }
    var name = df.name.value.trim(); count("add-account");
    add({ name: name || autoName(acc), auto: !name && !f, stage: df.stage.value, T: { account: acc, rules: copy(B.get().rules || []), trades: [] } }, parseFloat(df.paid.value));
    if (window.BXDesk) BXDesk.show(f && df.stage.value === "eval" ? "today" : "account");
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest(".ta-bar button,.ta-all button"); if (!b) return; var d = b.dataset, x;
    if (d.do === "add") { df.reset(); sizes(); dlg.returnValue = ""; dlg.showModal(); }
    else if (d.do === "again") again();
    else if (d.do === "pay") addPay();
    else if (d.open != null) { if (A && d.open !== A.on) { open(d.open); if (b.closest(".ta-all") && window.BXDesk) { BXDesk.show("today"); scrollTo({ top: 0 }); } } }
    else if (d.pass != null) { ensure(); x = one(d.pass) || one(A.on); x.stage = "passed"; save(); count("passed"); add({ name: x.name.replace(/ #\d+$/, "") + " funded", stage: "funded", T: { account: copy(x.T.account), rules: copy(x.T.rules || []), trades: [] } }); if (window.BXDesk) BXDesk.show("account"); }
    else if (d.name != null) { ensure(); x = one(d.name) || one(A.on); var n = prompt("Name for this account", x.name); if (n && n.trim()) { x.name = n.trim().slice(0, 40); delete x.auto; save(); paint(); } }
    else if (d.close != null || d.back != null) { ensure(); x = one(d.close || d.back) || one(A.on); x.stage = d.close != null ? "closed" : "eval"; save(); paint(); }
    else if (d.del) { x = one(d.del); if (!x || !confirm("Delete " + x.name + ", its " + x.T.trades.length + " trades and its fees? This can't be undone.")) return;
      if (A.on === x.id) open(A.list.filter(function (y) { return y !== x; })[0].id);
      A.list = A.list.filter(function (y) { return y.id !== d.del; }); A.money = A.money.filter(function (m) { return m.acc !== d.del; }); A.gone[d.del] = 1; save(); paint(); }
    else if (d.unpay) { A.money = A.money.filter(function (m) { return m.id !== d.unpay; }); A.gone[d.unpay] = 1; save(); paint(); }
  });

  // ----- backups hold every account -----
  document.addEventListener("click", function (e) {
    if (!A || !e.target.closest("#t-export")) return; e.stopPropagation(); pull();
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ accounts: A }, null, 2)], { type: "application/json" })); a.download = "bxtrades-eval-backup-" + today() + ".json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    document.getElementById("backup-msg").textContent = "Backup of all your accounts downloaded.";
  }, true);
  document.addEventListener("change", function (e) {
    if (e.target.id !== "t-import" || !e.target.files[0]) return; e.stopPropagation(); var inp = e.target, msg = document.getElementById("backup-msg");
    inp.files[0].text().then(function (s) {
      var o = JSON.parse(s), S = o && o.accounts;
      if (S && Array.isArray(S.list) && S.list.length && S.list.every(function (x) { return x && x.id && x.T && x.T.account && Array.isArray(x.T.trades); })) {
        if (!confirm("Replace everything here with the backup (" + S.list.length + (S.list.length === 1 ? " account" : " accounts") + ")?")) return;
        A = { on: S.on, list: S.list, money: Array.isArray(S.money) ? S.money.filter(function (m) { return m && KINDS[m.k]; }) : [], gone: {} };
        var x = one(S.on) || S.list[0]; A.on = x.id; x.T.acc = x.id; save(); B.load(copy(x.T));
      } else if (o && o.account && Array.isArray(o.trades)) {
        if (!confirm("Replace the account that's open with the backup (" + o.trades.length + " trades)?")) return;
        if (A) o.acc = A.on; else delete o.acc; B.load(o);
      } else throw 0;
      msg.textContent = "Backup restored.";
    }).catch(function () { msg.textContent = "That file isn't a BXTrades backup."; }).then(function () { inp.value = ""; });
  }, true);

  A = read(); addEventListener("bxt-tracker", paint); paint();
  // desk.js builds the tabs after this file, so the row goes in once it has
  document.addEventListener("DOMContentLoaded", function () { var body = document.querySelector(".dk-body"); if (body) body.before(bar); else document.querySelector(".page .lead").after(bar); paintBar(); });
})();
