// Journal: "what's costing you" report. Called by journal.html after the main stats are drawn.
// Groups the trades every way it can, ranks what helps and hurts, and lets you leave groups out to see the difference.
(function () {
  var DAYS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"], out = {}, args = null;
  var MIN = 5;
  function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function rs(l) { return l.map(function (t) { return t.r; }); }
  function calc(l) {
    var tot = 0, peak = 0, dd = 0, w = 0, eq = [0];
    l.forEach(function (t) { tot += t.r; eq.push(tot); if (tot > peak) peak = tot; if (peak - tot > dd) dd = peak - tot; if (t.r > 0) w++; });
    return { n: l.length, tot: tot, avg: l.length ? tot / l.length : 0, wr: l.length ? w / l.length : 0, dd: dd, eq: eq };
  }
  // 95% range for the true average, from the spread of the results
  function range(l) {
    var a = rs(l), n = a.length, m = sum(a) / n, sd = Math.sqrt(sum(a.map(function (x) { return (x - m) * (x - m); })) / Math.max(1, n - 1)), e = 1.96 * sd / Math.sqrt(n);
    return { lo: m - e, hi: m + e, m: m, sd: sd };
  }
  function groups(list, hourName) {
    var g = {}, prev = null, inDay = 0;
    function put(k, label, t) { var o = g[k] || (g[k] = { k: k, label: label, ids: {}, l: [] }); o.ids[t.id] = 1; o.l.push(t); }
    list.forEach(function (t) {
      if (prev && prev.date === t.date) inDay++; else inDay = 1;
      if (t.setup) put("s:" + t.setup, "Strategy: " + t.setup, t);
      if (t.dir) put("d:" + t.dir, t.dir + "s", t);
      if (t.inst) put("i:" + t.inst, t.inst, t);
      var wd = new Date(t.date + "T12:00:00").getDay(); if (isFinite(wd)) put("w:" + wd, DAYS[wd], t);
      if (t.time) put("h:" + parseInt(t.time, 10), "Entries from " + hourName(t.time), t);
      if (t.emo) put("e:" + t.emo, "Feeling: " + t.emo, t);
      if (t.grade) put("g:" + t.grade, t.grade + "-grade trades", t);
      if (t.riskp === "more") put("rm", "Risked more than planned", t);
      if (t.aligned === "no") put("an", "Didn't follow your question or plan", t);
      if (t.steps && t.steps.length && !t.steps.every(Boolean)) put("cl", "Checklist not finished", t);
      if (prev && prev.date === t.date && prev.r < 0) put("al", "Straight after a loss, same day", t);
      if (inDay >= 3) put("t3", "Third trade of the day or later", t);
      prev = t;
    });
    return Object.keys(g).map(function (k) { var o = g[k]; o.c = calc(o.l); return o; }).filter(function (o) { return o.c.n >= MIN && o.c.n < list.length; });
  }
  function line(eq, W, H, lo, hi, col, w) {
    return '<polyline points="' + eq.map(function (v, i) { return (W * i / Math.max(1, eq.length - 1)).toFixed(1) + "," + (6 + (H - 12) * (hi - v) / (hi - lo || 1)).toFixed(1); }).join(" ") + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>';
  }
  function area(eq, W, H, lo, hi) {
    var y = function (v) { return (6 + (H - 12) * (hi - v) / (hi - lo || 1)).toFixed(1); }, x = function (i) { return (W * i / Math.max(1, eq.length - 1)).toFixed(1); };
    return '<polygon points="0,' + y(0) + " " + eq.map(function (v, i) { return x(i) + "," + y(v); }).join(" ") + " " + W + "," + y(0) + '" fill="var(--c)" opacity=".45" transform="translate(4 4)"/>';
  }
  function draw() {
    var host = args.host, list = args.list, f = function (x) { return args.fmtR(Math.round(x * 100) / 100); }, esc = args.esc, html = "", c = calc(list);
    if (list.length < 10) {
      host.innerHTML = '<div class="px"><h3>What\'s costing you</h3><p class="px-sub" style="margin:0">Log ' + (10 - list.length) + " more trade" + (list.length === 9 ? "" : "s") + " and this will show which habits, days and setups make or lose you the most.</p></div>"; return;
    }
    // --- leaks and strengths
    var gs = groups(list, args.hourName), have = {}; gs.forEach(function (g) { have[g.k] = g; });
    Object.keys(out).forEach(function (k) { if (!have[k]) delete out[k]; });
    var neg = gs.filter(function (g) { return g.c.tot < -0.005; }).sort(function (a, b) { return a.c.tot - b.c.tot; }).slice(0, 4);
    var pos = gs.filter(function (g) { return g.c.tot > 0.005; }).sort(function (a, b) { return b.c.tot - a.c.tot; }).slice(0, 4);
    var mxT = Math.max.apply(null, neg.concat(pos).map(function (g) { return Math.abs(g.c.tot); }).concat([.01]));
    function item(g) {
      return '<div class="px-leak ' + (g.c.tot > 0 ? "up" : "dn") + '" style="--w:' + Math.max(3, Math.abs(g.c.tot) / mxT * 100).toFixed(0) + '%"><span>' + esc(g.label) + "<small>" + g.c.n + " trades, " + Math.round(g.c.wr * 100) + '% won</small></span><b class="' + (g.c.tot > 0 ? "px-up" : "px-dn") + '">' + f(g.c.tot) + '</b><button type="button" class="px-btn" data-out="' + esc(g.k) + '" aria-pressed="' + !!out[g.k] + '" aria-label="Leave out ' + esc(g.label) + '">' + (out[g.k] ? "Left out" : "Leave out") + '</button><i class="px-bar" aria-hidden="true"></i></div>';
    }
    var top = neg[0], gain = sum(rs(list).filter(function (x) { return x > 0; }));
    html += '<div class="px px-hero px-jr" style="--c:#5b8fc0"><div class="px-lead">' + BXInk.bucket(top ? Math.min(1, -top.c.tot / Math.max(gain, .01)) : .08, "A leaking bucket") + "<div><h3>" + (top ? "Your biggest leak" : "No big leaks") + '</h3><p class="px-big">' + (top ? "<span>" + esc(top.label.replace(/^(Setup|Feeling): /, "")) + "</span>" : "<span>So far, so good</span>") + '</p><p class="px-sub">' + (top ? top.c.n + " trades, " + Math.round(top.c.wr * 100) + "% won, " + f(top.c.tot) + " in total. " : "") + "Press “Leave out” on anything below to see your results without it.</p></div></div>" +
      '<div class="px-leaks"><div><h4>Costing you</h4>' + (neg.length ? neg.map(item).join("") : '<p class="px-sub">Nothing with ' + MIN + '+ trades is losing overall.</p>') + "</div><div><h4>Working</h4>" + (pos.length ? pos.map(item).join("") : '<p class="px-sub">Nothing with ' + MIN + "+ trades is winning yet.</p>") + "</div></div>";
    var on = Object.keys(out);
    if (on.length) {
      var kept = list.filter(function (t) { return !on.some(function (k) { return have[k].ids[t.id]; }); }), k = calc(kept);
      html += '<h4>Without ' + on.map(function (x) { return esc(have[x].label.replace(/^(Setup|Feeling): /, "")); }).join(", ") + "</h4>";
      if (!kept.length) html += '<p class="px-sub">That leaves no trades. Put one back.</p>';
      else {
        var all = c.eq.concat(k.eq), hi = Math.max.apply(null, all), lo = Math.min.apply(null, all);
        // each curve is spread over the full width, so the shapes can be compared
        html += '<div class="px-ba">' + [["Total", f(c.tot), f(k.tot)], ["Trades", c.n, k.n], ["Win rate", Math.round(c.wr * 100) + "%", Math.round(k.wr * 100) + "%"], ["Biggest drawdown", f(-c.dd), f(-k.dd)]].map(function (x) { return "<div><span>" + x[0] + "</span><s>" + x[1] + "</s><b>" + x[2] + "</b></div>"; }).join("") + "</div>" +
          '<svg class="px-svg" viewBox="0 0 600 170" preserveAspectRatio="none" role="img" aria-label="Your running total with and without these trades">' + line([0, 0], 600, 170, lo, hi, "var(--rule)", 1) + area(k.eq, 600, 170, lo, hi) + line(c.eq, 600, 170, lo, hi, "var(--muted)", 1.6) + line(k.eq, 600, 170, lo, hi, "var(--ink)", 2.8) + "</svg>" +
          '<div class="px-key"><span style="--k:var(--muted)">All trades</span><span style="--k:var(--ink)">Without them</span></div>' +
          '<p class="px-note">Removing your worst group always looks better afterwards. Treat it as one rule to test on your next 20 trades, not as proof.</p>';
      }
      html += '<p style="margin:.9rem 0 0"><button type="button" class="px-btn" data-out-clear>Put everything back</button></p>';
    }
    html += "</div>";
    // --- is the edge real
    var r = range(list), n = list.length, msg;
    if (r.lo > 0) msg = "Even the low end is above zero, so this looks like a real edge. Keep doing the same thing.";
    else if (r.hi < 0) msg = "Even the high end is below zero, so this way of trading loses money. Change something before you carry on.";
    else {
      var need = Math.ceil(Math.pow(1.96 * r.sd / Math.max(Math.abs(r.m), .01), 2));
      msg = "Zero is still inside that range, so it could be luck. " + (need > 2000 ? "Your average is so close to zero that more trades alone won't settle it." : "If your results stay like this, it takes about " + Math.max(n + 1, need) + " trades to be fairly sure.");
    }
    html += '<div class="px"><h3>Is your edge real, or luck?</h3><p>You average <b>' + f(r.m) + "</b> a trade. With " + n + " trades, your true average is probably between <b>" + f(r.lo) + "</b> and <b>" + f(r.hi) + '</b>.</p><p class="px-note">' + msg + "</p>";
    // --- spread of results
    var B = [["Worse than −1R", "l", function (x) { return x < -1.05; }], ["Up to −1R", "l", function (x) { return x >= -1.05 && x < 0; }], ["0", "z", function (x) { return x === 0; }], ["Up to 1R", "w", function (x) { return x > 0 && x <= 1; }], ["1 to 2R", "w", function (x) { return x > 1 && x <= 2; }], ["2 to 3R", "w", function (x) { return x > 2 && x <= 3; }], ["Over 3R", "w", function (x) { return x > 3; }]];
    var a = rs(list), cnt = B.map(function (b) { return a.filter(b[2]).length; }), mx = Math.max.apply(null, cnt), big = a.filter(B[0][2]);
    html += '<h4>How your trades end</h4><div class="px-hist">' + B.map(function (b, i) { return '<div class="' + b[1] + '"><b>' + cnt[i] + '</b><i style="height:' + (cnt[i] / mx * 62) + '%"></i>' + b[0] + "</div>"; }).join("") + "</div>";
    if (big.length) { var extra = -sum(big) - big.length; html += '<p class="px-note">' + big.length + (big.length === 1 ? " loss was" : " losses were") + " bigger than the 1R you planned. Sticking to your stop would have saved about <b>" + f(extra).replace("+", "") + "</b>.</p>"; }
    host.innerHTML = html + "</div>";
  }
  window.BXJournalPro = function (o) {
    args = o;
    o.host.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-out-clear")) out = {}; else if (b.dataset.out) { if (out[b.dataset.out]) delete out[b.dataset.out]; else out[b.dataset.out] = 1; } else return;
      var k = b.dataset.out; draw();
      var again = k && Array.prototype.filter.call(args.host.querySelectorAll("[data-out]"), function (x) { return x.dataset.out === k; })[0]; if (again) again.focus({ preventScroll: true });
    };
    draw();
  };
  window.BXJournalPro.calc = calc; window.BXJournalPro.range = range;
})();
