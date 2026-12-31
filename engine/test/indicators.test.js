const test = require("node:test"), assert = require("node:assert"), X = require("../indicators.js"), Inst = require("../instruments.js");
const I = Inst.get("NQ"), mk = (t, c, v = 1, h = c, l = c) => ({ t, o: c, h, l, c, v });
test("EMA starts at the simple average, then leans on new prices", () => { const e = X.ema([1, 2, 3, 4, 5].map((p, i) => mk(i, p)), 3); assert.deepEqual(e, [null, null, 2, 3, 4]); });
test("SMA", () => assert.deepEqual(X.sma([1, 2, 3, 4].map((p, i) => mk(i, p)), 2), [null, 1.5, 2.5, 3.5]));
const D = Date.UTC(2026, 6, 6, 14) / 1000, day = 86400;                                   // Monday 10:00 New York
test("VWAP weights by volume and restarts each trading day", () => { const v = X.vwap([mk(D, 100, 1), mk(D + 300, 200, 3), mk(D + day, 50, 1)], I); assert.deepEqual(v, [100, 175, 50]); });
test("yesterday's range only shows once a full day has been seen", () => {
  const p = X.prevDay([mk(D, 10, 1, 12, 8), mk(D + day, 20, 1, 25, 15), mk(D + day + 300, 21, 1, 22, 14), mk(D + 2 * day, 30)], I);
  assert.deepEqual(p.high, [null, null, null, 25]); assert.deepEqual(p.low, [null, null, null, 14]);
});
test("sessions follow the clocks and skip weekends", () => {
  const c = []; for (let t = Date.UTC(2026, 6, 6) / 1000; t < Date.UTC(2026, 6, 7) / 1000; t += 300) c.push(mk(t, 1));
  const s = X.sessions(c), h = (n) => { const b = s.find((x) => x.label === n); return [b.a, b.b + 300].map((t) => new Date(t * 1000).toISOString().slice(11, 16)); };
  assert.deepEqual(h("London"), ["07:00", "15:30"]); assert.deepEqual(h("New York"), ["13:30", "20:00"]);
  assert.equal(X.sessions(c.map((x) => ({ ...x, t: x.t - 2 * day }))).length, 0, "Saturday");
});
