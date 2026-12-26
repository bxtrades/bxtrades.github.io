"""Search pages: things people type into Google, each answered on its own page.
    python3 _build/seo.py        (run after _build/glossary.py, then python3 _build/search_index.py)

Builds:
  /what-is/<slug>          one page per glossary term (data/glossary.json + _build/seo_analogies.py)
  /new-york-open-uk-time   what time the New York open is in the UK, with the clock-change weeks
  /week/<monday>           a "week ahead" page per week, from data/us-calendar.json and data/results.json
  /week-ahead              the list of week pages, opening on this week
It also adds a "Full meaning" link to each term on /glossary and the new pages to sitemap.xml.
Re-run it after adding calendar dates or news results, so the week pages pick them up."""
import datetime as dt, html, json, os, re, sys
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402
from seo_analogies import A  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ET, UK = ZoneInfo("America/New_York"), ZoneInfo("Europe/London")
J = lambda p: json.load(open(os.path.join(ROOT, p), encoding="utf-8"))
def W(path, s):
    os.makedirs(os.path.dirname(os.path.join(ROOT, path)) or ROOT, exist_ok=True)
    open(os.path.join(ROOT, path), "w", encoding="utf-8").write(s)
strip = lambda s: html.unescape(re.sub(r"<[^>]+>", "", s)).strip()
URLS = []

# ====================================================================== glossary term pages
gl = J("data/glossary.json")
missing = [g["id"] for g in gl if g["id"] not in A]
assert not missing, "Add a comparison to _build/seo_analogies.py for: " + ", ".join(missing)
lessons = {l[0]: l[1] for l in J("data/lessons.json")}
gpage = open(os.path.join(ROOT, "glossary.html"), encoding="utf-8").read()

# group of each term, and any TikTok video link, read from /glossary itself
group, video = {}, {}
for sec in re.finditer(r'<h2 class="gloss-group" id="g-[^"]+">(.*?)</h2>(.*?)</dl>', gpage, re.S):
    for tid in re.findall(r'<div id="([^"]+)"><dt>', sec.group(2)):
        group[tid] = strip(sec.group(1))
for tid, body in re.findall(r'<div id="([^"]+)"><dt>.*?</dt><dd>(.*?)</dd></div>', gpage, re.S):
    m = re.search(r'class="term-vid" href="([^"]+)"', body)
    if m: video[tid] = m.group(1)


def slug_for(t):
    main = re.sub(r"\s*\(.*?\)", "", t).strip()
    base = t if len(main) <= 4 else main          # keep "(jobs report)" on short acronyms like NFP
    return re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")

SLUG = {g["id"]: slug_for(g["t"]) for g in gl}
SLUG.update({"index": "stock-market-index"})       # "index" would clash with the folder's own index page
assert len(set(SLUG.values())) == len(SLUG), "Two glossary terms make the same page address"
BY = {g["id"]: g for g in gl}

