// Trading plan builder: a short form that turns into a one-page plan you can print, copy,
// and send to the journal as your entry checklist. Saves as you type (and syncs if signed in).
(function () {
  var root = document.getElementById("plan");
  if (!root) return;
  var K = "bxt-plan-v1";
  var MARKETS = ["Forex", "Gold", "Index futures (NQ, ES)", "Stocks", "Crypto", "Oil"];
  var SESSIONS = ["Asia", "London open", "New York open", "New York afternoon"];
  var BIAS = ["Daily", "4 hour", "1 hour"], ENTRY = ["15 minute", "5 minute", "1 minute"];
  var MANAGE = [["set", "Set and forget: stop and target, then leave it"], ["be", "Move to breakeven at +1R, then hold to target"],
    ["partial", "Take half at +1R or 2R, trail the rest"], ["trail", "Trail my stop under each higher low (above each lower high when short)"]];
  var NO = ["No new trades 15 minutes either side of big news", "No revenge trade straight after a loss", "Stop for the day when I hit my daily loss limit",
    "No trading when I'm tired, upset or rushed", "Only trade setups that are in this plan"];
  var DEF = { name: "", markets: [], sessions: [], bias: "1 hour", entry: "5 minute", setup: "",
    rules: ["Higher timeframe trend is clear", "Price is at one of my marked levels", "Entry signal on my entry timeframe", "Stop and target set before I click", "Risk is within my plan"],
    risk: 1, maxTrades: 3, dailyLoss: 2, streakStop: 2, manage: "be", no: NO.slice(0, 4), extra: "", review: "Sunday" };
  var P;
  try { P = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  P = Object.assign({}, DEF, P || {});
  function save() { try { localStorage.setItem(K, JSON.stringify(P)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function chips(name, list, sel, multi) {
    return '<div class="pl-chips" data-f="' + name + '">' + list.map(function (v) {
      var on = multi ? sel.indexOf(v) > -1 : sel === v;
      return '<button type="button" aria-pressed="' + on + '" data-v="' + esc(v) + '">' + esc(v) + "</button>";
    }).join("") + "</div>";
  }
  var view = "edit";

  function render() {
    root.innerHTML = '<div class="pl-tabs" role="tablist"><button type="button" role="tab" aria-selected="' + (view === "edit") + '" data-view="edit">1. Build it</button>' +
      '<button type="button" role="tab" aria-selected="' + (view === "plan") + '" data-view="plan">2. My plan</button></div>' + (view === "edit" ? form() : sheet());
  }

  function form() {
    return '<div class="pl-form">' +
      sec("What do you trade?", "Pick the markets you'll stick to. Fewer is better.", chips("markets", MARKETS, P.markets, true)) +
      sec("When do you trade?", "Pick the sessions you can actually be at the screen for.", chips("sessions", SESSIONS, P.sessions, true)) +
      sec("Which timeframes?", "One for direction, one for timing. See the top-down analysis lesson.",
        '<div class="pl-two"><label>Direction (bias)' + sel("bias", BIAS) + '</label><label>Entry' + sel("entry", ENTRY) + "</label></div>") +
      sec("Your setup", "Describe it in a sentence or two, like you'd explain it to a mate.",
        '<textarea data-f="setup" rows="3" aria-label="Your setup" placeholder="e.g. In an uptrend, wait for price to pull back to a marked level, then buy the first break of structure up on the 5-minute.">' + esc(P.setup) + "</textarea>") +
      sec("Entry checklist", "Every box must be ticked before you enter. These can become your journal checklist.",
        '<div class="pl-rules">' + P.rules.map(function (r, i) { return '<input type="text" aria-label="Rule ' + (i + 1) + '" data-rule="' + i + '" value="' + esc(r) + '" placeholder="Rule ' + (i + 1) + '">'; }).join("") +
        (P.rules.length < 8 ? '<button type="button" class="pl-add" data-act="addrule">+ Add a rule</button>' : "") + "</div>") +
      sec("Risk", "These numbers keep you in the game. Most traders risk 1% or less.",
        '<div class="pl-nums">' + num("risk", "Risk per trade", "%", 0.1, 5, 0.1) + num("maxTrades", "Max trades a day", "", 1, 20, 1) +
        num("dailyLoss", "Daily loss limit", "%", 0.5, 10, 0.5) + num("streakStop", "Stop after losses in a row", "", 1, 10, 1) + "</div>" +
        '<p class="pl-hint">At ' + P.risk + "% a trade, " + P.streakStop + " losses in a row costs about " + (Math.round(P.risk * P.streakStop * 10) / 10) + '% of your account. <a href="/risk">Size each trade ›</a></p>') +
      sec("Managing the trade", "Decide now, so you're not deciding with money on the line.",
        '<div class="pl-radio" data-f="manage">' + MANAGE.map(function (m) { return '<button type="button" aria-pressed="' + (P.manage === m[0]) + '" data-v="' + m[0] + '">' + esc(m[1]) + "</button>"; }).join("") + "</div>") +
      sec("When I don't trade", "Tick the ones you'll follow, and add your own.",
        '<div class="pl-checks">' + NO.map(function (n) { return '<label><input type="checkbox" data-no="' + esc(n) + '"' + (P.no.indexOf(n) > -1 ? " checked" : "") + "> " + esc(n) + "</label>"; }).join("") +
        '<input type="text" aria-label="Any other rule" data-f="extra" value="' + esc(P.extra) + '" placeholder="Anything else? e.g. No trading on Fridays"></div>') +
      sec("Review", "When will you look back over your week in the journal?", sel("review", ["Friday", "Saturday", "Sunday", "Monday"])) +
      '<div class="pl-done"><button type="button" class="tst-go" data-view="plan">See my plan ›</button><p class="pl-hint">Saved on this device as you go. Sign in to keep it on every device.</p></div></div>';
  }
  function sec(h, p, inner) { return '<section class="pl-sec"><h2>' + h + "</h2><p>" + p + "</p>" + inner + "</section>"; }
  function sel(f, list) { return '<select aria-label="' + f.charAt(0).toUpperCase() + f.slice(1) + ' day" data-f="' + f + '">' + list.map(function (v) { return "<option" + (P[f] === v ? " selected" : "") + ">" + esc(v) + "</option>"; }).join("") + "</select>"; }
  function num(f, label, unit, min, max, step) {
    return '<label>' + label + '<span><input type="number" inputmode="decimal" data-f="' + f + '" value="' + P[f] + '" min="' + min + '" max="' + max + '" step="' + step + '">' + (unit ? "<em>" + unit + "</em>" : "") + "</span></label>";
  }

  function lines() {
    var m = MANAGE.filter(function (x) { return x[0] === P.manage; })[0];
    var no = P.no.concat(P.extra ? [P.extra] : []);
    return [
      ["Markets", P.markets.length ? P.markets.join(", ") : "Not chosen yet"],
      ["Sessions", P.sessions.length ? P.sessions.join(", ") : "Not chosen yet"],
      ["Timeframes", P.bias + " for direction, " + P.entry + " for entries"],
      ["My setup", P.setup || "Not written yet"],
      ["Entry checklist", P.rules.filter(Boolean)],
      ["Risk", ["Risk " + P.risk + "% per trade", "Max " + P.maxTrades + " trade" + (P.maxTrades == 1 ? "" : "s") + " a day", "Stop for the day at -" + P.dailyLoss + "%", "Stop after " + P.streakStop + " losses in a row"]],
      ["Managing trades", m ? m[1] : ""],
      ["I don't trade when", no],
      ["Review", "Every " + P.review + ", in my journal"]];
  }
  function sheet() {
    return '<article class="pl-sheet" id="pl-sheet"><header><p class="tst-k">My trading plan</p><h2>' + (P.name ? esc(P.name) + "'s plan" : "My trading plan") + "</h2>" +
      '<input type="text" class="pl-nm" data-f="name" value="' + esc(P.name) + '" placeholder="Add your name (optional)"></header>' +
      lines().map(function (l) {
        return '<div class="pl-row"><h3>' + l[0] + "</h3>" + (Array.isArray(l[1]) ? "<ul>" + l[1].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "<p>" + esc(l[1]) + "</p>") + "</div>";
      }).join("") + '<footer>bxtrades.com/plan · Education only, not financial advice.</footer></article>' +
      '<div class="tst-acts pl-acts"><button type="button" class="tst-go" data-act="print">Print or save as PDF</button><button type="button" class="tst-again" data-act="copy">Copy as text</button>' +
      '<button type="button" class="tst-again" data-act="journal">Use my checklist in the journal</button><button type="button" class="tst-again" data-view="edit">Edit</button></div>' +
      '<p class="tst-small" id="pl-msg" aria-live="polite"></p>';
  }
  function asText() {
    return (P.name ? P.name + "'s trading plan" : "My trading plan") + "\n\n" + lines().map(function (l) {
      return l[0].toUpperCase() + "\n" + (Array.isArray(l[1]) ? l[1].map(function (x) { return "- " + x; }).join("\n") : l[1]);
    }).join("\n\n") + "\n\nMade with bxtrades.com/plan";
  }
  function msg(t) { var m = document.getElementById("pl-msg"); if (m) { m.textContent = t; setTimeout(function () { if (m.textContent === t) m.textContent = ""; }, 3500); } }

  root.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.view) { view = b.dataset.view; render(); window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 90);
      if (view === "plan" && window.goatcounter && goatcounter.count) goatcounter.count({ path: "plan-view", title: "Trading plan viewed", event: true }); return; }
    var wrap = b.closest("[data-f]");
    if (wrap && b.dataset.v != null) {
      var f = wrap.dataset.f;
      if (Array.isArray(P[f])) { var i = P[f].indexOf(b.dataset.v); i > -1 ? P[f].splice(i, 1) : P[f].push(b.dataset.v); b.setAttribute("aria-pressed", i === -1); }
      else { P[f] = b.dataset.v; wrap.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }
      save(); return;
    }
    var act = b.dataset.act;
    if (act === "addrule") { P.rules.push(""); save(); render(); var ins = root.querySelectorAll("[data-rule]"); ins[ins.length - 1].focus(); }
    else if (act === "print") { window.print(); }
    else if (act === "copy") { if (navigator.clipboard) navigator.clipboard.writeText(asText()).then(function () { msg("Copied. Paste it into your notes."); }); }
    else if (act === "journal") {
      var rules = P.rules.filter(function (r) { return r.trim(); });
      if (!rules.length) { msg("Add some rules to your checklist first."); return; }
      var cfg = null; try { cfg = JSON.parse(localStorage.getItem("bxt-journal-settings-v1")); } catch (x) {}
      cfg = cfg || { question: "Did you follow your plan?", instruments: ["EUR/USD", "GBP/USD", "Gold", "NAS100", "US500", "BTC", "NQ", "ES"] };
      cfg.steps = rules;
      try { localStorage.setItem("bxt-journal-settings-v1", JSON.stringify(cfg)); } catch (x) {}
      msg("Done. Your journal now uses these " + rules.length + " rules as its checklist.");
    }
  });
  root.addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset.rule != null) { P.rules[+t.dataset.rule] = t.value; }
    else if (t.dataset.no != null) { var i = P.no.indexOf(t.dataset.no); t.checked ? (i < 0 && P.no.push(t.dataset.no)) : (i > -1 && P.no.splice(i, 1)); }
    else if (t.dataset.f) { P[t.dataset.f] = t.type === "number" ? (parseFloat(t.value) || 0) : t.value; if (t.dataset.f === "name") { var h = root.querySelector(".pl-sheet h2"); if (h) h.textContent = t.value ? t.value + "'s plan" : "My trading plan"; } }
    save();
    if (t.type === "number") { var hint = root.querySelector(".pl-nums + .pl-hint"); if (hint) hint.firstChild.textContent = "At " + P.risk + "% a trade, " + P.streakStop + " losses in a row costs about " + (Math.round(P.risk * P.streakStop * 10) / 10) + "% of your account. "; }
  });
  root.addEventListener("change", function (e) { if (e.target.dataset.f && e.target.tagName === "SELECT") { P[e.target.dataset.f] = e.target.value; save(); } });
  render();
})();
