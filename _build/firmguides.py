"""One plain-English rules page per prop firm (50K evaluation). Called by propfirms.py, so facts only live there.
Pass odds come from _build/firm_odds.json (node _build/firm_odds.mjs)."""
import html, json, os, math
from shell import page
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
esc = html.escape
SIM = {"topstep": "topstep", "apex": "apexeod", "lucid": "lucid", "tradeify": "tradeify", "tpt": "tpt", "mffu": "mffu"}
SRC = {"topstep": "Topstep", "apex": "Apex", "lucid": "Lucid", "tradeify": "Tradeify", "tpt": "Take Profit", "mffu": "My Funded"}
slug = lambda f: f["name"].lower().replace(" ", "-") + "-rules"
m = lambda n: f"${n:,.0f}"


def build(FIRMS, SOURCES, CHECKED, CSS):
    O = json.load(open(os.path.join(ROOT, "_build/firm_odds.json")))
    for f in FIRMS:
        o, n, T, D = O[SIM[f["id"]]], f["name"], f["target"], f["mll"]
        assert (o["target"], o["dd"]) == (T, D), f["id"]
        S, up, c = 50000, 1000, f["cons_n"]
        full = S + D
        stop = (f"It stops once it reaches about {m(S)}, your starting balance. So after a day that closes at {m(full)} or more, it doesn't follow you any higher." if o["lock"] else
                "In this evaluation it keeps following you up. It doesn't stop at your starting balance until you're funded.")
        capday = T * c / 100
        cons = (f'''<p>Your best day can't be more than <b>{c}%</b> of your total profit when you pass. It works like a group project: one person can't do all of it.</p>
        <ul class="fg-l"><li>On a {m(T)} target, that's <b>{m(capday)}</b> for your best day.</li>
        <li>Make {m(2000)} in one day and you'd need {m(math.ceil(2000 / (c / 100)))} in total before you pass, not {m(max(T, 0))}.</li></ul>''' if c < 100 and 2000 > capday else
                f"<p>Your best day can't be more than <b>{c}%</b> of your total profit when you pass. On a {m(T)} target, that's <b>{m(capday)}</b>.</p>" if c < 100 else
                "<p>There isn't one in this evaluation. You could pass on a single big day, though chasing one is how most people hit the drawdown.</p>")
        funded = ("The drawdown still only moves at the end of the day, the same as in the evaluation." if f["fdd"] == "eod" else
                  "<b>Watch this one.</b> The drawdown switches to intraday, so it follows every new high, including profit you haven't banked. A trade that goes $800 up and comes back to zero has still moved your fail line up $800.")
        cost = (f"It bills {m(f['price'])} every month until you pass" if f["monthly"] else f"It's {m(f['price'])}, paid once") + (f", then {m(f['act'])} to switch on the funded account." if f["act"] else ", with no activation fee when you pass.")
        if f["monthly"]: cost += f" Take three months and you've paid {m(f['price'] * 3 + f['act'])} at list price."
        rows = "".join(f'<tr><th scope="row">{m(r[0])}<small>{D // r[0]} full losses</small></th>' + "".join(f'<td class="{"good" if x >= 60 else "warn" if x < 35 else ""}">{">99" if x > 99 else "<1" if x < 1 else x}%</td>' for x in r[1:]) + "</tr>" for r in o["rows"])
        best = max(o["rows"], key=lambda r: r[2])
        dll = {"None": "There isn't one."}.get(f["dll"], f'{f["dll"]}. {"You choose whether to have it." if f["dll_k"] == 1 else "Hitting it pauses your day."}')
        faq = [(f"How much can I lose on a {n} 50K?", f"The max drawdown is {m(D)}, so a new account fails at {m(S - D)}. It trails your end-of-day balance, so that line moves up as you make money."),
               (f"What's the profit target on a {n} 50K?", f"{m(T)}, which means getting the balance to {m(S + T)}." + (f" Your best day also has to be {c}% of your profit or less." if c < 100 else "")),
               (f"How fast can I pass {n}?", f"The fewest trading days is {f['days']}. Rushing is the usual way to fail, so treat it as a minimum, not a goal."),
               (f"Does {n} have a daily loss limit?", dll)]
        ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
        srcs = "".join(f'<li><a href="{u}" rel="noopener nofollow" target="_blank">{esc(t)}</a></li>' for t, u in SOURCES if t.startswith(SRC[f["id"]]))
        others = "".join(f'<a href="/{slug(x)}">{esc(x["name"])}</a>' for x in FIRMS if x is not f)
        lead = f'{m(T)} to pass, {m(D)} to lose. Here\'s what each {esc(n)} rule means in real money.'
        main = f'''  <main class="page fg">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/prop-firms">Prop firms</a></li><li aria-current="page">{esc(n)}</li></ol></nav>
    <p class="kicker">Prop firm rules · {esc(f["plan"])}</p>
    <h1 class="page-title">{esc(n)} 50K rules, explained</h1>
    <p class="lead">{lead}</p>
    <p class="fg-ck">✓ Checked {CHECKED} on {esc(n)}'s own site. This is a guide, not {esc(n)}'s website.</p>
    <dl class="fg-k"><div><dt>Profit target</dt><dd>{m(T)}</dd></div><div><dt>Max drawdown</dt><dd>{m(D)}</dd></div><div><dt>Best day limit</dt><dd>{f["cons"]}</dd></div><div><dt>Daily loss limit</dt><dd>{esc(f["dll"])}</dd></div><div><dt>Fewest days</dt><dd>{f["days"]}</dd></div><div><dt>You keep</dt><dd>{esc(f["split"])}</dd></div></dl>
    <section><h2>The drawdown: where you fail</h2>
      <p>You start with {m(S)} and fail at <b>{m(S - D)}</b>. That line moves up at the end of each day, never during it, and it never moves down.</p>
      <ul class="fg-l"><li>Close a day at {m(S + up)} and the line moves to {m(S + up - D)}.</li><li>Lose {m(500)} the next day and it stays at {m(S + up - D)}. You now have {m(D - 500)} of room.</li></ul><p>{stop}</p></section>
    <section><h2>The best day rule</h2>{cons}</section>
    <section><h2>Your odds of passing</h2>
      <p>I ran this evaluation 20,000 times for each box, with winners twice the size of losers and two trades a day.</p>
      <div class="fg-tw"><table><thead><tr><th scope="col">You risk</th><th scope="col">Win 35%</th><th scope="col">Win 40%</th><th scope="col">Win 45%</th></tr></thead><tbody>{rows}</tbody></table></div>
      <p>With winners twice the size of losers, 33% is only breakeven, so every column here assumes you already have an edge. Most people don't yet. See how fast the odds fall as the win rate drops. {f"The evaluation runs out after about {o['days']} trading days, which is why very small risk scores badly here." if o["days"] < 60 else f"At a 40% win rate, risking {m(best[0])} did best."}</p>
      <p><a class="btn primary" href="/simulator#firm={SIM[f["id"]]}&amp;size=50000&amp;risk=200">Try it with your own numbers</a></p></section>
    <section><h2>What it costs</h2><p>{cost}</p><p>Those are list prices. Codes often cut them, so check what's live on the day you buy.</p></section>
    <section><h2>Once you're funded</h2><p>{funded}</p><p>You keep {esc(f["split"])} of each payout. The account is still simulated, but the payouts are real money.</p></section>
    <section><h2>Worth knowing</h2><p>{esc(f["note"])}</p></section>
    <section><h2>Quick answers</h2>{"".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in faq)}</section>
    <section><h2>Use these with it</h2><ul class="fg-n"><li><a href="/tracker"><b>Eval tracker</b><span>See how much you can lose today</span></a></li><li><a href="/prop-calculator"><b>Prop calculator</b><span>How many contracts fit the rules</span></a></li><li><a href="/prop-firms"><b>Compare all six</b><span>Every firm side by side</span></a></li></ul></section>
    <section class="fg-src"><h2>Sources</h2><ul>{srcs}</ul><p>Firms change their rules often, so read their own page before you pay. There are no affiliate links here. Education only, not financial advice, and most people fail these evaluations.</p><p class="fg-o"><b>Other firms:</b> {others}</p></section>
    <script type="application/ld+json">{json.dumps(ld)}</script>
  </main>'''
        open(os.path.join(ROOT, slug(f) + ".html"), "w", encoding="utf-8").write(page("/" + slug(f), f"{n} 50K rules explained | BXTrades",
            f"{n} 50K rules in plain English: {m(T)} target, {m(D)} drawdown" + (f", {c}% best day limit" if c < 100 else "") + ", costs and your real odds of passing. Checked " + CHECKED + ".",
            main, current="/tools", crumbs=[("Home", "/"), ("Prop firms", "/prop-firms"), (n, "/" + slug(f))], head_extra=CSS))
    return [slug(f) for f in FIRMS]


