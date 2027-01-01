"""Build /prop-firms: the big futures prop firms' 50K evaluations, side by side.

Every figure comes from the firm's own website or help centre (links in SOURCES).
The calculators read firms.js, so update that too.
Rules and prices change often: re-check each row and update CHECKED when you do.
    python3 _build/propfirms.py
"""
import html, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shell import page  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECKED = "1 January 2027"
CHECKED_ISO = "2027-01-01"
esc = html.escape

# One row per firm: its main 50K evaluation. price = list price before any discount code.
# monthly: True if the evaluation rebills every month until you pass.
# dd / fdd: drawdown type in the evaluation / once funded ("eod" or "intraday").
FIRMS = [
    dict(id="topstep", name="Topstep", plan="Trading Combine 50K", price=49, monthly=True, act=149,
         act_note="or $95/mo with no activation fee", target=3000, mll=2000, dd="eod", fdd="eod",
         dll="Optional $1,000", dll_k=1, cons="55%", cons_n=55, days=2, split="90%", split_n=90,
         note="Oldest of the six (since 2012). Monthly billing until you pass. The daily loss limit is your choice at checkout, and hitting it only pauses your day.",
         url="https://www.topstep.com/"),
    dict(id="apex", name="Apex Trader Funding", plan="50K EOD Trail", price=203, monthly=False, act=79,
         act_note="no-activation-fee version also sold", target=3000, mll=2000, dd="eod", fdd="eod",
         dll="$1,000", dll_k=2, cons="None", cons_n=100, days=1, split="100%", split_n=100,
         note="Eval lasts 30 days, no resets. Hitting the daily loss limit pauses your day, it doesn't fail you. Max 6 payouts per funded account. The code on their site takes 50% off.",
         url="https://apextraderfunding.com/"),
    dict(id="lucid", name="Lucid Trading", plan="LucidFlex 50K", price=128, monthly=False, act=0,
         act_note="", target=3000, mll=2000, dd="eod", fdd="eod",
         dll="Optional", dll_k=1, cons="40%", cons_n=40, days=3, split="90%", split_n=90,
         note="A 50% best-day option at checkout lets you pass in 2 days. No consistency rule once funded.",
         url="https://lucidtrading.com/"),
    dict(id="tradeify", name="Tradeify", plan="Select 50K", price=174, monthly=False, act=0,
         act_note="", target=3000, mll=2000, dd="eod", fdd="eod",
         dll="None", dll_k=0, cons="40%", cons_n=40, days=3, split="90%", split_n=90,
         note="Choose daily or every-5-winning-days payouts after you pass. No consistency rule once funded.",
         url="https://tradeify.co/"),
    dict(id="tpt", name="Take Profit Trader", plan="Classic 50K Test", price=170, monthly=True, act=130,
         act_note="", target=3000, mll=2000, dd="eod", fdd="intraday",
         dll="None", dll_k=0, cons="50%", cons_n=50, days=3, split="80% (90% live)", split_n=80,
         note="Drawdown switches to intraday once funded. Their EOD plan keeps it end-of-day for a higher price. Since 23 November it only comes in 25K, 50K and 150K.",
         url="https://takeprofittrader.com/"),
    dict(id="mffu", name="My Funded Futures", plan="Rapid 50K", price=209, monthly=False, act=0,
         act_note="", target=3000, mll=2000, dd="eod", fdd="intraday",
         dll="None", dll_k=0, cons="50%", cons_n=50, days=2, split="90%", split_n=90,
         note="Daily payouts. Drawdown switches to intraday once funded (their Rapid EOD plan keeps it end-of-day). A 50K bought since 8 December allows 4 minis, not 5.",
         url="https://myfundedfutures.com/"),
]
for f in FIRMS:
    f["allin"] = f["price"] + f["act"]

