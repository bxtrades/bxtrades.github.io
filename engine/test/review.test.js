/* Run with:  node --test engine/test/review.test.js */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const E = require("../replay.js"), R = require("../review.js");
const T0 = Date.UTC(2026, 2, 3, 15, 0) / 1000;
/* 30 quiet candles with a range of 10, then the rows given */
function ses(rows, o) {
  const quiet = Array.from({ length: 30 }, (_, n) => n % 2 ? [1000, 1005, 995, 1001] : [1001, 1005, 995, 1000]);
  return E.createSession(Object.assign({ instrument: "MNQ", startIndex: 30, candles: quiet.concat(rows).map((r, n) => [T0 + n * 300, ...r, 1]) }, o));
}
const UP = [[1001, 1015, 1000, 1014], [1014, 1045, 1012, 1044]], DOWN = [[1001, 1002, 980, 981], [981, 985, 970, 975]];

test("same plan scores the same whether it wins or loses", () => {
  const w = ses(UP); w.buy(1, { sl: 986, tp: 1031 }); w.step(2);
  const l = ses(DOWN); l.buy(1, { sl: 986, tp: 1031 }); l.step(2);
  const a = R.review(w).trades[0], b = R.review(l).trades[0];
  assert.equal(a.why, "tp"); assert.equal(b.why, "sl");
  assert.equal(a.score, 100); assert.equal(b.score, 100);
  assert.equal(a.label, "Good trade"); assert.equal(b.label, "Good trade, lost anyway");
});
test("no stop loss is named, even when it wins", () => {
  const s = ses(UP); s.buy(1); s.step(2); s.close();
  const t = R.review(s).trades[0];
  assert.equal(t.fault, "stop"); assert.equal(t.label, "Got lucky"); assert.ok(t.suggest.stop >= 10); assert.equal(t.r, null);
});
test("tight stop, big size, small target and chasing are each caught", () => {
  let s = ses(DOWN); s.buy(1, { sl: 996, tp: 1020 }); s.step(1); assert.equal(R.review(s).trades[0].fault, "room");
  s = ses(DOWN, { instrument: "NQ" }); s.buy(5, { sl: 985, tp: 1040 }); s.step(1); assert.equal(R.review(s).trades[0].fault, "size");
  s = ses(UP); s.buy(1, { sl: 986, tp: 1006 }); s.step(1); assert.equal(R.review(s).trades[0].fault, "reward");
  s = ses([[1001, 1040, 1001, 1040], [1040, 1080, 1040, 1080], [1080, 1081, 1000, 1000]]); s.step(2); s.buy(1, { sl: 1040, tp: 1160 }); s.step(1);
  assert.equal(R.review(s).trades[0].fault, "timing");
});
test("adding to a loser and rushing back in are caught, and scaling is one trade", () => {
  let s = ses([[1001, 1002, 994, 995], [995, 1040, 994, 1035]]); s.buy(1, { sl: 980, tp: 1035 }); s.step(1); s.buy(1); s.step(1);
  let r = R.review(s); assert.equal(r.trades.length, 1); assert.equal(r.trades[0].size, 2); assert.equal(r.trades[0].fault, "added");
  s = ses(DOWN.concat([[975, 976, 940, 941]])); s.buy(1, { sl: 986, tp: 1031 }); s.step(1); s.buy(1, { sl: 960, tp: 1020 }); s.step(2);
  r = R.review(s); assert.equal(r.trades.length, 2); assert.equal(r.trades[1].fault, "rushed");
});
test("a flip closes one trade and opens another", () => {
  const s = ses(DOWN); s.buy(1, { sl: 900 }); s.sell(2, { sl: 1050, tp: 976 }); s.step(2);
  const r = R.review(s); assert.equal(r.trades.length, 2); assert.equal(r.trades[1].dir, -1); assert.equal(r.trades[1].size, 1);
});
test("retry goes back to the exact view of a market entry, even on the very first candle", () => {
  const s = ses(DOWN), i = s.i, bal = s.balance; s.buy(1, { sl: 986, tp: 1031 }); s.step(2);
  assert.ok(s.rewindToEntry(R.review(s).trades[0].pos));
  assert.equal(s.i, i); assert.equal(s.balance, bal); assert.equal(s.position(), null); assert.equal(s.trades.length, 0);
  s.sell(1, { sl: 1016, tp: 975 }); s.step(2);
  assert.equal(R.review(s).trades[0].label, "Good trade");
  s.stepBack(1); assert.equal(s.i, i + 1);
});
test("retry of a limit entry goes to the candle before it filled and clears the order", () => {
  const s = ses(DOWN); s.buy(1, { type: "limit", price: 990, sl: 975, tp: 1020 }); s.step(2);
  const t = R.review(s).trades[0]; assert.equal(t.how, "limit");
  assert.ok(s.rewindToEntry(t.pos)); assert.equal(s.i, t.entry - 1); assert.equal(s.openOrders().length, 0);
});
test("the review never reads candles that haven't been shown", () => {
  const rows = DOWN.concat([[975, 1100, 974, 1090]]), s = ses(rows); s.buy(1, { sl: 986, tp: 1031 }); s.step(1);
  assert.equal(R.review(s).trades[0].after, null);
  s.step(2); assert.ok(R.review(s).trades[0].after);
});
