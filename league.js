// Weekly league page. The data and posting live in site-extras.js (window.BXLeague); this draws the page.
(function () {
  "use strict";
  var box = document.getElementById("lg");
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nick() { try { return localStorage.getItem("cc-nick") || ""; } catch (e) { return ""; } }
  function left() {
    // Time until Monday 00:00 UK time
    var now = new Date(), p = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now).forEach(function (x) { p[x.type] = x.value; });
    var wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday), mins = (7 - wd) * 1440 - (+p.hour % 24) * 60 - +p.minute;
    var d = Math.floor(mins / 1440), h = Math.floor(mins % 1440 / 60);
    return d ? d + " day" + (d === 1 ? "" : "s") + " " + h + " hour" + (h === 1 ? "" : "s") : h ? h + " hour" + (h === 1 ? "" : "s") + " " + (mins % 60) + " min" : (mins % 60) + " minutes";
  }
  function medal(n) { return n <= 3 ? '<span class="lg-m m' + n + '">' + n + "</span>" : '<span class="lg-n">' + n + "</span>"; }

  function draw(rows, failed) {
    if (!window.BXLeague) { box.innerHTML = '<p class="lg-lead">Loading…</p>'; return; }
    var L = BXLeague.state(), cur = (rows || []).filter(function (r) { return r.wk === "this"; }), last = (rows || []).filter(function (r) { return r.wk === "last"; });
    var me = cur.filter(function (r) { return r.me; })[0];
    var html = '<div class="lg-you">' +
      '<div><small>Your XP this week</small><b>' + L.xp + "</b></div>" +
      (L.on ? '<div><small>Your place</small><b>' + (me ? "#" + me.pos : "–") + "</b></div>" : "") +
      '<div><small>Resets in</small><b class="lg-sm">' + left() + "</b></div></div>";
    if (!L.on) {
      html += '<form class="lg-join" id="lg-join"><label for="lg-nick">Pick a nickname to join</label><div class="lg-row">' +
        '<input id="lg-nick" maxlength="24" autocomplete="nickname" required value="' + esc(nick()) + '" placeholder="e.g. NQ Sniper">' +
        '<button class="btn primary" type="submit">Join the league</button></div>' +
        '<p class="lg-note">Free, no account. Only your nickname and this week\'s XP are shown. It\'s the same name as your Candle Clash one.</p><p class="lg-err" role="status"></p></form>';
    }
    html += '<h2 class="lg-h">This week</h2>';
    if (rows === null) html += '<p class="lg-empty">Loading the table…</p>';
    else if (failed) html += '<p class="lg-empty">The table couldn\'t load just now. Your XP is still counting on this device.</p>';
    else if (!cur.length) html += '<p class="lg-empty">Nobody has scored yet this week. Join and take first place.</p>';
    else html += '<ol class="lg-tbl">' + cur.map(function (r) {
      return '<li' + (r.me ? ' class="me"' : "") + (r.pos > 30 ? ' data-gap="1"' : "") + ">" + medal(r.pos) + '<span class="lg-nick">' + esc(r.nick) + (r.me ? " <em>(you)</em>" : "") + '</span><b>' + r.xp + " XP</b></li>";
    }).join("") + "</ol>";
    if (last.length) html += '<h2 class="lg-h">Last week\'s winners</h2><ol class="lg-tbl lg-last">' + last.map(function (r) { return "<li>" + medal(r.pos) + '<span class="lg-nick">' + esc(r.nick) + "</span><b>" + r.xp + " XP</b></li>"; }).join("") + "</ol>";
    html += '<details class="lg-how"><summary>How to earn XP</summary><ul>' +
      "<li><a href=\"/clash\">Candle Clash</a>: 15 a day, +10 if you're right</li><li><a href=\"/learn/\">Lessons</a>: 30 each, and 20 when you master one</li>" +
      "<li>Level tests: 50 each · <a href=\"/review\">Review my mistakes</a>: 5 per mistake mastered</li><li><a href=\"/journal\">Journal</a>: 5 per trade · <a href=\"/plan\">Trading plan</a>: 30</li></ul>" +
      "<p>Only XP you earn from Monday counts. Everyone starts from zero each week.</p></details>";
    if (L.on) html += '<p class="lg-leave"><button type="button" id="lg-leave">Leave the league</button></p>';
    box.innerHTML = html;
    var f = document.getElementById("lg-join");
    if (f) f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = document.getElementById("lg-nick").value.trim(), err = f.querySelector(".lg-err"), b = f.querySelector("button");
      if (!v) { err.textContent = "Type a nickname first."; return; }
      b.disabled = true; b.textContent = "Joining…";
      BXLeague.join(v).then(function () {
        if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "league-join", title: "League joined", event: true });
        load();
      }, function () { b.disabled = false; b.textContent = "Join the league"; err.textContent = "Couldn't join just now. Check your connection and try again."; });
    });
    var lv = document.getElementById("lg-leave");
    if (lv) lv.addEventListener("click", function () {
      if (!confirm("Leave the league? Your name stays on this week's table until Monday, then it won't appear again.")) return;
      BXLeague.leave(); draw(rows, failed);
    });
  }
  function load() {
    if (!window.BXLeague) { setTimeout(load, 100); return; }
    draw(null, false);
    BXLeague.sync().then(function () { return BXLeague.board(); }).then(function (r) { draw(r || [], false); }, function () { draw([], true); });
  }
  load();
})();