for g in gl:
    tid, t, s = g["id"], g["t"], SLUG[g["id"]]
    path = f"/what-is/{s}"
    plain = strip(g["d"])
    grp = group.get(tid, "Trading terms")
    rel = [x for x in gl if group.get(x["id"]) == grp and x["id"] != tid][:6]
    lesson = (f'<section class="td-card wt-next"><h2>Learn it properly</h2><p>The free lesson goes through it step by step, with charts and a quick test.</p>'
              f'<a class="more" href="/learn/{g["l"]}">Lesson: {html.escape(lessons.get(g["l"], g["l"]))} →</a></section>') if g.get("l") else ""
    vid = (f'<p class="wt-vid"><a href="{video[tid]}" target="_blank" rel="noopener">▶ Watch my 60-second video on this</a></p>') if tid in video else ""
    ld = [{"@context": "https://schema.org", "@type": "DefinedTerm", "name": strip(t), "description": plain,
           "url": "https://bxtrades.com" + path,
           "inDefinedTermSet": {"@type": "DefinedTermSet", "name": "BXTrades trading glossary", "url": "https://bxtrades.com/glossary"}},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
              {"@type": "Question", "name": f"What does {strip(t)} mean in trading?", "acceptedAnswer": {"@type": "Answer", "text": plain}}]}]
    main = f'''  <main class="page wt">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/glossary">Glossary</a></li><li aria-current="page">{html.escape(t)}</li></ol></nav>
    <p class="kicker">Trading glossary · {html.escape(grp.lower())}</p>
    <h1 class="page-title">{html.escape(t)}</h1>
    <p class="l-idea">{g["d"]}</p>
    <div class="l-box wt-like"><h2>Think of it like this</h2><p>{html.escape(A[tid])}</p></div>
    {vid}
    {lesson}
    <section class="mkp-sec"><h2>Related terms</h2><ul class="wt-rel">{"".join(f'<li><a href="/what-is/{SLUG[x["id"]]}">{html.escape(x["t"])}</a></li>' for x in rel)}</ul>
      <p><a href="/glossary#{tid}">All {len(gl)} terms in the glossary →</a></p></section>
    <p class="small muted">Education only, not financial advice.</p>
    {"".join(f'<script type="application/ld+json">{json.dumps(x)}</script>' for x in ld)}
  </main>'''
    W(f"what-is/{s}.html", page(path, f"{strip(t)}: meaning in trading, explained simply | BXTrades",
                                 (plain[:150].rsplit(" ", 1)[0] + "…") if len(plain) > 155 else plain,
                                 main, current="/learn/", og="og-home.jpg",
                                 crumbs=[("Home", "/"), ("Glossary", "/glossary"), (strip(t), path)]))
    URLS.append(path)

# link each term on /glossary to its own page (safe to run again: old links are removed first)
gpage = re.sub(r' <a class="term-page" href="[^"]*">[^<]*</a>', "", gpage)
gpage = re.sub(r'(<div id="([^"]+)"><dt>.*?</dt><dd>.*?)(</dd></div>)',
               lambda m: m.group(1) + (f' <a class="term-page" href="/what-is/{SLUG[m.group(2)]}">Full meaning ›</a>' if m.group(2) in SLUG else "") + m.group(3),
               gpage, flags=re.S)
W("glossary.html", gpage)
print("Built", len(gl), "glossary term pages")

# ====================================================================== New York open in UK time
def nth_sunday(y, m, n):           # n=-1 for the last Sunday
    days = [dt.date(y, m, d) for d in range(1, 32) if _ok(y, m, d) and dt.date(y, m, d).weekday() == 6]
    return days[-1] if n == -1 else days[n - 1]
def _ok(y, m, d):
    try: dt.date(y, m, d); return True
    except ValueError: return False

gaps = []
for y in range(2026, 2031):
    us_on, uk_on = nth_sunday(y, 3, 2), nth_sunday(y, 3, -1)
    uk_off, us_off = nth_sunday(y, 10, -1), nth_sunday(y, 11, 1)
    gaps.append((us_on, uk_on, "Spring", y))
    gaps.append((uk_off, us_off, "Autumn", y))
fmt = lambda d: f"{d.strftime('%a')} {d.day} {d.strftime('%b %Y')}"
rows = "".join(
    f'<tr data-from="{a.isoformat()}" data-to="{b.isoformat()}"><td>{season} {y}</td><td class="mono">{fmt(a)}</td><td class="mono">{fmt(b - dt.timedelta(days=1))}</td>'
    f'<td class="mono">{(b - a).days // 7} week{"s" if (b - a).days // 7 != 1 else ""}</td></tr>' for a, b, season, y in gaps)

