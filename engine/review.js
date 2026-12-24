/* BXTrades trade review  (window.BXReview / require("./review.js"))
 *
 * Looks at finished replay trades and scores HOW each one was taken, out of 100. It never looks at
 * whether the trade won when it adds up the score, and it only reads candles the visitor has already
 * seen, so a review can't give away what happens next.
 *
 *   var r = BXReview.review(session);   // { score, trades: [{ score, label, tone, line, checks, r, ... }] }
 *
 * Points: stop loss 30, size 20, room for the stop 15, reward against risk 15, timing 10, patience 10.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.BXReview = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var GOOD = 80, OK = 50;
  var LESSON = {
    stop: ["stop-loss-placement", "Where to put your stop loss"], size: ["position-sizing", "Position sizing"],
    room: ["atr-and-volatility", "How far price normally moves"], reward: ["risk-to-reward", "Risk to reward"],
    timing: ["fomo-and-overtrading", "FOMO and overtrading"], rushed: ["revenge-trading", "Revenge trading"],
    added: ["managing-a-trade", "Managing a trade"], early: ["managing-a-trade", "Managing a trade"],
    loss: ["good-and-bad-losses", "Good losses and bad losses"]
  };

  /* One trade = from flat to flat, however many times it was added to or partly closed. */
  function group(S) {
    var out = [], cur = null, held = 0, avg = 0, dir = 0, pending = [];
    S.log.forEach(function (e, pos) {
      if (e.type === "trade") { pending.push(e.trade); return; }
      if (e.type !== "fill") return;
      if (cur && e.closed > 0) {
        cur.trades = cur.trades.concat(pending); held -= e.closed; cur.exit = e.index; cur.why = e.reason; cur.exitPrice = e.price;
        if (held <= 1e-9) { out.push(cur); cur = null; held = 0; }
      }
      pending = [];
      if (e.opened > 0) {
        var d = e.side === "buy" ? 1 : -1;
        if (!cur) { cur = { pos: pos, entry: e.index, entryPrice: e.price, how: e.reason, dir: d, trades: [], added: false }; avg = e.price; dir = d; held = 0; }
        else if (dir * (e.price - avg) < 0) cur.added = true;
        avg = (avg * held + e.price * e.opened) / (held + e.opened); held += e.opened;
      }
    });
    return out;
  }

  function atr(c, end, n) {
    var from = Math.max(1, end - n + 1), sum = 0, k = 0;
    for (var i = from; i <= end; i++) { sum += Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c)); k++; }
    return k ? sum / k : c[end].h - c[end].l;
  }
  function ema(c, end, n) {
    var i = Math.max(0, end - n * 4), v = c[i].c, a = 2 / (n + 1);
    for (i++; i <= end; i++) v += a * (c[i].c - v);
    return v;
  }
  function nice(x, ps) { var s = x / ps >= 20 ? 5 : x / ps >= 5 ? 1 : 0.1; return Math.ceil(x / ps / s - 1e-9) * s; }
  function num(x) { return x >= 10 ? String(Math.round(x)) : String(Math.round(x * 10) / 10); }

  function grade(S, g, prev) {
    var I = S.instrument, ps = I.pointSize, unit = I.pointName + "s", c = S.candles, t = g.trades, first = t[0];
    // What could be seen when the trade was opened. A waiting order fills partway through a candle, so stop one short.
    var seen = g.how === "market" ? g.entry : Math.max(0, g.entry - 1);
    var A = atr(c, seen, 14), net = 0, risk = 0, noStop = false, pts = 0, size = 0;
    t.forEach(function (x) { net += x.netPnl; pts += x.points * x.size; size += x.size; if (x.riskMoney == null) noStop = true; else risk += x.riskMoney; });
    var gross = t.reduce(function (n, x) { return n + x.grossPnl; }, 0);
    var stopD = noStop ? null : Math.abs(first.entryPrice - first.stop), tgtD = first.target != null ? Math.abs(first.target - first.entryPrice) : null;
    var r = noStop || !risk ? null : gross / risk, pct = noStop ? null : risk / first.balanceBefore * 100;
    var sug = nice(A * 1.5, ps), checks = [], score = 0, faults = [];
    function add(key, got, max, title, text) {
      score += got; checks.push({ key: key, state: got >= max * 0.99 ? "good" : got >= max * 0.45 ? "ok" : "bad", title: title, text: text });
      if (got < max * 0.45) faults.push(key);
    }
    if (noStop) add("stop", 0, 30, "No stop loss", "Without one, a single bad trade can take most of your account. A normal candle here moved about " + num(A / ps) + " " + unit + ", so a stop around " + num(sug) + " would have had space.");
    else add("stop", 30, 30, "You had a stop loss", "You knew your worst case before you got in.");

    if (!noStop) {                               // no stop means size and room can't be judged, so they simply earn nothing
      var p = (pct < 0.1 ? "under 0.1" : num(pct)) + "% of your account";
      add("size", pct <= 1.05 ? 20 : pct <= 2.05 ? 12 : 0, 20, pct <= 1.05 ? "Sensible size" : pct <= 2.05 ? "Size on the big side" : "Too big",
        "You risked " + p + ". " + (pct <= 1.05 ? "A losing run wouldn't hurt much." : pct <= 2.05 ? "Most traders stay at 1% or less." : "At this size, five losses in a row would take about " + num(Math.min(100, pct * 5)) + "%."));
    }
    if (!noStop) {
      var room = stopD / A;
      add("room", room >= 1 ? 15 : room >= 0.6 ? 8 : 0, 15, room >= 1 ? "Your stop had room" : room >= 0.6 ? "Stop a bit tight" : "Stop too tight",
        "Your stop was " + num(stopD / ps) + " " + unit + " away and a normal candle here moved about " + num(A / ps) + ". " +
        (room >= 1 ? "Ordinary wobble shouldn't knock you out." : "One ordinary candle could hit it, even if you're right."));
    }
    if (tgtD == null) add("reward", 7, 15, "No target set", "Decide where you'd get out in profit before you get in.");
    else if (noStop) add("reward", 7, 15, "Target, but no stop", "You can't compare reward with risk until both are set.");
    else {
      var rr = tgtD / stopD;
      add("reward", rr >= 1.45 ? 15 : rr >= 0.95 ? 9 : 2, 15, rr >= 1.45 ? "Worth the risk" : rr >= 0.95 ? "Reward about equal to risk" : "Target too small",
        "You aimed to make " + num(rr) + " for every 1 you risked. " + (rr >= 1.45 ? "You can lose more often than you win and still come out ahead." : rr >= 0.95 ? "You'd need to win more than half the time." : "You'd need to win at least " + Math.ceil(100 / (1 + rr)) + "% of the time just to break even."));
    }
    var stretch = g.dir * (c[seen].c - ema(c, seen, 20)) / A;
    if (g.how === "limit") add("timing", 10, 10, "You waited for your price", "A limit order means price came to you.");
    else add("timing", stretch < 2 ? 10 : stretch < 3 ? 5 : 0, 10, stretch < 2 ? "You didn't chase" : stretch < 3 ? "A little late" : "You chased it",
      stretch < 2 ? "Price wasn't stretched when you got in." : "Price had already run " + num(stretch) + " normal candles away from its average before you got in. It often snaps back first.");

    var rushed = prev && prev.net < 0 && g.entry - prev.exit <= 2, planR = tgtD != null && stopD ? tgtD / stopD : null;
    var early = g.why === "market" && r != null && planR != null && r > 0.05 && r < planR * 0.5;
    if (rushed) add("rushed", 0, 10, "Rushed back in", "You were in again within minutes of a loss. That's usually the loss talking, not the chart.");
    else if (g.added) add("added", 0, 10, "Added to a loser", "You bought more of a trade that was going against you. That makes a bad one bigger.");
    else if (early) add("early", 3, 10, "Closed early", "You took " + num(r) + "R when your plan was " + num(planR) + "R. Small wins can't pay for full losses.");
    else add("patience", 10, 10, "You stuck to it", g.why === "sl" ? "You let your stop do its job." : g.why === "tp" ? "You let it reach your target." : "No rushing back in and no adding to a loser.");

    var win = net > 0, flat = r != null && Math.abs(r) < 0.05, label, tone, line, lesson = null;
    var NAMES = { stop: "No stop loss", size: "Too big", room: "Stop too tight", reward: "Target too small", timing: "Chased it", rushed: "Rushed back in", added: "Added to a loser", early: "Closed early" };
    var main = ["stop", "size", "added", "rushed", "room", "timing", "reward", "early"].filter(function (k) { return faults.indexOf(k) >= 0; })[0];
    if (main) score = Math.min(score, 70);       // one real mistake can't hide behind everything else being tidy
    if (score >= GOOD && !main) {
      tone = "good"; label = flat ? "Good trade, no harm done" : win ? "Good trade" : "Good trade, lost anyway";
      line = flat ? "Getting out level is a fine result." : win ? "A clear plan, sensible risk, and it paid." : "Nothing big to fix. Good trades lose all the time, so don't change your plan over one loss.";
      if (!win && !flat) lesson = LESSON.loss;
    } else {
      tone = score >= OK ? "ok" : "bad";
      label = main ? (win && score < OK ? "Got lucky" : NAMES[main]) : "Nearly there";
      line = !main ? "No big mistakes, just a couple of things to tighten up." :
        win && score < OK ? "It made money, but taken the same way again and again it probably won't. Main problem: " + NAMES[main].toLowerCase() + "." :
        win ? "It worked this time. This is the one thing to fix." : "Fix this one thing first.";
      var weak = main || checks.filter(function (x) { return x.state === "ok"; }).map(function (x) { return x.key; })[0];
      lesson = LESSON[weak] || null;
    }
    // After a stop-out: did price reach the target later, in candles already on screen?
    var after = null;
    if (g.why === "sl" && first.target != null && r != null && r < -0.5) {
      for (var i = g.exit + 1; i <= Math.min(S.i, g.exit + 48); i++) if (g.dir > 0 ? c[i].h >= first.target : c[i].l <= first.target) { after = "Price hit your stop, then went on to your target. Your idea was right, but your stop was in the way."; break; }
    }
    return { pos: g.pos, entry: g.entry, exit: g.exit, dir: g.dir, how: g.how, why: g.why, trades: t, size: size, entryPrice: g.entryPrice, exitPrice: g.exitPrice,
             stop: first.stop != null ? first.stop : null, target: first.target != null ? first.target : null, net: net, r: r,
             score: Math.round(score), label: label, tone: tone, line: line, checks: checks, fault: main || null, lesson: lesson, after: after,
             suggest: main === "stop" || main === "room" ? { stop: sug, target: sug * 2 } : null };
  }

  function review(S) {
    var prev = null, list = group(S).map(function (g) { return (prev = grade(S, g, prev)); });
    return { trades: list, score: list.length ? Math.round(list.reduce(function (n, x) { return n + x.score; }, 0) / list.length) : null };
  }
  return { review: review, GOOD: GOOD, OK: OK };
});
