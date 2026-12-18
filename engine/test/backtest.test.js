// Checks for the strategy backtester. Run: node --test engine/test/backtest.test.js
const test = require("node:test");
const assert = require("node:assert");
const BT = require("../backtest.js");

// Build 5-minute candles for one New York day (winter: UTC-5). 9:30 NY = 14:30 UTC.
function day(dateUTC, bars) {
  const t0 = Date.parse(dateUTC + "T14:30:00Z") / 1000;
  return bars.map((b, i) => [t0 + i * 300, b[0], b[1], b[2], b[3], 100]);
}
const rules = (x) => Object.assign({ costs: { slipTicks: 0, comm: 0 }, filters: { days: [1, 2, 3, 4, 5], maxPerDay: 1, trend: 0 } }, x);

test("New York clock handles both winter and summer time", () => {
  assert.strictEqual(BT.nyParts(Date.parse("2026-12-15T14:30:00Z") / 1000).mins, 9 * 60 + 30);
  assert.strictEqual(BT.nyParts(Date.parse("2026-07-15T13:30:00Z") / 1000).mins, 9 * 60 + 30);
  assert.strictEqual(BT.nyParts(Date.parse("2026-12-15T14:30:00Z") / 1000).dow, 2);
});

test("Opening range breakout: fills next open, stop past the range, 2R target hit", () => {
  // 9:30-9:45 range: high 105, low 95. 9:45 closes 107 (breakout). 9:50 opens 107. Risk = 107 - 94.75 = 12.25, target 131.5
  const c = day("2026-12-15", [
    [100, 105, 98, 101], [101, 104, 95, 100], [100, 103, 97, 102],
    [102, 108, 101, 107], [107, 110, 106, 109], [109, 132, 108, 130], [130, 131, 129, 130]
  ]);
  const r = BT.run(c, rules({ entry: { type: "orb", mins: 15 }, stop: { type: "structure" }, target: { type: "r", v: 2 } }), 300);
  assert.strictEqual(r.trades.length, 1);
  const t = r.trades[0];
  assert.strictEqual(t.dir, 1);
  assert.strictEqual(t.entry, 107);
  assert.strictEqual(t.stop, 94.75);
  assert.strictEqual(t.target, 131.5);
  assert.strictEqual(t.reason, "target");
  assert.ok(Math.abs(t.r - 2) < 1e-9);
});

test("Stop and target in the same candle counts as a loss", () => {
  const c = day("2026-12-15", [
    [100, 105, 98, 101], [101, 104, 95, 100], [100, 103, 97, 102],
    [102, 108, 101, 107], [107, 140, 90, 100]
  ]);
  const r = BT.run(c, rules({ entry: { type: "orb", mins: 15 }, target: { type: "r", v: 2 } }), 300);
  assert.strictEqual(r.trades[0].reason, "stop");
  assert.ok(Math.abs(r.trades[0].r + 1) < 1e-9);
});

test("Costs: slippage and commission come off every trade", () => {
  const c = day("2026-12-15", [
    [100, 105, 98, 101], [101, 104, 95, 100], [100, 103, 97, 102],
    [102, 108, 101, 107], [107, 110, 106, 109], [109, 200, 108, 190]
  ]);
  const r = BT.run(c, rules({ entry: { type: "orb", mins: 15 }, stop: { type: "points", v: 10 }, target: { type: "points", v: 20 }, costs: { slipTicks: 1, comm: 5 } }), 300);
  const t = r.trades[0];
  assert.strictEqual(t.entry, 107.25);           // one tick worse on the way in
  assert.strictEqual(t.exit, 127);               // target 127.25, one tick worse on the way out
  assert.ok(Math.abs(t.pts - (127 - 107.25 - 0.25)) < 1e-9); // $5 commission = 0.25 NQ points
});

test("Time exit closes the trade", () => {
  const bars = [[100, 105, 98, 101], [101, 104, 95, 100], [100, 103, 97, 102], [102, 108, 101, 107]];
  for (let k = 0; k < 80; k++) bars.push([107, 108, 106, 107]);
  const r = BT.run(day("2026-12-15", bars), rules({ entry: { type: "orb", mins: 15 }, target: { type: "r", v: 5 }, exitAt: "15:55" }), 300);
  assert.strictEqual(r.trades[0].reason, "time exit");
  assert.strictEqual(r.trades[0].time, "09:50");
  assert.strictEqual(BT.nyParts(r.trades[0].exitT).mins, 15 * 60 + 55);
});

test("Direction filter: long only ignores short signals", () => {
  const c = day("2026-12-15", [
    [100, 105, 98, 101], [101, 104, 95, 100], [100, 103, 97, 102],
    [102, 103, 90, 91], [91, 92, 80, 81]
  ]);
  const r = BT.run(c, rules({ dir: "long", entry: { type: "orb", mins: 15 } }), 300);
  assert.strictEqual(r.trades.length, 0);
});

test("Liquidity sweep of yesterday's high gives a short", () => {
  const d1 = day("2026-12-14", Array.from({ length: 78 }, () => [100, 110, 90, 100]));
  const d2 = day("2026-12-15", [[100, 105, 99, 104], [104, 112, 103, 108], [108, 108, 80, 82], [82, 83, 50, 52]]);
  const r = BT.run(d1.concat(d2), rules({ entry: { type: "sweep", level: "pdhl" }, window: { from: "09:30", to: "11:00" }, target: { type: "r", v: 2 } }), 300);
  assert.strictEqual(r.trades.length, 1);
  assert.strictEqual(r.trades[0].dir, -1);
  assert.strictEqual(r.trades[0].stop, 112.25);
});

test("Stats add up", () => {
  const s = BT.run(day("2026-12-15", [[1, 1, 1, 1]]), rules({}), 300).stats;
  assert.strictEqual(s.n, 0);
  assert.strictEqual(s.winRate, 0);
});

test("Real data: every template runs and gives sensible numbers", () => {
  const fs = require("fs"), path = require("path");
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, "../../data/nq/5m.json"), "utf8")).c;
  const types = [{ type: "orb", mins: 15 }, { type: "sweep", level: "pdhl" }, { type: "sweep", level: "onhl" }, { type: "ema", fast: 9, slow: 21 }, { type: "rsi", len: 14, lo: 30, hi: 70 }, { type: "fvg", minPts: 5 }, { type: "breakout", bars: 20 }];
  for (const e of types) {
    const r = BT.run(raw, { entry: e, window: { from: "09:30", to: "12:00" } }, 300);
    assert.ok(r.trades.length > 5, e.type + " should find trades, got " + r.trades.length);
    for (const t of r.trades) {
      assert.ok(t.risk > 0 && isFinite(t.r), "bad trade");
      assert.ok(t.exitT >= t.t, "exit before entry");
      assert.ok(t.r >= -1.6 || t.reason !== "stop", "a stop loss lost far more than 1R: " + t.r);
    }
    const s = r.stats;
    assert.strictEqual(s.wins + s.losses + s.be, s.n);
    assert.ok(Math.abs(s.equity[s.equity.length - 1] - s.totalR) < 1e-9);
  }
});
