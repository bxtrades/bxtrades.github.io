/* Best-day rule and carrying an evaluation from chart to chart.  node --test engine/test/eval.test.js */
const test = require("node:test"), assert = require("node:assert"), E = require("../replay.js");
const D = 86400, T0 = Date.UTC(2026, 10, 2, 15) / 1000;
const day = (n, a, b) => [[T0 + n * D, a, Math.max(a, b), Math.min(a, b), b], [T0 + n * D + 300, b, b, b, b]];
const rules = (o) => Object.assign({ startBalance: 50000, profitTarget: 3000, drawdown: { type: "trailingEOD", amount: 2000, lockAt: 50000 }, consistency: { pct: 40 } }, o);
const make = (candles, r, bal) => E.createSession({ instrument: E.instruments.validate({ ...E.instruments.get("NQ"), slippage: 0, commission: { type: "perUnit", value: 0 } }), candles, startIndex: 1, account: { currency: "USD", balance: bal || 50000 }, propRules: r });
test("one big day reaches the target but doesn't pass a 40% rule", () => {
  const s = make([[T0 - 300, 100, 100, 100, 100], ...day(0, 100, 260), ...day(1, 260, 400), ...day(2, 400, 460)], rules());
  s.buy(1); s.step(2); s.close();
  let p = s.propStatus(); assert.equal(p.status, "active"); assert.equal(p.bestDay, 3200); assert.equal(p.consistencyNeeds, 8000);
  s.step(1); s.buy(1); s.step(1); s.close(); p = s.propStatus();
  assert.equal(p.bestDay, 3200, "a smaller day doesn't replace the best one"); assert.equal(p.status, "active");
});
test("without the rule the same day passes", () => {
  const s = make([[T0 - 300, 100, 100, 100, 100], ...day(0, 100, 260)], rules({ consistency: null }));
  s.buy(1); s.step(2); s.close(); assert.equal(s.propStatus().status, "passed");
});
test("an account carries on: floor, best day and days follow it", () => {
  const s = make([[T0 - 300, 100, 100, 100, 100], ...day(0, 100, 160)], rules({ carry: { peak: 51800, best: 1200, days: 2 } }), 51800);
  let p = s.propStatus(); assert.equal(p.drawdownFloor, 49800); assert.equal(p.profit, 1800); assert.equal(p.tradingDays, 2); assert.equal(p.bestDay, 1200);
  s.buy(1); s.step(2); s.close(); p = s.propStatus();
  assert.equal(p.profit, 3000); assert.equal(p.tradingDays, 3); assert.equal(p.status, "passed", "1200 is exactly 40% of 3000");
});
test("rewinding undoes the best day too", () => {
  const s = make([[T0 - 300, 100, 100, 100, 100], ...day(0, 100, 160)], rules());
  s.buy(1); s.step(2); s.close(); assert.equal(s.propStatus().bestDay, 1200); s.stepBack(2); assert.equal(s.propStatus().bestDay, 0);
});
