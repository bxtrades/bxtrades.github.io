/* Run with:  node --test engine/test/odds.test.js */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
global.window = {}; require("../../firms.js"); global.BXFirms = window.BXFirms; require("../../tracker-pro.js");
const E = window.BXEval, day = i => "2026-11-" + String(i + 1).padStart(2, "0");
const T = (rs, a) => ({ account: Object.assign({ start: 50000, target: 1000, maxLoss: 1000, dd: "static", soft: true }, a), trades: rs.map((r, i) => ({ date: day(i), result: r })) });
const flat = [100, -100, 100, -100, 100, -100, 100, -100, 100, -100];
test("a fair coin between equal limits passes half the time", () => { const o = E.odds(T(flat), 1, 20000, "2026-12-26"); assert.ok(Math.abs(o.pass / (o.pass + o.fail) - .5) < .02, JSON.stringify(o)); });
test("closer to the target means better odds, closer to the limit worse", () => {
  const up = T(flat.concat([500])), dn = T(flat.concat([-500])), p = x => E.odds(x, 1, 4000, "2026-12-26").pass; assert.ok(p(up) > .7); assert.ok(p(dn) < .3); });
test("trailing drawdown, best day and hard daily limits all make it harder", () => {
  const r = flat.map(x => x > 0 ? 150 : -100), p = a => E.odds(T(r, a), 1, 4000, "2026-12-26").pass, base = p({});
  assert.ok(p({ dd: "eod" }) < base); assert.ok(p({ daily: 100, soft: false }) < .1); assert.ok(p({ cons: 10 }) < base); });
