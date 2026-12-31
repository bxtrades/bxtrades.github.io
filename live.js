/* BX Live: Boris plays a hidden chart on stream and viewers play against him from their phones (window.BXLive).
   Shared by the stream screen (live-test-host) and the phone page (live-test).

   The game: a real chart from the past, one line above the price and one the same distance below. Buy if you think
   the top line gets hit first, Sell for the bottom one. Right +1, wrong -1, no trade 0.

   Messages (Supabase Realtime, no tables, nothing stored):
     bxlive-CODE      stream screen -> phones: the whole game state, sent on every change
     bxlive-CODE-in   phones -> stream screen: "hi" and votes, sent over HTTP so phones never receive each other's votes
   What happens next on the chart is only sent once voting has closed. */
(function (root) {
  "use strict";
  var CFG = root.CLASH_CFG || {}, LOCAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var SHOWN = 70, MIN = 8, MAX = 80, WIDE = 3;               // candles shown, fewest and most until a line is hit, line distance in average candle ranges

  /* ---------- names: phones only send two numbers, so nobody can put a rude name on the stream ---------- */
  var A = "Calm Lucky Sharp Quiet Bold Sleepy Speedy Golden Cosmic Clever Mellow Brave Snappy Happy Chilly Sunny Steady Curious Cheeky Royal".split(" ");
  var B = "Bull Bear Otter Falcon Tiger Panda Badger Koala Wolf Heron Gecko Moose Lynx Penguin Turtle Raven Fox Llama Walrus Puffin".split(" ");
  function int(x, n) { x = Math.floor(+x); return x >= 0 && x < n ? x : 0; }
  function name(a, b, c) { return A[int(a, A.length)] + " " + B[int(b, B.length)] + " " + (int(c, 90) + 10); }

  /* ---------- connection ---------- */
  function open(code, isHost, onMsg, onState) {
    var out = "bxlive-" + code, inn = out + "-in", mine = isHost ? inn : out;
    if (LOCAL) {                                             // tests on your own computer: two tabs talk directly
      var rx = new BroadcastChannel(mine), tx = new BroadcastChannel(isHost ? out : inn);
      rx.onmessage = function (e) { onMsg(JSON.parse(e.data)); }; setTimeout(function () { onState(true); }, 0);
      return { send: function (p) { tx.postMessage(JSON.stringify(p)); return Promise.resolve(true); } };
    }
    var sb = root.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false, autoRefreshToken: false } });
    sb.channel(mine).on("broadcast", { event: "m" }, function (m) { try { onMsg(m.payload || {}); } catch (e) { console.error(e); } })
      .subscribe(function (st) { onState(st === "SUBSCRIBED"); });
    return {
      send: function (p) {
        return fetch(CFG.url + "/realtime/v1/api/broadcast", {
          method: "POST", headers: { apikey: CFG.key, "Content-Type": "application/json" },
          body: JSON.stringify({ messages: [{ topic: isHost ? out : inn, event: "m", payload: p }] })
        }).then(function (r) { return r.ok; }, function () { return false; });
      }
    };
  }

  /* ---------- making a round ---------- */
  var ldn = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hourCycle: "h23" });
  function range(c, i) { return Math.max(c[i].h, c[i - 1].c) - Math.min(c[i].l, c[i - 1].c); }
  /* Which line is hit first after candle i (exclusive)? null when it's too quick, too slow or can't be told apart. */
  function outcome(c, i, up, dn) {
    for (var j = i; j < Math.min(c.length, i + MAX); j++) {
      var u = c[j].h >= up, d = c[j].l <= dn;
      if (u && d) return null;
      if (u || d) return j - i + 1 < MIN ? null : { side: u ? "b" : "s", n: j - i + 1 };
    }
    return null;
  }
  function find(c, from, tick, r2) {
    for (var i = Math.max(SHOWN, from); i < Math.min(c.length - MIN, from + 90); i += 3) {
      var a = 0, k, gap = false;
      for (k = i - 20; k < i; k++) a += range(c, k) / 20;
      var d = Math.round(a * WIDE / tick) * tick, p = c[i - 1].c;
      if (!(d > tick * 3)) continue;
      var up = r2(p + d), dn = r2(p - d), o = outcome(c, i, up, dn); if (!o) continue;
      for (k = i - SHOWN + 1; k < i + o.n; k++) if (c[k].t - c[k - 1].t > 7200) gap = true;      // no weekends in the middle
      if (!gap) return { i: i, up: up, dn: dn, side: o.side, n: o.n };
    }
    return null;
  }
  function series(p) {                                       // always 5-minute candles, whatever the market is stored in
    var E = root.BXEngine;
    if (!p.files["1m"]) return p.files["5m"].sessions[0].candles;
    var now = E.aggregate(p.files["1m"].sessions[0].candles, 300), before = p.files["5m"].sessions[0].candles;
    return before.filter(function (x) { return x.t < now[0].t; }).concat(now);
  }
  function make(ids, tries) {
    var D = root.BXReplayData, Inst = root.BXEngine.instruments, id = ids[Math.floor(Math.random() * ids.length)];
    tries = tries == null ? 8 : tries;
    return D.pick(id).then(function (p) {
      var I = Inst.get(id), dec = Inst.decimals(I.tickSize), r2 = function (v) { return +v.toFixed(dec); };
      // round first, so the answer is worked out from exactly the numbers on screen
      var c = series(p).map(function (x) { return { t: x.t, o: r2(x.o), h: r2(x.h), l: r2(x.l), c: r2(x.c), v: x.v }; }), t0 = p.candles[p.start].t, from = c.findIndex(function (x) { return x.t >= t0; }), r = find(c, from, I.tickSize, r2);
      if (!r) { if (tries > 0) return make(ids, tries - 1); throw new Error("I couldn't find a good chart. Try again."); }
      var cut = c.slice(r.i - SHOWN, r.i + r.n), at = c[r.i - 1].t;
      // keep the time of day but swap the date, so nobody can look the day up
      var add = ((+ldn.format(new Date(at * 1000)) - new Date(at * 1000).getUTCHours() + 24) % 24) * 3600, base = Math.floor((cut[0].t + add) / 86400) * 86400 - Date.UTC(2001, 0, 8) / 1000;
      var rows = cut.map(function (x) { return [x.t + add - base].concat([x.o, x.h, x.l, x.c], Math.round((x.v || 0) * 100) / 100); });
      var m = D.markets().filter(function (x) { return x.id === id; })[0];
      return { rows: rows, shown: SHOWN, up: r.up, dn: r.dn, side: r.side, dec: dec, tick: I.tickSize, market: m.name,
        day: new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(at * 1000)) };
    }, function (e) { if (tries > 0 && ids.length > 1) return make(ids, tries - 1); throw e; });
  }

  /* ---------- scoring ---------- */
  function points(vote, side) { return vote === "n" || !vote ? 0 : vote === side ? 1 : -1; }
  function call(t) {                                         // the chat's answer: the most votes, or "" for a tie or no votes
    var k = ["b", "s", "n"].sort(function (x, y) { return t[y] - t[x]; });
    return t[k[0]] > 0 && t[k[0]] > t[k[1]] ? k[0] : "";
  }
  function show(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n); }

  /* ---------- the chart, the same on both screens ---------- */
  function candles(rows) { return rows.map(function (r) { return { t: r[0], o: r[1], h: r[2], l: r[3], c: r[4], v: r[5] }; }); }
  function paint(chart, g, n, fresh) {
    if (fresh) { chart.setFormat({ decimals: g.dec, tick: g.tick, pointSize: 1, pointName: "point", timeOnly: true }); chart.clearDrawings(); chart.setVolume(true); }
    chart.setData(candles(g.rows.slice(0, n)), fresh ? "fit" : "keep", 300);
    chart.setLines([{ price: g.up, label: "Buyers win", kind: "target" }, { price: g.dn, label: "Sellers win", kind: "stop" }]);
    if (fresh) chart.resetView();
  }
  root.BXLive = { open: open, make: make, find: find, outcome: outcome, points: points, call: call, show: show, name: name, paint: paint, names: [A.length, B.length, 90], WORD: { b: "Buy", s: "Sell", n: "No trade" } };
})(window);