MARKET_CLOSED = {"2026-12-25", "2027-01-01", "2027-01-18", "2027-02-15", "2027-03-26", "2027-05-31", "2027-06-18", "2027-07-05", "2027-09-06", "2027-11-25", "2027-12-24"}
faq = [
    ("What time does the New York stock market open in UK time?", "Usually 2:30pm UK time (9:30am in New York). For a few weeks in March and late October/early November, when the US and UK change their clocks on different dates, it opens at 1:30pm UK time instead."),
    ("What time does the New York stock market close in UK time?", "Usually 9pm UK time (4pm in New York). In the clock-change weeks it closes at 8pm UK time."),
    ("Why does the New York open change to 1:30pm?", "The US moves its clocks forward on the second Sunday of March, but the UK waits until the last Sunday of March. In autumn the UK goes back on the last Sunday of October, a week before the US. In those gaps New York is only 4 hours behind London instead of 5."),
    ("What time is US news like CPI and the jobs report in the UK?", "Most big US data comes out at 8:30am New York time, which is 1:30pm UK time (12:30pm in the clock-change weeks). That's an hour before the stock market opens."),
    ("Do NQ and ES futures open at 2:30pm too?", "No. Futures like NQ and ES trade almost 24 hours a day, Sunday evening to Friday evening. The 2:30pm open is the stock market (cash) open, which is when volume and big moves usually arrive."),
]
nyo_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
NYO = f'''  <main class="page nyo" id="nyo">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/tools">Tools</a></li><li aria-current="page">New York open in UK time</li></ol></nav>
    <p class="kicker">Market times · for UK traders</p>
    <h1 class="page-title">What time does the New York open in the UK?</h1>
    <div class="nyo-ans">
      <p class="nyo-big mono" id="nyo-time">2:30pm</p>
      <p class="nyo-sub" id="nyo-sub">UK time, most of the year. That's 9:30am in New York.</p>
      <p class="nyo-live" id="nyo-live" aria-live="polite"></p>
    </div>
    <div class="l-box warn nyo-warn" id="nyo-warn" hidden><h2>Clock-change week</h2><p id="nyo-warn-t"></p></div>

    <section class="mkp-sec"><h2>The times that matter, in UK time</h2>
      <div class="nyo-tw"><table class="nyo-t">
        <thead><tr><th>What</th><th>Normal</th><th>Clock-change weeks</th><th>New York time</th></tr></thead>
        <tbody>
          <tr><td>London open</td><td class="mono">8:00am</td><td class="mono">8:00am</td><td class="mono">3:00am</td></tr>
          <tr><td>Big US news (CPI, jobs report)</td><td class="mono">1:30pm</td><td class="mono">12:30pm</td><td class="mono">8:30am</td></tr>
          <tr class="hl-row"><td><b>New York stock market open</b></td><td class="mono"><b>2:30pm</b></td><td class="mono"><b>1:30pm</b></td><td class="mono">9:30am</td></tr>
          <tr><td>London close</td><td class="mono">4:30pm</td><td class="mono">4:30pm</td><td class="mono">11:30am</td></tr>
          <tr><td>Fed rate decisions</td><td class="mono">7:00pm</td><td class="mono">6:00pm</td><td class="mono">2:00pm</td></tr>
          <tr><td>New York close</td><td class="mono">9:00pm</td><td class="mono">8:00pm</td><td class="mono">4:00pm</td></tr>
          <tr><td>Futures daily break (NQ, ES)</td><td class="mono">10pm to 11pm</td><td class="mono">9pm to 10pm</td><td class="mono">5pm to 6pm</td></tr>
        </tbody></table></div>
      <p class="small muted">Futures like NQ and ES trade nearly 24 hours a day, Sunday evening to Friday evening. The New York open is when the stock market itself opens, and when most of the day's big moves start.</p>
    </section>

    <section class="mkp-sec"><h2>The clock-change danger weeks</h2>
      <p>The US and the UK change their clocks on different Sundays. For a few weeks each year, New York is 4 hours behind instead of 5, so <span class="hl">everything American happens an hour earlier</span> for UK traders. If you don't know, you sit down at 2:25pm ready for the open, and the move has already happened.</p>
      <p>Think of it like your train timetable changing for two weeks while your alarm clock stays the same.</p>
      <div class="nyo-tw"><table class="nyo-t nyo-gaps"><thead><tr><th>When</th><th>From</th><th>To</th><th>How long</th></tr></thead><tbody>{rows}</tbody></table></div>
      <p class="small muted">Spring: US clocks go forward on the second Sunday of March, UK clocks on the last Sunday of March. Autumn: UK clocks go back on the last Sunday of October, US clocks on the first Sunday of November.</p>
    </section>

    <section class="mkp-sec"><h2>Common questions</h2>{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq)}</section>
    <p class="mkp-more">See it live: <a href="/sessions">Session clock</a> · <a href="/calendar">News calendar</a> · <a href="/week-ahead">This week's news</a> · <a href="/learn/trading-sessions">Lesson: trading sessions</a></p>
    <p class="small muted">US stock market holidays: the market is shut, though futures often still trade with shorter hours. Check the <a href="/calendar">calendar</a>.</p>
    <script type="application/ld+json">{json.dumps(nyo_ld)}</script>
  </main>'''
