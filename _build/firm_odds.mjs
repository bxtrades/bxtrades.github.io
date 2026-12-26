// Pass odds for the prop firm guides: runs the pass simulator's own simulate() so the pages and the tool always agree.
//   node _build/firm_odds.mjs   -> _build/firm_odds.json   (then python3 _build/propfirms.py)
import fs from "fs"; import path from "path"; import vm from "vm";
const R = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const src = fs.readFileSync(R + "/simulator.html", "utf8"), grab = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
if (!src.includes("p.cons")) throw new Error("simulator.html needs the best day rule (branch pending-tools) before these can be recalculated");
const ctx = { window: {}, Math }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(R + "/firms.js", "utf8") + ";var BXFirms=window.BXFirms;" + grab("  function rng(a)", "  // ---------- The simulation") + grab("  function simulate(", "  // ---------- Building the form"), ctx);
const out = {}, SETUP = { rr: 2, tpd: 2, be: 0, cost: 10 };
for (const id of ["topstep", "apexeod", "lucid", "tradeify", "tpt", "mffu"]) {
  const f = ctx.BXFirms.list[id], z = f.sizes[50000];
  out[id] = { target: z[0], dd: z[1], dll: z[2], minis: z[3], lock: f.lock, days: f.days, cons: f.cons || 0, rows: [100, 200, 400].map(risk => [risk, ...[35, 40, 45].map(win =>
    Math.round(ctx.simulate({ size: 50000, target: z[0], target2: 0, dd: z[1], dll: z[2], ddType: f.dd, softDll: f.soft, lock: f.lock, cons: f.cons || 0, days: f.days, win, risk, ...SETUP }, 20000, 7, 0).pass / 200))]) };
}
fs.writeFileSync(R + "/_build/firm_odds.json", JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
