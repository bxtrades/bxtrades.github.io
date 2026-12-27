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
    var html = list.map(function (x) { var i = info(x); if (x.id === on) me = i; if (!i.live && x.id !== on) return ""; return '<button type="button" class="ta-chip" data-open="' + x.id + '" aria-pressed="' + (x.id === on) + '"><b>' + esc(x.name) + "</b><small>" + (i.live ? money(i.c.can) + " to lose today" : i.st) + "</small></button>"; }).join("");
    bar.innerHTML = '<div class="ta-chips" role="group" aria-label="Your accounts">' + html + "</div>" + (me && me.st === "Failed" ? '<button type="button" class="btn primary small-btn" data-do="again">Start a new attempt</button>' : "") + '<button type="button" class="ta-add" data-do="add">+ Add an account</button>';
    var row = bar.firstChild, cur = row.querySelector("[aria-pressed=true]"); if (cur) row.scrollLeft = cur.offsetLeft - row.offsetLeft - 20;
    var h = document.querySelector(".add-trade h3"); if (h) h.innerHTML = "Log a trade" + (A && A.list.length > 1 ? "<small>to " + esc((one(on) || {}).name || "") + "</small>" : "");
  }

  // ----- the All accounts tab -----
  var sec = document.createElement("div"); sec.className = "ta-all"; document.querySelector(".table-wrap").before(sec);
  sec.innerHTML = '<div class="px px-hero ta-sum" style="--c:#3f8f63"></div><div class="ta-cards"></div><div class="px ta-pay"><h2>Fees and payouts</h2><form class="form-grid"><label>What was it?<select name="k">' +
    Object.keys(KINDS).map(function (k) { return '<option value="' + k + '">' + KINDS[k] + "</option>"; }).join("") + '</select></label><label>Amount ($)<input name="amt" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 49"></label><label>Account<select name="acc"></select></label><label>Date<input name="d" type="date"></label></form>' +
    '<button type="button" class="btn primary small-btn" data-do="pay">Add it</button> <span class="small" role="status"></span><div class="px-tw"></div></div>';
  var sum = sec.querySelector(".ta-sum"), cards = sec.querySelector(".ta-cards"), form = sec.querySelector("form"), log = sec.querySelector(".px-tw"), note = sec.querySelector("[role=status]");
  form.d.value = today(); form.addEventListener("submit", function (e) { e.preventDefault(); addPay(); });
  function row(k, v, s, c) { return "<li><span>" + k + (s ? "<small>" + s + "</small>" : "") + '</span><b class="' + (c || "") + '">' + v + "</b></li>"; }
  function totals(rows) { var o = { out: 0, back: 0 }; rows.forEach(function (m) { if (m.k === "pay") o.back += +m.amt; else o.out += +m.amt; }); o.net = o.back - o.out; return o; }
  function paintAll() {
    var T = B.get(), list = A ? A.list : [{ id: "", name: autoName(T.account), stage: "eval", T: T }], L = list.map(function (x) { return { x: x, i: info(x) }; }), M = A ? A.money : [], t = totals(M);
    var live = L.filter(function (l) { return l.i.live; }), passed = list.filter(function (x) { return x.stage === "passed"; }).length, lost = L.filter(function (l) { return l.i.st === "Failed" && l.x.stage !== "funded"; }).length, tried = passed + lost;
    sum.innerHTML = "<h2>" + (M.length ? t.net >= 0 ? "You're up this much with prop firms" : "Prop firms have cost you this much" : "Are prop firms paying you?") + '</h2><p class="px-big ' + (t.net < 0 ? "bad" : "") + '"><span>' + (M.length ? money(Math.abs(t.net)) : "$0") + '</span></p><p class="px-sub">' +
      (M.length ? "Payouts minus every fee you've paid. Trading profit inside an evaluation isn't counted, because it isn't money you can take out." : "Add what you paid for each account below, and any payouts. You'll see your real total after fees.") + '</p><ul class="px-rows">' +
      row("Fees paid", money(t.out)) + row("Paid out to you", money(t.back), "", t.back ? "px-up" : "") + row("Accounts running", live.length) +
      row("Evaluations passed", tried ? passed + " of " + tried : "–", tried ? "Finished ones only" : "Shows once one has passed or failed") + (passed && t.out ? row("Fees for each pass", money(t.out / passed), "All your fees, shared across the ones you passed") : "") + "</ul>";
    var rank = function (l) { return l.i.live ? l.i.left : 9; };
    cards.innerHTML = L.sort(function (a, b) { return rank(a) - rank(b); }).map(function (l) {
      var x = l.x, i = l.i, c = i.c, on = !A || x.id === A.on, w = Math.min(1, i.left), tt = totals(M.filter(function (m) { return m.acc === x.id; })), goal = x.T.account.target - c.pnl;
      return '<div class="px ta-card' + (i.live ? "" : " done") + '"><p class="ta-top"><b>' + esc(x.name) + '</b><span class="ta-st s-' + i.st.split(" ")[0].toLowerCase() + '">' + i.st + "</span></p>" +
        (i.live ? '<div class="px-meter" role="img" aria-label="' + Math.round(w * 100) + '% of the drawdown left"><i class="' + (w > .5 ? "" : w > .25 ? "mid" : "low") + '" style="width:' + Math.round(w * 100) + '%"></i></div><p class="ta-room">' + money(Math.max(0, c.room)) + " before it fails</p>" : "") +
        '<ul class="px-rows">' + row("Balance", money(c.bal), c.trades.length + (c.trades.length === 1 ? " trade" : " trades")) + (i.live ? row(goal > 0 ? "Still to make" : "Profit target", goal > 0 ? money(goal) : "Hit", "", goal > 0 ? "" : "px-up") : "") + (tt.out || tt.back ? row("After fees", (tt.net > 0 ? "+" : "") + money(tt.net), money(tt.out) + " paid, " + money(tt.back) + " back", tt.net >= 0 ? "px-up" : "px-dn") : "") + "</ul>" +
        '<div class="ta-btns">' + (on ? '<span class="ta-on">Open now</span>' : '<button type="button" class="px-btn" data-open="' + x.id + '">Open</button>') +
        (x.stage === "eval" && i.live && goal <= 0 ? '<button type="button" class="px-btn" data-pass="' + x.id + '">I passed this one</button>' : "") + '<button type="button" class="px-btn" data-name="' + x.id + '">Rename</button>' +
        (i.live ? '<button type="button" class="px-btn" data-close="' + x.id + '">Close</button>' : x.stage === "closed" ? '<button type="button" class="px-btn" data-back="' + x.id + '">Reopen</button>' : "") + (list.length > 1 ? '<button type="button" class="px-btn" data-del="' + x.id + '">Delete</button>' : "") + "</div></div>";
    }).join("");
    var was = form.acc.value; form.acc.innerHTML = list.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + "</option>"; }).join("");
    if (list.some(function (x) { return x.id === was; })) form.acc.value = was; else if (A) form.acc.value = A.on;
    log.innerHTML = M.length ? "<table><thead><tr><th>Date</th><th>What</th><th>Account</th><th class=\"r\">Amount</th><th></th></tr></thead><tbody>" + M.slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }).map(function (m) {
      return "<tr><td>" + esc(m.d) + "</td><td>" + KINDS[m.k] + "</td><td>" + esc((one(m.acc) || { name: "–" }).name) + '</td><td class="r ' + (m.k === "pay" ? "px-up" : "") + '">' + (m.k === "pay" ? "+" : "−") + money(+m.amt) + '</td><td class="r"><button type="button" class="px-btn" data-unpay="' + m.id + '" aria-label="Delete this ' + KINDS[m.k].toLowerCase() + '">Delete</button></td></tr>'; }).join("") + "</tbody></table>" : "";
  }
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
