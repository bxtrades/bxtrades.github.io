"""Builds quiz.html: "What kind of trader are you?"  python3 _build/quiz.py
Eight one-tap questions, one per screen. Each answer adds points to one or two styles.
The result card links to matching lessons and tools and can be shared.
To change a question or a result, edit QUESTIONS / TYPES below and run this again."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import page  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# s = scalper, d = day trader, w = swing trader, p = position trader
QUESTIONS = [
    ("How much time can you watch charts on a normal weekday?", [
        ("Every minute the market's open, if I could", {"s": 2}),
        ("A few hours in one block", {"d": 2}),
        ("An hour or two, morning or evening", {"w": 2}),
        ("A few minutes a day at most", {"p": 2})]),
    ("How long would you like to hold a trade?", [
        ("Seconds to minutes", {"s": 2}),
        ("Minutes to hours, closed by the end of the day", {"d": 2}),
        ("A few days to a couple of weeks", {"w": 2}),
        ("Weeks to months", {"p": 2})]),
    ("A trade goes a little against you. What do you do?", [
        ("Cut it fast and find the next one", {"s": 2}),
        ("Leave it. My stop is already planned", {"d": 1, "w": 1}),
        ("Nothing. I gave it room on purpose", {"w": 2}),
        ("I probably wouldn't even check", {"p": 2})]),
    ("Holding a trade overnight feels…", [
        ("Pointless. I'm out within minutes anyway", {"s": 2}),
        ("Stressful. I want to sleep with no trades open", {"d": 2}),
        ("Fine, if the plan says so", {"w": 2}),
        ("Normal. That's how I'd trade", {"p": 2})]),
    ("Which sounds most fun?", [
        ("Lots of small, quick wins", {"s": 2}),
        ("Catching the big move of the day", {"d": 2}),
        ("Riding a trend for a few days", {"w": 2}),
        ("Picking a big idea and being patient", {"p": 2})]),
    ("Which chart would you open first?", [
        ("The 1-minute chart", {"s": 2}),
        ("The 5 or 15-minute chart", {"d": 2}),
        ("The 4-hour or daily chart", {"w": 2}),
        ("The weekly chart", {"p": 2})]),
    ("Fast decisions with money on the line make you feel…", [
        ("Alive. That's the fun part", {"s": 2}),
        ("Fine in short bursts, like the market open", {"d": 2}),
        ("Rushed. I'd rather plan calmly", {"w": 2}),
        ("Uncomfortable. I'd rather avoid it", {"p": 2})]),
    ("What does your week look like right now?", [
        ("Free during market hours", {"d": 1, "s": 1}),
        ("Busy weekdays: school, uni or work", {"w": 2}),
        ("Very busy. I want something hands-off", {"p": 2}),
        ("Free, and I love intensity", {"s": 2})]),
]

TYPES = {
    "s": {"name": "Scalper", "title": "The Scalper",
          "line": "Fast, focused and decisive. You like lots of small trades and quick feedback.",
          "fits": ["Busy, fast markets like NQ and ES futures or the big forex pairs",
                   "The first hour of the London or New York session"],
          "watch": "Costs and overtrading. Small wins vanish fast if you take too many trades or let one loss run.",
          "lessons": [("what-is-trading", "What is trading?"), ("candlesticks", "Candlesticks"), ("timeframes", "Timeframes")],
          "tools": [("/risk", "Risk calculator"), ("/replay", "Trading simulator"), ("/journal", "Trade journal")]},
    "d": {"name": "Day trader", "title": "The Day Trader",
          "line": "You want the day's big move, then you're done. No trades kept open overnight.",
          "fits": ["Index futures (NQ, ES), gold and the big forex pairs",
                   "Trading the session opens and planning around big news"],
          "watch": "Trading every day just because the market's open. Some days the best trade is none.",
          "lessons": [("what-is-trading", "What is trading?"), ("candlesticks", "Candlesticks"), ("support-and-resistance", "Support and resistance")],
          "tools": [("/today", "Today"), ("/calendar", "News calendar"), ("/risk", "Risk calculator")]},
    "w": {"name": "Swing trader", "title": "The Swing Trader",
          "line": "Patient and planned. You ride moves for days, and it fits around a busy life.",
          "fits": ["Forex, stocks, gold and crypto on the 4-hour and daily charts",
                   "Checking charts once or twice a day, not all day"],
          "watch": "Moving your stop because the trade needs \"a bit more room\". Plan it once and leave it.",
          "lessons": [("what-is-trading", "What is trading?"), ("candlesticks", "Candlesticks"), ("trends-and-ranges", "Trends and ranges")],
          "tools": [("/replay", "Trading simulator"), ("/journal", "Trade journal"), ("/risk", "Risk calculator")]},
    "p": {"name": "Position trader", "title": "The Position Trader",
          "line": "Big-picture and calm. You pick a strong idea and give it weeks or months.",
          "fits": ["Stocks, indices, gold and big currency trends on the daily and weekly charts",
                   "Following interest rates and the economy, not every candle"],
          "watch": "Using too much leverage. Holding for weeks means sizing small enough to sit through swings.",
          "lessons": [("what-is-trading", "What is trading?"), ("what-you-can-trade", "What you can trade"), ("how-the-market-moves", "How and why the market moves")],
          "tools": [("/calendar", "News calendar"), ("/risk", "Risk calculator"), ("/learn/", "Free course")]},
}

DATA = json.dumps({"q": [[q, [[a, w] for a, w in opts]] for q, opts in QUESTIONS], "t": TYPES}, ensure_ascii=False)

CSS = """
<style>
.qz-page { max-width: 720px; margin: 0 auto; padding: clamp(2rem, 6vw, 3.5rem) 20px 3rem; text-align: center; }
.qz-page h1 { font: 700 clamp(2.3rem, 7.5vw, 3.8rem)/1.04 var(--serif); letter-spacing: -.02em; margin: .4rem auto .9rem; max-width: 14ch; }
.qz-page .lead { font-size: clamp(1.05rem, 2.6vw, 1.25rem); color: var(--body-ink); max-width: 30rem; margin: 0 auto; }
.qz-k { font: 600 .8rem var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.qz-go { display: inline-block; margin-top: 1.6rem; font: 600 1.05rem var(--sans); padding: .85rem 1.6rem; border-radius: 999px; background: var(--hi); color: var(--on-hi); border: 0; cursor: pointer; box-shadow: var(--shadow-sm); text-decoration: none; }
.qz-go:hover { box-shadow: var(--shadow); transform: translateY(-1px); }
.qz-small { margin-top: 1rem; color: var(--muted); font-size: .9rem; }
.qz-bar { height: 6px; border-radius: 99px; background: var(--paper-2); overflow: hidden; margin: 0 auto 1.6rem; max-width: 420px; }
.qz-bar i { display: block; height: 100%; width: 0; background: var(--hi); border-radius: 99px; transition: width .3s; }
.qz-q { font: 700 clamp(1.6rem, 5.5vw, 2.4rem)/1.12 var(--serif); letter-spacing: -.01em; margin: .5rem auto 1.4rem; max-width: 20ch; }
.qz-opts { display: grid; gap: 10px; max-width: 520px; margin: 0 auto; text-align: left; }
.qz-opts button { font: 500 1.05rem var(--sans); text-align: left; padding: 1rem 1.1rem; border-radius: var(--radius); border: 1px solid var(--soft-line-strong); background: var(--card); color: var(--ink); cursor: pointer; box-shadow: var(--shadow-sm); transition: transform .12s, box-shadow .12s, background .12s; }
.qz-opts button:hover { transform: translateY(-1px); box-shadow: var(--shadow); }
.qz-opts button.picked { background: color-mix(in srgb, var(--hi) 40%, var(--card)); }
.qz-back { margin-top: 1.2rem; background: none; border: 0; color: var(--muted); font: 600 .9rem var(--sans); cursor: pointer; }
.qz-back[hidden] { display: none; }
.qz-res { text-align: center; }
.qz-card { background: color-mix(in srgb, var(--hi) 22%, var(--card)); border: 1px solid var(--soft-line); border-radius: var(--radius); box-shadow: var(--shadow); padding: clamp(1.6rem, 5vw, 2.4rem) clamp(1.2rem, 4vw, 2rem); margin: .6rem 0 1.4rem; }
.qz-card h2 { font: 700 clamp(2.2rem, 8vw, 3.6rem)/1.02 var(--serif); letter-spacing: -.02em; margin: .3rem 0 .7rem; }
.qz-card p { font-size: 1.1rem; color: var(--body-ink); max-width: 28rem; margin: 0 auto; }
.qz-mix { max-width: 420px; margin: 1.3rem auto 0; text-align: left; display: grid; gap: .45rem; }
.qz-mix div { display: grid; grid-template-columns: 7.5rem 1fr 2.6rem; align-items: center; gap: .6rem; font-size: .9rem; }
.qz-mix span { height: 8px; border-radius: 99px; background: var(--paper-2); overflow: hidden; }
.qz-mix span i { display: block; height: 100%; background: var(--ink); opacity: .75; border-radius: 99px; }
.qz-mix div.top span i { background: var(--hi); opacity: 1; }
.qz-mix b { font: 600 .85rem var(--mono); text-align: right; }
.qz-share { display: flex; flex-wrap: wrap; gap: .6rem; justify-content: center; margin: 1.2rem 0 .4rem; }
.qz-share button, .qz-share a { font: 600 .95rem var(--sans); padding: .65rem 1.1rem; border-radius: 999px; border: 1px solid var(--soft-line-strong); background: var(--card); color: var(--ink); cursor: pointer; text-decoration: none; }
.qz-share .pri { background: var(--hi); color: var(--on-hi); border-color: transparent; }
.qz-sec { text-align: left; background: var(--card); border: 1px solid var(--soft-line); border-radius: var(--radius); box-shadow: var(--shadow-sm); padding: 1.2rem 1.3rem; margin-top: 12px; }
.qz-sec h3 { font: 700 1.25rem var(--serif); margin: 0 0 .5rem; }
.qz-sec ul { margin: 0; padding-left: 1.1rem; }
.qz-sec li { margin: .3rem 0; }
.qz-sec .qz-links { display: flex; flex-wrap: wrap; gap: .5rem; list-style: none; padding: 0; }
.qz-sec .qz-links a { display: inline-block; padding: .45rem .8rem; border-radius: 999px; border: 1px solid var(--soft-line); text-decoration: none; color: var(--ink); background: var(--paper); font-weight: 600; font-size: .92rem; }
.qz-sec .qz-links a:hover { background: color-mix(in srgb, var(--hi) 30%, var(--card)); }
.qz-friend { background: color-mix(in srgb, var(--hi) 22%, var(--card)); border-radius: var(--radius); padding: .8rem 1rem; margin: 0 auto 1.2rem; max-width: 30rem; font-weight: 600; }
.qz-friend[hidden] { display: none; }
.qz-nfa { margin-top: 1.6rem; font-size: .82rem; color: var(--muted); }
</style>
"""

MAIN = """  <main class="qz-page" id="main">
    <div id="qz-start">
      <p class="qz-friend" id="qz-friend" hidden></p>
      <p class="qz-k">Free · 8 questions · 1 minute</p>
      <h1>What kind of trader are you?</h1>
      <p class="lead">Scalper, day trader, swing trader or position trader? Answer honestly and get the style that fits your life, plus where to start.</p>
      <button class="qz-go" id="qz-begin" type="button" data-goatcounter-click="quiz-start">Start the quiz</button>
      <p class="qz-small" id="qz-last" hidden></p>
    </div>
    <div id="qz-play" hidden>
      <div class="qz-bar" aria-hidden="true"><i id="qz-prog"></i></div>
      <p class="qz-k" id="qz-num">Question 1 of 8</p>
      <h2 class="qz-q" id="qz-q"></h2>
      <div class="qz-opts" id="qz-opts" role="group" aria-labelledby="qz-q"></div>
      <button class="qz-back" id="qz-back" type="button" hidden>‹ Back</button>
    </div>
    <div id="qz-out" class="qz-res" hidden aria-live="polite"></div>
    <p class="qz-nfa">Just for fun and learning. Not financial advice, and no style is “best”. The best one is the one you can stick to.</p>
  </main>
"""

JS = """
<script>
(function () {
  var D = __DATA__, ORDER = ["w", "d", "s", "p"], KEY = "bxt-trader-type";
  var $ = function (id) { return document.getElementById(id); };
  var answers = [], i = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Opened from a friend's shared link? (?r=w&n=Name)
  var qs = new URLSearchParams(location.search), fr = qs.get("r"), fn = (qs.get("n") || "").slice(0, 24);
  if (fr && D.t[fr]) { $("qz-friend").hidden = false; $("qz-friend").textContent = (fn ? fn + " is " : "Your friend is ") + D.t[fr].title.replace(/^The /, "a ") + ". What are you?"; }
  try { var last = JSON.parse(localStorage.getItem(KEY) || "null"); if (last && D.t[last.t]) { $("qz-last").hidden = false; $("qz-last").innerHTML = 'Last time you got <a href="#" id="qz-see">' + esc(D.t[last.t].title) + "</a>."; $("qz-see").addEventListener("click", function (e) { e.preventDefault(); show(last.sc, false); }); } } catch (e) {}

  function ask() {
    var q = D.q[i];
    $("qz-num").textContent = "Question " + (i + 1) + " of " + D.q.length;
    $("qz-prog").style.width = (100 * i / D.q.length) + "%";
    $("qz-q").textContent = q[0];
    $("qz-opts").innerHTML = q[1].map(function (o, k) { return '<button type="button" data-k="' + k + '"' + (answers[i] === k ? ' class="picked"' : "") + ">" + esc(o[0]) + "</button>"; }).join("");
    $("qz-back").hidden = i === 0;
    var first = $("qz-opts").querySelector("button"); if (first && i > 0) first.focus({ preventScroll: true });
  }
  $("qz-opts").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    answers[i] = +b.dataset.k; b.classList.add("picked");
    setTimeout(function () { i++; i < D.q.length ? ask() : finish(); }, 160);
  });
  $("qz-back").addEventListener("click", function () { if (i > 0) { i--; ask(); } });
  $("qz-begin").addEventListener("click", function () { answers = []; i = 0; $("qz-start").hidden = true; $("qz-out").hidden = true; $("qz-play").hidden = false; ask(); window.scrollTo(0, 0); });

  function finish() {
    var sc = { s: 0, d: 0, w: 0, p: 0 };
    answers.forEach(function (k, qi) { var w = D.q[qi][1][k][1]; for (var t in w) sc[t] += w[t]; });
    try { localStorage.setItem(KEY, JSON.stringify({ t: top(sc), sc: sc, at: Date.now() })); } catch (e) {}
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "quiz-result-" + top(sc), title: "Quiz result: " + D.t[top(sc)].name, event: true });
    document.dispatchEvent(new CustomEvent("bxt:xp", { detail: { id: "quiz-style", pts: 20, label: "Took the trader style quiz" } }));
    show(sc, true);
    if (window.BXStats) BXStats.style(top(sc)).then(function () { return BXStats.styles(); }).then(function (rows) {
      var all = 0, mine = 0, t = top(sc); (rows || []).forEach(function (r) { all += r.n; if (r.style === t) mine = r.n; });
      if (all < 10 || !$("qz-pop")) return;
      $("qz-pop").textContent = Math.round(100 * mine / all) + "% of people who took this quiz are " + D.t[t].name.toLowerCase() + "s like you.";
      $("qz-pop").hidden = false;
    });
  }
  function top(sc) { return ORDER.slice().sort(function (a, b) { return sc[b] - sc[a] || ORDER.indexOf(a) - ORDER.indexOf(b); })[0]; }

  function show(sc, fresh) {
    var t = top(sc), T = D.t[t], total = sc.s + sc.d + sc.w + sc.p || 1;
    var mix = ORDER.slice().sort(function (a, b) { return sc[b] - sc[a]; }).map(function (k) {
      var pc = Math.round(100 * sc[k] / total);
      return '<div' + (k === t ? ' class="top"' : "") + '><em>' + esc(D.t[k].name) + '</em><span><i style="width:' + pc + '%"></i></span><b>' + pc + "%</b></div>";
    }).join("");
    $("qz-out").innerHTML =
      '<p class="qz-k">Your trading style</p>' +
      '<div class="qz-card"><h2>' + esc(T.title) + "</h2><p>" + esc(T.line) + '</p><div class="qz-mix" aria-label="Your mix of styles">' + mix + "</div></div>" +
      '<p class="qz-small" id="qz-pop" hidden></p><div class="qz-share"><button class="pri" type="button" id="qz-sh">Share my result</button><button type="button" id="qz-again">Take it again</button></div>' +
      '<p class="qz-small" id="qz-shmsg" aria-live="polite"></p>' +
      '<div class="qz-sec"><h3>What suits you</h3><ul>' + T.fits.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="qz-sec"><h3>Watch out for</h3><p>' + esc(T.watch) + "</p></div>" +
      '<div class="qz-sec"><h3>Your learning path</h3><p>Lessons picked for ' + esc(T.name.toLowerCase()) + 's, starting with:</p><ul class="qz-links">' + T.lessons.map(function (l) { return '<li><a href="/learn/' + l[0] + '">' + esc(l[1]) + " ›</a></li>"; }).join("") + '</ul><p style="margin-top:.8rem"><a class="qz-go" style="margin-top:0" href="/learn/#your-path">See your full path ›</a></p></div>' +
      '<div class="qz-sec"><h3>Tools for your style</h3><ul class="qz-links">' + T.tools.map(function (l) { return '<li><a href="' + l[0] + '">' + esc(l[1]) + " ›</a></li>"; }).join("") + "</ul></div>";
    $("qz-start").hidden = true; $("qz-play").hidden = true; $("qz-out").hidden = false;
    if (fresh) window.scrollTo(0, 0);
    $("qz-again").addEventListener("click", function () { $("qz-begin").click(); });
    $("qz-sh").addEventListener("click", function () {
      var url = "https://bxtrades.com/style/" + { s: "scalper", d: "day-trader", w: "swing-trader", p: "position-trader" }[t], text = "I'm " + T.title.replace(/^The /, "a ") + " \\ud83d\\udcc8 What kind of trader are you?";
      if (navigator.share) { navigator.share({ title: "What kind of trader are you?", text: text, url: url }).catch(function () {}); return; }
      var done = function () { $("qz-shmsg").textContent = "Copied. Paste it anywhere to share."; };
      if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(done, function () { $("qz-shmsg").textContent = url; });
      else $("qz-shmsg").textContent = url;
    });
  }
})();
</script>
"""

out = page("/quiz", "What kind of trader are you? Free trading style quiz | BXTrades",
           "Scalper, day trader, swing trader or position trader? Take the free 1-minute quiz and get the trading style that fits your life, plus where to start.",
           MAIN, current="", og="og-quiz.jpg", crumbs=[("Home", "/"), ("Trader style quiz", "/quiz")],
           head_extra=CSS, scripts=JS.replace("__DATA__", DATA))
open(os.path.join(ROOT, "quiz.html"), "w", encoding="utf-8").write(out)
print("quiz.html written")