SOURCES = [
    ("Topstep: Trading Combine parameters", "https://help.topstep.com/en/articles/8284197-trading-combine-parameters"),
    ("Topstep: pricing and payment", "https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions"),
    ("Apex: EOD evaluations", "https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/"),
    ("Apex: EOD payouts", "https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/"),
    ("Lucid: LucidFlex evaluation", "https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account"),
    ("Lucid: LucidFlex funded account", "https://support.lucidtrading.com/en/articles/12945795-lucidflex-funded-account"),
    ("Tradeify: Select evaluation", "https://help.tradeify.co/en/articles/12853921-select-evaluation-accounts"),
    ("Tradeify: pricing reference", "https://help.tradeify.co/en/articles/14369021-tradeify-pricing-reference"),
    ("Take Profit Trader: Classic plan", "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438124957-Classic-Plan-Overview-Specifications"),
    ("Take Profit Trader: Classic vs EOD vs Intraday", "https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40739474201501"),
    ("My Funded Futures: Rapid 50K", "https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look"),
    ("My Funded Futures: Rapid plan", "https://myfundedfutures.com/plans/rapid"),
]

def money(n):
    return "$0" if n == 0 else f"${n:,}"

DD = {"eod": ("End of day", "good"), "intraday": ("Intraday", "warn")}

# ---------- the table ----------
rows = []
for f in FIRMS:
    fdd_t, fdd_c = DD[f["fdd"]]
    price = f'{money(f["price"])}<small>{"/month" if f["monthly"] else " one-time"}</small>'
    act = money(f["act"]) + (f'<small>{esc(f["act_note"])}</small>' if f["act_note"] else "")
    rows.append(f'''<tr data-firm="{f["id"]}" data-act="{f["act"]}" data-monthly="{1 if f["monthly"] else 0}" data-dll="{f["dll_k"]}" data-fdd="{f["fdd"]}" data-days="{f["days"]}" data-split="{f["split_n"]}" data-allin="{f["allin"]}" data-name="{esc(f["name"])}">
        <th scope="row"><a href="/{f["name"].lower().replace(" ", "-")}-rules">{esc(f["name"])}</a><small>{esc(f["plan"])}</small><small><a class="pf-x" href="{f["url"]}" rel="noopener nofollow" target="_blank">Their site ↗</a></small></th>
        <td data-v="{f["allin"]}" class="pf-allin"><b>{money(f["allin"])}</b><small>{"first month + fee" if f["monthly"] else "price + fee"}</small></td>
        <td data-v="{f["price"]}">{price}</td>
        <td data-v="{f["act"]}" class="{"good" if f["act"] == 0 else ""}">{act}</td>
        <td data-v="{f["target"]}">{money(f["target"])}</td>
        <td data-v="{f["mll"]}">{money(f["mll"])}<small>End of day</small></td>
        <td data-v="{0 if f["fdd"] == "eod" else 1}" class="{fdd_c}">{fdd_t}</td>
        <td data-v="{f["dll_k"]}" class="{"good" if f["dll_k"] == 0 else ""}">{esc(f["dll"])}</td>
        <td data-v="{f["cons_n"]}" class="{"good" if f["cons_n"] == 100 else ""}">{esc(f["cons"])}</td>
        <td data-v="{f["days"]}">{f["days"]}</td>
        <td data-v="{f["split_n"]}" class="{"good" if f["split_n"] >= 90 else "warn"}">{esc(f["split"])}</td>
      </tr>''')

COLS = [("Firm", "", False), ("All-in to get funded", "List price for one try, plus the fee to switch on your funded account.", True),
        ("Evaluation price", "Before any discount code.", True), ("Activation fee", "Paid once when you pass.", True),
        ("Profit target", "", True), ("Max loss", "How far you can fall before you fail. All six trail at end of day during the evaluation.", True),
        ("Drawdown once funded", "End of day is easier to live with. Intraday moves with every tick.", True),
        ("Daily loss limit", "A cap on one day's loss.", True), ("Best-day rule", "Your best day must be under this share of your total profit to pass.", True),
        ("Min. days", "Fewest trading days you can pass in.", True), ("Your profit split", "Share of each payout you keep.", True)]
thead = "".join(
    f'<th scope="col"{" aria-sort=\"none\"" if sortable else ""}>' +
    (f'<button type="button" class="pf-sort" data-col="{i}">{esc(name)}<span aria-hidden="true"></span></button>' if sortable else esc(name)) +
    (f'<i class="pf-tip" tabindex="0" role="note" aria-label="{esc(tip)}" data-tip="{esc(tip)}">?</i>' if tip else "") + "</th>"
    for i, (name, tip, sortable) in enumerate(COLS))

