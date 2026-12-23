// Hand-drawn shapes for the tools' main cards. Same look as _build/art.py: an ink line with a slight wobble over a
// block of colour printed a little off. Every drawing here shows the visitor's own numbers.
(function () {
  function nz(x, y, s) { return (Math.sin(x * .13 + y * .07 + s) + Math.sin(y * .17 - x * .05 + s * 2.3) + .6 * Math.sin((x + y) * .31 + s * 1.7)) / 2.6; }
  // Turns corner points into a wobbly path
  function wob(pts, closed, amt) {
    amt = amt == null ? 1.1 : amt; var o = [], src = closed ? pts.concat([pts[0]]) : pts;
    for (var i = 0; i < src.length - 1; i++) { var a = src[i], b = src[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)); for (var k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    if (!closed) o.push(src[src.length - 1]);
    o = o.map(function (p) { return [p[0] + nz(p[0], p[1], 1.3) * amt, p[1] + nz(p[0], p[1], 4.1) * amt]; });
    var f = function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }, d = "M" + f(o[0]);
    for (i = 1; i < o.length - 1; i++) d += "Q" + f(o[i]) + " " + f([(o[i][0] + o[i + 1][0]) / 2, (o[i][1] + o[i + 1][1]) / 2]);
    return d + "L" + f(o[o.length - 1]) + (closed ? "Z" : "");
  }
  function arc(cx, cy, r, a0, a1) { var p = [], n = Math.max(3, Math.round(Math.abs(a1 - a0) * r / 9)); for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; }
  function L(pts, closed, x) { return '<path d="' + wob(pts, closed) + '" class="ink"' + (x || "") + "/>"; }
  function F(pts, col, x) { return '<path d="' + wob(pts, true) + '" fill="' + (col || "var(--c)") + '" transform="translate(4 4)"' + (x || "") + "/>"; }
  function T(x, y, t, a, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "middle") + '"' + (c ? ' class="' + c + '"' : "") + ">" + t + "</text>"; }
  function svg(w, h, body, label) { return '<svg class="px-art" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + label + '">' + body + "</svg>"; }

  window.BXInk = {
    wob: wob,
    // Dial: how much of the drawdown is left (0 to 1)
    dial: function (v, col, label) {
      var cx = 130, cy = 128, P = Math.PI, a = P + P * Math.max(0, Math.min(1, v)), o = "";
      if (v > .01) o += F(arc(cx, cy, 98, P, a).concat(arc(cx, cy, 58, a, P)), col);
      o += L(arc(cx, cy, 98, P, 2 * P).concat(arc(cx, cy, 58, 2 * P, P)), true);
      for (var i = 1; i < 4; i++) { var t = P + P * i / 4; o += L([[cx + 88 * Math.cos(t), cy + 88 * Math.sin(t)], [cx + 98 * Math.cos(t), cy + 98 * Math.sin(t)]]); }
      var nx = Math.cos(a), ny = Math.sin(a);
      o += '<path class="ink px-needle" d="' + wob([[cx - 6 * nx, cy - 6 * ny], [cx + 78 * nx, cy + 78 * ny]]) + '" style="stroke-width:4.5"/>' + '<circle cx="' + cx + '" cy="' + cy + '" r="8" class="dot"/>';
      return svg(260, 160, o + T(52, 154, "Fails") + T(208, 154, "Full"), label);
    },
    // Bucket: the water left falls with the share of results leaking away (0 to 1)
    bucket: function (leak, label) {
      var y = 44 + 62 * Math.max(.08, Math.min(.85, leak)), w = function (yy) { return 26 + (128 - yy) * .14; }, cx = 84;
      return svg(190, 176, F([[cx - w(y) - 14, y], [cx + w(y) + 14, y], [cx + w(128) + 8, 124], [cx - w(128) - 8, 124]], "#5b8fc0") +
        L([[cx - 54, 34], [cx + 54, 34], [cx + 38, 128], [cx - 38, 128]], true) + L(arc(cx, 36, 50, Math.PI * 1.03, Math.PI * 1.97)) +
        L([[cx + 45, 88], [cx + 58, 92], [cx + 66, 108]]) + [[153, 118, 1], [157, 140, .8], [154, 160, .55]].map(function (d) { return '<path d="M' + d[0] + " " + (d[1] - 9 * d[2]) + "q" + 7 * d[2] + " " + 10 * d[2] + " 0 " + 14 * d[2] + "q" + -7 * d[2] + " " + -4 * d[2] + " 0 " + -14 * d[2] + 'z" fill="#5b8fc0" class="ink" style="stroke-width:2"/>'; }).join(""), label);
    },
    // Rubber stamp with a score on it
    stamp: function (top, word, col, label) {
      var o = '<g transform="rotate(-9 84 84)" style="--s:' + col + '"><path class="st" d="' + wob(arc(84, 84, 74, 0, 6.2), true, .7) + '"/><path class="st thin" d="' + wob(arc(84, 84, 64, 0, 6.2), true, .5) + '"/>' + T(84, 90, top, "middle", "stn") + T(84, 114, word, "middle", "stw") + "</g>";
      return svg(168, 168, o, label);
    },
    tick: function (ok) { return '<svg class="px-pen" viewBox="0 0 30 30" role="img" aria-label="' + (ok ? "Pass" : "Fail") + '"><path d="' + (ok ? wob([[4, 16], [11, 24], [27, 4]]) : wob([[5, 5], [25, 25]]) + wob([[25, 4], [5, 26]])) + '" fill="none" stroke="var(--' + (ok ? "green" : "red") + ')" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'; },
    // Exit plan: price climbs from entry through each target. parts = [[R, percent], ...]
    exit: function (parts, be, label) {
      var mx = parts[parts.length - 1][0], Y = function (r) { return 24 + (mx - r) / (mx + 1) * 176; }, o = "", x0 = 58, pts = [[x0, Y(0)]], W = 380, n = parts.length, step = (300 - x0) / n;
      o += '<rect x="52" y="' + Y(0) + '" width="268" height="' + (Y(-1) - Y(0)) + '" fill="var(--red)" opacity=".13"/><rect x="52" y="' + Y(mx) + '" width="268" height="' + (Y(0) - Y(mx)) + '" fill="var(--green)" opacity=".13"/>';
      o += L([[52, Y(-1)], [320, Y(-1)]], false, ' style="stroke:var(--red)"') + T(44, Y(-1) + 5, "Stop", "end") + L([[52, Y(0)], [320, Y(0)]]) + T(44, Y(0) + 5, "Entry", "end");
      var pr = 0; parts.forEach(function (p, i) { var x = x0 + step * (i + 1), y = Y(p[0]), d = Y(pr) - y; pts.push([x - step * .72, Y(pr) + Math.min(14, d * .22)], [x - step * .45, y + d * .3], [x - step * .3, y + d * .46], [x, y]); pr = p[0]; });
      parts.forEach(function (p) { o += '<path d="' + wob([[52, Y(p[0])], [320, Y(p[0])]]) + '" class="ink dash" style="stroke:var(--green)"/>' + T(44, Y(p[0]) + 5, p[0] + "R", "end"); });
      o += '<path class="ink" style="stroke-width:3.4" d="' + wob(pts) + '"/>';
      parts.forEach(function (p, i) { var x = x0 + step * (i + 1), y = Y(p[0]); o += '<circle cx="' + (x + 3) + '" cy="' + (y + 3) + '" r="9" fill="var(--c)"/>' + L(arc(x, y, 9, 0, 6.28), true) + T(330, y + 5, "close " + Math.round(p[1]) + "%", "start"); });
      return svg(W, 226, o, label);
    }
  };
})();
