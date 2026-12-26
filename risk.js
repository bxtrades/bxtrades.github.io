// Risk calculator for any market: forex, gold, stocks, crypto, futures.
// Size = money at risk ÷ distance to the stop.
(function () {
  var root = document.getElementById("rk");
  if (!root) return;
  var KEY = "bxt-risk-any-v1";
  function $(id) { return document.getElementById(id); }
  // Rough units of each currency per 1 USD. Only used when the account and the price are in different currencies,
  // and the visitor can overwrite the rate.
  var RATES_FROM = "21 Dec 2026", PER_USD = { USD: 1, GBP: 0.783, EUR: 0.934, JPY: 161.7, CAD: 1.437, CHF: 0.866, AUD: 1.54, NZD: 1.861 };
  var PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "USD/CHF", "NZD/USD", "EUR/GBP", "GBP/JPY", "EUR/JPY"];
  var FUT = [["MES", "Micro S&P 500 (MES)", 5], ["ES", "S&P 500 (ES)", 50], ["MNQ", "Micro Nasdaq (MNQ)", 2], ["NQ", "Nasdaq (NQ)", 20],
    ["MYM", "Micro Dow (MYM)", 0.5], ["YM", "Dow (YM)", 5], ["M2K", "Micro Russell (M2K)", 5], ["RTY", "Russell (RTY)", 50],
    ["MGC", "Micro gold (MGC)", 10], ["GC", "Gold (GC)", 100], ["MCL", "Micro crude oil (MCL)", 100], ["CL", "Crude oil (CL)", 1000]];
  var PH = { forex: ["1.0710", "1.0690"], gold: ["3645.00", "3635.00"], stocks: ["150.00", "145.00"],
    crypto: ["45000", "44250"], futures: ["28250", "28230"] };
  // Example prices for the pairs and contracts that trade at a very different price from the default one
  var PHX = { "GBP/USD": ["1.2780", "1.2760"], "USD/JPY": ["161.70", "161.40"], "AUD/USD": ["0.6495", "0.6475"], "USD/CAD": ["1.4370", "1.4350"],
    "USD/CHF": ["0.8660", "0.8640"], "NZD/USD": ["0.5375", "0.5355"], "EUR/GBP": ["0.8380", "0.8360"], "GBP/JPY": ["206.60", "206.20"], "EUR/JPY": ["173.10", "172.70"],
    ES: ["7430", "7420"], MES: ["7430", "7420"], GC: ["3645", "3635"], MGC: ["3645", "3635"] };
  // No tidy example for these contracts, so they wait for the visitor's own prices
  var NOEX = { YM: 1, MYM: 1, RTY: 1, M2K: 1, CL: 1, MCL: 1 };
  function ph() { var k = st.m === "forex" ? st.pair : st.m === "futures" ? st.fut : ""; return NOEX[k] ? ["", ""] : PHX[k] || PH[st.m]; }

  $("rk-pair").innerHTML = PAIRS.map(function (p) { return "<option>" + p + "</option>"; }).join("");
  $("rk-fut").innerHTML = FUT.map(function (f) { return '<option value="' + f[0] + '">' + f[1] + "</option>"; }).join("");

  var st = { m: "forex", acc: 10000, ccy: "GBP", pct: 1, pair: "EUR/USD", fut: "MNQ", entry: "", stop: "", by: "price", dist: "", fx: {} };
  var had = false;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { had = true; for (var k in s) st[k] = s[k]; } } catch (e) {}
  // Built-in rates get refreshed now and then: drop saved copies of the old ones
  if (st.fxv !== RATES_FROM) { st.fx = {}; st.fxv = RATES_FROM; }
  // First visit: open on the market they told us they trade (site-wide setting, bxt-market)
  if (!had) { try { var pm = localStorage.getItem("bxt-market"); if (pm && PH[pm]) st.m = pm; } catch (e) {} }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  // A link like /risk?m=gold opens straight on that market
  var qm = new URLSearchParams(location.search).get("m");
  if (qm === "indices") qm = "futures";
  if (qm && PH[qm] && qm !== st.m) { st.m = qm; st.entry = ""; st.stop = ""; st.dist = ""; }
  // Market pages (e.g. /gold-lot-size-calculator) always open on their own market
  var pageM = root.getAttribute("data-m");
  if (pageM && PH[pageM] && pageM !== st.m) { st.m = pageM; st.entry = ""; st.stop = ""; st.dist = ""; }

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

  // The stop can be typed as two prices, or just as how far away it is
  var UNIT = { forex: ["pips", "20"], gold: ["dollars of price", "10"], stocks: ["price per share", "5"], crypto: ["price per coin", "750"], futures: ["points", "20"] };
  var prices = $("rk-entry").closest(".rk-row"), by = document.createElement("div"), far = document.createElement("label");
  by.className = "rk-chips rk-by"; by.setAttribute("role", "group"); by.setAttribute("aria-label", "How to enter your stop");
  by.innerHTML = '<button type="button" data-by="price">Use prices</button><button type="button" data-by="dist">Use distance</button>';
  far.className = "rk-f"; far.innerHTML = 'Stop distance<small id="rk-dist-u"></small><input id="rk-dist" type="number" inputmode="decimal" min="0" step="any">';
  prices.before(by); prices.after(far);
  function pipOf() { return st.m === "forex" ? (/JPY/.test(st.pair) ? 0.01 : 0.0001) : 1; }

  function paintInputs() {
    var dd = st.by === "dist"; prices.hidden = dd; far.hidden = !dd; prices.style.display = dd ? "none" : "";
    by.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.by === (dd ? "dist" : "price"))); });
    $("rk-dist").value = st.dist; $("rk-dist").placeholder = UNIT[st.m][1]; $("rk-dist-u").textContent = "How far your stop is from your entry, in " + UNIT[st.m][0];
    root.querySelectorAll(".rk-mk button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.m === st.m)); });
    root.querySelectorAll("[data-only]").forEach(function (el) { el.hidden = el.dataset.only !== st.m; });
    root.querySelectorAll(".rk-chips [data-r]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.r === +st.pct)); });
    $("rk-acc").value = st.acc; $("rk-ccy").value = st.ccy; $("rk-pct").value = st.pct; $("rk-pair").value = st.pair; $("rk-fut").value = st.fut;
    $("rk-entry").value = st.entry; $("rk-stop").value = st.stop;
    $("rk-entry").placeholder = ph()[0]; $("rk-stop").placeholder = ph()[1];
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
    // Both price boxes empty: work through the example prices shown in them, clearly labelled as an example
    var byD = st.by === "dist", ex = byD ? String(st.dist) === "" : String(st.entry) === "" && String(st.stop) === "" && ph()[0] !== "";
    var eT = ex ? ph()[0] : String(st.entry), sT = ex ? ph()[1] : String(st.stop);
    if (ex) root.setAttribute("data-ex", ""); else root.removeAttribute("data-ex");
    var lossE = 0; // what the rounded size really loses at the stop, in account currency
    $("rk-lad").innerHTML = ""; $("rk-lad-h").hidden = true;
    var acc = +st.acc, pct = +st.pct, e = +eT, s = +sT, dist = byD ? Math.round((+(ex ? UNIT[st.m][1] : st.dist) || 0) * pipOf() * 1e8) / 1e8 : Math.round(Math.abs(e - s) * 1e8) / 1e8;
    var big = $("rk-big"), unit = $("rk-unit"), lines = [], warn = "", note = "";
    if (!(acc > 0) || !(pct > 0)) { big.textContent = "–"; unit.textContent = "Enter your account size and risk"; $("rk-lines").innerHTML = ""; if (jr) jr.hidden = true; $("rk-warn").hidden = true; $("rk-note").textContent = ""; if (window.BXRiskPro) BXRiskPro(null); return; }
    var risk = acc * pct / 100, riskP = risk * rate; // money at risk, in account currency and in the price's currency
    lines.push(["Money at risk", money(risk, st.ccy)]);
    if (byD && !(dist > 0)) {
      big.textContent = "–"; unit.textContent = "Now add how far away your stop is";
    } else if (!byD && (!(e > 0) || !(s > 0) || !dist)) {
      big.textContent = "–"; unit.textContent = !(e > 0) || !(s > 0) ? "Now add your entry and stop" : "Entry and stop can't be the same";
    } else if (st.m === "forex") {
      var pip = /JPY/.test(st.pair) ? 0.01 : 0.0001, units = riskP / dist + 1e-6, lots = Math.floor(units / 1000) / 100;
      big.textContent = num(lots, 2) + " lots"; unit.textContent = "= " + num(Math.floor(units), 0) + " units of " + st.pair.split("/")[0];
      lines.push(["Stop distance", num(dist / pip, 1) + " pips"]);
      if (lots < 0.01) warn = "Your stop is too wide for this risk. Even the smallest trade (0.01 lots) would lose more. Use a tighter stop or a bigger account.";
      lossE = lots * 100000 * dist / rate;
      note = "1 lot = 100,000 units. 0.1 = mini lot, 0.01 = micro lot.";
    } else if (st.m === "gold") {
      var oz = riskP / dist + 1e-9, gl = Math.floor(oz) / 100;
      big.textContent = num(gl, 2) + " lots"; unit.textContent = "= " + num(oz, 1) + " ounces of gold";
      lines.push(["Stop distance", "$" + num(dist, 2)]);
      if (gl < 0.01) warn = "Your stop is too wide for this risk. Even 0.01 lots would lose more.";
      lossE = gl * 100 * dist / rate;
      note = "Gold (XAU/USD): 1 lot = 100 ounces, so a $1 move is $100 per lot. Some brokers differ, so check yours.";
    } else if (st.m === "stocks") {
      var sh = Math.floor(risk / dist + 1e-9);
      big.textContent = num(sh, 0); unit.textContent = sh === 1 ? "share" : "shares";
      lines.push(["Stop distance", money(dist, st.ccy) + " a share"]); if (!byD) lines.push(["Position value", money(sh * e, st.ccy)]);
      lossE = sh * dist;
      if (sh < 1) warn = "Your stop is wider than your risk allows, even for 1 share.";
      else if (!byD && sh * e > acc) warn = "That's more than your account. You'd need margin (borrowed money) to buy this many.";
      note = byD ? "Switch to prices to check if you can afford this many shares." : "Enter prices in your account currency.";
    } else if (st.m === "crypto") {
      var u = risk / dist, val = u * e;
      big.textContent = num(u, u < 1 ? 5 : 3); unit.textContent = "coins";
      lines.push(["Stop distance", money(dist, st.ccy)]); if (!byD) lines.push(["Position value", money(val, st.ccy)]);
      lossE = u * dist;
      if (!byD && val > acc) warn = "That's " + num(val / acc, 1) + "× your account, so you'd need leverage. Remember: leverage makes losses grow just as fast.";
      note = byD ? "Switch to prices to see if you'd need leverage." : "Enter prices in your account currency.";
    } else if (st.m === "futures") {
      var f = FUT.filter(function (x) { return x[0] === st.fut; })[0], per = f[2], c = Math.floor(riskP / (dist * per) + 1e-9);
      big.textContent = num(c, 0); unit.textContent = (c === 1 ? "contract" : "contracts") + " of " + f[0];
      lines.push(["Stop distance", num(dist, 2) + " points"], ["One contract loses", money(dist * per, "USD")]);
      lossE = c * dist * per / rate;
      if (c < 1) {
        var micro = { ES: "MES", NQ: "MNQ", YM: "MYM", RTY: "M2K", GC: "MGC", CL: "MCL" }[f[0]];
        warn = "Even 1 contract would lose more than your risk." + (micro ? " Try the micro (" + micro + "), which is 10× smaller." : " Use a tighter stop or risk less.");
      }
      note = f[0] + " is $" + per + " per point per contract.";
    }
    if (need) note += " Worked out with 1 " + st.ccy + " = " + rate + " " + pc + ".";
    if (ex) note = (byD ? "This is an example distance. Type your own to replace it. " : "These are example prices. Type your own entry and stop to replace them. ") + note;
    if (byD) steps(dist, lossE); else ladder(e, s, dist, eT, sT, lossE);
    if (window.BXRiskPro) BXRiskPro({ loss: lossE, acc: acc, ccy: st.ccy, money: money });
    journalBtn(e, s, eT, sT, !ex && !byD && lossE > 0);
    $("rk-lines").innerHTML = lines.map(function (l) { return "<li><span>" + l[0] + "</span><b>" + l[1] + "</b></li>"; }).join("");
    $("rk-warn").hidden = !warn; $("rk-warn").textContent = warn; $("rk-note").textContent = note;
  }

  // The trade as a ladder: stop, entry, then 1R, 2R and 3R (R = what you lose if the stop is hit)
  function ladder(e, s, dist, eT, sT, loss) {
    if (!(loss > 0) || !dist) return;
    var up = e > s, dec = Math.max((eT.split(".")[1] || "").length, (sT.split(".")[1] || "").length);
    var p = function (v) { return v.toLocaleString("en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
    var rows = [3, 2, 1].map(function (r) { return ["t", r + "R", e + (up ? 1 : -1) * r * dist, "+" + money(loss * r, st.ccy)]; });
    rows.push(["e", "Entry", e, up ? "Buy" : "Sell"], ["s", "Stop", s, "−" + money(loss, st.ccy)]);
    if (rows[0][2] <= 0) return;
    if (!up) rows.reverse(); // selling: stop at the top, targets underneath, like on a chart
    $("rk-lad").className = "rk-lad" + (up ? "" : " short");
    $("rk-lad").innerHTML = rows.map(function (r) { return '<li class="' + r[0] + '"><b>' + r[1] + "</b><span>" + p(r[2]) + "</span><i>" + r[3] + "</i></li>"; }).join("");
    $("rk-lad-h").hidden = false;
  }

  // The same ladder without prices: how far it has to move, not where
  function steps(dist, loss) {
    if (!(loss > 0)) return;
    var n = dist / pipOf(), u = { forex: " pips", futures: " points" }[st.m] || "", f = function (v) { return num(v, 2) + u; };
    $("rk-lad").className = "rk-lad";
    $("rk-lad").innerHTML = [3, 2, 1].map(function (r) { return '<li class="t"><b>' + r + "R</b><span>" + f(n * r) + " your way</span><i>+" + money(loss * r, st.ccy) + "</i></li>"; }).join("") +
      '<li class="s"><b>Stop</b><span>' + f(n) + " against you</span><i>−" + money(loss, st.ccy) + "</i></li>";
    $("rk-lad-h").hidden = false;
  }

  // Send the sized trade to the journal, where it waits for its result
  var jr = document.createElement("p"), cur = null; jr.className = "rk-jr"; jr.hidden = true;
  jr.innerHTML = '<button type="button" class="btn">Save this trade to my journal</button><span role="status"></span>';
  $("rk-lad").after(jr);
  function journalBtn(e, s, eT, sT, ok) {
    cur = ok ? { inst: st.m === "forex" ? st.pair : st.m === "gold" ? "XAU/USD" : st.m === "futures" ? st.fut : st.m === "stocks" ? "Stock" : "Crypto",
      dir: e > s ? "Long" : "Short", entry: eT, stop: sT, size: ($("rk-big").textContent + (/lots/.test($("rk-big").textContent) ? "" : " " + $("rk-unit").textContent.replace(/ of .*/, ""))).trim() } : null;
    jr.hidden = !cur; jr.firstChild.hidden = false; jr.lastChild.textContent = "";
  }
  jr.firstChild.addEventListener("click", function () {
    if (!cur) return;
    var K = "bxt-journal-planned-v1", d = new Date(), two = function (n) { return ("0" + n).slice(-2); }, w;
    try { w = JSON.parse(localStorage.getItem(K) || "[]"); if (!Array.isArray(w)) w = []; } catch (x) { w = []; }
    w.unshift({ id: Date.now().toString(36), inst: cur.inst, dir: cur.dir, entry: cur.entry, stop: cur.stop, size: cur.size, date: d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) });
    try { localStorage.setItem(K, JSON.stringify(w.slice(0, 20))); } catch (x) { jr.lastChild.textContent = "This browser wouldn't save it."; return; }
    jr.firstChild.hidden = true; jr.lastChild.innerHTML = 'Saved. When the trade is over, <a href="/journal">add the result in your journal</a>.';
  });

  function update() { save(); calc(); }
  root.querySelector(".rk-mk").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.m !== st.m) { st.m = b.dataset.m; st.entry = ""; st.stop = ""; st.dist = ""; }
    paintInputs(); update();
  });
  by.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    // Carry the distance across when they already typed prices
    if (b.dataset.by === "dist" && st.by !== "dist" && +st.entry > 0 && +st.stop > 0) st.dist = String(+(Math.abs(st.entry - st.stop) / pipOf()).toFixed(5));
    st.by = b.dataset.by; paintInputs(); update();
  });
  $("rk-dist").addEventListener("input", function () { st.dist = this.value; update(); });
  root.querySelector("#rk-risk-f .rk-chips").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; st.pct = +b.dataset.r; paintInputs(); update();
  });
  [["rk-acc", "acc"], ["rk-pct", "pct"], ["rk-entry", "entry"], ["rk-stop", "stop"]].forEach(function (p) {
    $(p[0]).addEventListener("input", function () { st[p[1]] = this.value; if (p[1] === "pct") root.querySelectorAll(".rk-chips [data-r]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.r === +st.pct)); }); update(); });
  });
  [["rk-ccy", "ccy"], ["rk-pair", "pair"], ["rk-fut", "fut"]].forEach(function (p) {
    $(p[0]).addEventListener("change", function () { st[p[1]] = this.value; if (p[1] !== "ccy") paintInputs(); update(); });
  });
  $("rk-fx").addEventListener("input", function () { st.fx[st.ccy + priceCcy()] = +this.value; update(); });
  paintInputs(); calc();
})();