CSS = '''<style>
.fg{max-width:47rem}.fg section{margin:2.2rem 0 0}.fg h2{font:700 1.5rem/1.25 var(--serif);margin:0 0 .6rem}.fg p,.fg li{line-height:1.6}.fg section p{margin:0 0 .8rem}
.fg-ck{color:var(--green);font-size:.92rem}
.fg-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem;margin:1.4rem 0 0}.fg-k div{background:var(--card);border:1px solid var(--soft-line);border-radius:14px;padding:.8rem 1rem;box-shadow:var(--shadow-sm)}.fg-k dt{font-size:.88rem;color:var(--muted)}.fg-k dd{margin:.1rem 0 0;font:600 1.3rem/1.25 var(--serif)}
.fg .fg-l{margin:0 0 .8rem;padding-left:1.2rem}.fg-l li{margin:.3rem 0}
.fg-tw{overflow-x:auto;margin:0 0 .9rem;background:var(--card);border:1px solid var(--soft-line);border-radius:14px}.fg table{width:100%;min-width:0;border-collapse:collapse;font:500 1rem var(--sans);font-variant-numeric:tabular-nums}.fg th,.fg td{padding:.7rem .8rem;text-align:left;border-bottom:1px solid var(--soft-line);white-space:nowrap}.fg tbody tr:last-child>*{border-bottom:0}.fg thead th{font:600 .88rem var(--sans);color:var(--muted);text-transform:none;letter-spacing:0;background:none}.fg th small{display:block;font-weight:400;color:var(--muted);font-size:.82rem}.fg td{font-weight:600}.fg td.good{color:var(--green)}.fg td.warn{color:var(--red)}
.fg details{border-top:1px solid var(--soft-line)}.fg summary{font-weight:600;cursor:pointer;padding:.8rem 0}.fg details p{color:var(--body-ink)}
.fg .fg-n{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem}.fg-n a{display:block;background:var(--card);border:1px solid var(--soft-line);border-radius:14px;padding:.9rem 1rem;text-decoration:none;color:var(--ink);box-shadow:var(--shadow-sm)}.fg-n span{display:block;color:var(--muted);font-size:.9rem}
.fg-src{font-size:.92rem;color:var(--body-ink)}.fg-src h2{font-size:1.15rem}.fg-o a{margin-right:.9rem;display:inline-block;padding:.3rem 0}
@media(max-width:560px){.fg-k{grid-template-columns:1fr 1fr}.fg .fg-n{grid-template-columns:1fr}.fg table :is(th,td){padding:.6rem .4rem;font-size:.88rem}.fg table th small{font-size:.76rem}}
</style>'''
