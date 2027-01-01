// Prop firm evaluation rules. The ONE place these live: the pass simulator, prop calculator and eval tracker all read this file.
// Checked on each firm's own site on the date below. When you update: change the numbers, `checked` and `v`,
// bump firms.js?v= everywhere it's loaded (grep for it), and re-check _build/propfirms.py.
// sizes: account size: [profit target, max drawdown, daily loss limit (0 = none), max minis, phase 2 target]
// dd: eod | intraday | static. lock: the trailing drawdown stops at the starting balance during the evaluation.
// soft: the daily limit only pauses the day. days: trading days to simulate (120 = the firm has no time limit).
// cons: evaluation best-day limit, % of profit (Topstep's is % of the target, which works out the same). min: fewest trading days. Missing = none.
// fdd: drawdown once funded, if it changes. split: % you keep. act: fee when you pass, on a 50K.
// old: no longer sold, so only the tracker shows it. fx: forex/CFD, so the futures calculator leaves it out.
(function () {
  function pct(t, dd, dll, t2) {
    var o = {}; [10000, 25000, 50000, 100000, 200000].forEach(function (k) { o[k] = [k * t, k * dd, k * dll, 0, k * (t2 || 0)]; }); return o;
  }
  var NOW = "In this evaluation the drawdown keeps following you up. It doesn't stop at your starting balance until you're funded.";
  window.BXFirms = {
    checked: "1 January 2027", v: 4,
    list: {
      topstep: { name: "Topstep – Trading Combine", act: 149, cons: 55, min: 2, dd: "eod", lock: true, soft: true, days: 120,
        note: "The daily loss limit is optional: you choose it when you buy, and hitting it only pauses your day. If you didn't add one, set it to 0. No time limit, but it bills monthly. Your best day has to be under 55% of the profit target.",
        sizes: { 50000: [3000, 2000, 1000, 5], 100000: [6000, 3000, 2000, 10], 150000: [9000, 4500, 3000, 15] } },
      apex: { name: "Apex Trader Funding – Intraday", split: 100, act: 79, dd: "intraday", lock: false, soft: false, days: 21,
        note: "No daily loss limit. " + NOW + " The evaluation expires after 30 days (about 21 trading days).",
        sizes: { 25000: [1500, 1000, 0, 4], 50000: [3000, 2000, 0, 6], 100000: [6000, 3000, 0, 8], 150000: [9000, 4000, 0, 12] } },
      apexeod: { name: "Apex Trader Funding – End of day", split: 100, act: 79, dd: "eod", lock: false, soft: true, days: 21,
        note: "Hitting the daily loss limit only pauses your day. " + NOW + " The evaluation expires after 30 days (about 21 trading days).",
        sizes: { 25000: [1500, 1000, 500, 4], 50000: [3000, 2000, 1000, 6], 100000: [6000, 3000, 1500, 8], 150000: [9000, 4000, 2000, 12] } },
      lucid: { name: "Lucid Trading – LucidFlex", cons: 40, dd: "eod", lock: true, soft: true, days: 120,
        note: "The daily loss limit is optional and left off here. No time limit. Your best day has to be 40% of your profit or less (50% with the add-on).",
        sizes: { 25000: [1250, 1000, 0, 2], 50000: [3000, 2000, 0, 4], 100000: [6000, 3000, 0, 6], 150000: [9000, 4500, 0, 10] } },
      tradeify: { name: "Tradeify – Select", cons: 40, dd: "eod", lock: false, soft: true, days: 120,
        note: "No daily loss limit and no time limit. " + NOW + " Your best day has to be 40% of your profit or less, so it takes at least 3 days.",
        sizes: { 25000: [1500, 1000, 0, 1], 50000: [3000, 2000, 0, 4], 100000: [6000, 3000, 0, 8], 150000: [9000, 4500, 0, 12] } },
      tradeifyg: { name: "Tradeify – Growth Gauntlet", dd: "eod", lock: false, soft: true, days: 120,
        note: "Replaced the Growth plan for new buyers. Hitting the daily loss limit only pauses your day. " + NOW + " No time limit, no best-day rule and no resets. Tradeify also sells a 10K, limited to 5 micros.",
        sizes: { 25000: [1500, 1000, 600, 1], 50000: [3000, 2000, 1250, 4], 100000: [6000, 3500, 2500, 8], 150000: [9000, 5000, 3750, 12] } },
      tpt: { name: "Take Profit Trader – Classic", fdd: "intraday", split: 80, act: 130, cons: 50, min: 3, dd: "eod", lock: true, soft: false, days: 120,
        note: "No daily loss limit. The drawdown is end of day in the Test, then switches to intraday once you reach PRO. Your best day has to be under 50% of your profit. Since 23 November 2026 it only comes in 25K, 50K and 150K.",
        sizes: { 25000: [1500, 1000, 0, 3], 50000: [3000, 2000, 0, 6], 150000: [9000, 4500, 0, 12] } },
      mffu: { name: "My Funded Futures – Rapid", fdd: "intraday", cons: 50, min: 2, dd: "eod", lock: true, soft: true, days: 120,
        note: "No daily loss limit on the standard version. The drawdown is end of day in the evaluation, then switches to intraday once you're funded. Your best day has to be 50% of your profit or less. A 50K bought before 8 December 2026 allows 5 minis.",
        sizes: { 25000: [1500, 1000, 0, 3], 50000: [3000, 2000, 0, 4], 100000: [6000, 3000, 0, 8], 150000: [9000, 4500, 0, 10] } },
      ts2: { name: "TradersScale – 2-Step Pro 2.0 (forex/CFD)", min: 4, dd: "static", lock: true, soft: false, days: 120, fx: true,
        note: "Forex and CFDs, not futures. Two phases: +8%, then +5%. 5% daily loss limit and a 10% max loss that never moves. No time limit, at least 4 trading days per phase. The older Pro plan needs +10% in phase 1.",
        sizes: pct(0.08, 0.10, 0.05, 0.05) },
      ts1: { name: "TradersScale – Speedy 1-Step (forex/CFD)", dd: "intraday", lock: true, soft: false, days: 120, fx: true,
        note: "Forex and CFDs, not futures. One +10% target and a 4% daily loss limit. The 8% max loss follows your highest equity up, then stops at your starting balance. No time limit. Its 40% best-day rule applies to payouts.",
        sizes: pct(0.10, 0.08, 0.04, 0) },
      tptold: { name: "Take Profit Trader – bought before 23 Nov 2026", dd: "eod", lock: true, soft: false, days: 120, old: true, note: "",
        sizes: { 25000: [1500, 1500, 0, 3], 50000: [3000, 2000, 0, 6], 75000: [4500, 2500, 0, 9], 100000: [6000, 3000, 0, 12], 150000: [9000, 4500, 0, 15] } },
      tradeifyold: { name: "Tradeify – Growth (older accounts)", dd: "eod", lock: false, soft: true, days: 120, old: true, note: "",
        sizes: { 25000: [1500, 1000, 600, 1], 50000: [3000, 2000, 1250, 4], 100000: [6000, 3500, 2500, 8], 150000: [9000, 5000, 3750, 12] } }
    }
  };
})();
