// Eval tracker: works out how much room is left, following the firm's own drawdown rules.
// Loaded before script.js, which draws the chart with the fail line from BXEval.compute().
(function () {
  // Same numbers as the pass simulator and prop calculator: [target, drawdown, daily limit]. Update all three together.
  var FIRMS = {
    topstep: ["Topstep (Trading Combine)", "eod", 0, { 50000: [3000, 2000, 1000], 100000: [6000, 3000, 2000], 150000: [9000, 4500, 3000] }],
    apex: ["Apex (Intraday)", "intraday", 0, { 25000: [1500, 1000, 0], 50000: [3000, 2000, 0], 100000: [6000, 3000, 0], 150000: [9000, 4000, 0] }],
    tpt: ["Take Profit Trader (Test)", "eod", 0, { 25000: [1500, 1500, 0], 50000: [3000, 2000, 0], 75000: [4500, 2500, 0], 100000: [6000, 3000, 0], 150000: [9000, 4500, 0] }],
    mffu: ["My Funded Futures (Rapid)", "eod", 0, { 25000: [1500, 1000, 0], 50000: [3000, 2000, 0], 100000: [6000, 3000, 0], 150000: [9000, 4500, 0] }],
    tradeify: ["Tradeify (Growth)", "eod", 1, { 25000: [1500, 1000, 600], 50000: [3000, 2000, 1250], 100000: [6000, 3500, 2500], 150000: [9000, 5000, 3750] }]
  };
  function byDate(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }
  function localToday() { return new Date().toLocaleDateString("en-CA"); }

  // Walks through the trades like the firm would. floors[i] is the fail line in force after trade i (0 = start).
  function compute(T, today) {
    today = today || localToday();
    var A = T.account, S = +A.start, M = +A.maxLoss, type = A.dd || "static", cap = A.lock === false ? Infinity : S;
    var tr = T.trades.slice().sort(byDate), bal = S, peak = S, floor = S - M, floors = [floor], failed = -1, days = [], day = null;
    function raise() { if (type !== "static") floor = Math.max(floor, Math.min(peak - M, cap)); }
    tr.forEach(function (t, i) {
      if (!day || day.date !== t.date) {
        if (day && type === "eod") { peak = Math.max(peak, bal); raise(); }
        day = { date: t.date, pnl: 0, n: 0, open: bal, floor: floor }; days.push(day);
      }
      bal += +t.result; day.pnl += +t.result; day.n++; day.close = bal;
      if (failed < 0 && bal <= floor) failed = i;
      if (type === "intraday") { peak = Math.max(peak, bal); raise(); day.floor = floor; }
      floors.push(floor);
    });
    // A finished day has already moved an end-of-day line
    if (day && type === "eod" && day.date < today) { peak = Math.max(peak, bal); raise(); }
    var todayPnl = day && day.date === today ? day.pnl : 0, room = bal - floor, D = +A.daily || 0, dayRoom = D ? D + todayPnl : null;
    return { bal: bal, pnl: bal - S, floor: floor, floors: floors, failed: failed, days: days, trades: tr, today: todayPnl, room: room, dayRoom: dayRoom,
      can: Math.max(0, dayRoom == null ? room : Math.min(room, dayRoom)), by: dayRoom != null && dayRoom < room ? "day" : "dd" };
  }
  window.BXEval = { compute: compute, FIRMS: FIRMS };
  if (!window.document || !document.getElementById("t-add")) return;

  var $ = function (id) { return document.getElementById(id); };
  function money(n) { return (n < 0 ? "−$" : "$") + Math.round(Math.abs(n)).toLocaleString("en-US"); }
  function row(k, v, sub, cls) { return "<li><span>" + k + (sub ? "<small>" + sub + "</small>" : "") + '</span><b class="' + (cls || "") + '">' + v + "</b></li>"; }

  // ----- extra settings -----
  var grid = document.querySelector("#setup .form-grid"), box = document.createElement("div");
  box.className = "form-grid";
  box.innerHTML = '<label>Prop firm<select id="acc-firm"><option value="">My own account or another firm</option>' + Object.keys(FIRMS).map(function (k) { return '<option value="' + k + '">' + FIRMS[k][0] + "</option>"; }).join("") + '</select></label>' +
    '<label>Account size<select id="acc-size"></select></label>' +
    '<label>Drawdown type<select id="acc-dd"><option value="static">Static (never moves)</option><option value="eod">End-of-day trailing</option><option value="intraday">Intraday trailing</option></select></label>' +
    '<label>Usual risk per trade ($)<input type="number" id="acc-risk" min="0" step="10" placeholder="e.g. 250"></label>' +
    '<label>Best day limit (% of profit)<input type="number" id="acc-cons" min="0" max="100" step="5" placeholder="Leave blank if none"></label>' +
    '<label class="px-check"><input type="checkbox" id="acc-lock"> Trailing stops at my starting balance</label>' +
    '<label class="px-check"><input type="checkbox" id="acc-soft"> Daily limit only pauses the day</label>';
  grid.before(box);
  function sizes(sel) {
    var f = FIRMS[$("acc-firm").value]; $("acc-size").disabled = !f;
    $("acc-size").innerHTML = f ? Object.keys(f[3]).map(function (s) { return '<option value="' + s + '">' + s / 1000 + "K</option>"; }).join("") : "<option>Type it below</option>";
    if (f) $("acc-size").value = f[3][sel] ? sel : f[3][50000] ? 50000 : Object.keys(f[3])[0];
  }
  function applyFirm() {
    var f = FIRMS[$("acc-firm").value]; if (!f) return;
    var s = +$("acc-size").value, r = f[3][s];
    $("acc-start").value = s; $("acc-target").value = r[0]; $("acc-maxloss").value = r[1]; $("acc-daily").value = r[2] || "";
    $("acc-dd").value = f[1]; $("acc-soft").checked = !!f[2]; $("acc-lock").checked = true;
  }
  $("acc-firm").addEventListener("change", function () { sizes(); applyFirm(); });
  $("acc-size").addEventListener("change", applyFirm);
  window.BXEval.fill = function (A) {
    $("acc-firm").value = FIRMS[A.firm] ? A.firm : ""; sizes(A.start);
    $("acc-dd").value = A.dd || "static"; $("acc-risk").value = A.risk || ""; $("acc-cons").value = A.cons || "";
    $("acc-lock").checked = A.lock !== false; $("acc-soft").checked = !!A.soft;
  };
  window.BXEval.read = function () {
    var risk = parseFloat($("acc-risk").value), cons = parseFloat($("acc-cons").value);
    return { firm: $("acc-firm").value, dd: $("acc-dd").value, lock: $("acc-lock").checked, soft: $("acc-soft").checked, risk: risk > 0 ? risk : 0, cons: cons > 0 && cons <= 100 ? cons : 0 };
  };

  // ----- the panel -----
  var panel = document.createElement("section"); panel.className = "px px-hero px-eval"; panel.style.setProperty("--c", "#3f8f63"); panel.setAttribute("aria-live", "polite");
  document.querySelector(".page .lead").after(panel);
  var dayBox = document.createElement("section"); dayBox.className = "px"; dayBox.hidden = true;
  document.querySelector(".chart-box").after(dayBox);

  window.BXEval.paint = function (T) {
    var A = T.account, c = compute(T), won = c.pnl >= A.target, left = A.target - c.pnl;
    var losses = c.trades.filter(function (t) { return t.result < 0; }), avgL = losses.length ? -losses.reduce(function (s, t) { return s + t.result; }, 0) / losses.length : 0;
    var risk = A.risk || (losses.length >= 3 ? avgL : 0), best = Math.max.apply(null, [0].concat(c.days.map(function (d) { return d.pnl; })));
    var rows = "", note = "", head, big, sub, cls = "";
    if (c.failed >= 0) {
      head = "This attempt hit the drawdown"; big = money(c.bal); cls = "bad";
      sub = "Your balance touched the fail level on " + c.trades[c.failed].date + ". Read back through the days below to see where it slipped, then clear your trades to start fresh.";
    } else if (c.dayRoom != null && c.dayRoom <= 0) {
      head = "You're done for today"; big = "$0"; cls = "bad";
      sub = "You've reached your daily loss limit." + (A.soft ? " Your firm pauses the day, but the account is still alive." : " Stop here.");
    } else {
      head = "You can lose this much today"; big = money(c.can);
      sub = c.by === "day" ? "Your daily limit is the closest one. The account itself has " + money(c.room) + " of room." : "Your drawdown is the closest limit" + (c.dayRoom != null ? ", even before the daily one." : ".");
    }
    var frac = Math.max(0, Math.min(1, c.room / A.maxLoss)), mc = frac > .5 ? "" : frac > .25 ? "mid" : "low";
    if (c.failed < 0) {
      rows += row("Account fails at", money(c.floor), A.dd === "eod" ? "Moves up after your best closing days" : A.dd === "intraday" ? "Moves up with every new high" : "Never moves");
      if (risk > 0) {
        var a = Math.floor(c.can / risk + 1e-9), b = Math.floor(c.room / risk + 1e-9);
        rows += row("Full losses left", a + " today, " + b + " in total", "At " + money(risk) + " a trade" + (A.risk ? "" : " (your average loss)"), b <= 3 ? "px-dn" : "");
      } else rows += row("Full losses left", "–", "Add your usual risk per trade in the settings");
      if (won) rows += row("Profit target", "Hit", "You need " + money(A.target) + " and have " + money(c.pnl), "px-up");
      else {
        var per = c.days.length ? c.pnl / c.days.length : 0;
        rows += row("Still to make", money(left), c.days.length >= 5 && per > 0 ? "About " + Math.ceil(left / per) + " more trading days at your average of " + money(per) + " a day" : "A pace shows after 5 trading days in profit");
      }
      if (A.cons && c.pnl > 0 && best > 0) {
        var share = Math.round(best / c.pnl * 100), need = Math.ceil(best / (A.cons / 100));
        rows += row("Best day", share + "% of profit", share > A.cons ? "Limit is " + A.cons + "%. You'd need " + money(need) + " total profit to balance that day out" : "Inside the " + A.cons + "% limit", share > A.cons ? "px-dn" : "px-up");
      }
      if (risk > 0 && risk > c.can && c.can > 0) note = "One normal loss would break a limit. Trade smaller or stop for the day.";
      else if (risk > 0 && c.room / risk < 5) note = "Fewer than 5 losses of room. Most traders see a run of 5 sooner or later, so halving your size buys time.";
      else if (won) note = "You've reached the target. Check your firm's minimum days and best day rules before you stop.";
      else if (A.dd === "intraday") note = "Your firm also counts open profit, which this can't see. If a trade was well up before you closed it, your real fail level is higher than shown.";
    }
    var used = mc === "low" ? "var(--red)" : mc === "mid" ? "#e08a2c" : "#3f8f63";
    panel.innerHTML = '<div class="px-lead">' + BXInk.dial(c.failed >= 0 ? 0 : frac, used, Math.round(frac * 100) + "% of your drawdown is left") + '<div><h2>' + head + '</h2><p class="px-big ' + cls + '"><span>' + big + "</span></p><p class=\"px-sub\">" + sub + "</p>" +
      (c.failed < 0 ? '<p class="px-sub">' + (c.room > A.maxLoss ? "Full drawdown available, plus " + money(c.room - A.maxLoss) + " of profit on top</p>" : money(Math.max(0, c.room)) + " of your " + money(A.maxLoss) + " drawdown left</p>") : "") +
      "</div></div>" + (rows ? '<ul class="px-rows">' + rows + "</ul>" : "") + (note ? '<p class="px-note">' + note + "</p>" : "");
    dayBox.hidden = !c.days.length;
    dayBox.innerHTML = '<h2>Day by day</h2><div class="px-tw"><table><thead><tr><th>Day</th><th class="r">Trades</th><th class="r">Result</th><th class="r">Balance</th><th class="r">Fail level that day</th></tr></thead><tbody>' +
      c.days.slice().reverse().slice(0, 30).map(function (d) { return "<tr><td>" + new Date(d.date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) + '</td><td class="r">' + d.n + '</td><td class="r ' + (d.pnl >= 0 ? "px-up" : "px-dn") + '">' + (d.pnl > 0 ? "+" : "") + money(d.pnl) + '</td><td class="r">' + money(d.close) + '</td><td class="r">' + money(d.floor) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    return c;
  };
})();
