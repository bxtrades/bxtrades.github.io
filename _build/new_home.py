"""Build /new-home.html: an Apple-style preview of the homepage.
Reuses the head, top bar, 3D desk, FAQ and scripts from index.html."""
import re, sys, pathlib
root = pathlib.Path(sys.argv[1])
src = (root / "index.html").read_text()
L = src.split("\n")

def between(start_pat, end_pat, inclusive_end=False):
    s = next(i for i, l in enumerate(L) if re.search(start_pat, l))
    e = next(i for i in range(s + 1, len(L)) if re.search(end_pat, L[i]))
    return "\n".join(L[s:e + (1 if inclusive_end else 0)])

head = src[:src.index("</head>")]
head = head.replace("<title>BXTrades | Free trading tools for any market</title>",
                    "<title>Preview: new homepage | BXTrades</title>\n  <meta name=\"robots\" content=\"noindex\">")
head = head.replace('<link rel="canonical" href="https://bxtrades.com/">', '<link rel="canonical" href="https://bxtrades.com/">')
topbar = between(r"<!-- ===== TOP BAR", r"<!-- ===== HERO")
desk = between(r'<div class="hero-visual">', r'^  </section>')          # desk + tour tabs, without the section close
faq = between(r'<section id="faq"', r"<!-- ===== FOOTER")
tail = src[src.index('<div class="dc-float"'):]

SHOT = lambda n, alt: f'<img src="/images/tools/shots/{n}.webp?v=3" alt="{alt}" width="960" height="600" loading="lazy" decoding="async">'
DC = "https://discord.gg/6UCdDEGptX"

css = """
<style>
/* ===== Apple-style homepage preview ===== */
.ah { --ah-w: 1100px; }
.ah section { padding: clamp(3.2rem, 8vw, 6rem) 20px; text-align: center; }
.ah .alt { background: var(--paper-2); }
.ah h1, .ah h2 { font-family: var(--serif); font-weight: 700; letter-spacing: -.02em; line-height: 1.04; margin: 0 auto; max-width: 16ch; }
.ah h1 { font-size: clamp(2.6rem, 8.5vw, 5rem); }
.ah h2 { font-size: clamp(2.1rem, 6.5vw, 3.8rem); }
.ah .k { font: 600 .8rem var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 0 0 .8rem; }
.ah .lead { font-size: clamp(1.1rem, 2.6vw, 1.45rem); color: var(--body-ink); max-width: 34rem; margin: 1rem auto 0; line-height: 1.4; }
.ah .go { display: flex; flex-wrap: wrap; gap: .75rem 1.6rem; justify-content: center; align-items: center; margin-top: 1.6rem; }
.ah .pill { display: inline-block; font: 600 1rem var(--sans); padding: .75rem 1.35rem; border-radius: 999px; background: var(--hi); color: var(--on-hi); text-decoration: none; box-shadow: var(--shadow-sm); transition: transform .15s, box-shadow .15s; }
.ah .pill:hover { transform: translateY(-1px); box-shadow: var(--shadow); }
.ah .more { font: 600 1rem var(--sans); color: var(--ink); text-decoration: none; }
.ah .more::after { content: " ›"; }
.ah .more:hover { text-decoration: underline; text-decoration-color: var(--hi); text-decoration-thickness: 3px; text-underline-offset: 4px; }
.ah .shot { display: block; max-width: var(--ah-w); margin: clamp(2rem, 5vw, 3.2rem) auto 0; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow-lg); border: 1px solid var(--soft-line); background: var(--card); }
.ah .shot img { display: block; width: 100%; height: auto; }
.ah-hero { padding-bottom: 1.5rem !important; }
.ah-hero .hero-visual { max-width: 1250px; margin: clamp(1.5rem, 4vw, 2.6rem) auto 0; text-align: left; }
.ah-proof { font: 500 .9rem var(--mono); color: var(--muted); margin-top: 1.2rem; }
.ah-proof b { color: var(--ink); }

/* Tile grid: two per row on wide screens, one on phones */
.ah-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; max-width: calc(var(--ah-w) + 140px); margin: 0 auto; padding: 0 14px clamp(3rem, 7vw, 5rem); }
.ah-tile { display: flex; flex-direction: column; align-items: center; text-align: center; background: var(--card); border: 1px solid var(--soft-line); border-radius: var(--radius); box-shadow: var(--shadow-sm); padding: clamp(2rem, 5vw, 3rem) clamp(1.2rem, 4vw, 2.4rem) 0; overflow: hidden; min-height: 520px; }
.ah-tile h3 { font: 700 clamp(1.7rem, 4.4vw, 2.5rem)/1.06 var(--serif); letter-spacing: -.015em; margin: 0; }
.ah-tile p { color: var(--body-ink); margin: .6rem 0 0; font-size: 1.05rem; max-width: 26rem; }
.ah-tile .go { margin-top: 1.1rem; }
.ah-tile .pic { margin-top: auto; padding-top: 1.8rem; width: 100%; }
.ah-tile .pic img { display: block; width: 100%; height: auto; border-radius: 10px 10px 0 0; border: 1px solid var(--soft-line); border-bottom: 0; box-shadow: var(--shadow); }
.ah-tile.wide { grid-column: 1 / -1; min-height: 0; }
.ah-tile.dc { background: color-mix(in srgb, var(--hi) 22%, var(--card)); justify-content: center; padding-bottom: clamp(2rem, 5vw, 3rem); }
.ah-tile .big { font: 700 clamp(3rem, 10vw, 5.5rem)/1 var(--serif); letter-spacing: -.03em; margin: .2rem 0 .3rem; }
@media (max-width: 760px) { .ah-grid { grid-template-columns: minmax(0, 1fr); } .ah-tile { min-height: 0; } }

/* Small print strip for the affiliate deal */
.ah-deal { max-width: var(--ah-w); margin: 0 auto clamp(3rem, 6vw, 4rem); padding: 0 20px; text-align: center; color: var(--muted); font-size: .95rem; }
.ah-deal button { font: 600 .95rem var(--mono); background: var(--card); border: 1px dashed var(--soft-line-strong); border-radius: 8px; padding: .25rem .6rem; cursor: pointer; color: var(--ink); }
.ah-deal a { color: var(--ink); }
.ah-deal .code { display: inline-flex !important; width: auto !important; margin: 0 .2rem; vertical-align: middle; box-shadow: none !important; }
.ah-deal .code small { display: none; }

/* Directory footer, like Apple's site map */
.ah-dir { max-width: var(--ah-w); margin: 0 auto; padding: 2.4rem 20px 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.6rem; text-align: left; border-top: 1px solid var(--soft-line); }
.ah-dir h4 { font: 600 .8rem var(--sans); color: var(--ink); margin: 0 0 .6rem; }
.ah-dir ul { list-style: none; margin: 0; padding: 0; }
.ah-dir li { margin: .4rem 0; }
.ah-dir a { color: var(--muted); text-decoration: none; font-size: .9rem; }
.ah-dir a:hover { color: var(--ink); text-decoration: underline; }
@media (max-width: 760px) { .ah-dir { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.ah-foot { max-width: var(--ah-w); margin: 0 auto; padding: 1.6rem 20px 2.4rem; color: var(--muted); font-size: .8rem; line-height: 1.55; }
.ah-foot p { margin: .5rem 0; }
.ah #faq { text-align: left; max-width: 820px; margin: 0 auto; }
.ah #faq > header { text-align: center; }
.ah #faq > header h2 { margin-bottom: .4rem; }
.ah-preview { position: sticky; top: 0; z-index: 60; background: var(--hi); color: var(--on-hi); text-align: center; font: 600 .85rem var(--sans); padding: .45rem 12px; }
.ah-preview a { color: inherit; }
</style>
"""

