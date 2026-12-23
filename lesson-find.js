// "Find a lesson" on the course page. Searches titles, what each lesson covers, its headings and its key words
// (data/lesson-search.json, written by _build/course.py). Understands trader shorthand and small typos.
(function () {
  var box = document.getElementById("lf"); if (!box) return;
  var inp = box.querySelector("input"), list = box.querySelector(".lf-r"), say = box.querySelector(".lf-n"), clr = box.querySelector(".lf-x"), tips = box.querySelector(".lf-t"), data = null, wait = null, on = -1;
  // What people type -> words the lessons use
  var ALIAS = { fvg: "fair value gap", ifvg: "inversion fair value gap", ob: "order block", bos: "break of structure", choch: "change of character structure", mss: "break of structure", sl: "stop loss", tp: "target managing a trade", rr: "risk to reward", "r:r": "risk to reward", be: "breakeven managing a trade", bb: "bollinger bands", ma: "moving averages", ema: "moving averages", sma: "moving averages", fib: "fibonacci", fibs: "fibonacci", sr: "support and resistance", "s/r": "support and resistance", snd: "supply and demand", pdh: "yesterday high", pdl: "yesterday low", orb: "opening range", nfp: "jobs report", fomc: "interest rates", fed: "interest rates", po3: "amd daily cycle", accumulation: "amd daily cycle", manipulation: "amd daily cycle", judas: "amd daily cycle", smc: "liquidity order block", ict: "liquidity fair value gap", xauusd: "gold", xau: "gold", btc: "crypto", bitcoin: "crypto", nq: "indices futures", es: "indices futures", nasdaq: "indices futures", lot: "lots position sizing", lots: "lots position sizing", sweep: "liquidity sweep", sweeps: "liquidity sweep", eval: "prop firm eval", challenge: "prop firm eval", payout: "payouts funded", backtesting: "backtest", confidence: "psychology losing streaks", revenge: "revenge trading", gamble: "revenge overtrading", ny: "sessions new york", killzone: "trading sessions", bias: "top-down analysis trends", msnr: "support and resistance" };
  var STOP = { the: 1, a: 1, an: 1, to: 1, of: 1, and: 1, is: 1, "in": 1, on: 1, how: 1, what: 1, "do": 1, i: 1, my: 1, "for": 1, does: 1, are: 1, it: 1, about: 1, lesson: 1, lessons: 1, trading: 1 };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) { return s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9%:\/]+/g, " ").trim(); }
  function stem(w) { return w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(ing|es|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w; }
  // Is a within k edits of b? (swapped letters count as one)
  function near(a, b, k) {
    if (Math.abs(a.length - b.length) > k) return false; var p2, p = [], c, i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { c = [i]; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); } p2 = p; p = c; }
    return p[b.length] <= k;
  }
  function load() {
    return wait || (wait = fetch("/data/lesson-search.json?v=" + box.dataset.v).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      data = j.map(function (x) { x.f = [[x.t, 12], [x.w.join(" "), 6], [x.h.join(" "), 5], [x.l, 3], [x.d, 2]].map(function (f) { var n = norm(f[0]); return { n: n, w: n.split(" ").map(stem), k: f[1] }; }); return x; });
    }).catch(function (e) { wait = null; throw e; }));
  }
  // How well one word fits one lesson: whole word, start of a word, then a likely typo
  function fit(w, x, fuzzy) {
    var best = 0, s = stem(w), k = s.length >= 8 ? 2 : s.length >= 4 ? 1 : 0;
    x.f.forEach(function (f) { var v = 0; f.w.forEach(function (t) { v = Math.max(v, t === s ? 1 : s.length >= 2 && t.indexOf(s) === 0 ? .7 : fuzzy && k && t.length > 3 && near(s, t, k) ? .5 : 0); }); best = Math.max(best, v * f.k); });
    return best;
  }
  function run(q) {
    var n = norm(q), raw = n.split(" ").filter(Boolean), num = /^(?:lesson )?(\d{1,2})$/.exec(n), out;
    if (num) return data.filter(function (x) { return x.n === +num[1]; });
    var words = raw.filter(function (w) { return !STOP[w]; }); if (!words.length) words = raw;
    function go(fuzzy) {
      return data.map(function (x) {
        var s = 0, ok = words.every(function (w) {
          var v = fit(w, x, fuzzy);
          if (ALIAS[w]) { var parts = norm(ALIAS[w]).split(" ").filter(function (p) { return !STOP[p]; }), a = parts.map(function (p) { return fit(p, x, false); }); var hit = a.filter(Boolean); if (hit.length >= Math.ceil(parts.length * .6)) v = Math.max(v, hit.reduce(function (m, y) { return m + y; }, 0) / parts.length + (x.f[0].n.indexOf(norm(ALIAS[w])) >= 0 ? 8 : 0)); }
          s += v; return v > 0;
        });
        if (ok && x.f[0].n.indexOf(n) >= 0) s += 10; if (ok && x.f[0].n.indexOf(n) === 0) s += 6;
        return { x: x, s: ok ? s : 0 };
      }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s || a.x.n - b.x.n; });
    }
    out = go(false); if (!out.length) out = go(true);
    var top = out.length ? out[0].s : 0; return out.filter(function (r) { return r.s >= top * .09; }).slice(0, 8).map(function (r) { return r.x; });
  }
  function mark(t, q) {
    var ws = norm(q).split(" ").filter(function (w) { return w.length > 1 && !STOP[w]; }).map(stem); if (!ws.length) return esc(t);
    return t.split(/(\s+)/).map(function (p) { var n = stem(norm(p)); return n && ws.some(function (w) { return n.indexOf(w) === 0; }) ? "<mark>" + esc(p) + "</mark>" : esc(p); }).join("");
  }
  // Show the most useful line: a key word or heading that matched, otherwise what the lesson is about
  function why(x, q) {
    var ws = norm(q).split(" ").filter(function (w) { return w.length > 1 && !STOP[w]; }).map(stem), hit = function (t) { var a = norm(t).split(" ").map(stem); return ws.some(function (w) { return a.some(function (y) { return y.indexOf(w) === 0; }); }); };
    if (hit(x.t)) return esc(x.d); var h = x.w.concat(x.h).filter(hit)[0]; return h ? "Covers " + mark(h, q) : mark(x.d, q);
  }
  function show() {
    var q = inp.value.trim(); clr.hidden = !q; tips.hidden = !!q; on = -1; inp.removeAttribute("aria-activedescendant");
    if (!q) { list.innerHTML = ""; list.hidden = true; say.textContent = ""; inp.setAttribute("aria-expanded", "false"); return; }
    if (!data) { load().then(show, function () { say.textContent = "Search couldn't load. Check your connection and try again."; }); return; }
    var done = {}; try { done = (JSON.parse(localStorage.getItem("bxt-course-v1")) || {}).done || {}; } catch (e) {}
    var r = run(q); list.hidden = !r.length; inp.setAttribute("aria-expanded", String(!!r.length));
    list.innerHTML = r.map(function (x, i) { return '<li id="lf-' + i + '" role="option" aria-selected="false" style="--lv:' + x.c + '"><a href="/learn/' + x.id + '" tabindex="-1"><span class="lf-num">' + x.n + "</span><span><b>" + mark(x.t, q) + (done[x.id] ? ' <em>Done</em>' : "") + "</b><small>" + why(x, q) + '</small></span><span class="lf-l">Level ' + x.v + "</span></a></li>"; }).join("");
    say.innerHTML = r.length ? r.length + (r.length === 1 ? " lesson" : " lessons") : 'No lesson on “' + esc(q) + '” yet. Try another word, look it up in the <a href="/glossary">glossary</a> or ask in the <a href="https://discord.gg/6UCdDEGptX" target="_blank" rel="noopener">Discord</a>.';
  }
  function move(d) {
    var li = list.children; if (!li.length) return; if (on >= 0) li[on].setAttribute("aria-selected", "false");
    on = (on + d + li.length + (on < 0 && d < 0 ? 1 : 0)) % li.length; li[on].setAttribute("aria-selected", "true"); inp.setAttribute("aria-activedescendant", li[on].id); li[on].scrollIntoView({ block: "nearest" });
  }
  inp.addEventListener("focus", function () { load().catch(function () {}); });
  inp.addEventListener("input", show);
  inp.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Escape" && inp.value) { e.preventDefault(); e.stopPropagation(); inp.value = ""; show(); }
    else if (e.key === "Enter") { e.preventDefault(); var a = list.children[Math.max(0, on)]; if (a) a.querySelector("a").click(); }
  });
  clr.addEventListener("click", function () { inp.value = ""; show(); inp.focus(); });
  tips.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { inp.value = b.textContent; show(); inp.focus(); } });
  window.BXFind = { run: run, load: load };
  // /learn/?find=order+blocks opens straight on the results
  var p = new URLSearchParams(location.search).get("find"); if (p) { inp.value = p.slice(0, 60); show(); }
})();
