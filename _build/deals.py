"""Build /deals: what the BXTRADES code really takes off, checked at each firm's own checkout.

To update: re-check every price at checkout, edit data/deals.json (and its "checked" date), then
    python3 _build/deals.py
The big percentage is checked against the rows, so a typo stops the build.
"""
import datetime, html, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shell import page  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(ROOT, "data/deals.json"), encoding="utf-8"))
day = datetime.date.fromisoformat(D["checked"])
nice = f"{day.day} {day:%B %Y}"
money = lambda v: f"${v:,.2f}"


def card(d):
    best = max((a - b) / a * 100 for _, a, b in d["rows"])
    assert round(best) == d["off"], (d["id"], best)
    rows = "".join(f'<tr><th scope="row">{html.escape(n)}</th><td><s><span class="sr-only">Normally </span>{money(a)}</s></td>'
                   f'<td><b>{money(b)}</b></td><td>{round((a - b) / a * 100)}%</td></tr>' for n, a, b in d["rows"])
    return f"""<section class="dl" id="{d['id']}">
      <div class="dl-l"><p class="dl-off">{'<small>up to</small>' if d['upto'] else ''}<b>{d['off']}%</b><small>off</small></p>
        <h2>{d['firm']}</h2><p class="dl-w">{d['what']}</p>
        <a class="btn{' primary' if d['off'] >= 20 else ''}" href="{d['url']}" target="_blank" rel="sponsored noopener" data-goatcounter-click="deal-{d['id']}">Go to {d['firm']}</a>
        <button class="dl-mini" type="button" data-copy="{D['code']}" aria-label="Copy code {D['code']}"><span>Code</span> <b>{D['code']}</b> <em>Copy</em></button></div>
      <div class="dl-r"><table><caption class="sr-only">{d['firm']}, {d['what']}: prices with and without the code</caption>
        <thead><tr><th scope="col">Account</th><th scope="col">Normal</th><th scope="col">With code</th><th scope="col">Off</th></tr></thead><tbody>{rows}</tbody></table>
        <p class="dl-n">{d['note']}</p></div></section>"""


CSS = """<style>
.dls{max-width:920px;margin:0 auto;padding:clamp(1.6rem,4vw,3rem) 20px 4rem}
.dls h1{font:700 clamp(2.1rem,6vw,3.2rem)/1.08 var(--serif);margin:0 0 .7rem;letter-spacing:-.01em}
.dl-lead{font-size:1.1rem;line-height:1.55;max-width:38rem;margin:0;color:var(--body-ink)}
.dl-ad{margin:1.1rem 0 0;font-size:.95rem;line-height:1.5;max-width:42rem;color:var(--body-ink)}
.dl-ad b{background:var(--hi);color:#1d1c1a;padding:.05em .45em;border-radius:5px;margin-right:.35em}
.dl-top{display:flex;flex-wrap:wrap;gap:1rem 2rem;align-items:center;justify-content:space-between;margin:1.6rem 0 .9rem;padding:1.3rem 1.6rem 1.35rem;background:var(--hi);color:#1d1c1a;border:2px solid #1d1c1a;border-radius:16px 20px 17px 21px/20px 16px 21px 17px}
.dl-top p{margin:0}.dl-k{font-weight:600;font-size:1.02rem}.dl-c{font:700 clamp(2.5rem,9vw,4.2rem)/1.05 var(--mono);letter-spacing:.04em}.dl-both{font-size:1rem}
.dl-copy{font:600 1.1rem var(--sans);min-height:54px;padding:0 1.6rem;background:#fbf9f4;color:#1d1c1a;border:2px solid #1d1c1a;border-radius:12px;cursor:pointer}.dl-copy:hover{background:#fff}
.dl-mini{display:flex;align-items:center;gap:.5rem;margin:.8rem 0 0;padding:.5rem .8rem;min-height:44px;font:500 .95rem var(--sans);color:var(--ink);background:color-mix(in srgb,var(--hi) 30%,var(--card));border:1.5px dashed color-mix(in srgb,var(--ink) 55%,transparent);border-radius:10px;cursor:pointer}
.dl-mini b{font-weight:700;letter-spacing:.05em}.dl-mini em{font-style:normal;text-decoration:underline;text-underline-offset:3px;margin-left:auto}
.dl-date{margin:0 0 1.8rem;font-size:.95rem;color:var(--muted)}.dl-date b{color:var(--ink)}
.dl-old{color:var(--red);display:block}
.dl{display:grid;grid-template-columns:minmax(200px,250px) minmax(0,1fr);gap:1.2rem 2.2rem;background:var(--card);border:1px solid var(--soft-line);border-radius:var(--radius);box-shadow:var(--shadow);padding:1.6rem;margin:0 0 1.2rem}
.dl h2{font:700 1.45rem/1.2 var(--serif);margin:.5rem 0 .15rem}.dl-w{margin:0 0 1rem;color:var(--muted)}
.dl-off{margin:0;display:flex;align-items:baseline;gap:.35rem;color:var(--green);line-height:1}
.dl-off b{font:600 3.3rem/1 var(--mono);letter-spacing:-.05em;font-variant-numeric:tabular-nums}.dl-off small{font-size:1rem;font-weight:600}
.dl .btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px}
.dls .dl table{width:100%;min-width:0;border-collapse:collapse;font-size:.97rem}
.dl th,.dl td{padding:.6rem .3rem;border-bottom:1px solid var(--soft-line);text-align:right;background:none}
.dls .dl tbody th{font-size:inherit;font-weight:500;color:var(--ink)}.dl th:first-child{text-align:left;padding-left:0}.dl td:last-child,.dl th:last-child{padding-right:0}
.dl thead th{font-size:.82rem;font-weight:600;color:var(--muted)!important}
.dl td{font-family:var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}.dl s{color:var(--muted)}
.dl tbody tr:last-child :is(th,td){border-bottom:0}
.dl-n{margin:.7rem 0 0;font-size:.92rem;line-height:1.5;color:var(--muted)}
.dl-q{margin:2.6rem 0 0}.dl-q h2{font:700 1.5rem/1.2 var(--serif);margin:0 0 .5rem}
.dl-q p,.dl-q li{line-height:1.6;max-width:42rem}.dl-q ol{padding-left:1.3rem}.dl-q li{margin:.35rem 0}
@media(max-width:700px){.dl{grid-template-columns:minmax(0,1fr);padding:1.2rem}.dl .btn,.dl-mini,.dl-copy{width:100%}.dl-top{padding:1.1rem 1.2rem 1.2rem}.dls .dl table{font-size:.9rem}.dl th,.dl td{padding:.6rem .2rem}}
</style>"""

