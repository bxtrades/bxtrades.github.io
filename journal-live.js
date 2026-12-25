// Journal: the running picture beside the form, so logging a trade shows you something straight away.
(function () {
  var box = document.getElementById("jrLive"); if (!box) return;
  function R(n) { return (n > 0 ? "+" : n < 0 ? "\u2212" : "") + Math.abs(Math.round(n * 100) / 100) + "R"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var last = -1;
  function curve(rs, ghost) {
    var W = 420, H = 170, sum = 0, pts = [0]; rs.forEach(function (r) { sum += r; pts.push(sum); });
    var hi = Math.max.apply(0, pts.concat(1)), lo = Math.min.apply(0, pts.concat(-1)), y = function (v) { return 12 + (hi - v) / (hi - lo) * (H - 24); }, x = function (i) { return 8 + i / Math.max(1, pts.length - 1) * (W - 22); };
    var d = pts.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join("");
    var up = sum >= 0, col = ghost ? "var(--muted)" : up ? "var(--green)" : "var(--red)";
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + (ghost ? "Example of a results line" : "Your running total: " + R(sum)) + '"><path d="M0 ' + y(0) + "H" + W + '" class="z"/>' +
      (ghost ? "" : '<path d="' + d + "L" + x(pts.length - 1) + " " + y(0) + "L" + x(0) + " " + y(0) + 'Z" fill="' + col + '" opacity=".16"/>') +
      '<path d="' + d + '" class="ln" style="stroke:' + col + '"' + (ghost ? ' stroke-dasharray="3 9"' : "") + "/>" + (ghost ? "" : '<circle cx="' + x(pts.length - 1) + '" cy="' + y(sum) + '" r="6" fill="' + col + '" class="dot"/>') + "</svg>";
  }
  window.BXLive = function (trades) {
    var t = trades.filter(function (x) { return typeof x.r === "number" && isFinite(x.r); }).slice().sort(function (a, b) { return (a.date || "") < (b.date || "") ? -1 : (a.date || "") > (b.date || "") ? 1 : 0; });
    var rs = t.map(function (x) { return x.r; }), sum = rs.reduce(function (a, b) { return a + b; }, 0), w = rs.filter(function (r) { return r > 0; }).length;
    if (!t.length) {
      box.innerHTML = '<h2>Your results line starts here</h2><div class="jl-c">' + curve([1, -1, 2, -1, -1, 3, 1, -1, 2], true) + "</div><p>Save your first trade and this becomes your own line. Each win moves it up and each loss moves it down, so you can see at a glance if your strategy works.</p>" +
        '<ol class="jl-3"><li><b>10 trades</b>Get into the habit</li><li><b>30 trades</b>Patterns start to show</li><li><b>100 trades</b>You can trust the numbers</li></ol>';
      last = 0; return;
    }
    var goal = t.length < 10 ? 10 : t.length < 30 ? 30 : t.length < 100 ? 100 : 0, fresh = last >= 0 && t.length > last; last = t.length;
    box.innerHTML = "<h2>Your running total</h2>" + '<p class="px-big' + (sum < 0 ? " bad" : "") + '"><span>' + R(sum) + "</span></p>" + '<div class="jl-c' + (fresh ? " new" : "") + '">' + curve(rs) + "</div>" +
      '<dl class="jl-k"><div><dt>Trades</dt><dd>' + t.length + "</dd></div><div><dt>Won</dt><dd>" + Math.round(w / t.length * 100) + "%</dd></div><div><dt>Average</dt><dd>" + R(sum / t.length) + "</dd></div></dl>" +
      "<h3>Last few trades</h3><ul class=\"jl-l\">" + t.slice(-5).reverse().map(function (x) { return '<li class="' + (x.r > 0 ? "w" : x.r < 0 ? "l" : "") + '"><b>' + R(x.r) + "</b><span>" + esc(x.inst || x.dir || "") + "</span></li>"; }).join("") + "</ul>" +
      (goal ? '<p class="jl-g"><i style="width:' + Math.round(t.length / goal * 100) + '%"></i></p><p>' + (goal - t.length) + " more to reach " + goal + " trades" + (goal === 100 ? ", where you can start to trust the numbers." : goal === 30 ? ", when patterns start to show." : ".") + "</p>" : "<p>Over 100 trades. These numbers mean something now.</p>");
  };
})();