NYO_JS = '''<script>
(function () {
  var CLOSED = %s;
  function partsIn(tz, d) { var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); return o; }
  // The moment that is 09:30 New York time on a given New York date (works out the offset for that day).
  function nyOpen(y, m, d) { var g = Date.UTC(y, m - 1, d, 13, 30); for (var i = 0; i < 3; i++) { var p = partsIn("America/New_York", new Date(g)); var diff = (+p.hour * 60 + +p.minute) - (9 * 60 + 30) + (Date.UTC(+p.year, +p.month - 1, +p.day) - Date.UTC(y, m - 1, d)) / 60000; g -= diff * 60000; } return new Date(g); }
  var ukT = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", minute: "2-digit", hour12: true });
  var me = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London";
  var meT = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short" });
  var dayT = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long" });
  function nice(t) { return t.replace(":00", "").replace(" ", ""); }
  function nextOpen(now) {
    for (var k = 0; k < 10; k++) {
      var p = partsIn("America/New_York", new Date(now.getTime() + k * 864e5)), key = p.year + "-" + p.month + "-" + p.day;
      if (p.weekday === "Sat" || p.weekday === "Sun" || CLOSED.indexOf(key) >= 0) continue;
      var o = nyOpen(+p.year, +p.month, +p.day); if (o > now || now - o < 6.5 * 36e5) return o;
    }
  }
  function left(ms) { var m = Math.max(0, Math.round(ms / 6e4)), h = Math.floor(m / 60); return (h ? h + "h " : "") + (m %% 60) + "m"; }
  var big = document.getElementById("nyo-time"), sub = document.getElementById("nyo-sub"), live = document.getElementById("nyo-live");
  function tick() {
    var now = new Date(), o = nextOpen(now); if (!o) return;
    var t = nice(ukT.format(o)), today = partsIn("Europe/London", now).day === partsIn("Europe/London", o).day;
    big.textContent = t;
    sub.textContent = "UK time " + (today ? "today" : "on " + dayT.format(o)) + (me !== "Europe/London" ? " · " + meT.format(o) + " where you are" : "") + ".";
    live.textContent = now >= o ? "The New York session is open now." : "Opens in " + left(o - now) + ".";
    var warn = document.getElementById("nyo-warn");
    if (t !== "2:30pm") { warn.hidden = false; document.getElementById("nyo-warn-t").textContent = "The US and UK clocks are out of step right now, so the New York open is at " + t + " UK time, not the usual 2:30pm. Big US news comes an hour earlier too."; }
  }
  tick(); setInterval(tick, 30000);
  var today = new Date().toISOString().slice(0, 10);
  document.querySelectorAll(".nyo-gaps tr[data-to]").forEach(function (r) {
    if (r.getAttribute("data-to") <= today) r.hidden = true;
    else if (r.getAttribute("data-from") <= today) r.classList.add("now");
  });
})();
</script>''' % json.dumps(sorted(MARKET_CLOSED))
W("new-york-open-uk-time.html", page("/new-york-open-uk-time", "What time does the New York stock market open in the UK? | BXTrades",
    "The New York stock market opens at 2:30pm UK time, or 1:30pm in the clock-change weeks. Live countdown, every key US time in UK time, and the dates to watch.",
    NYO, current="/tools", og="og-sessions.jpg", crumbs=[("Home", "/"), ("Tools", "/tools"), ("New York open in UK time", "/new-york-open-uk-time")],
    scripts=NYO_JS))
URLS.append("/new-york-open-uk-time")
print("Built new-york-open-uk-time.html")

