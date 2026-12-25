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
  // Starter plans: the four setups from Level 10 of the course, ready to change
  var START = [
    ["pull", "Trend pullback", "Wait for the dip, then join the trend.", "In an uptrend, wait for price to dip back to an old high. Buy when a candle closes back up. In a downtrend, the same thing upside down.",
      ["The 1-hour chart is making higher highs and higher lows (or the opposite)", "Price has drifted back to an old level, not crashed into it", "A candle has closed back in the trend's direction", "My stop is just past the dip", "The target is at least twice my risk"], "be"],
    ["retest", "Break and retest", "A level breaks. Get in when price comes back.", "Price closes past a level that has held at least twice. Wait for it to come back and touch that level, and get in when a candle closes away from it.",
      ["The level held at least twice before", "A candle closed past it, not just a wick", "Price came back and touched it", "A candle closed away from the level", "The target is at least twice my risk"], "be"],
    ["range", "Range trade", "Buy the bottom, sell the top, skip the middle.", "The market is going sideways between two clear levels. Trade from the edges, and aim for the middle first.",
      ["At least two touches on each side", "Price is at an edge, not in the middle", "A candle has closed back inside the range", "My stop is just outside the range", "No big news is due"], "partial"],
    ["sweep", "Sweep and reverse", "The hardest one. Leave it until last.", "Price pokes past an obvious high or low and closes back inside. Get in only when the last small high or low breaks the other way.",
      ["An obvious high or low was swept", "A candle closed back inside", "The last small low (or high) then broke", "My stop is past the wick", "It's a busy session"], "be"]
  ];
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
  var view = "edit", step = 0;
  // One question at a time: the steps down the side, and what each one is ticked off by (null = always has an answer)
  var STEPS = [["Markets", "markets"], ["Sessions", "sessions"], ["Timeframes", null], ["Your setup", "setup"], ["Checklist", "rules"], ["Risk", "risk"], ["Managing it", null], ["Staying out", "no"], ["Review", null]];
  var K2 = "bxt-plan-day-v1", DAY = new Date().toLocaleDateString("en-CA"), T = null;
  try { T = JSON.parse(localStorage.getItem(K2)); } catch (e) {}
  if (!T || T.d !== DAY) T = { d: DAY, on: [], trades: 0, streak: 0 };
  function saveDay() { try { localStorage.setItem(K2, JSON.stringify(T)); } catch (e) {} }

  // What's filled in, so the progress bar and the ticks agree
  function parts() {
    return { markets: P.markets.length > 0, sessions: P.sessions.length > 0, setup: P.setup.trim().length > 20, rules: P.rules.filter(function (r) { return r.trim(); }).length >= 3,
      risk: P.risk > 0 && P.maxTrades > 0 && P.dailyLoss > 0 && P.streakStop > 0, no: P.no.length > 0 || !!P.extra.trim() };
  }
  var NAMES = { markets: "what you trade", sessions: "when you trade", setup: "your setup", rules: "at least 3 checklist rules", risk: "your risk numbers", no: "when you don't trade" };
  var ART = '<svg class="px-art" viewBox="0 0 190 150" aria-hidden="true"><path class="ink" d="M40 22C80 20 120 21 150 22C151 60 150 100 149 138C110 140 75 139 41 138C40 100 41 60 40 22" style="fill:var(--card)"/><path class="ink" d="M72 14L118 14L116 32L74 32Z" style="fill:#e3b02e"/>' +
    '<path class="ink" d="M56 56l6 7 11-13M56 84l6 7 11-13M56 112l6 7 11-13" style="stroke:var(--green)"/><path class="ink" d="M86 58L134 57M86 86L126 85M86 114L132 113"/></svg>';
  function hero() {
    var d = parts(), ks = Object.keys(d), n = ks.filter(function (k) { return d[k]; }).length, left = ks.filter(function (k) { return !d[k]; }).map(function (k) { return NAMES[k]; });
    var bad = P.risk * P.streakStop > P.dailyLoss + .001 ? "Your daily limit (" + P.dailyLoss + "%) comes before " + P.streakStop + " full losses (" + Math.round(P.risk * P.streakStop * 10) / 10 + "%), so it'll stop you first." : P.risk > 2 ? "Risking " + P.risk + "% a trade is a lot. Ten losses in a row would cost about " + Math.round((1 - Math.pow(1 - P.risk / 100, 10)) * 100) + "% of your account." : "";
    return '<div class="px-lead" style="margin-bottom:0">' + ART + '<div><h2>' + (left.length ? "Your plan so far" : "Your plan is ready") + '</h2><p class="px-big"><span>' + n + " of " + ks.length + '</span></p><div class="px-meter"><i style="width:' + n / ks.length * 100 + '%"></i></div>' +
      '<p class="px-sub">' + (left.length ? "Still to do: " + left.join(", ") + "." : "Now use <strong>Before I trade</strong> every time, and it does its job.") + "</p>" + (bad ? '<p class="px-note">' + bad + "</p>" : "") + "</div></div>";
  }
  function paint() {
    var h = document.getElementById("pl-hero"); if (h) h.innerHTML = hero();
    var l = document.getElementById("pl-live"); if (l) l.innerHTML = paper(false);
    var d = parts(); root.querySelectorAll("[data-p]").forEach(function (x) { x.classList.toggle("ok", !!d[x.dataset.p]); });
  }

  // Before I trade: today's checklist, and a clear yes or no
  function before() {
    var rules = P.rules.filter(function (r) { return r.trim(); }), no = P.no.concat(P.extra.trim() ? [P.extra.trim()] : []);
    var all = rules.length > 0 && rules.every(function (r) { return T.on.indexOf(r) > -1; });
    var stop = T.trades >= P.maxTrades ? "You've had your " + P.maxTrades + " trade" + (P.maxTrades == 1 ? "" : "s") + " for today." : T.streak >= P.streakStop ? "That's " + T.streak + " losses in a row, which is where you said you'd stop." : "";
    var n = rules.filter(function (r) { return T.on.indexOf(r) > -1; }).length, c = stop ? "#c2573f" : all ? "#3f8f63" : "#d9a62a";
    return '<div class="pl-go"><section class="px px-hero" style="--c:' + c + '" aria-live="polite"><h2>' + (stop ? "Today's limit" : "Can I take this trade?") + '</h2><p class="px-big' + (stop ? " bad" : "") + '"><span>' + (stop ? "Done for today" : all ? "Yes, it fits" : "Not yet") + "</span></p>" +
      '<p class="px-sub">' + (stop ? stop + " Close the chart. It'll be there tomorrow." : all ? "It fits your plan. Risk " + P.risk + "% and no more. It can still lose, and that's fine." : rules.length ? n + " of " + rules.length + " ticked. One missing means no trade." : "Your plan has no checklist yet. Add some rules first.") + "</p>" +
      '<div class="pl-cnt"><div><span>Trades today (max ' + P.maxTrades + ')</span><p><button type="button" data-cnt="trades" data-by="-1" aria-label="One fewer trade">−</button><b>' + T.trades + '</b><button type="button" data-cnt="trades" data-by="1" aria-label="One more trade">+</button></p></div>' +
      '<div><span>Losses in a row (max ' + P.streakStop + ')</span><p><button type="button" data-cnt="streak" data-by="-1" aria-label="One fewer loss">−</button><b>' + T.streak + '</b><button type="button" data-cnt="streak" data-by="1" aria-label="One more loss">+</button></p></div></div></section><div class="pl-main">' +
      '<ul class="pl-tick">' + rules.map(function (r) { return '<li><label><input type="checkbox" data-tick="' + esc(r) + '"' + (T.on.indexOf(r) > -1 ? " checked" : "") + "><span>" + esc(r) + "</span></label></li>"; }).join("") + "</ul>" +
      (no.length ? '<div class="px"><h3>My other rules</h3><ul>' + no.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" : "") +
      '<div class="tst-acts"><button type="button" class="tst-go" data-act="took"' + (all && !stop ? "" : " disabled") + '>I took it, clear the ticks</button><button type="button" class="tst-again" data-act="clear">Clear the ticks</button><a class="tst-again" href="/risk">Size it</a></div>' +
      '<p class="pl-hint" style="text-align:center">Everything resets each day. This checks a trade against your own rules. It doesn\'t tell you if the trade will win.</p></div></div>';
  }

  function tab(v, t) { return '<button type="button" role="tab" aria-selected="' + (view === v) + '" data-view="' + v + '">' + t + "</button>"; }
  function render() {
    root.innerHTML = '<div class="pl-tabs" role="tablist">' + tab("edit", "Build it") + tab("plan", "My plan") + tab("go", "Before I trade") + "</div>" +
      (view === "edit" ? '<div class="pl-split">' + form() + '<aside class="pl-live" id="pl-live" aria-label="Your plan so far"></aside></div>' : view === "go" ? before() : sheet());
    if (view === "edit") paint();
  }
  function starters() {
    return '<section class="pl-sec"><h2>Stuck? Start from one of these</h2><p>Pick a setup from Level 10 of the course and it fills in the setup and checklist. Change anything you like.</p><div class="pl-start">' + START.map(function (x) {
      return '<button type="button" data-start="' + x[0] + '" aria-pressed="' + (P.setup === x[3]) + '"><b>' + x[1] + "</b>" + x[2] + "</button>"; }).join("") + "</div></section>";
  }

  function form() {
    var S = [
      sec("markets|What do you trade?", "Pick the markets you'll stick to. Fewer is better.", chips("markets", MARKETS, P.markets, true)),
      sec("sessions|When do you trade?", "Pick the sessions you can actually be at the screen for.", chips("sessions", SESSIONS, P.sessions, true)),
      sec("Which timeframes?", "One for direction, one for timing. See the top-down analysis lesson.",
        '<div class="pl-two"><label>Direction (bias)' + sel("bias", BIAS) + '</label><label>Entry' + sel("entry", ENTRY) + "</label></div>"),
      sec("setup|Your setup", "Describe it in a sentence or two, like you'd explain it to a mate.",
        '<textarea data-f="setup" rows="3" aria-label="Your setup" placeholder="e.g. In an uptrend, wait for price to pull back to a marked level, then buy the first break of structure up on the 5-minute.">' + esc(P.setup) + "</textarea>"),
      sec("rules|Entry checklist", "Every box must be ticked before you enter. These can become your journal checklist.",
        '<div class="pl-rules">' + P.rules.map(function (r, i) { return '<input type="text" aria-label="Rule ' + (i + 1) + '" data-rule="' + i + '" value="' + esc(r) + '" placeholder="Rule ' + (i + 1) + '">'; }).join("") +
        (P.rules.length < 8 ? '<button type="button" class="pl-add" data-act="addrule">+ Add a rule</button>' : "") + "</div>"),
      sec("risk|Risk", "These numbers keep you in the game. Most traders risk 1% or less.",
        '<div class="pl-nums">' + num("risk", "Risk per trade", "%", 0.1, 5, 0.1) + num("maxTrades", "Max trades a day", "", 1, 20, 1) +
        num("dailyLoss", "Daily loss limit", "%", 0.5, 10, 0.5) + num("streakStop", "Stop after losses in a row", "", 1, 10, 1) + "</div>" +
        '<p class="pl-hint">At ' + P.risk + "% a trade, " + P.streakStop + " losses in a row costs about " + (Math.round(P.risk * P.streakStop * 10) / 10) + '% of your account. <a href="/risk">Size each trade ›</a></p>'),
      sec("Managing the trade", "Decide now, so you're not deciding with money on the line.",
        '<div class="pl-radio" data-f="manage">' + MANAGE.map(function (m) { return '<button type="button" aria-pressed="' + (P.manage === m[0]) + '" data-v="' + m[0] + '">' + esc(m[1]) + "</button>"; }).join("") + "</div>"),
      sec("no|When I don't trade", "Tick the ones you'll follow, and add your own.",
        '<div class="pl-checks">' + NO.map(function (n) { return '<label><input type="checkbox" data-no="' + esc(n) + '"' + (P.no.indexOf(n) > -1 ? " checked" : "") + "> " + esc(n) + "</label>"; }).join("") +
        '<input type="text" aria-label="Any other rule" data-f="extra" value="' + esc(P.extra) + '" placeholder="Anything else? e.g. No trading on Fridays"></div>'),
      sec("Review", "When will you look back over your week in the journal?", sel("review", ["Friday", "Saturday", "Sunday", "Monday"])) ];
    return '<nav class="pl-rail" aria-label="Steps">' + STEPS.map(function (x, i) {
        return '<button type="button" data-step="' + i + '"' + (x[1] ? ' data-p="' + x[1] + '"' : ' class="ok"') + (i === step ? ' aria-current="step"' : "") + "><i>" + (i + 1) + "</i><span>" + x[0] + "</span></button>"; }).join("") + "</nav>" +
      '<div class="pl-form"><div class="pl-card">' + S[step] + (step === 3 ? starters() : "") + '<div class="pl-step">' +
      (step ? '<button type="button" class="tst-again" data-step="' + (step - 1) + '">Back</button>' : "<span></span>") +
      (step < S.length - 1 ? '<button type="button" class="tst-go" data-step="' + (step + 1) + '">Next: ' + STEPS[step + 1][0].toLowerCase() + "</button>" : '<button type="button" class="tst-go" data-view="plan">See my plan</button>') +
      '</div></div><section class="px px-hero pl-hero" id="pl-hero" style="--c:#d9a62a" aria-live="polite"></section><p class="pl-hint">Saved on this device as you go. Sign in to keep it on every device.</p></div>';
  }
  function sec(h, p, inner) { var k = h.split("|"); if (k[1]) h = k[1]; return '<section class="pl-sec"' + (k[1] ? ' data-p="' + k[0] + '"' : "") + "><h2>" + (k[1] ? '<i aria-hidden="true"></i>' : "") + h + "</h2><p>" + p + "</p>" + inner + "</section>"; }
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
  function sheet() { return paper(true) + acts(); }
  function paper(full) {
    return '<article class="pl-sheet"' + (full ? ' id="pl-sheet"' : "") + '><header><p class="tst-k">My trading plan</p><h2>' + (P.name ? esc(P.name) + "'s plan" : "My trading plan") + "</h2>" +
      '<input type="text" class="pl-nm" data-f="name" value="' + esc(P.name) + '" placeholder="Add your name (optional)"></header>' +
      lines().map(function (l) {
        return '<div class="pl-row"><h3>' + l[0] + "</h3>" + (Array.isArray(l[1]) ? "<ul>" + l[1].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "<p" + (/^Not (chosen|written) yet$/.test(l[1]) ? ' class="no"' : "") + ">" + esc(l[1]) + "</p>") + "</div>";
      }).join("") + '<footer>bxtrades.com/plan · Education only, not financial advice.</footer></article>';
  }
  function acts() {
    return '<div class="tst-acts pl-acts"><button type="button" class="tst-go" data-act="print">Print or save as PDF</button><button type="button" class="tst-again" data-act="copy">Copy as text</button>' +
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
    if (b.dataset.start) {
      var st = START.filter(function (x) { return x[0] === b.dataset.start; })[0], own = P.setup.trim() && !START.some(function (x) { return x[3] === P.setup; });
      if (own && !confirm("This replaces the setup and checklist you've written. Carry on?")) return;
      P.setup = st[3]; P.rules = st[4].slice(); P.manage = st[5]; save(); render(); return;
    }
    if (b.dataset.cnt) { T[b.dataset.cnt] = Math.max(0, T[b.dataset.cnt] + +b.dataset.by); saveDay(); keep('[data-cnt="' + b.dataset.cnt + '"][data-by="' + b.dataset.by + '"]'); return; }
    if (b.dataset.act === "took" || b.dataset.act === "clear") { T.on = []; if (b.dataset.act === "took") T.trades++; saveDay(); render(); return; }
    if (b.dataset.step) { step = +b.dataset.step; render(); var cd = root.querySelector(".pl-card"); if (cd.getBoundingClientRect().top < 60) window.scrollTo(0, cd.getBoundingClientRect().top + window.scrollY - 80); var nb = root.querySelector('.pl-rail [data-step="' + step + '"]'); if (nb) { nb.focus({ preventScroll: true }); nb.parentNode.scrollLeft = nb.offsetLeft - 60; } return; }
    if (b.dataset.view) { view = b.dataset.view; render(); window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 90);
      if (view === "plan" && window.goatcounter && goatcounter.count) goatcounter.count({ path: "plan-view", title: "Trading plan viewed", event: true }); return; }
    var wrap = b.closest("[data-f]");
    if (wrap && b.dataset.v != null) {
      var f = wrap.dataset.f;
      if (Array.isArray(P[f])) { var i = P[f].indexOf(b.dataset.v); i > -1 ? P[f].splice(i, 1) : P[f].push(b.dataset.v); b.setAttribute("aria-pressed", i === -1); }
      else { P[f] = b.dataset.v; wrap.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }
      save(); paint(); return;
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
  function keep(q) { render(); var x = root.querySelector(q); if (x) x.focus({ preventScroll: true }); }  // redraw without losing the keyboard's place
  root.addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset.tick != null) { var j = T.on.indexOf(t.dataset.tick); t.checked ? j < 0 && T.on.push(t.dataset.tick) : j > -1 && T.on.splice(j, 1); saveDay(); keep('[data-tick="' + CSS.escape(t.dataset.tick) + '"]'); return; }
    if (t.dataset.rule != null) { P.rules[+t.dataset.rule] = t.value; }
    else if (t.dataset.no != null) { var i = P.no.indexOf(t.dataset.no); t.checked ? (i < 0 && P.no.push(t.dataset.no)) : (i > -1 && P.no.splice(i, 1)); }
    else if (t.dataset.f) { P[t.dataset.f] = t.type === "number" ? (parseFloat(t.value) || 0) : t.value; if (t.dataset.f === "name") { var h = root.querySelector(".pl-sheet h2"); if (h) h.textContent = t.value ? t.value + "'s plan" : "My trading plan"; } }
    save();
    if (t.type === "number") { var hint = root.querySelector(".pl-nums + .pl-hint"); if (hint) hint.firstChild.textContent = "At " + P.risk + "% a trade, " + P.streakStop + " losses in a row costs about " + (Math.round(P.risk * P.streakStop * 10) / 10) + "% of your account. "; }
    if (view === "edit") paint();
  });
  (function () { var d = parts(), i = STEPS.findIndex(function (x) { return x[1] && !d[x[1]]; }); step = i < 0 ? 0 : i; })();
  root.addEventListener("change", function (e) { if (e.target.dataset.f && e.target.tagName === "SELECT") { P[e.target.dataset.f] = e.target.value; save(); if (view === "edit") paint(); } });
  render();
})();
