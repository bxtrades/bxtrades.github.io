// Risk calculator for any market: forex, gold, stocks, crypto, futures.
// Size = money at risk ÷ distance to the stop.
(function () {
  var root = document.getElementById("rk");
  if (!root) return;
  var KEY = "bxt-risk-any-v1";
  function $(id) { return document.getElementById(id); }
  // Rough units of each currency per 1 USD. Only used when the account and the price are in different currencies,
  // and the visitor can overwrite the rate.
  var PER_USD = { USD: 1, GBP: 0.75, EUR: 0.86, JPY: 150, CAD: 1.38, CHF: 0.8, AUD: 1.52, NZD: 1.72 };
  var PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "USD/CHF", "NZD/USD", "EUR/GBP", "GBP/JPY", "EUR/JPY"];
  var FUT = [["MES", "Micro S&P 500 (MES)", 5], ["ES", "S&P 500 (ES)", 50], ["MNQ", "Micro Nasdaq (MNQ)", 2], ["NQ", "Nasdaq (NQ)", 20],
    ["MYM", "Micro Dow (MYM)", 0.5], ["YM", "Dow (YM)", 5], ["M2K", "Micro Russell (M2K)", 5], ["RTY", "Russell (RTY)", 50],
    ["MGC", "Micro gold (MGC)", 10], ["GC", "Gold (GC)", 100], ["MCL", "Micro crude oil (MCL)", 100], ["CL", "Crude oil (CL)", 1000]];
  var PH = { forex: ["1.1650", "1.1630"], gold: ["2650.00", "2640.00"], stocks: ["150.00", "145.00"],
    crypto: ["90000", "88500"], futures: ["21000", "20980"] };

  $("rk-pair").innerHTML = PAIRS.map(function (p) { return "<option>" + p + "</option>"; }).join("");
  $("rk-fut").innerHTML = FUT.map(function (f) { return '<option value="' + f[0] + '">' + f[1] + "</option>"; }).join("");

  var st = { m: "forex", acc: 10000, ccy: "GBP", pct: 1, pair: "EUR/USD", fut: "MNQ", entry: "", stop: "", fx: {} };
  var had = false;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { had = true; for (var k in s) st[k] = s[k]; } } catch (e) {}
  // First visit: open on the market they told us they trade (site-wide setting, bxt-market)
  if (!had) { try { var pm = localStorage.getItem("bxt-market"); if (pm && PH[pm]) st.m = pm; } catch (e) {} }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  // A link like /risk?m=gold opens straight on that market
  var qm = new URLSearchParams(location.search).get("m");
  if (qm === "indices") qm = "futures";
  if (qm && PH[qm] && qm !== st.m) { st.m = qm; st.entry = ""; st.stop = ""; }
  // Market pages (e.g. /gold-lot-size-calculator) always open on their own market
  var pageM = root.getAttribute("data-m");
  if (pageM && PH[pageM] && pageM !== st.m) { st.m = pageM; st.entry = ""; st.stop = ""; }

  function money(v, c) {
    try { return new Intl.NumberFormat("en-GB", { style: "currency", currency: c, currencyDisplay: "narrowSymbol", maximumFractionDigits: v < 100 ? 2 : 0 }).format(v); }
    catch (e) { return c + " " + v.toFixed(2); }
  }
  function num(v, d) { return v.toLocaleString("en-GB", { maximumFractionDigits: d, minimumFractionDigits: 0 }); }
  function priceCcy() {
    if (st.m === "forex") return st.pair.split("/")[1];
    if (st.m === "gold" || st.m === "futures") return "USD";
    return st.ccy; // stocks and crypto: prices typed in the account's currency
  }

  function paintInputs() {
    root.querySelectorAll(".rk-mk button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.m === st.m)); });
    root.querySelectorAll("[data-only]").forEach(function (el) { el.hidden = el.dataset.only !== st.m; });
    root.querySelectorAll(".rk-chips button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.r === +st.pct)); });
    $("rk-acc").value = st.acc; $("rk-ccy").value = st.ccy; $("rk-pct").value = st.pct; $("rk-pair").value = st.pair; $("rk-fut").value = st.fut;
    $("rk-entry").value = st.entry; $("rk-stop").value = st.stop;
    $("rk-entry").placeholder = PH[st.m][0]; $("rk-stop").placeholder = PH[st.m][1];
  }

  function calc() {
    var pc = priceCcy(), need = pc !== st.ccy, fxKey = st.ccy + pc;
    $("rk-fx-f").hidden = !need;
    if (need) {
      $("rk-fx-l").textContent = "Exchange rate: 1 " + st.ccy + " = ? " + pc;
      if (!(st.fx[fxKey] > 0)) st.fx[fxKey] = +(PER_USD[pc] / PER_USD[st.ccy]).toPrecision(4);
      if (document.activeElement !== $("rk-fx")) $("rk-fx").value = st.fx[fxKey];
    }
    var rate = need ? +st.fx[fxKey] : 1;
    var acc = +st.acc, pct = +st.pct, e = +st.entry, s = +st.stop, dist = Math.round(Math.abs(e - s) * 1e8) / 1e8;
    var big = $("rk-big"), unit = $("rk-unit"), lines = [], warn = "", note = "";
    if (!(acc > 0) || !(pct > 0)) { big.textContent = "–"; unit.textContent = "Enter your account size and risk"; $("rk-lines").innerHTML = ""; $("rk-warn").hidden = true; $("rk-note").textContent = ""; return; }
    var risk = acc * pct / 100, riskP = risk * rate; // money at risk, in account currency and in the price's currency
    lines.push(["Money at risk", money(risk, st.ccy)]);
    if (!(e > 0) || !(s > 0) || !dist) {
      big.textContent = "–"; unit.textContent = !(e > 0) || !(s > 0) ? "Now add your entry and stop" : "Entry and stop can't be the same";
    } else if (st.m === "forex") {
      var pip = /JPY/.test(st.pair) ? 0.01 : 0.0001, units = riskP / dist + 1e-6, lots = Math.floor(units / 1000) / 100;
      big.textContent = num(lots, 2) + " lots"; unit.textContent = "= " + num(Math.floor(units), 0) + " units of " + st.pair.split("/")[0];
      lines.push(["Stop distance", num(dist / pip, 1) + " pips"]);
      if (lots < 0.01) warn = "Your stop is too wide for this risk. Even the smallest trade (0.01 lots) would lose more. Use a tighter stop or a bigger account.";
      note = "1 lot = 100,000 units. 0.1 = mini lot, 0.01 = micro lot.";
    } else if (st.m === "gold") {
      var oz = riskP / dist + 1e-9, gl = Math.floor(oz) / 100;
      big.textContent = num(gl, 2) + " lots"; unit.textContent = "= " + num(oz, 1) + " ounces of gold";
      lines.push(["Stop distance", "$" + num(dist, 2)]);
      if (gl < 0.01) warn = "Your stop is too wide for this risk. Even 0.01 lots would lose more.";
      note = "Gold (XAU/USD): 1 lot = 100 ounces, so a $1 move is $100 per lot. Some brokers differ, so check yours.";
    } else if (st.m === "stocks") {
      var sh = Math.floor(risk / dist + 1e-9);
      big.textContent = num(sh, 0); unit.textContent = sh === 1 ? "share" : "shares";
      lines.push(["Stop distance", money(dist, st.ccy) + " a share"], ["Position value", money(sh * e, st.ccy)]);
      if (sh < 1) warn = "Your stop is wider than your risk allows, even for 1 share.";
      else if (sh * e > acc) warn = "That's more than your account. You'd need margin (borrowed money) to buy this many.";
      note = "Enter prices in your account currency.";
    } else if (st.m === "crypto") {
      var u = risk / dist, val = u * e;
      big.textContent = num(u, u < 1 ? 5 : 3); unit.textContent = "coins";
      lines.push(["Stop distance", money(dist, st.ccy)], ["Position value", money(val, st.ccy)]);
      if (val > acc) warn = "That's " + num(val / acc, 1) + "× your account, so you'd need leverage. Remember: leverage makes losses grow just as fast.";
      note = "Enter prices in your account currency.";
    } else if (st.m === "futures") {
      var f = FUT.filter(function (x) { return x[0] === st.fut; })[0], per = f[2], c = Math.floor(riskP / (dist * per) + 1e-9);
      big.textContent = num(c, 0); unit.textContent = (c === 1 ? "contract" : "contracts") + " of " + f[0];
      lines.push(["Stop distance", num(dist, 2) + " points"], ["One contract loses", money(dist * per, "USD")]);
      if (c < 1) {
        var micro = { ES: "MES", NQ: "MNQ", YM: "MYM", RTY: "M2K", GC: "MGC", CL: "MCL" }[f[0]];
        warn = "Even 1 contract would lose more than your risk." + (micro ? " Try the micro (" + micro + "), which is 10× smaller." : " Use a tighter stop or risk less.");
      }
      note = f[0] + " is $" + per + " per point per contract.";
    }
    if (need) note += " Worked out with 1 " + st.ccy + " = " + rate + " " + pc + ".";
    $("rk-lines").innerHTML = lines.map(function (l) { return "<li><span>" + l[0] + "</span><b>" + l[1] + "</b></li>"; }).join("");
    $("rk-warn").hidden = !warn; $("rk-warn").textContent = warn; $("rk-note").textContent = note;
  }

  function update() { save(); calc(); }
  root.querySelector(".rk-mk").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.m !== st.m) { st.m = b.dataset.m; st.entry = ""; st.stop = ""; }
    paintInputs(); update();
  });
  root.querySelector(".rk-chips").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; st.pct = +b.dataset.r; paintInputs(); update();
  });
  [["rk-acc", "acc"], ["rk-pct", "pct"], ["rk-entry", "entry"], ["rk-stop", "stop"]].forEach(function (p) {
    $(p[0]).addEventListener("input", function () { st[p[1]] = this.value; if (p[1] === "pct") root.querySelectorAll(".rk-chips button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.r === +st.pct)); }); update(); });
  });
  [["rk-ccy", "ccy"], ["rk-pair", "pair"], ["rk-fut", "fut"]].forEach(function (p) {
    $(p[0]).addEventListener("change", function () { st[p[1]] = this.value; update(); });
  });
  $("rk-fx").addEventListener("input", function () { st.fx[st.ccy + priceCcy()] = +this.value; update(); });
  paintInputs(); calc();
})();
