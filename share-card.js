/* BXTrades share cards
   Draws a picture of one journal trade, or of your trading week, in the visitor's browser.
   Results are shown in R only, never money. Nothing is uploaded: the picture is made on this device.
   BXCard.trade(trade, IMG) and BXCard.week(trades) open a preview with Share and Download buttons. */
(function () {
  "use strict";
  var W = 1080, H = 1350;
  var C = { bg: "#f3efe6", card: "#fbf9f4", ink: "#1d1c1a", muted: "#6a645a", line: "#e2ddd2", gain: "#1f7a4d", loss: "#b8433b", chip: "#ece7dc", hi: "#f6d64a" };
  var SANS = "'IBM Plex Sans', system-ui, sans-serif", MONO = "'IBM Plex Mono', ui-monospace, monospace";

  var css = ".bxc{position:fixed;inset:0;z-index:70;background:rgba(20,19,17,.6);display:flex;align-items:center;justify-content:center;padding:14px}" +
    ".bxc[hidden]{display:none}" +
    ".bxc .in{background:var(--surface,#fbf9f4);color:var(--ink,#1d1c1a);border-radius:18px;padding:16px;max-width:420px;width:100%;max-height:calc(100vh - 28px);overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3)}" +
    ".bxc img{display:block;width:100%;border-radius:12px;background:#eee}" +
    ".bxc .row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}" +
    ".bxc button{flex:1;font:inherit;font-weight:700;min-height:46px;border-radius:10px;border:1px solid var(--line,#ddd);background:var(--soft,#ece7dc);color:inherit;cursor:pointer}" +
    ".bxc button.go{background:var(--accent,#d4af37);border-color:var(--accent,#d4af37);color:#0A1426}" +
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
  function frame(g) {
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    g.fillStyle = C.card; rr(g, 48, 48, W - 96, H - 96, 40); g.fill();
    g.strokeStyle = C.line; g.lineWidth = 2; g.stroke();
    // header: logo and brand
    if (logo.naturalWidth) { g.save(); g.beginPath(); g.arc(128, 136, 36, 0, Math.PI * 2); g.clip(); g.drawImage(logo, 92, 100, 72, 72); g.restore(); }
    g.fillStyle = C.ink; g.textAlign = "left"; g.textBaseline = "middle";
    g.font = "700 34px " + MONO; g.fillText("BXTRADES", 184, 128);
    g.fillStyle = C.muted; g.font = "500 22px " + MONO; g.fillText("TRADING JOURNAL", 184, 162);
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

  var box = null, cur = null;
  function open(cv, name, text) {
    if (!box) {
      box = document.createElement("div"); box.className = "bxc"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Share picture");
      box.innerHTML = '<div class="in"><img alt="Your share picture"><div class="row"><button type="button" class="go" data-a="share">Share</button><button type="button" data-a="save">Download</button><button type="button" data-a="close">Close</button></div><p>Shows results in R only, never money. The picture is made on your device.</p></div>';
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

  window.BXCard = {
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
    week: function (trades) {
      if (!trades || !trades.length) return;
      ready().then(function () { open(drawWeek(trades), "BXTrades week", "My trading week, journaled free at bxtrades.com/journal"); });
    }
  };
})();
