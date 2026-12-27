// Bull Run artwork: the bull, the bear, the mountains, the paddock, icons and rank badges. All drawn here as SVG, no image files.
(function () {
"use strict";
var UID = 0;
function defs(id, a, b, c) { return '<linearGradient id="' + id + 'b" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; }
var COATS = { gold: ["#8a5a3a", "#5e3826", "#3a2019", "#2a1713"], slate: ["#7f8b9b", "#566273", "#353f4e", "#262e3a"], cream: ["#f0dfc0", "#cfb68d", "#9c8160", "#7a6349"], russet: ["#c4734a", "#944b30", "#5f2c20", "#451f18"], moss: ["#8b9a6b", "#5f7049", "#3c4a30", "#2b3623"], ink: ["#5c5a63", "#3b3942", "#232229", "#18171c"], sand: ["#d9ab6c", "#b07f43", "#785228", "#573a1c"], plum: ["#a06a72", "#73444e", "#472731", "#331b23"] };
function bull(coat) {
  var c = COATS[coat] || COATS.gold, i = "bu" + (++UID), u = "url(#" + i + "b)";
  return '<svg class="chr bull" viewBox="0 0 240 176" aria-hidden="true"><defs>' + defs(i, c[0], c[1], c[2]) +
    '<linearGradient id="' + i + 'h" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#e9d9b4"/><stop offset=".6" stop-color="#fff7e2"/><stop offset="1" stop-color="#6d5a45"/></linearGradient></defs>' +
    // tail
    '<g class="tail"><path d="M36 76C16 74 6 56 16 36" fill="none" stroke="' + c[2] + '" stroke-width="6" stroke-linecap="round"/><path d="M17 40C6 34 6 18 18 10C18 20 28 26 22 40Z" fill="' + c[3] + '"/></g>' +
    // far legs
    '<g fill="' + c[3] + '"><g class="lg b2"><path d="M62 104C80 112 92 118 88 132L98 150L84 154L70 134C62 126 54 118 52 108Z"/><path d="M83 153L99 149L104 160L86 164Z" fill="#17110f"/></g>' +
    '<g class="lg f2"><path d="M136 106L160 104C166 118 172 124 170 132L156 150L143 145L152 130C144 124 136 116 136 106Z"/><path d="M142 144L157 150L152 162L134 156Z" fill="#17110f"/></g></g>' +
    // body
    '<path d="M34 78C38 58 60 52 84 55C104 57 112 50 122 40C136 25 162 22 178 38C190 50 192 62 190 78C188 98 184 110 172 120C160 129 146 126 132 121C114 115 100 118 84 118C62 119 40 116 34 100C31 92 32 86 34 78Z" fill="' + u + '"/>' +
    '<path d="M122 41C136 26 162 23 177 38C186 47 189 56 190 66C178 46 158 40 142 46C124 53 108 66 82 62C62 59 46 64 35 76C40 58 60 52 84 55C104 57 112 51 122 41Z" fill="#fff" opacity=".17"/>' +
    '<path d="M138 60C126 78 128 100 140 121C150 125 160 127 170 121C152 112 142 88 138 60Z" fill="' + c[3] + '" opacity=".35"/>' +
    '<path d="M66 64C52 78 52 100 68 118C54 118 40 114 35 101C30 86 40 68 66 64Z" fill="#fff" opacity=".07"/>' +
    '<path d="M34 98C44 112 64 110 86 110C104 110 116 108 134 114C150 120 164 118 180 106C172 122 158 128 144 125C124 119 106 117 84 118C60 119 40 116 34 98Z" fill="#000" opacity=".22"/>' +
    // near legs
    '<g class="lg b1"><path d="M38 84C56 76 78 88 76 106C74 118 58 122 52 130L36 152L22 145L34 126C34 112 30 98 38 84Z" fill="' + u + '"/><path d="M21 144L37 152L30 164L10 157Z" fill="#17110f"/></g>' +
    '<g class="lg f1"><path d="M146 92C160 84 178 92 180 106C182 116 190 122 202 128L216 146L204 154L188 138C172 132 156 126 150 114Z" fill="' + u + '"/><path d="M203 153L217 145L228 156L212 165Z" fill="#17110f"/></g>' +
    // far horn, head, ear, near horn
    '<path d="M196 50C200 34 214 26 228 30C218 34 212 42 210 54Z" fill="#cdb98f"/>' +
    '<g class="hd"><path d="M172 52C182 42 200 44 208 54C216 66 224 78 231 90C236 99 232 109 221 111C208 114 198 110 190 104C178 96 166 84 166 70C166 62 168 56 172 52Z" fill="' + u + '"/>' +
    '<path d="M174 52C184 44 200 46 207 55L229 90C218 84 212 72 200 66C190 60 180 60 174 52Z" fill="#fff" opacity=".16"/>' +
    '<path d="M214 88C222 84 230 88 233 95C235 104 230 110 221 111C211 113 203 111 199 108C202 98 206 92 214 88Z" fill="' + c[0] + '"/><path d="M203 104C210 107 220 107 229 102" fill="none" stroke="' + c[3] + '" stroke-width="2.4" stroke-linecap="round"/>' +
    '<ellipse cx="224" cy="95" rx="3.4" ry="2.6" fill="#17110f"/><path d="M226 101C234 103 234 113 226 114C221 114 219 110 221 106" fill="none" stroke="#f1c14a" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M194 72L209 77" stroke="' + c[3] + '" stroke-width="5" stroke-linecap="round"/><circle cx="203" cy="80" r="4" fill="#17110f"/><circle cx="204.4" cy="78.6" r="1.4" fill="#fff"/>' +
    '<path d="M170 60C158 54 150 58 146 66C156 74 168 74 174 68Z" fill="' + c[1] + '"/><path d="M167 63C159 60 154 62 151 66C158 70 165 70 169 67Z" fill="#d79a86" opacity=".7"/>' +
    '<path d="M168 48C176 38 194 40 202 50C194 52 188 58 180 56C176 60 170 56 168 48Z" fill="' + c[3] + '"/>' +
    '<path d="M180 54C178 34 194 16 218 18C206 24 200 34 200 52C194 58 186 58 180 54Z" fill="url(#' + i + 'h)"/></g></svg>';
}
function bear() {
  var i = "be" + (++UID), u = "url(#" + i + "b)";
  return '<svg class="chr bear" viewBox="0 0 240 176" aria-hidden="true"><defs>' + defs(i, "#7d6a62", "#4f403b", "#2f2523") + '</defs>' +
    '<g fill="#211a18"><g class="lg b2"><path d="M62 112C82 110 98 118 96 134L98 154C98 162 80 164 74 160L72 142C62 134 58 124 62 112Z"/></g><g class="lg f2"><path d="M128 110C146 106 158 114 156 130L160 154C160 162 142 164 136 160L132 140C126 130 124 120 128 110Z"/></g></g>' +
    '<path d="M22 96C22 66 48 50 78 52C98 53 108 42 124 34C146 24 172 32 180 54C188 76 184 100 172 116C158 130 138 130 118 126C96 122 76 134 52 130C32 126 22 114 22 96Z" fill="' + u + '"/>' +
    '<path d="M78 52C98 53 108 42 124 34C146 24 172 32 180 54C164 40 146 42 130 50C112 60 100 66 78 64C54 62 34 72 23 92C24 66 48 50 78 52Z" fill="#fff" opacity=".16"/>' +
    '<path d="M22 98C34 118 58 118 82 114C104 110 122 118 142 118C158 118 170 112 180 98C172 122 152 131 130 128C100 122 76 134 52 130C32 126 23 114 22 98Z" fill="#000" opacity=".22"/>' +
    '<g class="lg b1"><path d="M28 94C48 82 74 94 72 114C70 126 62 130 60 138L62 156C62 164 38 165 32 160L30 138C22 126 20 106 28 94Z" fill="' + u + '"/><path d="M40 162v-6M48 163v-6M56 161v-6" stroke="#f3e6cf" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g class="hd"><circle cx="164" cy="34" r="12" fill="#3a2e2a"/><path d="M150 52C158 34 184 28 200 42C208 50 214 58 226 62C236 66 238 76 232 82C226 87 216 84 208 86C206 100 188 108 172 102C152 96 142 72 150 52Z" fill="' + u + '"/>' +
    '<path d="M208 86L228 84C226 96 214 104 200 100C196 96 200 90 208 86Z" fill="#7a2f2b"/><path d="M202 98C210 102 220 99 226 90C222 104 212 110 198 106C194 104 196 98 202 98Z" fill="#3a2e2a"/><path d="M212 86l3 8 4-8zM222 85l2 6 3-7zM206 101l3-7 4 6z" fill="#fff7e6"/>' +
    '<path d="M200 54C210 56 218 60 228 63C238 67 238 78 231 82C222 86 212 82 204 82C196 74 194 62 200 54Z" fill="#a48f82"/><path d="M224 61C234 62 240 70 234 74C228 76 222 70 224 61Z" fill="#17110f"/>' +
    '<path d="M150 52C158 34 184 28 200 42L206 50C188 42 166 44 150 60Z" fill="#fff" opacity=".15"/>' +
    '<path d="M184 50L200 58" stroke="#211a18" stroke-width="5" stroke-linecap="round"/><circle cx="193" cy="61" r="3.8" fill="#17110f"/><circle cx="194.4" cy="59.6" r="1.4" fill="#ffd9a0"/>' +
    '<circle cx="154" cy="40" r="13" fill="' + u + '"/><circle cx="155" cy="41" r="6.5" fill="#a48f82"/></g>' +
    '<g class="lg f1 paw"><path d="M136 90C152 78 172 88 176 104C182 112 196 110 206 114C218 120 218 138 206 142C190 146 166 140 152 126C138 118 130 102 136 90Z" fill="' + u + '"/><path d="M206 116C214 116 222 118 228 124M210 126C218 128 224 132 228 138M206 136C212 140 216 145 218 151" fill="none" stroke="#f3e6cf" stroke-width="5" stroke-linecap="round"/></g></svg>';
}
function rnd(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function P(a) { return a.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"); }
function range(r, w, y, amp, step) { // a ridge line with big peaks and small breaks
  var pts = [[-40, y]], x = -40, up = true;
  while (x < w + 40) { x += step * (.55 + r() * .8); pts.push([x, y - (up ? amp * (.45 + r() * .55) : amp * (.02 + r() * .22))]); up = !up; }
  var o = [pts[0]]; for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i]; for (var k = 1; k < 4; k++) o.push([a[0] + (b[0] - a[0]) * (k / 4 + (r() - .5) * .08), a[1] + (b[1] - a[1]) * k / 4 + (r() - .5) * amp * .09]); o.push(b); }
  return o;
}
function lit(pts, h) { // the side of each peak that faces away from the sun
  var d = ""; for (var i = 1; i < pts.length - 1; i++) if (pts[i][1] < pts[i - 1][1] && pts[i][1] <= pts[i + 1][1]) { var j = i; while (j < pts.length - 1 && pts[j + 1][1] >= pts[j][1]) j++; if (j - i < 2) continue; var q = pts.slice(i, j + 1), dx = q[q.length - 1][0] - q[0][0]; d += "M" + P(q) + "L" + (q[0][0] + dx * .38).toFixed(1) + " " + (q[q.length - 1][1] + h * .05).toFixed(1) + "L" + (q[0][0] + dx * .1).toFixed(1) + " " + ((q[0][1] + q[q.length - 1][1]) / 2).toFixed(1) + "Z"; } return d;
}
function pines(r, line, lo, hi, gap) { // a row of pine trees standing on a ridge line
  var d = "", w = line[line.length - 1][0], x = -20, k = 0;
  while (x < w) {
    while (k < line.length - 2 && line[k + 1][0] < x) k++;
    var a = line[k], b = line[k + 1], y = a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0] || 1))) + 5, h = lo + r() * (hi - lo), q = h * .24;
    d += "M" + x.toFixed(1) + " " + (y - h).toFixed(1) + "l" + (q * .55).toFixed(1) + " " + (h * .34).toFixed(1) + "h" + (-q * .22).toFixed(1) + "l" + (q * .5).toFixed(1) + " " + (h * .3).toFixed(1) + "h" + (-q * .24).toFixed(1) + "l" + (q * .45).toFixed(1) + " " + (h * .36).toFixed(1) + "h" + (-q * 2.08).toFixed(1) + "l" + (q * .45).toFixed(1) + " " + (-h * .36).toFixed(1) + "h" + (-q * .24).toFixed(1) + "l" + (q * .5).toFixed(1) + " " + (-h * .3).toFixed(1) + "h" + (-q * .22).toFixed(1) + "Z";
    x += gap * (.35 + r() * 1.1);
  }
  return d;
}
function cloud(x, y, s, o) { return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" opacity="' + o + '"><path fill="url(#scCl)" d="M0 40C-16 40-20 18-2 14C0-6 28-14 42 2C56-14 88-8 90 12C112 8 122 38 100 40Z"/><path fill="#fff" opacity=".55" d="M2 16C4-2 28-10 42 6C54-8 80-4 86 10C70 4 58 8 50 18C38 6 18 6 2 16Z"/></g>'; }
function peak(r, x, y, bl, br, base) {
  var L = [], R = [], S = [[x, y]], n = 9, i;
  for (i = 0; i <= n; i++) { var t = i / n, e = Math.pow(t, 1.16); L.push([x - (x - bl) * e + (i && i < n ? (r() - .5) * 26 : 0), y + (base - y) * t]); R.push([x + (br - x) * e + (i && i < n ? (r() - .5) * 26 : 0), y + (base - y) * t]); }
  for (i = 1; i <= n; i++) S.push([x + (i % 2 ? 1 : -.45) * (br - x) * .05 * Math.sqrt(i) + (br - x) * .012 * i, y + (base - y) * i / n]);
  var body = "M" + P(L.slice().reverse()) + "L" + P(R.slice(1)) + "Z", shade = "M" + P(S) + "L" + P(R.slice().reverse()) + "Z", spurs = "", dark = "";
  for (i = 1; i < n; i++) { var s = S[i], l = L[i], q = R[i], H = (base - y) / n;
    spurs += "M" + P([s, [s[0] + (l[0] - s[0]) * (.42 + r() * .2), s[1] + H * (1 + r() * .5)], [s[0] + (l[0] - s[0]) * .2, s[1] + H * 1.9], [S[Math.min(n, i + 1)][0], S[Math.min(n, i + 1)][1]]]) + "Z";
    dark += "M" + P([[s[0] + (q[0] - s[0]) * .3, s[1] + H * .1], [s[0] + (q[0] - s[0]) * (.62 + r() * .15), s[1] + H * .7], [s[0] + (q[0] - s[0]) * .5, s[1] + H * 1.7]]) + "Z"; }
  // snow: deep at the top, long fingers lower down
  var sn = function (A, B, m) { var o = A.slice(0, 5), b = [], N = 9; for (var k = 0; k <= N; k++) { var t = k / N, a0 = A[4], b0 = B[m]; b.push([a0[0] + (b0[0] - a0[0]) * t, a0[1] + (b0[1] - a0[1]) * t + (k % 2 ? 1 : -1) * (base - y) * (.03 + r() * .045)]); } b[N] = B[m]; return "M" + P(o.concat(b.slice(1), B.slice(0, m).reverse())) + "Z"; };
  return { body: body, shade: shade, spurs: spurs, dark: dark, snow: sn(L, S, 4), snowS: sn(R, S, 4) };
}
// w: width, h: the drawing's height, cx: where the action's centre is
function scene(w, h, uw) {
  var r = rnd(29), k = Math.max(.62, Math.min(1.25, w / 1300)), L = [], svg = function (depth, inner, cls) { L.push('<div class="sc-l ' + (cls || "") + '" data-d="' + depth + '"><svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '">' + inner + "</svg></div>"); };
  var fill = function (pts, f, extra) { return '<path d="M' + P(pts) + "L" + (w + 60) + " " + h + "L-60 " + h + 'Z" fill="' + f + '"' + (extra || "") + "/>"; };
  var g = function (id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--' + a + ')"/><stop offset="' + (c || 1) + '" stop-color="var(--' + b + ')"/></linearGradient>'; };
  svg(.06, '<defs><radialGradient id="scSun"><stop offset="0" stop-color="var(--sun)"/><stop offset=".16" stop-color="var(--sun)" stop-opacity=".95"/><stop offset=".2" stop-color="var(--sun2)" stop-opacity=".5"/><stop offset=".5" stop-color="var(--sun2)" stop-opacity=".16"/><stop offset="1" stop-color="var(--sun2)" stop-opacity="0"/></radialGradient><linearGradient id="scCl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--cl1)"/><stop offset="1" stop-color="var(--cl2)" stop-opacity=".25"/></linearGradient></defs><circle cx="' + uw * (w < 900 ? .1 : .2) + '" cy="' + h * (w < 900 ? .4 : .3) + '" r="' + 250 * k + '" fill="url(#scSun)"/>');
  svg(.12, '<g class="cl a">' + cloud(uw * .06, h * .2, 1.5 * k, .75) + cloud(uw * .8, h * .12, 1.9 * k, .8) + '</g><g class="cl b">' + cloud(uw * .42, h * .3, 1.2 * k, .6) + cloud(uw * .92, h * .34, 1.1 * k, .55) + "</g>");
  var a = range(r, w, h * .53, 120 * k, 130 * k), b = range(r, w, h * .6, 130 * k, 170 * k);
  svg(.2, "<defs>" + g("scA", "ra1", "ra2") + g("scB", "rb1", "rb2") + "</defs>" + fill(a, "url(#scA)") + '<path d="' + lit(a, h) + '" fill="var(--ras)" opacity=".5"/>' + fill(b, "url(#scB)") + '<path d="' + lit(b, h) + '" fill="var(--rbs)" opacity=".5"/>');
  var hf = Math.max(uw * .48, h * .42), px = uw * (w < 900 ? .69 : .8), p = peak(r, px, h * (w < 900 ? .385 : .27), px - hf, px + hf, h * .84);
  svg(.3, "<defs>" + g("scP", "pk1", "pk2") + g("scQ", "pk3", "pk4") + g("scM", "mist0", "mist") + '</defs><path d="' + p.body + '" fill="url(#scP)"/><path d="' + p.spurs + '" fill="var(--pks)" opacity=".34"/><path d="' + p.shade + '" fill="url(#scQ)"/><path d="' + p.dark + '" fill="#0b1424" opacity=".16"/><path d="' + p.snow + '" fill="var(--sn1)"/><path d="' + p.snowS + '" fill="var(--sn2)"/><rect x="-60" y="' + h * .52 + '" width="' + (w + 120) + '" height="' + h * .26 + '" fill="url(#scM)"/>');
  var c = range(r, w, h * .74, 54 * k, 190 * k), d = range(r, w, h * .8, 34 * k, 240 * k), e = range(r, w, h * .88, 26 * k, 330 * k);
  svg(.42, "<defs>" + g("scC", "hc1", "hc2", .4) + "</defs>" + '<path d="' + pines(r, c, 20 * k, 42 * k, 15 * k) + '" fill="var(--hc1)"/>' + fill(c, "url(#scC)"));
  svg(.6, "<defs>" + g("scD", "hd1", "hd2", .4) + "</defs>" + '<path d="' + pines(r, d, 34 * k, 74 * k, 27 * k) + '" fill="var(--hd1)"/>' + fill(d, "url(#scD)"));
  svg(.85, "<defs>" + g("scE", "he1", "he2", .5) + "</defs>" + '<path d="' + pines(r, e, 80 * k, 150 * k, 210 * k) + '" fill="var(--he0)"/>' + fill(e, "url(#scE)") + '<path d="M' + P(e) + '" fill="none" stroke="var(--he3)" stroke-width="3" opacity=".7"/>');
  return L.join("");
}

// The paddock (room lobby): meadow, tree line and a proper fence
function meadow(w, h) {
  var r = rnd(8), k = Math.max(.62, Math.min(1.2, w / 1300)), y = h * .27, i, d = "", s = "";
  var a = range(r, w, y - 34 * k, 90 * k, 150 * k), b = range(r, w, y - 14, 22 * k, 160 * k), flat = [[-40, y], [w * .3, y - 5], [w * .7, y + 3], [w + 60, y - 3]];
  var F = function (p, f) { return '<path d="M' + P(p) + "L" + (w + 60) + " " + h + "L-60 " + h + 'Z" fill="' + f + '"/>'; };
  for (i = 0; i < 90; i++) { var gx = r() * w, t = r(), gy = y + 24 + t * (h - y - 30), z = (.5 + t) * k; d += "M" + gx.toFixed(0) + " " + gy.toFixed(0) + "q" + (-3 * z).toFixed(1) + " " + (-9 * z).toFixed(1) + " " + (-7 * z).toFixed(1) + " " + (-13 * z).toFixed(1) + "m" + (7 * z).toFixed(1) + " " + (13 * z).toFixed(1) + "q0 " + (-10 * z).toFixed(1) + " " + z.toFixed(1) + " " + (-17 * z).toFixed(1) + "m" + (-z).toFixed(1) + " " + (17 * z).toFixed(1) + "q" + (3 * z).toFixed(1) + " " + (-8 * z).toFixed(1) + " " + (8 * z).toFixed(1) + " " + (-12 * z).toFixed(1); }
  for (i = 0; i < 26; i++) { var t2 = r(), q = (1.6 + t2 * 2.4) * k; s += '<circle cx="' + (r() * w).toFixed(0) + '" cy="' + (y + 30 + t2 * (h - y - 40)).toFixed(0) + '" r="' + q.toFixed(1) + '" fill="' + ["#fff6d8", "#f4cf5a", "#f3b7a2"][i % 3] + '"/>'; }
  var fence = "", gap = 74 * k; for (var x = -10; x < w + 20; x += gap) fence += '<rect x="' + x.toFixed(0) + '" y="' + (y - 40 * k).toFixed(0) + '" width="' + 9 * k + '" height="' + 50 * k + '" rx="2"/>';
  return '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '"><defs><linearGradient id="mdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--md1)"/><stop offset="1" stop-color="var(--md2)"/></linearGradient><radialGradient id="mdL"><stop offset="0" stop-color="#fff3c4" stop-opacity=".4"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>' +
    F(a, "var(--rb1)") + '<path d="' + lit(a, h) + '" fill="var(--rbs)" opacity=".5"/><path d="' + pines(r, b, 26 * k, 60 * k, 22 * k) + '" fill="var(--hd1)"/>' + F(b, "var(--hd1)") + F(flat, "url(#mdG)") +
    '<ellipse cx="' + w * .5 + '" cy="' + h * .6 + '" rx="' + w * .55 + '" ry="' + h * .3 + '" fill="url(#mdL)"/><g fill="var(--fn)">' + fence + '<rect x="-20" y="' + (y - 32 * k) + '" width="' + (w + 60) + '" height="' + 7 * k + '" rx="2"/><rect x="-20" y="' + (y - 14 * k) + '" width="' + (w + 60) + '" height="' + 7 * k + '" rx="2"/></g><path d="' + d + '" fill="none" stroke="var(--md3)" stroke-width="2" stroke-linecap="round" opacity=".55"/>' + s + "</svg>";
}
// Line icons, 24 x 24
var IC = {
  close: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>',
  bolt: '<path d="M13.500 2.500L5 13.500h6l-1 8 9-11.500h-6.500z" fill="currentColor"/>', trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1.200 4.500 3.300 4.800M17 6h3c0 3-1.200 4.500-3.300 4.800M12 14v3.500M8.500 20.500h7M10 17.500h4"/>',
  globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', key: '<circle cx="8" cy="15.500" r="4"/><path d="M11 12.500l8-8M16 7.500l2.500 2.500"/>',
  help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.600 2.500c-.8.400-1.100.9-1.100 1.700M12 16.600v.1"/>', people: '<circle cx="9" cy="8.500" r="3.300"/><path d="M3 19c.5-3.500 3-5.300 6-5.300s5.500 1.800 6 5.300M15.500 5.500a3.300 3.300 0 0 1 0 6M17.500 14.300c2 .7 3.200 2.300 3.500 4.700"/>',
  heart: '<path d="M12 20C5 15 3.500 11.500 3.500 8.700 3.500 6 5.500 4.500 7.700 4.500c1.800 0 3.300 1 4.300 2.600 1-1.600 2.500-2.600 4.300-2.600 2.200 0 4.200 1.500 4.200 4.200 0 2.800-1.500 6.300-8.500 11.300z" fill="currentColor"/>',
  flame: '<path d="M12.500 2.500c.5 4 5.500 6 5.500 11.500a6 6 0 0 1-12 0c0-2.500 1-4 2.500-5.500.2 1.600.8 2.500 1.800 3 .2-3.500.700-6.500 2.200-9z" fill="currentColor"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
  chat: '<path d="M4 5.500h16v11h-9l-4.500 3.500v-3.500H4z"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>', share: '<path d="M12 15V4M8 7.500L12 3.500l4 4M5 13v6.500h14V13"/>', bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>',
  target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.300"/><circle cx="12" cy="12" r="1" fill="currentColor"/>', flag: '<path d="M6 21V4M6 5h12l-3 4 3 4H6" />', solo: '<path d="M7 4.500l12 7.500-12 7.500z" fill="currentColor"/>', gem: '<path d="M7 4h10l4 5.500L12 20.500 3 9.500zM3 9.500h18M9 9.500L12 20l3-10.500L12 4z"/>',
  minus: '<path d="M6 12h12"/>', crown: '<path d="M4 18.500L3 7.500l5 4 4-6.500 4 6.500 5-4-1 11z" fill="currentColor"/>', clock: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4.300l2.600 1.700M9.500 2.500h5"/>'
};
function icon(n) { return '<svg class="ic ic-' + n + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round">' + (IC[n] || "") + "</svg>"; }
// How an answer went: a coloured disc with a mark in it
var MARK = { miss: "close", close: "minus", ok: "check", fast: "bolt", top: "target" }, FROM = { "❌": "miss", "🟡": "close", "✅": "ok", "⚡": "fast", "🎯": "top" };
function mark(t) { return '<span class="am am-' + t + '">' + icon(MARK[t] || "minus") + "</span>"; }
function grid(g) { return '<span class="ams" role="img" aria-label="' + (Array.isArray(g) ? g.join("") : g) + '">' + (String(Array.isArray(g) ? g.join("") : g).match(/❌|🟡|✅|⚡|🎯/g) || []).map(function (e) { return mark(FROM[e]); }).join("") + "</span>"; }
function place(i) { return '<i class="md md' + (i + 1) + '">' + (i + 1) + "</i>"; }
// The rank you finish on, as a badge. More peaks and richer metal the higher you get.
function crest(lv) {
  var M = [["#a9897c", "#6b4f47"], ["#a7bd8f", "#5e7d52"], ["#d79a63", "#91572f"], ["#d3dce4", "#7f93a6"], ["#ffe08a", "#d39a2a"], ["#fff0b8", "#e0a21f"], ["#cfe8f7", "#5a97c2"], ["#ffd1a6", "#cf6a3a"], ["#f6f3ea", "#9a9fb0"], ["#bfe6da", "#3f9484"]][Math.min(9, lv)], i = "cr" + (++UID), st = "";
  for (var k = 0; k < Math.min(5, Math.max(0, lv - 1)); k++) { var n = Math.min(5, lv - 1), x = 60 + (k - (n - 1) / 2) * 15; st += '<path d="M' + x + ' 97l2 4.300 4.700.500-3.500 3.200 1 4.600-4.200-2.400-4.200 2.400 1-4.600-3.500-3.200 4.700-.5z" fill="#fffaf0"/>'; }
  return '<svg class="crest" viewBox="0 0 120 132" aria-hidden="true"><defs><linearGradient id="' + i + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + M[0] + '"/><stop offset="1" stop-color="' + M[1] + '"/></linearGradient><clipPath id="' + i + 'c"><path d="M60 13L103 25V69C103 94 84 109 60 119C36 109 17 94 17 69V25Z"/></clipPath></defs>' +
    '<path d="M60 3L112 18V70C112 101 89 118 60 129C31 118 8 101 8 70V18Z" fill="url(#' + i + ')"/><g clip-path="url(#' + i + 'c)"><rect width="120" height="132" fill="#1f4f7d"/><circle cx="60" cy="58" r="40" fill="#6fa9d2" opacity=".45"/>' +
    (lv < 1 ? bear().replace("<svg ", '<svg x="20" y="34" width="84" height="62" ') : '<path d="M8 92L46 40L62 62L74 48L114 92Z" fill="#dfe7ee"/><path d="M46 40L62 62L74 48L114 92H60L54 66Z" fill="#8fa9c2"/>') + '<path d="M0 90Q60 82 120 90V132H0Z" fill="#173f38"/>' + st + '</g><path d="M60 3L112 18V70C112 101 89 118 60 129" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3"/><path d="M8 60V18L60 3L112 18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.500"/></svg>';
}
var CK = Object.keys(COATS), TAKEN = {}; // each player keeps the first free coat
window.BRArt = { bull: bull, bear: bear, scene: scene, meadow: meadow, icon: icon, mark: mark, grid: grid, place: place, crest: crest, coat: function (id) { if (!TAKEN[id]) TAKEN[id] = CK[1 + Object.keys(TAKEN).length % (CK.length - 1)]; return TAKEN[id]; } };
})();
