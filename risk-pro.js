// Risk calculator: taking profit in parts, costs, and what a losing streak does. risk.js calls BXRiskPro on every change.
(function () {
  var root = document.getElementById("rk"), grid = root && root.querySelector(".rk-grid"); if (!grid) return;
  var KEY = "bxt-risk-tp-v1", S = { tp: [[1, 50], [2, 50], ["", ""]], cost: "", be: true }, last = null;
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.tp) S = o; } catch (e) {}
  var sec = document.createElement("section"); sec.className = "px px-hero px-exit"; sec.style.setProperty("--c", "#3f8f63"); sec.hidden = true;
  sec.innerHTML = '<div class="px-lead"><div id="px-draw"></div><div><h2>What your exit plan pays</h2><p class="px-big"><span id="px-full"></span></p><p class="px-sub" id="px-msg"></p></div></div>' +
    '<div class="px-top"><div><h4>Your plan</h4><div class="px-tp"><span></span><span class="h">Take profit at (R)</span><span class="h">Close this much (%)</span>' +
    [0, 1, 2].map(function (i) { return "<b>" + (i + 1) + '</b><input type="number" inputmode="decimal" min="0" step="0.5" data-i="' + i + '" data-j="0" aria-label="Target ' + (i + 1) + ' in R"><input type="number" inputmode="numeric" min="0" max="100" step="5" data-i="' + i + '" data-j="1" aria-label="Percent closed at target ' + (i + 1) + '">'; }).join("") +
    '</div><p class="px-sub" id="px-left" style="margin:.6rem 0"></p><label class="px-check"><input type="checkbox" id="px-be"> Move my stop to entry after the first target</label><label class="px-costl">Costs for the whole trade <span class="px-sub">(spread and commission)</span><input class="px-in" id="px-cost" type="number" inputmode="decimal" min="0" step="any" placeholder="0"></label></div>' +
    '<div><h4>How it could go</h4><ul class="px-rows" id="px-out"></ul></div></div><h4>If you hit a losing streak at this risk</h4><div class="px-ba three" id="px-streak"></div>';
  grid.after(sec);
  var $ = function (id) { return document.getElementById(id); }, ins = sec.querySelectorAll("[data-i]");
  function fill() { ins.forEach(function (x) { x.value = S.tp[x.dataset.i][x.dataset.j]; }); $("px-be").checked = S.be; $("px-cost").value = S.cost; }
  // Parts are taken in order of distance. Anything not assigned rides to the last target.
  function plan(tp, be) {
    var t = tp.map(function (x) { return [+x[0], +x[1]]; }).filter(function (x) { return x[0] > 0 && x[1] > 0; }).sort(function (a, b) { return a[0] - b[0]; }), used = 0, full = 0;
    if (!t.length) return null;
    t.forEach(function (x) { x[1] = Math.min(x[1], 100 - used); used += x[1]; });
    var left = 100 - used; t[t.length - 1][1] += left;
    t.forEach(function (x) { full += x[0] * x[1] / 100; });
    var one = t[0][0] * t[0][1] / 100, rest = 1 - t[0][1] / 100;
    return { list: t, full: full, first: rest > 0 ? one - (be ? 0 : rest) : null, last: t[t.length - 1][0], left: left, parts: t.length };
  }
  function row(k, v, s, c) { return "<li><span>" + k + (s ? "<small>" + s + "</small>" : "") + '</span><b class="' + (c || "") + '">' + v + "</b></li>"; }
  function paint() {
    sec.hidden = !last; if (!last) return;
    var L = last, m = function (v) { return (v < 0 ? "−" : "") + L.money(Math.abs(v), L.ccy); }, cost = Math.max(0, +S.cost || 0), p = plan(S.tp, S.be);
    if (!p) { $("px-full").textContent = "–"; $("px-draw").innerHTML = ""; $("px-out").innerHTML = ""; $("px-msg").textContent = "Add at least one target and how much to close there."; $("px-left").textContent = ""; }
    else {
      var win = p.full * L.loss - cost, lose = L.loss + cost, need = win > 0 ? lose / (win + lose) : null, plain = p.last * L.loss - cost;
      $("px-left").textContent = p.left > 0 ? "The other " + p.left + "% is held to your last target." : "";
      $("px-full").textContent = (win > 0 ? "+" : "") + m(win); $("px-full").parentNode.className = "px-big" + (win > 0 ? "" : " bad");
      $("px-draw").innerHTML = BXInk.exit(p.list, S.be, "Your exit plan drawn as a price path from entry through each target");
      $("px-out").innerHTML = row("Same thing in R", (Math.round(win / L.loss * 100) / 100) + "R", cost ? "After costs" : "") +
        (p.first != null ? row("If only the first target hits", m(p.first * L.loss - cost), S.be ? "The rest closes at your entry" : "The rest hits your stop", p.first * L.loss - cost >= 0 ? "px-up" : "px-dn") : "") +
        row("If the stop hits first", m(-lose), "", "px-dn") + (need ? row("Win rate to break even", Math.ceil(need * 100) + "%", "Counting only full wins and full losses") : "");
      $("px-msg").textContent = win <= 0 ? "Costs eat the whole win here. Aim further or trade something cheaper." : cost && cost / L.loss > .1 ? "Costs are " + Math.round(cost / L.loss * 100) + "% of your risk, which is a lot. A wider stop with a smaller size cuts that." :
        p.parts > 1 ? "Holding everything to " + p.last + "R would pay " + m(plain) + ". Your plan gives up " + m(plain - win) + " of that in exchange for locking some in early." : "One target keeps it simple: all of it closes at " + p.last + "R.";
    }
    var r = L.loss / L.acc; // the size's real risk, not the typed one
    $("px-streak").innerHTML = [3, 5, 10].map(function (n) { var a = Math.pow(1 - Math.min(r, 1), n), g = 1 / a - 1; return "<div><span>" + n + " losses in a row</span><b>" + m(L.acc * a) + '</b><span>needs +' + (g * 100).toFixed(g < .1 ? 1 : 0) + "% to get back</span></div>"; }).join("");
  }
  sec.addEventListener("input", function (e) {
    var x = e.target; if (x.dataset.i) S.tp[x.dataset.i][x.dataset.j] = x.value; else if (x.id === "px-cost") S.cost = x.value; else if (x.id === "px-be") S.be = x.checked;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (err) {} paint();
  });
  fill();
  window.BXRiskPro = function (o) { last = o && o.loss > 0 && o.acc > 0 ? o : null; paint(); };
  window.BXRiskPro.plan = plan;
})();