# ====================================================================== week ahead pages
cal, res = J("data/us-calendar.json"), J("data/results.json")["r"]
INFO = {  # name, impact (3 high, 2 medium, 1 low), what to watch. Kept in step with calendar.js.
    "cpi": ("CPI (inflation)", 3, "Core CPI month-on-month versus the forecast. A 0.1% surprise is enough to move NQ hard."),
    "nfp": ("Jobs report (NFP)", 3, "The payrolls number, the unemployment rate and average hourly earnings. Revisions to last month matter too."),
    "fomc": ("FOMC rate decision", 3, "Whether rates change, and any new wording in the statement about future cuts or hikes."),
    "presser": ("Fed chair press conference", 3, "The chair's tone in the Q&A. Moves often reverse here, so the first reaction to the statement isn't always the real one."),
    "pce": ("PCE inflation", 3, "Core PCE month-on-month. It's the Fed's favourite inflation number."),
    "retail": ("Retail sales", 3, "Retail sales excluding autos (the 'control group') versus the forecast."),
    "ppi": ("PPI (producer prices)", 2, "Core PPI versus the forecast, as an early hint for the next CPI."),
    "jolts": ("JOLTS job openings", 2, "Job openings versus the forecast. It lands at 10:00 ET, half an hour after the cash open."),
    "gdp": ("GDP", 2, "The headline growth rate and the inflation part (the price index) inside the report."),
    "claims": ("Initial jobless claims", 2, "Initial claims versus about 220,000. A jump towards 250,000+ points to a weakening jobs market."),
    "durables": ("Durable goods orders", 2, "Core orders (excluding transport). The headline swings a lot because of aircraft orders."),
    "trade": ("Trade balance", 1, "Usually little reaction. It only moves things in a quiet week."),
    "productivity": ("Productivity and labour costs", 1, "Unit labour costs, which feed into inflation. Usually a small mover."),
    "earnings": ("Real earnings", 1, "Comes out with CPI, so trade the CPI number, not this."),
    "importprices": ("Import and export prices", 1, "A small inflation input. Rarely moves ES and NQ on its own."),
}
IMP = {3: "High", 2: "Medium", 1: "Low"}
MARKET = {"2026-12-24": "Early close, 1pm ET (Christmas Eve)", "2026-12-25": "Stock market closed: Christmas Day", "2027-01-01": "Stock market closed: New Year's Day",
          "2027-01-18": "Stock market closed: Martin Luther King Jr. Day", "2027-02-15": "Stock market closed: Presidents' Day", "2027-03-26": "Stock market closed: Good Friday",
          "2027-05-31": "Stock market closed: Memorial Day", "2027-06-18": "Stock market closed: Juneteenth", "2027-07-05": "Stock market closed: Independence Day",
          "2027-09-06": "Stock market closed: Labor Day", "2027-11-25": "Stock market closed: Thanksgiving", "2027-11-26": "Early close, 1pm ET (day after Thanksgiving)",
          "2027-12-24": "Stock market closed: Christmas Day (observed)"}
FED_HOL = {"2026-12-25", "2027-01-01", "2027-01-18", "2027-02-15", "2027-05-31", "2027-06-18", "2027-07-05", "2027-09-06", "2027-10-11", "2027-11-11", "2027-11-25", "2027-12-24"}
for k in {e["k"] for e in cal["events"]}:
    assert k in INFO, "Add '%s' to INFO in _build/seo.py" % k

# only weeks the agencies have fully published (the earliest "confirmed through" date)
upto = min(dt.date.fromisoformat(v) for v in cal["confirmedThrough"].values())
upto = min(upto, dt.date.today() + dt.timedelta(days=35))  # five weeks ahead is plenty; the Sunday refresh adds the next one
ev = [dict(e) for e in cal["events"]]
first = min(dt.date.fromisoformat(e["d"]) for e in ev)
mon0 = first - dt.timedelta(days=first.weekday())
weeks = []
m = mon0
while m <= upto:
    weeks.append(m); m += dt.timedelta(days=7)
# weekly jobless claims, every Thursday 08:30 ET
for m in weeks:
    thu = m + dt.timedelta(days=3)
    hol = any((m + dt.timedelta(days=i)).isoformat() in FED_HOL for i in range(5))
    ev.append({"d": thu.isoformat(), "t": "08:30", "k": "claims", "p": "weekly", "hol": hol})

def uk_time(d, t):
    x = dt.datetime.fromisoformat(f"{d}T{t}").replace(tzinfo=ET)
    return x, x.astimezone(UK)
def ampm(x):
    s = x.strftime("%I:%M%p").lstrip("0").lower()
    return s.replace(":00", "")