# ---------- quick facts, worked out from the table ----------
cheapest = min(FIRMS, key=lambda f: f["allin"])
no_dll = [f["name"] for f in FIRMS if f["dll_k"] == 0]
eod_funded = [f["name"] for f in FIRMS if f["fdd"] == "eod"]
no_act = [f["name"] for f in FIRMS if f["act"] == 0]
best_split = max(FIRMS, key=lambda f: f["split_n"])
fastest = min(FIRMS, key=lambda f: f["days"])

def join(xs):
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " and " + xs[-1]

PICKS = [
    ('<svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 12.5V5h7.5L20 13.5 13.5 20 4 12.5M8.5 9h.01"/></svg>', "Lowest list price", f'{cheapest["name"]}: {money(cheapest["allin"])} all-in, one-time, no activation fee.'),
    ('<svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 5v15h16M8 9l4 4 3-3 4 5"/></svg>', "End-of-day drawdown even when funded", join(eod_funded) + "."),
    ('<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M6 6l12 12"/></svg>', "No daily loss limit", join(no_dll) + " (Lucid and Topstep make it optional)."),
    ('<svg viewBox="0 0 24 24" width="24" height="24"><path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3"/></svg>', "Fewest days to pass", f'{fastest["name"]}: 1 day, with no best-day rule in the evaluation.'),
    ('<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 3.5V12l6 6"/></svg>', "Biggest split", f'{best_split["name"]}: 100% of each payout, but only 6 payouts per account.'),
    ('<svg viewBox="0 0 24 24" width="24" height="24"><path d="M5.5 11h13v9h-13zM8 11V8a4 4 0 0 1 7.6-1.7"/></svg>', "No activation fee", join(no_act) + "."),
]
picks = "".join(f'<li><span class="pf-pi" aria-hidden="true">{e}</span><b>{esc(t)}</b><span>{esc(d)}</span></li>' for e, t, d in PICKS)