main = f"""<main class="dls">
    <h1>Prop firm deals</h1>
    <p class="dl-lead">What my code really takes off, checked at each firm's own checkout.</p>
    <p class="dl-ad"><b>Ad</b>These are affiliate links. If you buy through them I may earn a commission, at no extra cost to you.</p>
    <div class="dl-top">
      <div><p class="dl-k">Use this code at checkout</p><p class="dl-c">{D['code']}</p><p class="dl-both">Works at FundedNext and Traderscale</p></div>
      <button class="dl-copy" type="button" data-copy="{D['code']}">Copy code</button>
    </div>
    <p class="dl-date" data-checked="{D['checked']}">Prices checked <b>{nice}</b>, in US dollars.</p>
    {"".join(card(d) for d in D["deals"])}
    <section class="dl-q"><h2>How to use it</h2><ol>
      <li>Tap the button for the firm you want and pick your account.</li>
      <li>At checkout, look for <b class="mono">{D['code']}</b>. If it isn't there, type it in.</li>
      <li>Check the price dropped before you pay. If it didn't, stop and ask me in the <a href="https://discord.gg/6UCdDEGptX" target="_blank" rel="noopener">Discord</a>.</li></ol></section>
    <section class="dl-q" id="why"><h2>Why are the discounts different?</h2>
      <p>I don't choose them, the firms do. FundedNext sells futures and CFD accounts separately, with separate sales, so the same code can be big on one and small on the other. It's like a shop with half price trainers and full price coats.</p>
      <p>They change often too. If you find a bigger discount somewhere else, use that one.</p></section>
    <section class="dl-q"><h2>Before you buy</h2>
      <p>Most people fail prop firm evaluations, so only spend what you can afford to lose. A discount is never a reason to pick a firm. Pick the one whose rules you can live with.</p>
      <p>These can help first: <a href="/prop-firms">compare the rules</a>, <a href="/simulator">test your odds of passing</a>, or <a href="/learn/">do the free course</a>.</p></section>
  </main>"""

# If nobody has re-checked for two weeks, the page says so by itself.
JS = """<script>(function(){document.querySelectorAll("[data-copy]").forEach(function(b){var t=b.querySelector("em")||b,was=t.textContent,go=function(m){t.textContent=m;clearTimeout(b._t);b._t=setTimeout(function(){t.textContent=was},2500)};
b.addEventListener("click",function(){try{navigator.clipboard.writeText(b.dataset.copy).then(function(){go("Copied ✓")},function(){go("Press and hold to copy")})}catch(e){go("Press and hold to copy")}})});
var e=document.querySelector("[data-checked]"),n=Math.floor((Date.now()-new Date(e.dataset.checked+"T12:00:00Z"))/864e5);
if(n>14){var s=document.createElement("span");s.className="dl-old";s.textContent="That was "+n+" days ago, so these may have changed. Trust the checkout price.";e.appendChild(s)}})()</script>"""

out = page("/deals", "Prop firm deals: what code BXTRADES really takes off | BXTrades",
           "The real discount from code BXTRADES on FundedNext and Traderscale, checked at checkout, with the date it was checked.",
           main, crumbs=[("Home", "/"), ("Tools", "/tools"), ("Prop firm deals", "/deals")], head_extra=CSS, scripts=JS)
open(os.path.join(ROOT, "deals.html"), "w", encoding="utf-8").write(out)
print("deals.html", len(out) // 1024, "KB")