def drange(m):
    f = m + dt.timedelta(days=4)
    return f"{m.day} to {f.day} {f.strftime('%B %Y')}" if m.month == f.month else f"{m.day} {m.strftime('%B')} to {f.day} {f.strftime('%B %Y')}"
def wpath(m): return f"/week/{m.isoformat()}"

hub_items = []
for i, m in enumerate(weeks):
    days = [m + dt.timedelta(days=j) for j in range(5)]
    wk = sorted([e for e in ev if days[0].isoformat() <= e["d"] <= days[-1].isoformat()], key=lambda e: (e["d"], e["t"]))
    big = [e for e in wk if INFO[e["k"]][1] == 3 and e["k"] != "presser"]   # the presser goes with the Fed decision
    names, seen = [], set()
    for e in big:
        n = "the Fed decision" if e["k"] == "fomc" else INFO[e["k"]][0].split(" (")[0]
        if n not in seen: seen.add(n); names.append(f"{n} on {dt.date.fromisoformat(e['d']).strftime('%A')}")
    summary = (("The big one: " if len(names) == 1 else "The big ones: ") + (", ".join(names[:-1]) + " and " + names[-1] if len(names) > 1 else names[0]) + ".") if names else "A quieter week, with no high-impact US news."
    hols = [f"{dt.date.fromisoformat(d).strftime('%A')}: {MARKET[d]}" for d in sorted(MARKET) if days[0].isoformat() <= d <= days[-1].isoformat()]
    out_days = []
    for d in days:
        de = [e for e in wk if e["d"] == d.isoformat()]
        hol = MARKET.get(d.isoformat())
        items = []
        for e in de:
            name, imp, watch = INFO[e["k"]]
            etx, ukx = uk_time(e["d"], e["t"])
            r = res.get(f'{e["d"]}:{e["k"]}')
            per = f' <span class="wk-per">for {e["p"]}</span>' if e.get("p") and e["p"] != "weekly" else ""
            flag = ' <span class="cal-flag">holiday week, may move</span>' if e.get("hol") else ""
            result = (f'<p class="wk-res {r.get("v", "")}"><b>Result:</b> {html.escape(r["a"])} <span class="muted">({html.escape(r.get("f", ""))})</span>. {html.escape(r.get("s", ""))}</p>') if r else ""
            items.append(f'''<li class="wk-ev i{imp}"><div class="wk-when mono" data-ms="{int(etx.timestamp() * 1000)}"><b>{ampm(ukx)}</b> UK<span>{ampm(etx)} New York</span></div>
          <div class="wk-what"><p class="wk-name"><span class="wk-imp">{IMP[imp]}</span> {name}{per}{flag}</p><p class="wk-watch">{watch}</p>{result}</div></li>''')
        body = "".join(items) or '<li class="wk-none">No major US news.</li>'
        out_days.append(f'<section class="wk-day"><h2>{d.strftime("%A")} <span class="mono">{d.day} {d.strftime("%b")}</span></h2>'
                        + (f'<p class="wk-hol">{html.escape(hol)}</p>' if hol else "") + f'<ul>{body}</ul></section>')
    prev_l = f'<a href="{wpath(weeks[i-1])}">← Week of {weeks[i-1].day} {weeks[i-1].strftime("%b")}</a>' if i else "<span></span>"
    next_l = f'<a href="{wpath(weeks[i+1])}">Week of {weeks[i+1].day} {weeks[i+1].strftime("%b")} →</a>' if i + 1 < len(weeks) else "<span></span>"
    title = f"Week ahead: US news {drange(m)}"
    main = f'''  <main class="page wk" id="wk" data-mon="{m.isoformat()}">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/week-ahead">Week ahead</a></li><li aria-current="page">{drange(m)}</li></ol></nav>
    <p class="kicker">Week ahead · US news that moves markets</p>
    <h1 class="page-title">The week ahead: {drange(m)}</h1>
    <p class="lead">{summary}</p>
    {"".join(f'<p class="wk-hol big">{html.escape(h)}</p>' for h in hols)}
    <p class="wk-tz small muted" id="wk-tz">Times are UK and New York.</p>
    {"".join(out_days)}
    <nav class="wk-nav" aria-label="Other weeks">{prev_l}<a href="/week-ahead">All weeks</a>{next_l}</nav>
    <div data-nl="week"></div>
    <p class="mkp-more">Plan around it: <a href="/calendar">Add these to your calendar</a> · <a href="/today">Today</a> · <a href="/new-york-open-uk-time">New York open in UK time</a> · <a href="/learn/trading-the-news">Lesson: trading the news</a></p>
    <p class="small muted">Dates and times from the BLS, BEA, Census Bureau, Department of Labor and the Federal Reserve. Results are added once the official figure is out. Not financial advice.</p>
  </main>'''
    js = '''<script>(function(){var f=new Intl.DateTimeFormat("en-GB",{weekday:"short",hour:"numeric",minute:"2-digit",hour12:true,timeZoneName:"short"});var tz=Intl.DateTimeFormat().resolvedOptions().timeZone;if(tz&&tz!=="Europe/London"&&tz!=="America/New_York"){document.querySelectorAll(".wk-when[data-ms]").forEach(function(w){var s=document.createElement("span");s.className="wk-you";s.textContent=f.format(new Date(+w.getAttribute("data-ms")))+" for you";w.appendChild(s);});var n=document.getElementById("wk-tz");if(n)n.textContent="Times are UK, New York and your own time.";}})();</script><script src="/nl.js?v=6" defer></script>'''
    W(f"week/{m.isoformat()}.html", page(wpath(m), title + " | BXTrades",
        f"Every US news release that can move the markets, {drange(m)}, in UK and New York time. {summary}",
        main, current="/calendar", og="og-home.jpg", crumbs=[("Home", "/"), ("Week ahead", "/week-ahead"), (drange(m), wpath(m))], scripts=js))
    URLS.append(wpath(m))
    hub_items.append(f'<li data-mon="{m.isoformat()}"><a href="{wpath(m)}"><b>{drange(m)}</b><span>{html.escape(summary)}</span></a></li>')

