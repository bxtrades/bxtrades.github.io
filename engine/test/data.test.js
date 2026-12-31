/* Reading people's own candle files.  node --test engine/test/data.test.js */
const test = require("node:test"), assert = require("node:assert"), D = require("../../replay-data.js");
const pad = (n) => String(n).padStart(2, "0");
const rows = (f, n = 120, step = 300, t0 = Date.UTC(2026, 6, 1, 8)) => Array.from({ length: n }, (_, i) => f(new Date(t0 + i * step * 1000), 100 + i)).join("\r\n");
const T = Date.UTC(2026, 6, 1, 8) / 1000;
const p = (d) => [d.getUTCFullYear(), pad(d.getUTCMonth() + 1), pad(d.getUTCDate()), pad(d.getUTCHours()), pad(d.getUTCMinutes()), "00"];
test("MetaTrader 5 export, broker time", () => {
  const r = D.parse("<DATE>\t<TIME>\t<OPEN>\t<HIGH>\t<LOW>\t<CLOSE>\t<TICKVOL>\t<VOL>\t<SPREAD>\r\n" + rows((d, x) => { const [y, m, a, h, n, s] = p(d); return `${y}.${m}.${a}\t${h}:${n}:${s}\t${x}\t${x + 1}\t${x - 1}\t${x}\t50\t0\t2`; }), "broker");
  assert.equal(r.c.length, 120); assert.equal(r.tf, "5m"); assert.equal(r.c[0].t, T - 3 * 3600); assert.equal(r.c[0].v, 50);
});
test("MetaTrader 4, no header", () => { const r = D.parse(rows((d, x) => { const [y, m, a, h, n] = p(d); return `${y}.${m}.${a},${h}:${n},${x},${x + 1},${x - 1},${x},7`; }), "UTC"); assert.equal(r.c[0].t, T); assert.equal(r.c[1].o, 101); });
test("NinjaTrader minute export", () => { const r = D.parse(rows((d, x) => { const [y, m, a, h, n, s] = p(d); return `${y}${m}${a} ${h}${n}${s};${x};${x + 1};${x - 1};${x};9`; }, 120, 60), "UTC"); assert.equal(r.c[0].t, T); assert.equal(r.tf, "1m"); });
test("TradingView, unix and ISO times", () => {
  assert.equal(D.parse("time,open,high,low,close,Volume\n" + rows((d, x) => `${d / 1000},${x},${x + 1},${x - 1},${x},3`), "America/New_York").c[0].t, T, "unix times ignore the zone");
  assert.equal(D.parse("time,open,high,low,close\n" + rows((d, x) => `${d.toISOString()},${x},${x + 1},${x - 1},${x}`)).c[0].t, T);
});
test("US and UK dates, 12-hour clock and New York time", () => {
  const us = D.parse("Date,Time,Open,High,Low,Close\n" + rows((d, x) => { const [y, m, a, h, n] = p(d); return `${m}/${a}/${y},${(h % 12) || 12}:${n} ${h < 12 ? "AM" : "PM"},${x},${x + 1},${x - 1},${x}`; }), "America/New_York");
  assert.equal(us.c[0].t, T + 4 * 3600);
  const uk = D.parse("Date,Open,High,Low,Close\n" + rows((d, x) => { const [y, m, a] = p(d); return `${a}/${m}/${y},${x},${x + 1},${x - 1},${x}`; }, 120, 86400), "UTC");
  assert.equal(uk.tf, "1d"); assert.equal(uk.c[0].t, Date.UTC(2026, 6, 1) / 1000);
});
test("bad files are refused in plain words", () => {
  assert.throws(() => D.parse("name,age\nbo,3"), /couldn't find|couldn't read/); assert.throws(() => D.parse("Date,Open,High,Low,Close\n2026-01-01,1,2,1,2"), /at least 100/);
  assert.throws(() => D.parse("time,open,high,low,close\n" + rows((d, x) => `${d / 1000},${x},${x + 1},${x - 1},${x}`, 120, 7 * 60)), /7 minutes/);
});
test("opens follow the clocks", () => { assert.equal(D.openOn(Date.UTC(2026, 6, 1), "ny") - Date.UTC(2026, 6, 1) / 1000, 13.5 * 3600); assert.equal(D.openOn(Date.UTC(2026, 0, 7), "ny") - Date.UTC(2026, 0, 7) / 1000, 14.5 * 3600); assert.equal(D.openOn(Date.UTC(2026, 6, 4), "ny"), null, "Saturday"); });