main = f"""
  <p class="ah-preview">Preview of the new homepage. <a href="/">See the current one</a></p>
  <main class="ah" id="main">

  <!-- 1. HERO: one message, two actions, one big visual -->
  <section class="ah-hero">
    <p class="k">Free · No sign-up · Any market</p>
    <h1>Trade <span class="hl">any market</span> with a plan.</h1>
    <p class="lead">Size every trade, know when the news hits, and learn from your own results.</p>
    <div class="go">
      <a class="pill" href="/tools" data-goatcounter-click="nh-hero-tools">Open the free tools</a>
      <a class="more" href="/learn/" data-goatcounter-click="nh-hero-course">Start the free course</a>
    </div>
    <p class="ah-proof"><b data-dc="members">660+</b> traders in the Discord · <b>42</b> free lessons · <b>12</b> free tools</p>
{desk}
  </section>

  <!-- 2. FLAGSHIP TOOL: full width -->
  <section class="alt">
    <p class="k">Risk calculator</p>
    <h2>Know your size before you click.</h2>
    <p class="lead">Pick your market, type your stop, and see exactly how big to trade. Forex, gold, stocks, crypto and futures.</p>
    <div class="go"><a class="pill" href="/risk">Work out my size</a><a class="more" href="/learn/">Why risk comes first</a></div>
    <a class="shot" href="/risk" aria-label="Open the risk calculator">{SHOT("risk", "The risk calculator showing a trade size")}</a>
  </section>

  <!-- 3. DAILY GAME: full width -->
  <section>
    <p class="k">Candle Clash · daily</p>
    <h2>One chart. One call. Every day.</h2>
    <p class="lead">Twenty real candles are hidden. Higher or lower? Keep your streak and climb the weekly leaderboard.</p>
    <div class="go"><a class="pill" href="/clash">Play today's chart</a><a class="more" href="/clash#lb">See the leaderboard</a></div>
    <a class="shot" href="/clash" aria-label="Play Candle Clash">{SHOT("clash", "Candle Clash: a real NQ chart with the last candles hidden")}</a>
  </section>

  <!-- 4. TILE GRID: everything else, one job per tile -->
  <div class="ah-grid">
    <div class="ah-tile">
      <p class="k">Free course</p>
      <h3>Trading Made Simple.</h3>
      <p>42 short lessons, from your first candle to your own plan.</p>
      <div class="go"><a class="pill" href="/learn/">Start lesson 1</a><a class="more" href="/learn/">See all levels</a></div>
      <a class="pic" href="/learn/">{SHOT("learn", "The free course page")}</a>
    </div>
    <div class="ah-tile">
      <p class="k">Today</p>
      <h3>What moves the market today.</h3>
      <p>Big news, open markets and today's lesson on one page.</p>
      <div class="go"><a class="pill" href="/today">Open Today</a><a class="more" href="/calendar">News calendar</a></div>
      <a class="pic" href="/today">{SHOT("today", "The Today page")}</a>
    </div>
    <div class="ah-tile">
      <p class="k">Journal</p>
      <h3>See what actually works.</h3>
      <p>Log a trade in a few taps. Your stats build themselves.</p>
      <div class="go"><a class="pill" href="/journal">Log a trade</a></div>
      <a class="pic" href="/journal">{SHOT("journal", "The trade journal with stats")}</a>
    </div>
    <div class="ah-tile">
      <p class="k">Replay</p>
      <h3>Practise on real charts.</h3>
      <p>Play old sessions candle by candle. No money at risk.</p>
      <div class="go"><a class="pill" href="/replay">Start a replay</a></div>
      <a class="pic" href="/replay">{SHOT("replay", "The replay simulator")}</a>
    </div>
    <div class="ah-tile wide dc">
      <p class="k">BX Trading Floor · free Discord</p>
      <p class="big"><span data-dc="members">660+</span></p>
      <h3>traders. Don't trade on your own.</h3>
      <p>Daily Candle Clash, live stream pings and chart reviews. Beginners welcome, nobody's selling signals.</p>
      <div class="go"><a class="pill" href="{DC}" target="_blank" rel="noopener" data-goatcounter-click="nh-discord">Join the Discord</a></div>
    </div>
  </div>

  <p class="ah-deal" id="deal">Doing a prop firm eval? Code <button class="code" id="copy-code" type="button" aria-label="Copy code BXTRADES"><span class="mono">BXTRADES</span><small id="copy-msg" hidden>Copied</small></button> gets 40% off <a href="https://www.traderscale.com/?a_aid=kqglqu5u1pjri" target="_blank" rel="sponsored noopener">TradersScale</a>. Affiliate link: I may earn a commission.</p>

{faq}
  </main>

  <!-- DIRECTORY FOOTER: every page, grouped, like Apple's site map -->
  <footer class="ah-footer">
    <nav class="ah-dir" aria-label="Site map">
      <div><h4>Plan a trade</h4><ul>
        <li><a href="/risk">Risk calculator</a></li><li><a href="/today">Today</a></li><li><a href="/calendar">News calendar</a></li><li><a href="/sessions">Session clock</a></li></ul></div>
      <div><h4>Practise and review</h4><ul>
        <li><a href="/replay">Replay simulator</a></li><li><a href="/journal">Trade journal</a></li><li><a href="/clash">Candle Clash</a></li><li><a href="/backtests">Backtests</a></li></ul></div>
      <div><h4>Learn</h4><ul>
        <li><a href="/learn/">Free course</a></li><li><a href="/glossary">Glossary</a></li><li><a href="/cheatsheet">Cheat sheet</a></li><li><a href="/videos">Videos</a></li><li><a href="/#faq">FAQ</a></li></ul></div>
      <div><h4>Prop firms and more</h4><ul>
        <li><a href="/tracker">Eval tracker</a></li><li><a href="/prop-calculator">Prop calculator</a></li><li><a href="/simulator">Pass simulator</a></li>
        <li><a href="{DC}" target="_blank" rel="noopener">Discord</a></li><li><a href="https://www.tiktok.com/@bxtrades_" target="_blank" rel="noopener">TikTok</a></li><li><a href="/media">Media kit</a></li></ul></div>
    </nav>
    <div class="ah-foot">
      <p><strong>Not a broker.</strong> BXTrades is my personal education site. I never manage anyone's money, and I'll never DM you asking you to invest. Everything here is education, not financial advice.</p>
      <p>Brand deals or questions: <a href="mailto:bxtrades1@gmail.com">bxtrades1@gmail.com</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p>
      <p class="mono">© <span id="year"></span> BXTrades · <span id="updated"></span></p>
    </div>
  </footer>
"""
# the FAQ section uses the old two-column .section layout; keep it but centre the heading
faq_main = main
out = head + css + "</head>\n<body id=\"top\">\n  " + topbar + main + "\n  " + tail
(root / "new-home.html").write_text(out)
print("ok", len(out))
