"""Builds /consistency-rule-calculator.   python3 _build/consistency.py   (firm limits come from /firms.js in the browser)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shell import page
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FAQ = [("What is a consistency rule?", "It's a cap on how much of your profit can come from one day. With a 40% rule and $3,000 of profit, your best day can be $1,200 at most. Firms use it so nobody passes on a single lucky day."),
       ("Do I fail if I go over it?", "Usually not. At most firms it just moves the finish line: you keep trading until your best day is a small enough share of the total. Check your own firm's wording."),
       ("How do I fix it?", "Make more profit on smaller days. Your best day stays the same, but it becomes a smaller slice of a bigger pie. Trading bigger to catch up can make a new best day and push the line further away."),
       ("Do losing days count?", "They lower your total profit, so your best day becomes a bigger share. That's why a loss after a great day can put you over the limit."),
       ("Is it the same for evaluations and payouts?", "Often not. Many firms use one limit in the evaluation and another, or none, once you're funded. The firm buttons here fill in evaluation limits. For a payout, type in your firm's payout limit and only count profit since your last payout.")]
MAIN = """
  <main class="page cr" id="cr">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li aria-current="page">Consistency rule calculator</li></ol></nav>
    <h1 class="page-title">Consistency rule calculator</h1>
    <p class="lead">Is your best day too big? See if you're inside your prop firm's limit, and how much more you need if you're not.</p>
    <div class="cr-g">
      <div class="cr-in">
        <label>Prop firm<select id="crFirm"></select></label>
        <label>Best day limit (% of your profit)<input id="crPct" type="number" inputmode="decimal" min="1" max="99" step="any"></label>
        <label>Your best day ($)<input id="crBest" type="number" inputmode="decimal" min="0" step="any"></label>
        <label>Total profit so far ($)<small>Losing days included</small><input id="crTotal" type="number" inputmode="decimal" step="any"></label>
        <label>Profit target ($)<small>Leave blank for a payout</small><input id="crTarget" type="number" inputmode="decimal" min="0" step="any"></label>
        <button type="button" class="cr-b" id="crMine" hidden>Use my eval tracker numbers</button>
        <p class="cr-n" id="crNote"></p>
      </div>
      <div class="cr-out" id="crOut" aria-live="polite">
        <p class="cr-ex" id="crEx">Example numbers</p>
        <h2 id="crHead"></h2>
        <div class="cr-bar" aria-hidden="true"><i id="crFill"></i><b id="crMark"></b></div>
        <p class="cr-cap"><span id="crShare"></span><span id="crLim"></span></p>
        <ul id="crRows"></ul>
      </div>
    </div>
    <section class="cr-s"><h2>The maths, in plain English</h2><p>Think of your profit as a pizza. The rule says no single slice can be bigger than, say, 40% of it. You can't shrink a slice you've already cut, so the only fix is a bigger pizza.</p><p>Best day ÷ limit = the total profit you need. If your best day is $1,500 and the limit is 40%, that's $1,500 ÷ 0.40 = <b>$3,750</b>.</p></section>
    <section class="cr-s"><h2>Common questions</h2>%FAQ%</section>
    <p class="cr-s">Next: <a href="/replay">practise an evaluation with this rule switched on</a>, <a href="/simulator">see your odds of passing</a>, or <a href="/prop-firms">compare the firms</a>.</p>
    <p class="small muted cr-s">Education only, not financial advice. Firms change their rules, so check yours before you rely on this.</p>
  </main>"""
CSS = """<style>
.cr-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:18px;margin:22px 0 34px;align-items:start}
.cr-in,.cr-out{padding:22px;border-radius:16px;background:var(--card);border:1px solid var(--rule)}.cr-in{display:grid;gap:14px}
.cr-in label{font-weight:600;font-size:.95rem}.cr-in small{display:block;font-weight:400;color:var(--muted)}.cr-in input,.cr-in select{display:block;width:100%;min-height:46px;margin-top:6px;padding:0 12px;border:1px solid var(--rule);border-radius:10px;background:var(--paper);color:var(--ink);font:500 1.05rem var(--sans)}
.cr-b{min-height:44px;border:1px solid var(--rule);border-radius:10px;background:var(--paper);color:var(--ink);font:600 .95rem var(--sans);cursor:pointer}.cr-n{margin:0;font-size:.9rem;color:var(--muted)}
.cr-out{background:color-mix(in srgb,var(--green) 11%,var(--card));border-color:color-mix(in srgb,var(--green) 35%,var(--card))}.cr-out.over{background:color-mix(in srgb,var(--red) 9%,var(--card));border-color:color-mix(in srgb,var(--red) 32%,var(--card))}
.cr-out h2{margin:0 0 18px;font:600 clamp(1.5rem,4vw,2rem)/1.2 var(--serif)}.cr-ex{margin:0 0 6px;font-size:.88rem;color:var(--muted)}.cr-ex[hidden]{display:none}
.cr-bar{position:relative;height:26px;border-radius:8px;background:var(--card);border:1px solid var(--rule)}.cr-bar i{position:absolute;inset:0 auto 0 0;border-radius:7px;background:var(--green);transition:width .25s}.over .cr-bar i{background:var(--red)}.cr-bar b{position:absolute;top:-6px;bottom:-6px;width:3px;margin-left:-1px;background:var(--ink)}
.cr-cap{display:flex;justify-content:space-between;gap:12px;margin:12px 0 16px;font-size:.95rem}
#crRows{list-style:none;margin:0;padding:0}#crRows li{display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding:11px 0;border-top:1px solid var(--rule)}#crRows b{font-weight:600;white-space:nowrap}
.cr-s{max-width:720px}.cr-s h2{font:600 1.4rem/1.25 var(--serif);margin:28px 0 8px}.cr-s details{border-top:1px solid var(--rule);padding:12px 0}.cr-s summary{cursor:pointer;font-weight:600;min-height:28px}
@media(prefers-reduced-motion:reduce){.cr-bar i{transition:none}}
</style>"""
JS = r"""<script src="/firms.js?v=3"></script><script>
(function () {
  var $ = function (i) { return document.getElementById(i); }, L = BXFirms.list, KEY = "bxt-consistency-v1", touched = false;
  var usd = function (x) { return (x < 0 ? "−" : "") + "$" + Math.abs(x).toLocaleString("en-US", { maximumFractionDigits: Math.abs(x) % 1 > .004 ? 2 : 0, minimumFractionDigits: Math.abs(x) % 1 > .004 ? 2 : 0 }); };
  $("crFirm").innerHTML = "<option value=''>Another firm, or a payout</option>" + Object.keys(L).filter(function (k) { return !L[k].old && !L[k].fx; }).map(function (k) { return "<option value='" + k + "'>" + L[k].name + "</option>"; }).join("");
  var s = { f: "lucid", p: 40, b: 1500, t: 2600, g: 3000 }; try { var o = JSON.parse(localStorage.getItem(KEY)); if (o) { s = o; touched = true; } } catch (e) {}
  function put() { $("crFirm").value = s.f; $("crPct").value = s.p || ""; $("crBest").value = s.b || ""; $("crTotal").value = s.t === 0 || s.t ? s.t : ""; $("crTarget").value = s.g || ""; }
  function show() {
    var f = L[s.f], P = +s.p || 0, b = +s.b || 0, t = +s.t || 0, g = +s.g || 0, out = $("crOut"), rows = [], head, over = false, share = t > 0 ? b / t * 100 : null;
    $("crEx").hidden = touched;
    $("crNote").textContent = f ? (f.cons ? "Evaluation limit, checked " + BXFirms.checked + ". Payouts can use a different one." : f.name + " has no best-day rule in this evaluation.") : "Type in the limit from your firm's rules.";
    if (!(P > 0 && P < 100)) { head = f && !f.cons ? "No limit to worry about here" : "Add your firm's limit"; }
    else if (!b) head = "Add your best day";
    else if (b > Math.max(t, 0) && t > 0 && share > 100) { over = true; head = "Your best day is bigger than your total profit"; }
    else if (t <= 0) { over = true; head = "You need to be in profit first"; }
    else { over = share > P + 1e-9; head = over ? "Over the limit" : g && t < g ? "Inside the limit so far" : "You're inside the limit"; }
    if (P > 0 && P < 100 && b) {
      var need = b / (P / 100), aim = Math.max(need, g), more = aim - t;
      rows.push(["Profit needed for that best day", usd(Math.ceil(need))]);
      if (g) rows.push(["Your real target", usd(Math.ceil(aim))]);
      rows.push(["Still to make", more > 0 ? usd(Math.ceil(more)) : "Nothing, you're there"]);
      if (more > 0) { var cap = Math.max(b, 0); rows.push(["Keep each day under", usd(cap)], ["Good days needed at that size", String(Math.ceil(more / cap - 1e-9))]); }
      else if (g) rows.push(["Biggest day a " + usd(g) + " target allows", usd(Math.floor(g * P / 100))]);
    }
    out.className = "cr-out" + (over ? " over" : ""); $("crHead").textContent = head;
    $("crFill").style.width = Math.min(100, Math.max(0, share || 0)) + "%"; $("crMark").style.left = Math.min(100, P) + "%"; $("crMark").hidden = !P;
    $("crShare").textContent = share == null ? "" : "Best day is " + (Math.round(share * 10) / 10) + "% of profit"; $("crLim").textContent = P ? "Limit " + P + "%" : "";
    $("crRows").innerHTML = rows.map(function (r) { return "<li><span>" + r[0] + "</span><b>" + r[1] + "</b></li>"; }).join("");
  }
  function save() { touched = true; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} show(); }
  $("crFirm").onchange = function () { s.f = this.value; var f = L[s.f]; if (f) { s.p = f.cons || ""; s.g = (f.sizes[50000] || [""])[0]; } put(); save(); };
  [["crPct", "p"], ["crBest", "b"], ["crTotal", "t"], ["crTarget", "g"]].forEach(function (x) { $(x[0]).oninput = function () { s[x[1]] = this.value === "" ? "" : parseFloat(this.value); if (x[1] === "p" && L[s.f] && L[s.f].cons !== s.p) { s.f = ""; $("crFirm").value = ""; } save(); }; });
  try { var T = JSON.parse(localStorage.getItem("bxt-eval-tracker-v1")), days = {}, A = T && T.account || {}; (T && T.trades || []).forEach(function (x) { if (isFinite(+x.result)) days[x.date] = (days[x.date] || 0) + +x.result; }); var D = Object.keys(days).map(function (k) { return days[k]; });
    if (D.length && Math.max.apply(null, D) > 0) { $("crMine").hidden = false; $("crMine").onclick = function () { s.b = Math.max.apply(null, D); s.t = Math.round(D.reduce(function (a, x) { return a + x; }, 0) * 100) / 100; if (+A.target) s.g = +A.target; if (A.cons) { s.p = A.cons; s.f = L[A.firm] && L[A.firm].cons === A.cons ? A.firm : ""; } put(); save(); }; } } catch (e) {}
  put(); show();
})();
</script>"""
ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}) + "</script>"
out = page("/consistency-rule-calculator", "Consistency rule calculator for prop firms | BXTrades",
           "Free consistency rule calculator for Topstep, Lucid, Tradeify and other prop firms. See if your best day is too big and how much more profit you need.",
           MAIN.replace("%FAQ%", "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQ)), current="/tools",
           crumbs=[("Home", "/"), ("Tools", "/tools"), ("Consistency rule calculator", "/consistency-rule-calculator")], head_extra=CSS + ld, scripts=JS)
open(os.path.join(ROOT, "consistency-rule-calculator.html"), "w", encoding="utf-8").write(out); print("built", len(out) // 1024, "KB")