FAQ = [
    ("Which prop firm is best?",
     "There isn't one best firm, just the one whose rules fit how you trade. If you hold trades through pullbacks, an end-of-day drawdown matters most. If you have one big day a week, look for a loose best-day rule. If you're on a tight budget, compare the all-in column, not the headline price."),
    ("Why are the prices so different from what I see advertised?",
     "This table shows list prices. Nearly every firm runs a discount code most of the year, often 30 to 50% off. Apex lists its 50K EOD evaluation at $203 but sells it for about $101 with a code. Compare firms on the same footing, then check what code is live on the day you buy."),
    ("What's the difference between end-of-day and intraday drawdown?",
     "Both are a floor under your balance that moves up as you make money. End-of-day only moves up once, at the close, based on where you finished. Intraday moves up with every tick, including profit you never banked. So with intraday, a trade that goes $800 in your favour and comes back to breakeven has still dragged your floor up $800."),
    ("What is a consistency (best-day) rule?",
     "It stops you passing on one lucky day. With a 40% rule and a $3,000 target, no single day can be more than 40% of your total profit, so you need at least three good days. Apex has none in the evaluation. Lucid, Tradeify, Take Profit Trader and My Funded Futures drop it once you're funded."),
    ("Are these real accounts?",
     "No. The evaluation and the first funded stage are simulated at all six firms. The payouts are real money. Each firm can move you to a live account later on its own terms."),
    ("Do you get paid to recommend any of these?",
     "No. There are no affiliate links on this page. The outside links go straight to each firm."),
]
faq = "".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in FAQ)
faq_ld = {"@context": "https://schema.org", "@type": "FAQPage",
          "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}

notes = "".join(f'<li><b>{esc(f["name"])}:</b> {esc(f["note"])}</li>' for f in FIRMS)
sources = "".join(f'<li><a href="{u}" rel="noopener nofollow" target="_blank">{esc(t)}</a></li>' for t, u in SOURCES)

CSS = '''<style>
.pf{max-width:1200px}
.pf-hero{max-width:46rem;margin:0 0 1.6rem}
.pf-hero .lead{margin:.4rem 0 .8rem}
.pf-meta{display:flex;flex-wrap:wrap;gap:.4rem;margin:0;padding:0;list-style:none}
.pf-meta li{font:500 .78rem var(--mono);color:var(--muted);padding:.25rem .65rem;border:1px solid var(--soft-line);border-radius:999px;background:var(--card)}
.pf-meta li.ok{color:var(--green);border-color:color-mix(in srgb,var(--green) 40%,var(--soft-line))}
.pf-sec.pf-wide{max-width:none}
.pf-sec .pf-picks{padding-left:0}
.pf-picks{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem}
.pf-picks li{display:grid;grid-template-columns:auto 1fr;column-gap:.7rem;row-gap:.15rem;align-content:start;padding:.9rem 1rem;background:var(--card);border:1px solid var(--soft-line);border-radius:calc(var(--radius) + 2px);box-shadow:var(--shadow-sm)}
.pf-pi{grid-row:1/span 2;line-height:0;padding-top:.1rem}.pf-pi svg{fill:none;stroke:var(--brass);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.pf-picks b{font:500 1.12rem/1.25 var(--serif)}
.pf-picks span:not(.pf-pi){font-size:.88rem;color:var(--body-ink)}
.pf-bar{display:flex;align-items:center;justify-content:space-between;gap:.6rem 1rem;flex-wrap:wrap;margin:0 0 .6rem}
.pf-bar h2{margin:0;font-family:var(--serif);font-size:1.6rem}
.pf-hint{margin:0;font-size:.85rem;color:var(--muted)}
.pf-tw{overflow-x:auto;border:1px solid var(--soft-line);border-radius:calc(var(--radius) + 4px);background:var(--card);box-shadow:var(--shadow);-webkit-overflow-scrolling:touch}
.pf-t{border-collapse:separate;border-spacing:0;width:100%;min-width:1080px;font-size:.92rem}
.pf-t th,.pf-t td{padding:.85rem .8rem;text-align:left;vertical-align:top;border-bottom:1px solid var(--rule)}
.pf-t tbody tr:last-child>*{border-bottom:0}
.pf-t thead th{position:sticky;top:0;background:var(--paper-2);font:600 .72rem var(--mono);text-transform:uppercase;letter-spacing:.05em;color:var(--muted);white-space:nowrap;z-index:1}
.pf-t th[scope=row],.pf-t thead th:first-child{position:sticky;left:0;background:var(--card);z-index:2;min-width:11rem;box-shadow:1px 0 0 var(--rule)}
.pf-t thead th:first-child{background:var(--paper-2);z-index:3}
.pf-t th[scope=row] a{font:700 1.02rem var(--serif);color:var(--ink);text-decoration:none}
.pf-t th[scope=row] a.pf-x{font:500 .8rem var(--sans);color:var(--muted);text-decoration:underline}
.pf-t th[scope=row] a:hover{text-decoration:underline}
.pf-t small{display:block;font-size:.76rem;color:var(--muted);font-weight:400;margin-top:.15rem;line-height:1.3}
.pf-t td.good{color:var(--green);font-weight:600}
.pf-t td.warn{color:color-mix(in srgb,var(--red) 80%,var(--ink));font-weight:600}
.pf-t td.pf-allin b{font:600 1.05rem var(--mono)}
.pf-t tbody tr{transition:background-color .2s}
.pf-t tbody tr:hover>*{background:color-mix(in srgb,var(--hi) 12%,var(--card))}
.pf-sort{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:.3rem;border-radius:6px}
.pf-sort:focus-visible{outline:2px solid var(--hi);outline-offset:2px}
.pf-sort span::after{content:"↕";opacity:.45}
th[aria-sort=ascending] .pf-sort span::after{content:"↑";opacity:1;color:var(--ink)}
th[aria-sort=descending] .pf-sort span::after{content:"↓";opacity:1;color:var(--ink)}
.pf-tip{display:inline-grid;place-items:center;width:15px;height:15px;margin-left:.3rem;border-radius:50%;border:1px solid var(--soft-line-strong);font:600 .62rem var(--sans);font-style:normal;color:var(--muted);cursor:help;position:relative;vertical-align:1px}
.pf-tip:hover::after,.pf-tip:focus::after{content:attr(data-tip);position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);width:15rem;padding:.55rem .7rem;border-radius:10px;background:var(--ink);color:var(--paper);font:500 .78rem/1.4 var(--sans);text-transform:none;letter-spacing:0;white-space:normal;box-shadow:var(--shadow-lg);z-index:10}
.pf-key{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem;margin:.7rem 0 0;font-size:.82rem;color:var(--muted)}
.pf-key b.good{color:var(--green)}
.pf-key b.warn{color:color-mix(in srgb,var(--red) 80%,var(--ink))}
.pf-sec{max-width:46rem;margin:3.6rem 0 0}
.pf-sec h2{font-family:var(--serif);font-size:1.6rem;margin:0 0 .6rem}
.pf-sec ul{padding-left:1.1rem}
.pf-sec li{margin:.35rem 0}
.pf-dd{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:1rem 0}
.pf-dd figure{margin:0;padding:.9rem 1rem;border:1px solid var(--soft-line);border-radius:calc(var(--radius) + 2px);background:var(--card)}
.pf-dd figcaption{font-size:.85rem;color:var(--body-ink);margin-top:.4rem}
.pf-dd svg{width:100%;height:auto;display:block}
.pf-dd .ln{fill:none;stroke:var(--ink);stroke-width:2}
.pf-dd .fl{fill:none;stroke:var(--red);stroke-width:2;stroke-dasharray:5 4}
.pf-dd text{font:600 11px var(--mono);fill:var(--muted)}
.pf-sec details{border-bottom:1px solid var(--rule);padding:.7rem 0}
.pf-sec summary{cursor:pointer;font-weight:600}
.pf-sec details p{margin:.5rem 0 0;color:var(--body-ink)}
.pf-sec .pf-next{padding-left:0}
.pf-next{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem;margin:1rem 0 0;padding:0;list-style:none}
.pf-next a{display:flex;flex-direction:column;gap:.2rem;height:100%;box-sizing:border-box;padding:.9rem 1rem;border:1px solid var(--soft-line);border-radius:calc(var(--radius) + 2px);background:var(--card);color:var(--ink);text-decoration:none;box-shadow:var(--shadow-sm);transition:transform .25s,box-shadow .25s}
.pf-next a:hover{transform:translateY(-2px);box-shadow:var(--shadow-lg)}
.pf-next b{font:700 1.05rem var(--serif)}
.pf-next span{font-size:.86rem;color:var(--body-ink)}
.pf-src{columns:2;font-size:.86rem}
.pf-find{margin:0 0 1.8rem;padding:1.2rem 1.3rem 1.1rem;border:1px solid var(--soft-line);border-radius:calc(var(--radius) + 4px);background:var(--card);box-shadow:var(--shadow)}
.pf-find-top{display:flex;align-items:baseline;flex-wrap:wrap;gap:.2rem 1rem;margin:0 0 .8rem}
.pf-find h2{margin:0;font-family:var(--serif);font-size:1.4rem}
.pf-find-top p{margin:0;font-size:.9rem;color:var(--body-ink)}
.pf-chips{display:flex;flex-wrap:wrap;gap:.5rem}
.pf-chip{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:.4rem;padding:.5rem .9rem;border-radius:999px;border:1px solid var(--soft-line-strong);background:var(--card);font-weight:600;font-size:.9rem;color:var(--ink);transition:background-color .2s,border-color .2s,transform .15s}
.pf-chip::before{content:"";width:14px;height:14px;border-radius:4px;border:1.5px solid var(--soft-line-strong);background:var(--card);display:grid;place-items:center;font-size:.7rem;transition:background-color .2s}
.pf-chip:hover{transform:translateY(-1px)}
.pf-chip:focus-visible,.pf-reset:focus-visible{outline:3px solid var(--hi);outline-offset:2px}
.pf-chip[aria-pressed=true]{background:var(--hi);border-color:transparent;color:var(--on-hi)}
.pf-chip[aria-pressed=true]::before{content:"✓";background:var(--card);border-color:transparent;color:var(--ink)}
.pf-budget{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem .8rem;margin:.9rem 0 0;font-size:.9rem}
.pf-budget select{font:600 .9rem var(--sans);padding:.4rem .7rem;border-radius:10px;border:1px solid var(--soft-line-strong);background:var(--card);color:var(--ink)}
.pf-count{margin:.9rem 0 0;font-size:.9rem;color:var(--body-ink);display:flex;align-items:center;gap:.8rem;flex-wrap:wrap}
.pf-count b{font:700 1rem var(--mono);color:var(--ink)}
.pf-reset{all:unset;cursor:pointer;font-weight:600;font-size:.85rem;text-decoration:underline;color:var(--ink)}
.pf-none{margin:.6rem 0 0;padding:.6rem .8rem;border-radius:10px;background:var(--card);border:1px dashed var(--soft-line-strong);font-size:.9rem}
.pf-t tbody tr.pf-in{animation:pfIn .35s ease}
@keyframes pfIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pf-t tbody tr.pf-in{animation:none}.pf-chip{transition:none}}
@media (max-width:900px){.pf-picks,.pf-next{grid-template-columns:1fr 1fr}.pf-src{columns:1}}
@media (max-width:600px){.pf-picks,.pf-next,.pf-dd{grid-template-columns:1fr}.pf-t th[scope=row],.pf-t thead th:first-child{min-width:8.5rem}}
@media (prefers-reduced-motion:reduce){.pf-next a,.pf-t tbody tr{transition:none}}
</style>'''

JS = '''<script>
(function () {
  var t = document.querySelector(".pf-t"); if (!t) return;
  var body = t.tBodies[0], ths = t.tHead.rows[0].cells;
  t.querySelectorAll(".pf-sort").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = +b.dataset.col, th = ths[c], asc = th.getAttribute("aria-sort") !== "ascending";
      Array.prototype.forEach.call(ths, function (h) { if (h.hasAttribute("aria-sort")) h.setAttribute("aria-sort", "none"); });
      th.setAttribute("aria-sort", asc ? "ascending" : "descending");
      var rows = Array.prototype.slice.call(body.rows);
      rows.sort(function (a, z) { var x = +a.cells[c].dataset.v, y = +z.cells[c].dataset.v; return asc ? x - y : y - x; });
      rows.forEach(function (r) { body.appendChild(r); });
    });
  });
  // Filters: each chip is a test a firm must pass
  var TESTS = {
    noact: function (d) { return +d.act === 0; },
    onetime: function (d) { return d.monthly === "0"; },
    nodll: function (d) { return +d.dll < 2; },
    eod: function (d) { return d.fdd === "eod"; },
    fast: function (d) { return +d.days <= 2; },
    split: function (d) { return +d.split >= 90; }
  };
  var chips = Array.prototype.slice.call(document.querySelectorAll(".pf-chip")), max = document.getElementById("pf-max");
  var count = document.querySelector("[data-n]"), reset = document.querySelector(".pf-reset"), none = document.querySelector(".pf-none");
  function apply() {
    var on = chips.filter(function (c) { return c.getAttribute("aria-pressed") === "true"; }).map(function (c) { return c.dataset.f; });
    var cap = +max.value, shown = 0;
    Array.prototype.forEach.call(body.rows, function (r) {
      var d = r.dataset, miss = on.filter(function (k) { return !TESTS[k](d); }).length + (cap && +d.allin > cap ? 1 : 0);
      var was = r.hidden; r.hidden = miss > 0;
      if (!miss) { shown++; if (was) { r.classList.remove("pf-in"); void r.offsetWidth; r.classList.add("pf-in"); } }
    });
    count.textContent = shown;
    reset.hidden = !on.length && !cap;
    none.hidden = shown > 0;
    if (!shown) {
      // Suggest the one filter whose removal brings back the most firms
      var keys = on.slice(); if (cap) keys.push("cap");
      var pick = null, most = 0;
      keys.forEach(function (k) {
        var n = Array.prototype.filter.call(body.rows, function (r) {
          var d = r.dataset;
          return on.every(function (o) { return o === k || TESTS[o](d); }) && (k === "cap" || !cap || +d.allin <= cap);
        }).length;
        if (n > most) { most = n; pick = k; }
      });
      var label = pick === "cap" ? "your budget" : (pick ? '"' + document.querySelector('.pf-chip[data-f="' + pick + '"]').textContent + '"' : "");
      none.querySelector("[data-close]").textContent = pick ? "Turn off " + label + " to see " + most + " firm" + (most > 1 ? "s" : "") + "." : "Try turning one off.";
    }
  }
  chips.forEach(function (c) { c.addEventListener("click", function () { c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true"); apply(); }); });
  max.addEventListener("change", apply);
  reset.addEventListener("click", function () { chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); max.value = "0"; apply(); });
})();
</script>'''

# Two tiny charts: same trade, end-of-day floor vs intraday floor
def dd_svg(kind):
    price = "M10,80 L40,70 L70,40 L100,25 L130,55 L160,78 L190,74"
    floor = "M10,120 L182,120 L182,114 L190,114" if kind == "eod" else "M10,120 L40,110 L70,80 L100,65 L190,65"
    lab = "Floor moved only at the close" if kind == "eod" else "Floor followed the peak"
    return (f'<svg viewBox="0 0 200 135" role="img" aria-label="{lab}"><path class="ln" d="{price}"/><path class="fl" d="{floor}"/>'
            f'<text x="150" y="133">{"close ↑" if kind == "eod" else ""}</text><text x="12" y="14">price</text><text x="12" y="{116 if kind == "eod" else 60}">floor</text></svg>')

MAIN = f'''  <main class="page pf">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li aria-current="page">Prop firm comparison</li></ol></nav>
    <header class="pf-hero">
      <p class="kicker">Futures prop firms · 50K accounts</p>
      <h1 class="page-title">Prop firm <span class="hl">comparison</span></h1>
      <p class="lead">The six biggest futures prop firms' 50K evaluations, side by side: what it really costs, how the drawdown works and what you keep. Filter by what matters to you, or tap a column to sort it.</p>
      <ul class="pf-meta"><li class="ok">✓ Checked {CHECKED}</li><li>From each firm's own site</li><li>No affiliate links</li></ul>
    </header>



    <section class="pf-find" aria-labelledby="pf-find-h">
      <div class="pf-find-top"><h2 id="pf-find-h">Find your firm</h2><p>Turn on what matters to you. Firms that don't match drop out of the table.</p></div>
      <div class="pf-chips" role="group" aria-label="Filters">
        <button type="button" class="pf-chip" aria-pressed="false" data-f="noact">No activation fee</button>
        <button type="button" class="pf-chip" aria-pressed="false" data-f="onetime">Pay once, no monthly fee</button>
        <button type="button" class="pf-chip" aria-pressed="false" data-f="nodll">No forced daily loss limit</button>
        <button type="button" class="pf-chip" aria-pressed="false" data-f="eod">Stays end-of-day when funded</button>
        <button type="button" class="pf-chip" aria-pressed="false" data-f="fast">Pass in 2 days or fewer</button>
        <button type="button" class="pf-chip" aria-pressed="false" data-f="split">Keep 90% or more</button>
      </div>
      <div class="pf-budget"><label for="pf-max">Most you'll pay (list price, all-in)</label>
        <select id="pf-max"><option value="0">Any</option><option value="150">Under $150</option><option value="200">Under $200</option><option value="300">Up to $300</option></select></div>
      <p class="pf-count" role="status" aria-live="polite"><b data-n>6</b> of 6 firms match<button type="button" class="pf-reset" hidden>Clear filters</button></p>
      <p class="pf-none" hidden>No firm matches all of those. <span data-close></span></p>
    </section>
    <div class="pf-bar"><h2>The full table</h2><p class="pf-hint">Scroll sideways on a phone →</p></div>
    <div class="pf-tw" tabindex="0" role="region" aria-label="Prop firm comparison table">
      <table class="pf-t"><thead><tr>{thead}</tr></thead><tbody>{"".join(rows)}</tbody></table>
    </div>
    <p class="pf-key"><span><b class="good">Green</b> = friendlier for the trader</span><span><b class="warn">Red</b> = worth knowing before you buy</span><span>Prices are list prices in US dollars. Discount codes usually cut them a lot.</span></p>

    <section class="pf-sec pf-wide">
      <h2>At a glance</h2>
      <ul class="pf-picks" aria-label="Quick facts">{picks}</ul>
    </section>

    <section class="pf-sec">
      <h2>The small print that matters</h2>
      <ul>{notes}</ul>
    </section>

    <section class="pf-sec">
      <h2>End of day vs intraday drawdown</h2>
      <p>Your max loss is a floor under your balance that rises as you make money. The difference is <span class="hl">when</span> it rises. Think of a ratchet that only clicks at bedtime, versus one that clicks every time price twitches.</p>
      <div class="pf-dd">
        <figure>{dd_svg("eod")}<figcaption><b>End of day.</b> The trade ran up then came back. The floor only moved at the close, by what you actually kept.</figcaption></figure>
        <figure>{dd_svg("intraday")}<figcaption><b>Intraday.</b> Same trade. The floor chased the peak, so when price gave the profit back it hit the floor. Account failed.</figcaption></figure>
      </div>
      <p>Take Profit Trader's Classic plan and My Funded Futures' Rapid plan use end of day while you're being tested, then switch to intraday once you're funded. That's the one people get caught out by.</p>
    </section>

    <section class="pf-sec">
      <h2>Why the prices look so different online</h2>
      <p>The table uses list prices so every firm is compared the same way. In real life almost nobody pays list. Apex lists its 50K EOD evaluation at $203 and sells it for about $101 with a code. Monthly firms (Topstep, Take Profit Trader) keep charging every month you haven't passed, so a slow pass costs more there. One-time firms charge once.</p>
    </section>

    <section class="pf-sec">
      <h2>Picked one? Use these next</h2>
      <ul class="pf-next">
        <li><a href="/prop-calculator"><b>Prop firm calculator →</b><span>How many contracts you can trade inside your firm's max loss.</span></a></li>
        <li><a href="/simulator"><b>Pass simulator →</b><span>Your odds of passing with your win rate and risk.</span></a></li>
        <li><a href="/tracker"><b>Eval tracker →</b><span>Log your evaluation and see how close you are.</span></a></li>
      </ul>
    </section>

    <section class="pf-sec"><h2>Common questions</h2>{faq}</section>

    <section class="pf-sec">
      <h2>Where these numbers come from</h2>
      <p class="small muted">Every figure was checked against the firm's own website or help centre on {CHECKED}. Firms change rules and prices often, so check before you buy. Nothing here is financial advice.</p>
      <ul class="pf-src">{sources}</ul>
    </section>
    <script type="application/ld+json">{json.dumps(faq_ld)}</script>
  </main>'''

out = page("/prop-firms", "Prop firm comparison: Topstep vs Apex vs Lucid | BXTrades",
           "The six biggest futures prop firms' 50K evaluations side by side: price, activation fee, drawdown type, daily loss limit, consistency rule and profit split. Checked " + CHECKED + ".",
           MAIN, current="/tools", og="og-home.jpg",
           crumbs=[("Home", "/"), ("Tools", "/tools"), ("Prop firm comparison", "/prop-firms")],
           head_extra=CSS, scripts=JS)
open(os.path.join(ROOT, "prop-firms.html"), "w", encoding="utf-8").write(out)
import firmguides  # noqa: E402  one rules page per firm
print("Guides:", ", ".join(firmguides.build(FIRMS, SOURCES, CHECKED, firmguides.CSS)))
# The Discord /prop command reads this
json.dump({"checked": CHECKED, "firms": [{k: f[k] for k in ("id", "name", "plan", "price", "monthly", "act", "target", "mll", "dd", "fdd", "dll", "cons", "days", "split", "note")} for f in FIRMS]},
          open(os.path.join(ROOT, "data", "prop-firms.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("Built prop-firms.html:", len(FIRMS), "firms, checked", CHECKED)