HUB = f'''  <main class="page wk wkh">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Week ahead</li></ol></nav>
    <p class="kicker">Week ahead · US news that moves markets</p>
    <h1 class="page-title">The week ahead</h1>
    <p class="lead">One page per week with every US news release that can move the markets, in UK and New York time, what to watch, and the results once they're out.</p>
    <p class="wkh-now" id="wkh-now" hidden></p>
    <ul class="wkh-list" id="wkh-list">{"".join(reversed(hub_items))}</ul>
    <div data-nl="week-hub"></div>
    <p class="small muted">New weeks appear as soon as the agencies publish their dates. For a month view, use the <a href="/calendar">news calendar</a>.</p>
  </main>'''
HUB_JS = '''<script>(function(){var d=new Date(),day=(d.getDay()+6)%7;if(day>=5)d.setDate(d.getDate()+7);d.setDate(d.getDate()-((d.getDay()+6)%7));var key=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");var li=document.querySelector('#wkh-list li[data-mon="'+key+'"]');if(li){li.classList.add("now");var a=li.querySelector("a"),p=document.getElementById("wkh-now");p.hidden=false;p.innerHTML='<a class="btn primary" href="'+a.getAttribute("href")+'">'+(day>=5?"Open next week":"Open this week")+" →</a>";}})();</script><script src="/nl.js?v=6" defer></script>'''
W("week-ahead.html", page("/week-ahead", "Week ahead: US news calendar, week by week | BXTrades",
    "Every US news release that can move the markets this week, in UK and New York time: CPI, jobs report, Fed decisions and more, with results once they're out.",
    HUB, current="/calendar", og="og-home.jpg", crumbs=[("Home", "/"), ("Week ahead", "/week-ahead")], scripts=HUB_JS))
URLS.append("/week-ahead")
print("Built", len(weeks), "week pages and week-ahead.html")

# ====================================================================== sitemap
sm = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read()
sm = re.sub(r"\s*<url><loc>https://bxtrades\.com/(what-is/|week/|week-ahead|new-york-open-uk-time)[^<]*</loc></url>", "", sm)
sm = sm.replace("</urlset>", "".join(f"\n  <url><loc>https://bxtrades.com{u}</loc></url>" for u in URLS) + "\n</urlset>")
W("sitemap.xml", sm)
print("Sitemap now has", sm.count("<url>"), "pages")
