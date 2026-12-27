// node _build/journal_test.js : checks the journal's maths against answers worked out by hand
const J = require("../journal-calc.js"), A = require("assert"), near = (a, b, m) => A(Math.abs(a - b) < 1e-9, (m || "") + " " + a + " vs " + b);
const T = (r, date, x) => Object.assign({ r, date: date || "2026-01-05", inst: "NQ", dir: "Long" }, x);
const s = J.stats([2, -1, -1, 0, 3, -1].map((r, i) => T(r, "2026-01-0" + (i + 1))));
A.deepEqual([s.n, s.wins, s.losses, s.be, s.total, s.dd, s.lossRun, s.winRun, s.ddNow], [6, 2, 3, 1, 2, 2, 2, 1, 1]);
near(s.pf, 5 / 3); near(s.avgW, 2.5); near(s.need, 1 / 3.5); near(s.wrd, .4); near(s.wr, 1 / 3); A.equal(s.greenDays, 2);
A.equal(J.stats([]).avg, 0); A.equal(J.stats([T(1)]).pf, null);
// prices to R
A.equal(J.rFrom("Long", 100, 95, 110), 2); A.equal(J.rFrom("Short", 100, 105, 90), 2); A.equal(J.rFrom("Long", 100, 105, 110), null); A.equal(J.rFrom("Short", 100, 104, 104), -1);
// sessions, winter, summer, and the weeks when only the US has changed its clocks
const S = (d, t, z) => J.sessionAt(d, t, z), NY = "America/New_York", UK = "Europe/London";
A.equal(S("2026-01-14", "09:30", NY), "New York AM"); A.equal(S("2026-01-14", "14:30", UK), "New York AM"); A.equal(S("2026-01-14", "14:29", UK), "London");
A.equal(S("2026-07-14", "14:30", UK), "New York AM"); A.equal(S("2026-03-17", "13:30", UK), "New York AM"); A.equal(S("2026-01-14", "08:00", UK), "London"); A.equal(S("2026-01-14", "07:59", UK), "Asia");
A.equal(S("2026-01-14", "12:00", NY), "New York PM"); A.equal(S("2026-01-14", "16:00", NY), "After hours"); A.equal(S("2026-01-14", "18:00", NY), "Asia"); A.equal(S("2026-01-14", "23:30", UK), "Asia");
// what-if targets: 4 of 10 trades reach 3R, so 3R averages (4*3-6)/10
const m = J.targets([5, 4, 3, 3, 1, 1, 1, .5, .2, 0].map(x => T(-1, null, { mfe: x }))); near(m.pts.find(p => p.x === 3).avg, .6); near(m.pts.find(p => p.x === 1).wr, .7); near(m.best.x, 3);
A.equal(J.targets([T(1, null, { mfe: 1 })]).n, 1);
// future: all winners can't lose, all losers can't win, same seed gives same answer
let f = J.future(Array(20).fill(1), 50, 200); A.equal(f.up, 1); A.equal(f.dd95, 0); A.equal(f.band[2][50], 50); f = J.future(Array(20).fill(-1), 50, 200); A.equal(f.up, 0); A.equal(f.streak, 50);
A.equal(J.sum(J.bins([-1, -1, .4, 2, 9, -4]).map(b => b.n)), 6);
// verdicts
const V = (r, n) => J.verdict(J.stats(Array.from({ length: n }, (_, i) => T(r[i % r.length])))).k;
A.equal(V([2, -1], 10), "early"); A.equal(V([2, -1], 100), "good"); A.equal(V([1, -1, -1], 90), "bad"); A.equal(V([1.1, -1], 60), "maybe");
// links
A.equal(J.link("javascript:alert(1)"), ""); A.equal(J.link("app.fxreplay.com/x"), "https://app.fxreplay.com/x"); A(J.isFxr("https://app.fxreplay.com/en-US/session/1")); A(!J.isFxr("https://notfxreplay.com/")); A(!J.isFxr("https://fxreplay.com.evil.io/"));
A.equal(J.picture("https://www.tradingview.com/x/AbC12345/"), "https://s3.tradingview.com/snapshots/a/AbC12345.png"); A.equal(J.picture("https://app.fxreplay.com/a"), "");
// groups with more than one tag count in each
const g = J.by([T(1, null, { tags: ["FVG", "Sweep"] }), T(-1, null, { tags: ["FVG"] })], "tags"); A.equal(g.find(x => x.k === "FVG").s.n, 2);
// rules: kept, broken and not recorded are three different things
A.equal(J.broke(T(1)), null); A.equal(J.broke(T(1, null, { steps: [false, false] })), null); A.equal(J.broke(T(1, null, { steps: [true, false] })), true); A.equal(J.broke(T(1, null, { steps: [true, true] })), false); A.equal(J.broke(T(1, null, { aligned: "yes", mist: ["x"] })), true);
const L = J.leak([T(2, null, { aligned: "yes" }), T(-1, null, { aligned: "no" }), T(1)]); A.deepEqual([L.broke.total, L.kept.total, L.known, L.rate], [-1, 2, 2, .5]);
const rr = J.rules([T(2, null, { steps: [true, true], stepNames: ["a", "b"] }), T(-1, null, { steps: [true, false], stepNames: ["a", "b"] }), T(5)], ["a", "b"]); A.deepEqual([rr[0].met.n, rr[0].miss.n, rr[1].met.avg, rr[1].miss.avg, rr[1].rate], [2, 0, 2, -1, .5]);
// score stays between 0 and 100, needs 20 trades, and a losing strategy can't score well
const many = (rs, n) => Array.from({ length: n }, (_, i) => T(rs[i % rs.length], J.weekOf("2026-01-05").slice(0, 8) + String(5 + i % 20).padStart(2, "0")));
A.equal(J.score(many([1], 19)), null); A.equal(J.score(many([1], 40)).v, 100); A.equal(J.score(many([-1], 40)).v, 0); A.equal(J.weekOf("2026-01-04"), "2025-12-29");
// findings: a real gap is spotted, pure noise isn't
const mix = Array.from({ length: 80 }, (_, i) => T(i % 2 ? (i % 4 === 1 ? 2 : 1) : (i % 4 ? -1 : -.5), null, { inst: i % 2 ? "ES" : "NQ" })), fd = J.findings(mix, {});
A.deepEqual(fd.map(x => x.t + x.k), ["badNQ", "goodES"]); A.equal(J.findings(Array.from({ length: 80 }, (_, i) => T(i % 4 < 2 ? 1 : -1, null, { inst: i % 2 ? "ES" : "NQ" })), {}).length, 0);
console.log("journal maths: all checks passed");
