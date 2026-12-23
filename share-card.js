/* BXTrades share cards
   Draws a picture of one journal trade, or of your trading week, in the visitor's browser.
   Results are shown in R only, never money. Nothing is uploaded: the picture is made on this device.
   BXCard.trade(trade, IMG) and BXCard.week(trades) open a preview with Share and Download buttons. */
(function () {
  "use strict";
  var W = 1080, H = 1350;
  var C = { bg: "#f3efe6", card: "#fbf9f4", ink: "#1d1c1a", muted: "#6a645a", line: "#e2ddd2", gain: "#1f7a4d", loss: "#b8433b", chip: "#ece7dc", hi: "#f6d64a" };
  var SANS = "'IBM Plex Sans', system-ui, sans-serif", MONO = "'IBM Plex Sans', ui-monospace, monospace";

  var css = ".bxc{position:fixed;inset:0;z-index:70;background:rgba(20,19,17,.6);display:flex;align-items:center;justify-content:center;padding:14px}" +
    ".bxc[hidden]{display:none}" +
    ".bxc .in{background:var(--surface,#fbf9f4);color:var(--ink,#1d1c1a);border-radius:18px;padding:16px;max-width:420px;width:100%;max-height:calc(100vh - 28px);overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3)}" +
    ".bxc img{display:block;width:100%;border-radius:12px;background:#eee}" +
    ".bxc .row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}" +
    ".bxc button{flex:1;font:inherit;font-weight:700;min-height:46px;border-radius:10px;border:1px solid var(--line,#ddd);background:var(--soft,#ece7dc);color:inherit;cursor:pointer}" +
    ".bxc button.go{background:var(--hi,#f6d64a);border-color:var(--soft-line-strong,rgba(29,28,26,.28));color:var(--on-hi,#1d1c1a)}" +
    ".bxc p{font-size:.85rem;color:var(--muted,#6a645a);margin:10px 0 0}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var logo = new Image(); logo.src = "/images/logo-bx.png";
  function ready() {
    var f = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var l = logo.complete ? Promise.resolve() : new Promise(function (r) { logo.onload = logo.onerror = r; });
    return Promise.all([f, l]);
  }
  function fmtR(x) { return (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(Math.round(x * 100) / 100) + "R"; }
  function col(x) { return x > 0 ? C.gain : x < 0 ? C.loss : C.muted; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function fit(g, text, max) { while (g.measureText(text).width > max && text.length > 3) text = text.slice(0, -2) + "…"; return text; }
  function wrap(g, text, x, y, max, lh, lines) {
    var words = String(text).split(/\s+/), line = "", n = 0;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (g.measureText(test).width > max && line) {
        if (++n >= lines) { g.fillText(fit(g, line + " " + words.slice(i).join(" "), max), x, y); return y + lh; }
        g.fillText(line, x, y); y += lh; line = words[i];
      } else line = test;
    }
    if (line) { g.fillText(line, x, y); y += lh; }
    return y;
  }
  function frame(g, sub) {
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    g.fillStyle = C.card; rr(g, 48, 48, W - 96, H - 96, 40); g.fill();
    g.strokeStyle = C.line; g.lineWidth = 2; g.stroke();
    // header: logo and brand
    if (logo.naturalWidth) { g.save(); g.beginPath(); g.arc(128, 136, 36, 0, Math.PI * 2); g.clip(); g.drawImage(logo, 92, 100, 72, 72); g.restore(); }
    g.fillStyle = C.ink; g.textAlign = "left"; g.textBaseline = "middle";
    g.font = "700 34px " + MONO; g.fillText("BXTRADES", 184, 128);
    g.fillStyle = C.muted; g.font = "500 22px " + MONO; g.fillText(sub || "TRADING JOURNAL", 184, 162);
  }
  function footer(g) {
    g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.moveTo(96, H - 170); g.lineTo(W - 96, H - 170); g.stroke();
    g.textAlign = "left"; g.textBaseline = "middle";
    g.fillStyle = C.ink; g.font = "600 30px " + SANS; g.fillText("Journal your trades free", 96, H - 124);
    g.fillStyle = C.muted; g.font = "500 26px " + MONO; g.fillText("bxtrades.com/journal", 96, H - 84);
  }
  function chips(g, list, x, y) {
    g.font = "600 28px " + SANS; g.textBaseline = "middle"; g.textAlign = "left";
    list.forEach(function (c) {
      var w = g.measureText(c.t).width + 44;
      if (x + w > W - 96) { x = 96; y += 66; }
      g.fillStyle = c.bg || C.chip; rr(g, x, y, w, 52, 26); g.fill();
      g.fillStyle = c.fg || C.ink; g.fillText(c.t, x + 22, y + 27); x += w + 12;
    });
    return y + 52;
  }
  function cover(g, img, x, y, w, h) {
    var k = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / k, sh = h / k;
    g.save(); rr(g, x, y, w, h, 24); g.clip();
    g.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
    g.restore(); g.strokeStyle = C.line; g.lineWidth = 2; rr(g, x, y, w, h, 24); g.stroke();
  }
  function niceDate(d) { try { return new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d; } }

  function drawTrade(t, shot) {
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d");
    frame(g);
    g.textAlign = "right"; g.fillStyle = C.muted; g.font = "500 26px " + MONO; g.fillText(niceDate(t.date), W - 96, 136);
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillStyle = C.ink; g.font = "700 58px " + SANS; g.fillText(fit(g, (t.inst || "") + " " + (t.dir || ""), W - 192), 96, 290);
    var y = 290;
    if (t.setup) { g.fillStyle = C.muted; g.font = "400 34px " + SANS; g.fillText(fit(g, t.setup, W - 192), 96, 342); y = 342; }
    g.fillStyle = col(t.r); g.font = "700 " + (shot ? 150 : 210) + "px " + SANS; y += shot ? 160 : 230; g.fillText(fmtR(t.r), 90, y);
    var cs = [];
    if (t.grade) cs.push({ t: t.grade + " grade", bg: t.grade === "A" ? "#d9eedf" : t.grade === "C" ? "#f3dcd8" : C.chip });
    if (t.emo) cs.push({ t: t.emo });
    if (t.exit) cs.push({ t: t.exit });
    if (t.aligned === "yes") cs.push({ t: "Followed my plan" });
    var tick = (t.steps || []).filter(Boolean).length; if ((t.steps || []).length) cs.push({ t: "Checklist " + tick + "/" + t.steps.length });
    if (cs.length) y = chips(g, cs, 96, y + 36);
    var bottom = H - 210;
    if (t.lesson) {
      g.font = "italic 400 34px " + SANS; g.fillStyle = C.ink; g.textBaseline = "alphabetic";
      var ly = shot ? bottom - 60 : y + 120;
      g.fillStyle = C.hi; g.fillRect(96, ly - 40, 8, t.lesson.length > 55 ? 96 : 48);
      g.fillStyle = C.ink; wrap(g, "“" + t.lesson + "”", 128, ly, W - 240, 46, 2);
      if (shot) bottom = ly - 80;
    }
    if (shot) { var top = y + 40; if (bottom - top > 220) cover(g, shot, 96, top, W - 192, bottom - top); }
    footer(g);
    return cv;
  }

  function weekOf(d) { var x = new Date(d + "T12:00:00"); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }
  function key(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function drawWeek(all) {
    var list = all.filter(function (t) { return typeof t.r === "number"; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var start = weekOf(list[list.length - 1].date), end = new Date(start); end.setDate(end.getDate() + 6);
    var s = key(start), e = key(end), wk = list.filter(function (t) { return t.date >= s && t.date <= e; });
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d");
    frame(g);
    var tot = 0, wins = 0, best = null; wk.forEach(function (t) { tot += t.r; if (t.r > 0) wins++; if (best === null || t.r > best) best = t.r; });
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillStyle = C.ink; g.font = "700 58px " + SANS; g.fillText("My trading week", 96, 290);
    g.fillStyle = C.muted; g.font = "400 34px " + SANS;
    g.fillText(start.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " to " + end.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }), 96, 342);
    g.fillStyle = col(tot); g.font = "700 200px " + SANS; g.fillText(fmtR(tot), 90, 560);
    // three numbers
    var stats = [[wk.length, wk.length === 1 ? "trade" : "trades"], [Math.round(wins / wk.length * 100) + "%", "win rate"], [fmtR(best), "best trade"]];
    stats.forEach(function (x, i) {
      var bx = 96 + i * 300;
      g.fillStyle = C.ink; g.font = "700 60px " + MONO; g.fillText(String(x[0]), bx, 680);
      g.fillStyle = C.muted; g.font = "400 28px " + SANS; g.fillText(x[1], bx, 724);
    });
    // Mon to Fri bars
    var days = ["Mon", "Tue", "Wed", "Thu", "Fri"], vals = days.map(function (_, i) {
      var d = new Date(start); d.setDate(d.getDate() + i); var k = key(d);
      var l = wk.filter(function (t) { return t.date === k; }); return l.length ? l.reduce(function (a, t) { return a + t.r; }, 0) : null;
    });
    var mx = Math.max.apply(null, vals.map(function (v) { return Math.abs(v || 0); }).concat([0.5]));
    var base = 930, half = 110, bw = 120;
    g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.moveTo(96, base); g.lineTo(W - 96, base); g.stroke();
    vals.forEach(function (v, i) {
      var cx = 96 + 60 + i * ((W - 192 - 120) / 4);
      g.textAlign = "center";
      if (v !== null && v !== 0) { var h = Math.max(8, Math.abs(v) / mx * half); g.fillStyle = col(v); rr(g, cx - bw / 2, v > 0 ? base - h : base, bw, h, 12); g.fill(); }
      g.fillStyle = v === null ? C.muted : col(v); g.font = "600 26px " + MONO;
      if (v !== null) g.fillText(fmtR(v), cx, v >= 0 ? base - (Math.abs(v) / mx * half) - 18 : base + (Math.abs(v) / mx * half) + 40);
      g.fillStyle = C.muted; g.font = "500 26px " + SANS; g.fillText(days[i], cx, base + half + 50);
    });
    g.textAlign = "left";
    footer(g);
    return cv;
  }


  // ---------- Candle Clash result card ----------
  // d: { n, tf, guess:"up"|"down", correct, move, streak, best, played, wins, last7:[true|false|null x7], candles:[{o,h,l,c}], vis, rank }
  function tri(g, x, y, s, up) { g.beginPath(); if (up) { g.moveTo(x, y - s); g.lineTo(x + s, y + s * .8); g.lineTo(x - s, y + s * .8); } else { g.moveTo(x, y + s); g.lineTo(x + s, y - s * .8); g.lineTo(x - s, y - s * .8); } g.closePath(); g.fill(); }
  function drawClash(d) {
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d");
    frame(g, "CANDLE CLASH");
    g.textAlign = "right"; g.fillStyle = C.muted; g.font = "500 26px " + MONO; g.fillText("#" + d.n + " · NQ " + d.tf, W - 96, 136);
    // the call
    g.textAlign = "left"; g.textBaseline = "middle";
    var y = 270, up = d.guess === "up";
    g.fillStyle = up ? C.gain : C.loss; tri(g, 122, y, 22, up);
    g.fillStyle = C.ink; g.font = "700 64px " + SANS; g.fillText(up ? "Higher" : "Lower", 164, y + 2);
    var cw = g.measureText(up ? "Higher" : "Lower").width;
    var tag = d.correct ? "Right" : "Wrong";
    g.font = "700 34px " + SANS; var tw = g.measureText(tag).width + 48;
    g.fillStyle = d.correct ? "#dcefe3" : "#f6dcd8"; rr(g, 164 + cw + 28, y - 30, tw, 60, 30); g.fill();
    g.fillStyle = d.correct ? C.gain : C.loss; g.fillText(tag, 164 + cw + 52, y + 2);
    g.fillStyle = C.muted; g.font = "500 30px " + MONO;
    g.fillText("Price moved " + (d.move > 0 ? "+" : "−") + Math.abs(d.move).toFixed(2) + " pts", 96, y + 76);
    // mini chart: visible candles, then the hidden ones on a highlighted strip
    var cx = 96, cy = 400, cwid = W - 192, ch = 440, list = d.candles || [];
    g.fillStyle = C.bg; rr(g, cx, cy, cwid, ch, 24); g.fill();
    if (list.length) {
      var hi = -Infinity, lo = Infinity; list.forEach(function (k) { hi = Math.max(hi, k.h); lo = Math.min(lo, k.l); });
      var pad = (hi - lo) * .08 || 1; hi += pad; lo -= pad;
      var step = (cwid - 40) / list.length, bw = Math.max(3, step * .62), Y = function (v) { return cy + 20 + (hi - v) / (hi - lo) * (ch - 40); };
      var hx = cx + 20 + d.vis * step;
      g.fillStyle = "rgba(246,214,74,.28)"; g.fillRect(hx - step * .2, cy + 8, cx + cwid - 12 - hx, ch - 16);
      g.strokeStyle = C.ink; g.setLineDash([10, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(hx - step * .2, cy + 14); g.lineTo(hx - step * .2, cy + ch - 14); g.stroke(); g.setLineDash([]);
      list.forEach(function (k, i) {
        var x = cx + 20 + i * step + step / 2, col2 = k.c >= k.o ? C.gain : C.loss;
        g.strokeStyle = col2; g.fillStyle = col2; g.lineWidth = Math.max(1.5, bw * .18);
        g.beginPath(); g.moveTo(x, Y(k.h)); g.lineTo(x, Y(k.l)); g.stroke();
        var t = Y(Math.max(k.o, k.c)), b = Y(Math.min(k.o, k.c)); g.fillRect(x - bw / 2, t, bw, Math.max(2, b - t));
      });
      g.fillStyle = C.muted; g.font = "600 22px " + MONO; g.textAlign = "left"; g.fillText("HIDDEN CANDLES", hx + 8, cy + 36);
    }
    // stats
    var sy = cy + ch + 50, cols = [["Streak", String(d.streak)], ["Best", String(d.best)], ["Right", d.played ? Math.round(d.wins / d.played * 100) + "%" : "-"], ["Played", String(d.played)]];
    var colW = (W - 192) / 4;
    cols.forEach(function (c, i) {
      var x = 96 + i * colW; g.textAlign = "left";
      g.fillStyle = C.ink; g.font = "700 60px " + MONO; g.fillText(c[1], x, sy + 30);
      g.fillStyle = C.muted; g.font = "500 24px " + MONO; g.fillText(c[0].toUpperCase(), x, sy + 82);
    });
    // last 7 days
    var ly = sy + 150; g.fillStyle = C.muted; g.font = "500 24px " + MONO; g.fillText("LAST 7 DAYS", 96, ly);
    (d.last7 || []).forEach(function (v, i) {
      var x = 330 + i * 70; g.fillStyle = v === true ? C.gain : v === false ? C.loss : C.chip; rr(g, x, ly - 26, 54, 54, 12); g.fill();
    });
    if (d.rank) { g.fillStyle = C.ink; g.font = "600 28px " + SANS; g.textAlign = "right"; g.fillText(d.rank, W - 96, ly + 70); g.textAlign = "left"; }
    // footer
    g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.moveTo(96, H - 170); g.lineTo(W - 96, H - 170); g.stroke();
    g.fillStyle = C.ink; g.font = "600 30px " + SANS; g.fillText("Can you beat me? One chart a day, free", 96, H - 124);
    g.fillStyle = C.muted; g.font = "500 26px " + MONO; g.fillText("bxtrades.com/clash", 96, H - 84);
    return cv;
  }

  var box = null, cur = null;
  function open(cv, name, text, note) {
    if (!box) {
      box = document.createElement("div"); box.className = "bxc"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Share picture");
      box.innerHTML = '<div class="in"><img alt="Your share picture"><div class="row"><button type="button" class="go" data-a="share">Share</button><button type="button" data-a="save">Download</button><button type="button" data-a="close">Close</button></div><p data-note></p></div>';
      document.body.appendChild(box);
      box.addEventListener("click", function (e) {
        if (e.target === box) { box.hidden = true; return; }
        var b = e.target.closest("button"); if (!b || !cur) return;
        if (b.dataset.a === "close") box.hidden = true;
        else if (b.dataset.a === "save") save();
        else doShare();
      });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box && !box.hidden) box.hidden = true; });
    }
    cur = { name: name, text: text, blob: null };
    box.querySelector("[data-note]").textContent = note || "Shows results in R only, never money. The picture is made on your device.";
    cv.toBlob(function (b) { cur.blob = b; box.querySelector("img").src = URL.createObjectURL(b); }, "image/png");
    var canFiles = false; try { canFiles = !!(navigator.canShare && navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] })); } catch (e) {}
    box.querySelector('[data-a="share"]').hidden = !canFiles;
    box.hidden = false; box.querySelector('[data-a="' + (canFiles ? "share" : "save") + '"]').focus();
  }
  function track(p) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: p, title: "Share card: " + p, event: true }); } catch (e) {} }
  function save() {
    if (!cur.blob) return; var a = document.createElement("a"); a.href = URL.createObjectURL(cur.blob); a.download = cur.name + ".png";
    document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500); track("card-" + cur.name + "-download");
  }
  function doShare() {
    if (!cur.blob) return;
    var f = new File([cur.blob], cur.name + ".png", { type: "image/png" });
    navigator.share({ files: [f], text: cur.text }).then(function () { track("card-" + cur.name + "-share"); }, function () {});
  }

  // Level badge: a coin in the level's own ink with its drawing. b: { n, title, pct, ink, glyph (svg markup) }
  function glyphImg(svg, line, soft) {
    var css = "svg{fill:none;stroke:" + line + ";stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.g-ln,.g-ma,.g-up-ln,.g-dn-ln{stroke-width:2}.g-dash{stroke-dasharray:3 3;stroke-width:1.2}.g-up,.g-dn,.g-dot-up,.g-dot-dn,.g-flag{fill:" + line + "}.g-dn{fill:none}.g-box,.g-tp,.g-sl{fill:" + soft + ";stroke:none}";
    var s = svg.replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 40" width="640" height="400"><style>' + css + "</style>");
    return new Promise(function (r) { var im = new Image(); im.onload = function () { r(im); }; im.onerror = function () { r(null); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); });
  }
  function drawBadge(b, art) {
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var g = cv.getContext("2d"), cx = W / 2, cy = 545, R = 285, SERIF = "'Source Serif 4', Georgia, serif";
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = .1; g.fillStyle = b.ink; rr(g, 48, 48, W - 96, H - 96, 40); g.fill(); g.restore();
    if (logo.naturalWidth) { g.save(); g.beginPath(); g.arc(128, 136, 36, 0, Math.PI * 2); g.clip(); g.drawImage(logo, 92, 100, 72, 72); g.restore(); }
    g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = C.ink; g.font = "600 36px " + SERIF; g.fillText("BXTrades", 184, 124);
    g.fillStyle = C.muted; g.font = "500 24px " + SANS; g.fillText("Trading Made Simple, the free course", 184, 160);
    // coin: scalloped edge, thin ring, the level's drawing
    g.fillStyle = b.ink; g.beginPath();
    for (var i = 0; i <= 720; i++) { var a = i / 720 * Math.PI * 2, rad = R + 9 * Math.cos(a * 36), px = cx + rad * Math.cos(a), py = cy + rad * Math.sin(a); if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath(); g.fill();
    g.strokeStyle = "rgba(251,249,244,.55)"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R - 34, 0, Math.PI * 2); g.stroke();
    g.textAlign = "center"; g.fillStyle = C.card; g.font = "600 40px " + SANS; g.fillText("Level " + b.n, cx, cy - 165);
    if (art) g.drawImage(art, cx - 176, cy - 118, 352, 220);
    g.fillStyle = C.hi; rr(g, cx - 92, cy + 128, 184, 66, 33); g.fill(); g.fillStyle = C.ink; g.font = "600 36px " + SANS; g.fillText(b.pct + "%", cx, cy + 163);
    // words
    g.fillStyle = C.ink; g.font = "600 72px " + SERIF; var y = wrap(g, b.title, cx, 960, W - 200, 80, 2);
    g.fillStyle = C.muted; g.font = "400 34px " + SANS; g.fillText("Level test passed" + (b.pct === 100 ? " with a perfect score" : ""), cx, y + 6);
    g.fillStyle = C.ink; g.font = "600 32px " + SANS; g.fillText("Learn free at bxtrades.com/learn", cx, H - 112);
    return cv;
  }

  window.BXCard = {
    badge: function (b) {
      Promise.all([ready(), glyphImg(b.glyph, C.card, "rgba(251,249,244,.28)")]).then(function (r) {
        open(drawBadge(b, r[1]), "BXTrades level " + b.n + " badge", "I just passed Level " + b.n + " (" + b.title + ") of a free trading course: https://bxtrades.com/learn/", "Made on your device. Nothing is uploaded.");
        track("badge-open-" + b.n);
      });
    },
    trade: function (t, IMG) {
      ready().then(function () {
        var id = (t.imgs || [])[0];
        if (!id || !IMG) return null;
        return IMG.url(id).then(function (u) {
          if (!u) return null;
          return new Promise(function (r) { var im = new Image(); im.onload = function () { r(im); }; im.onerror = function () { r(null); }; im.src = u; });
        }, function () { return null; });
      }).then(function (shot) { open(drawTrade(t, shot), "BXTrades trade " + t.date, "Logged in my BXTrades journal: bxtrades.com/journal"); });
    },
    clash: function (d) {
      ready().then(function () { open(drawClash(d), "Candle Clash " + d.n, "Candle Clash #" + d.n + ": can you beat me? bxtrades.com/clash", "Made on your device. Post it to TikTok, Instagram or Discord."); });
    },
    week: function (trades) {
      if (!trades || !trades.length) return;
      ready().then(function () { open(drawWeek(trades), "BXTrades week", "My trading week, journaled free at bxtrades.com/journal"); });
    }
  };
})();
