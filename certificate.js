// Course certificate: unlocked by passing every level test (best score 80%+, saved by the tests).
// Drawn on a canvas in the visitor's browser, so it can be downloaded as a picture and shared.
(function () {
  var box = document.getElementById("cert"), C = window.BX_CERT;
  if (!box || !C) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  var tests = get("bxt-tests-v1", {});
  // "Build and test your own strategy" joined on 24 Dec 2026. Anyone who had passed the other sixteen keeps theirs too.
  // Three levels were added on 24 Dec 2026 too. If you'd passed everything else before they existed, you keep your certificate.
  [["big-picture", "volume-profile", "advanced-smart-money"], ["build-a-strategy", "big-picture", "volume-profile", "advanced-smart-money"]].some(function (late) {
    var rest = C.levels.filter(function (l) { return late.indexOf(l.id) < 0; });
    var all = C.levels.every(function (l) { return tests[l.id] >= 80; });
    if (all || !rest.every(function (l) { return tests[l.id] >= 80; })) return all;
    C.levels = rest; return true;
  });
  // The course grew from 9 to 12 to 16 levels in Dec 2026. Anyone who had already passed the original nine keeps their certificate.
  var FIRST9 = ["foundations", "price-action", "chart-patterns", "indicators", "news-and-economy", "markets", "risk", "psychology", "putting-it-together"];
  if (FIRST9.every(function (id) { return tests[id] >= 80; }) && !C.levels.every(function (l) { return tests[l.id] >= 80; }))
    C.levels = C.levels.filter(function (l) { return FIRST9.indexOf(l.id) > -1; });
  var passed = C.levels.filter(function (l) { return tests[l.id] >= 80; });

  // One coin per level: in the level's ink once its test is passed, an outline until then
  function shelf() {
    return '<ol class="bdg">' + C.levels.map(function (l, i) {
      var b = tests[l.id], ok = b >= 80, coin = '<span class="bdg-c" aria-hidden="true">' + (l.glyph || "") + "</span><small>Level " + (l.n || i + 1) + "</small><b>" + esc(l.title) + "</b>";
      return '<li class="' + (ok ? "ok" : "") + '" style="--lv:' + (l.ink || "#1f7a4d") + '">' + (ok ? '<button type="button" data-bdg="' + i + '">' + coin + "<em>" + b + "% · Share</em></button>" :
        '<a href="/learn/test-' + l.id + '">' + coin + "<em>" + (b != null ? "Best " + b + "%. Try again" : "Take the test") + "</em></a>") + "</li>";
    }).join("") + "</ol>";
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-bdg]"); if (!b || !window.BXBadge) return;
    var i = +b.dataset.bdg, l = C.levels[i]; BXBadge({ n: l.n || i + 1, title: l.title, pct: tests[l.id], ink: l.ink, glyph: l.glyph });
  });

  if (passed.length < C.levels.length) {
    box.innerHTML = '<p class="tst-k">Free course · certificate</p><h1>Badges and certificate</h1>' +
      '<p class="tst-lead">Every level test you pass earns a badge. Collect all ' + C.levels.length + " and you unlock your course certificate. You have <b>" + passed.length + " of " + C.levels.length + "</b>.</p>" +
      '<div class="cert-bar"><i style="width:' + (100 * passed.length / C.levels.length) + '%"></i></div>' +
      shelf() + '<p class="cert-note">Get 80% or more on a level test to earn its badge. Tap a badge you have earned to share it.</p>';
    return;
  }

  var avg = Math.round(passed.reduce(function (s, l) { return s + tests[l.id]; }, 0) / passed.length);
  var name = "";
  try { name = localStorage.getItem("bxt-cert-name") || localStorage.getItem("cc-nick") || ""; } catch (e) {}
  box.innerHTML = '<p class="tst-k">Free course · certificate</p><h1>You did it 🎉</h1>' +
    '<p class="tst-lead">You passed all ' + C.levels.length + " level tests of Trading Made Simple, with an average of " + avg + "%. Put your name on your certificate.</p>" +
    '<label class="cert-name">Your name<input id="cert-n" type="text" maxlength="40" autocomplete="name" placeholder="Your name" value="' + esc(name) + '"></label>' +
    '<canvas id="cert-cv" width="1600" height="1130" aria-label="Your course certificate"></canvas>' +
    '<div class="tst-acts"><button type="button" class="tst-go" id="cert-dl">Download picture</button><button type="button" class="tst-again" id="cert-sh">Share</button></div>' +
    '<p class="tst-small" id="cert-msg" aria-live="polite"></p><h2 class="bdg-h">Your badges</h2>' + shelf();
  var cv = document.getElementById("cert-cv"), ctx = cv.getContext("2d"), input = document.getElementById("cert-n");
  var logo = new Image(); logo.src = "/images/logo-bx.png";
  var date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  function draw() {
    var W = 1600, H = 1130, nm = input.value.trim() || "Your name";
    ctx.fillStyle = "#f3efe6"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(29,28,26,.05)"; ctx.lineWidth = 1;
    for (var x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (var y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // card
    ctx.fillStyle = "#fbf9f4"; ctx.shadowColor = "rgba(29,28,26,.12)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12;
    round(60, 60, W - 120, H - 120, 36); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(29,28,26,.14)"; ctx.lineWidth = 2; round(60, 60, W - 120, H - 120, 36); ctx.stroke();
    ctx.strokeStyle = "#f6d64a"; ctx.lineWidth = 6; round(90, 90, W - 180, H - 180, 26); ctx.stroke();
    // logo + brand
    if (logo.complete && logo.naturalWidth) { ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 190, 48, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(logo, W / 2 - 50, 140, 100, 100); ctx.restore(); }
    ctx.textAlign = "center"; ctx.fillStyle = "#6a645a";
    ctx.font = "600 26px 'IBM Plex Sans', monospace"; ctx.fillText("CERTIFICATE OF COMPLETION", W / 2, 300);
    ctx.fillStyle = "#3b3832"; ctx.font = "400 34px 'IBM Plex Sans', sans-serif"; ctx.fillText("This certifies that", W / 2, 380);
    // name with highlighter
    ctx.font = "700 " + (nm.length > 22 ? 84 : 104) + "px 'Source Serif 4', Georgia, serif";
    var nw = ctx.measureText(nm).width;
    ctx.fillStyle = "rgba(246,214,74,.8)"; ctx.fillRect(W / 2 - nw / 2 - 16, 452, nw + 32, 46);
    ctx.fillStyle = "#1d1c1a"; ctx.fillText(nm, W / 2, 490);
    ctx.fillStyle = "#3b3832"; ctx.font = "400 34px 'IBM Plex Sans', sans-serif";
    ctx.fillText("completed Trading Made Simple, the free " + C.lessons + "-lesson trading course,", W / 2, 580);
    ctx.fillText("and passed all " + C.levels.length + " level tests with an average score of " + avg + "%.", W / 2, 628);
    // levels row
    ctx.font = "500 22px 'IBM Plex Sans', monospace"; ctx.fillStyle = "#1f7a4d";
    var lv = C.levels.map(function (l) { return "✓ " + l.title; });
    // as many level names per line as fit
    var rows = [], line = "";
    lv.forEach(function (t) { var next = line ? line + "   " + t : t; if (ctx.measureText(next).width > W - 300 && line) { rows.push(line); line = t; } else line = next; });
    if (line) rows.push(line);
    rows.forEach(function (r, i) { ctx.fillText(r, W / 2, 690 + i * 34); });
    // footer
    ctx.strokeStyle = "rgba(29,28,26,.18)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(230, 900); ctx.lineTo(650, 900); ctx.moveTo(W - 650, 900); ctx.lineTo(W - 230, 900); ctx.stroke();
    ctx.fillStyle = "#1d1c1a"; ctx.font = "700 34px 'Source Serif 4', Georgia, serif";
    ctx.fillText(date, 440, 885); ctx.fillText("Boris, BXTrades", W - 440, 885);
    ctx.fillStyle = "#6a645a"; ctx.font = "500 22px 'IBM Plex Sans', monospace";
    ctx.fillText("Date", 440, 935); ctx.fillText("bxtrades.com/learn", W - 440, 935);
    ctx.font = "400 20px 'IBM Plex Sans', sans-serif";
    ctx.fillText("A course completion certificate for education only. Not a professional or financial qualification.", W / 2, 1010);
  }
  function round(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function redraw() { draw(); try { localStorage.setItem("bxt-cert-name", input.value.trim()); } catch (e) {} }
  input.addEventListener("input", redraw);
  logo.onload = draw;
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(draw);
  draw();

  var msg = document.getElementById("cert-msg");
  function blob() { return new Promise(function (res) { cv.toBlob(res, "image/png"); }); }
  document.getElementById("cert-dl").addEventListener("click", function () {
    blob().then(function (b) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "BXTrades certificate.png"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      msg.textContent = "Saved. Check your downloads.";
      if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "certificate-download", title: "Certificate downloaded", event: true });
    });
  });
  document.getElementById("cert-sh").addEventListener("click", function () {
    var text = "I just finished Trading Made Simple, a free trading course, and passed all " + C.levels.length + " level tests 🎓 Try it:", url = "https://bxtrades.com/certified";
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "certificate-share", title: "Certificate shared", event: true });
    blob().then(function (b) {
      var file = window.File ? new File([b], "BXTrades certificate.png", { type: "image/png" }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], text: text + " " + url }).catch(function () {});
      if (navigator.share) return navigator.share({ text: text, url: url }).catch(function () {});
      if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(function () { msg.textContent = "Link copied. Download the picture to post it too."; });
    });
  });
})();
