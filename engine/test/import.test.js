/* Run with:  node --test engine/test/import.test.js */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const I = require("../../import.js"), P = (t, o) => I.parse(I.csv(t), o);

test("numbers however they're written", () => {
  assert.deepEqual(["$(50.00)", "−$1,234.50", "1 234.50", "1.234,56", "50-", "+12", ".5"].map(I.num), [-50, -1234.5, 1234.5, 1234.56, -50, 12, .5]);
  assert.ok(Number.isNaN(I.num("abc")));
});
test("market names", () => assert.deepEqual(["MNQZ5", "MNQ 12-25", "CME_MINI:NQ1!", "CON.F.US.MES.H26", "ESH6", "6EH6", "AAPL", "EURUSD", "M2KZ25"].map(I.symbol), ["MNQ", "MNQ", "NQ", "MES", "ES", "6E", "AAPL", "EURUSD", "M2K"]));
test("Tradovate: long and short, part-fills joined", () => {
  const p = P(`symbol,_priceFormat,_priceFormatType,_tickSize,buyFillId,sellFillId,qty,buyPrice,sellPrice,pnl,boughtTimestamp,soldTimestamp,duration
MNQZ5,-2,0,0.25,1,2,1,25000,25010,$20.00,12/15/2025 09:31:02,12/15/2025 09:35:00,4min
MNQZ5,-2,0,0.25,1,3,1,25000,25020,$40.00,12/15/2025 09:31:02,12/15/2025 09:36:00,5min
MNQZ5,-2,0,0.25,5,4,2,25050,25040,$(40.00),12/15/2025 10:05:00,12/15/2025 10:01:00,4min`);
  assert.equal(p.trades.length, 2); assert.equal(p.joined, 1);
  const [a, b] = p.trades; assert.deepEqual([a.inst, a.dir, a.usd, a.qty, a.exit, a.date, a.time], ["MNQ", "Long", 60, 2, 25015, "2025-12-15", "09:31"]);
  assert.deepEqual([b.dir, b.usd, b.entry, b.exit], ["Short", -40, 25040, 25050]);
});
test("TopstepX, with fees kept apart", () => {
  const p = P(`Id,ContractName,EnteredAt,ExitedAt,EntryPrice,ExitPrice,Fees,PnL,Size,Type,TradeDay,TradeDuration,Commissions
1,MNQH6,12/22/2026 14:31:05 +00:00,12/22/2026 14:40:00 +00:00,25000.0,24990.0,1.48,-40.0,2,Long,12/22/2026 00:00:00 -06:00,00:08:55,`);
  assert.equal(p.kind, "TopstepX trades"); assert.equal(p.askDate, false); assert.deepEqual([p.trades[0].usd, p.trades[0].dir, p.trades[0].inst, p.trades[0].time], [-40, "Long", "MNQ", "14:31"]); assert.equal(p.fees, 1.48);
});
test("NinjaTrader", () => {
  const p = P(`Trade number,Instrument,Account,Strategy,Market pos.,Qty,Entry price,Exit price,Entry time,Exit time,Entry name,Exit name,Profit,Cum. net profit,Commission
1,NQ 12-25,Sim101,,Short,1,25000,24990,12/1/2025 9:31:00 AM,12/1/2025 2:35:00 PM,Entry,Exit,$200.00,$200.00,$0.00`);
  assert.deepEqual([p.trades[0].inst, p.trades[0].dir, p.trades[0].usd, p.trades[0].time], ["NQ", "Short", 200, "09:31"]); assert.equal(p.askDate, true);
});
test("MetaTrader report stops at the next table and leaves costs separate", () => {
  const p = I.parse([["Trade History Report"], ["Positions"], ["Time", "Position", "Symbol", "Type", "Volume", "Price", "S / L", "T / P", "Time", "Price", "Commission", "Swap", "Profit"],
    ["2026.12.01 09:00:10", "11", "XAUUSD", "buy", "0.10", "3600.00", "3590.00", "", "2026.12.01 10:00:00", "3610.00", "-0.70", "-0.30", "100.00"], ["Orders"],
    ["Open Time", "Order", "Symbol", "Type", "Volume", "Price", "S / L", "T / P", "Time", "State", "Comment", "x", "y"], ["2026.12.01 09:00:10", "11", "XAUUSD", "buy", "0.10", "3600", "", "", "2026.12.01 09:00:10", "filled", "", "", "5"]]);
  assert.equal(p.trades.length, 1); const t = p.trades[0];
  assert.deepEqual([t.usd, t.entry, t.exit, t.dir, t.qty], [100, 3600, 3610, "Long", .1]); assert.equal(+p.fees.toFixed(2), 1);
});
test("TradingView strategy report and open trades", () => {
  const p = P(`Trade #,Type,Date and time,Signal,Price USD,Position size (qty),Net P&L USD,Net P&L %
1,Exit long,2026-03-02 15:30,TP,5010,1,500,1
1,Entry long,2026-03-02 14:30,Long,5000,1,500,1
2,Exit short,2026-03-03 15:30,Open,5010,1,-500,1
2,Entry short,2026-03-03 14:30,S,5000,1,-500,1`);
  assert.equal(p.trades.length, 1); assert.deepEqual([p.trades[0].usd, p.trades[0].dir, p.trades[0].entry, p.trades[0].time], [500, "Long", 5000, "14:30"]);
});
test("TradingView history: buys and sells become trades, flips split, cancelled orders ignored", () => {
  const p = P(`Symbol,Side,Type,Qty,Fill Price,Status,Closing Time
CME_MINI:MNQ1!,Buy,Market,1,25030,Filled,2026-12-02 11:00:00
CME_MINI:MNQ1!,Sell,Market,3,25010,Filled,2026-12-02 10:00:00
CME_MINI:MNQ1!,Sell,Limit,2,,Cancelled,2026-12-02 09:59:00
CME_MINI:MNQ1!,Buy,Market,2,25000,Filled,2026-12-02 09:31:00`);
  assert.deepEqual(p.trades.map(t => [t.dir, t.qty, t.usd]), [["Long", 2, 40], ["Short", 1, -40]]); assert.equal(p.skipped, 0);
});
test("TradingView account history", () => {
  const p = P(`Time,Balance before,Balance after,Realized P&L (value),Realized P&L (currency),Action
2026-12-02 10:00:00,100000,100040,40,USD,"Close long position for symbol CME_MINI:MNQ1! at price 25010.00 for 2 units. Position AVG Price was 25000.000000, currency: USD"`);
  assert.deepEqual([p.trades[0].inst, p.trades[0].dir, p.trades[0].usd, p.trades[0].exit], ["MNQ", "Long", 40, 25010]);
});
test("UK dates are spotted, unsure ones are asked about, and either can be forced", () => {
  const h = "Date,Symbol,Side,Profit\n";
  assert.equal(P(h + "13/12/2026,ES,Buy,5\n01/12/2026,ES,Buy,5").trades[0].date, "2026-12-01");
  const q = P(h + "03/04/2026,ES,Buy,5"); assert.equal(q.askDate, true); assert.equal(q.trades[0].date, "2026-03-04");
  assert.equal(P(h + "03/04/2026,ES,Buy,5", { dayFirst: true }).trades[0].date, "2026-04-03");
});
test("the site's own CSV and unknown files", () => {
  assert.equal(P("date,instrument,direction,type,setup,result_R\n2026-12-01,NQ,Long,paper,Sweep,-1").trades[0].r, -1);
  assert.equal(P("a,b,c\n1,2,3").need, true);
});
test("same file twice gives the same keys, identical trades get their own", () => {
  const f = "Date,Symbol,Side,Profit\n2026-12-01,ES,Buy,5\n2026-12-01,ES,Buy,5", a = P(f).trades, b = P(f).trades;
  assert.deepEqual(a.map(t => t.imp), b.map(t => t.imp)); assert.notEqual(a[0].imp, a[1].imp);
});
