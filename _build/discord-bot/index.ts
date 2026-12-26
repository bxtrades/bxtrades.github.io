// BXTrades Discord commands: /start, /explain, /prop, /size, /news, /bullrun (old /clash), /league  (a Supabase Edge Function, slug "discord")
// Discord sends each slash command here as an HTTP request. We check it's really from Discord (Ed25519 signature
// with the bot's PUBLIC key, which isn't a secret), then reply with a short message and a link to the full tool.
// Settings (Supabase → Edge Functions → Secrets): DISCORD_PUBLIC_KEY. SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are built in.
// Deployed with verify_jwt off, because Discord can't send a Supabase login.

const SITE = "https://bxtrades.com";
const PUBLIC_KEY = Deno.env.get("DISCORD_PUBLIC_KEY") ?? "";
const DB = Deno.env.get("SUPABASE_URL") ?? "";
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

function hex(s: string) { return new Uint8Array((s.match(/.{2}/g) ?? []).map((b) => parseInt(b, 16))); }

async function verified(req: Request, body: string) {
  const sig = req.headers.get("X-Signature-Ed25519"), ts = req.headers.get("X-Signature-Timestamp");
  if (!sig || !ts || !PUBLIC_KEY) return false;
  try {
    const k = await crypto.subtle.importKey("raw", hex(PUBLIC_KEY), { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify("Ed25519", k, hex(sig), new TextEncoder().encode(ts + body));
  } catch { return false; }
}

const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } });
// type 4 = reply with a message. Embeds keep it tidy; colour is the site's gold.
const reply = (title: string, lines: string[], url: string, link: string) => json({
  type: 4,
  data: { embeds: [{ title, description: lines.join("\n") + `\n\n[${link} →](${url})`, color: 0xf6d64a, footer: { text: "bxtrades.com · free tools, no sign-up" } }], allowed_mentions: { parse: [] } },
});

async function db(path: string) {
  const r = await fetch(`${DB}/rest/v1/${path}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  if (!r.ok) throw new Error(`db ${r.status}`);
  return r.json();
}
async function rpc(fn: string, args: unknown) {
  const r = await fetch(`${DB}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`rpc ${r.status}`);
  return r.json();
}

// ---------- /size ----------
// value per 1 unit of stop: points for futures, pips for forex, dollars for gold
const MARKETS: Record<string, { name: string; per: number; unit: string; lot: string; step: number }> = {
  nq: { name: "NQ", per: 20, unit: "point", lot: "contract", step: 1 },
  mnq: { name: "MNQ", per: 2, unit: "point", lot: "contract", step: 1 },
  es: { name: "ES", per: 50, unit: "point", lot: "contract", step: 1 },
  mes: { name: "MES", per: 5, unit: "point", lot: "contract", step: 1 },
  gold: { name: "Gold (XAU/USD)", per: 100, unit: "$1 move", lot: "lot", step: 0.01 },
  fx: { name: "Forex (USD-quoted pair, e.g. EUR/USD)", per: 10, unit: "pip", lot: "lot", step: 0.01 },
};
function size(o: Record<string, number | string>) {
  const m = MARKETS[String(o.market)] ?? MARKETS.mnq;
  const acct = Number(o.account), pct = Number(o.risk_percent), stop = Number(o.stop);
  if (!(acct > 0 && pct > 0 && pct <= 100 && stop > 0)) return reply("Position size", ["Give an account size, a risk % and a stop above zero."], `${SITE}/risk`, "Open the risk calculator");
  const risk = acct * pct / 100, perUnit = stop * m.per;
  let qty = Math.floor((risk / perUnit) / m.step) * m.step;
  qty = Math.round(qty * 100) / 100;
  const lines = [`**${m.name}**, stop ${stop} ${m.unit}${stop === 1 ? "" : "s"}, risking ${pct}% of $${acct.toLocaleString("en-US")} = **$${risk.toFixed(0)}**`];
  if (qty <= 0) {
    lines.push(`Even the smallest size risks **$${(perUnit * m.step).toFixed(0)}**, which is more than your $${risk.toFixed(0)}. Use a tighter stop, a smaller contract, or skip it.`);
  } else {
    lines.push(`Size: **${qty} ${m.lot}${qty === 1 ? "" : "s"}**, which risks **$${(qty * perUnit).toFixed(0)}** if your stop is hit.`);
    if (m.name === "NQ" && qty < 1) lines.push("Tip: MNQ is a tenth of the size.");
  }
  if (m.unit === "pip") lines.push("_Pip value is about $10 per standard lot on USD-quoted pairs. Check your broker for others._");
  if (m.lot === "lot" && m.unit !== "pip") lines.push("_Assumes 1 lot = 100 oz. Check your broker's contract size._");
  return reply("Position size", lines, `${SITE}/risk`, "Open the full risk calculator");
}

// ---------- /news ----------
const NEWS: Record<string, [string, number]> = {
  cpi: ["CPI (inflation)", 3], nfp: ["Jobs report (NFP)", 3], fomc: ["FOMC rate decision", 3], presser: ["Fed chair press conference", 3],
  pce: ["PCE inflation", 3], retail: ["Retail sales", 3], ppi: ["PPI (producer prices)", 2], jolts: ["JOLTS job openings", 2], gdp: ["GDP", 2],
  claims: ["Initial jobless claims", 2], durables: ["Durable goods orders", 2],
};
// US Eastern → a Discord timestamp, which shows in each reader's own time zone
function etToUnix(d: string, t: string) {
  const [y, mo, da] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number);
  for (const off of [4, 5]) { // EDT or EST: pick the one whose wall-clock matches in New York
    const u = Date.UTC(y, mo - 1, da, h + off, mi);
    const ny = new Intl.DateTimeFormat("en-GB", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(u));
    if (ny === `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`) return Math.floor(u / 1000);
  }
  return Math.floor(Date.UTC(y, mo - 1, da, h + 5, mi) / 1000);
}
async function news() {
  const r = await fetch(`${SITE}/data/us-calendar.json`);
  const cal = await r.json();
  const now = Date.now() / 1000;
  const ev = (cal.events as { d: string; t: string; k: string; p?: string }[])
    .filter((e) => NEWS[e.k] && NEWS[e.k][1] >= 2)
    .map((e) => ({ ...e, u: etToUnix(e.d, e.t) }));
  // weekly jobless claims: every Thursday 08:30 ET (not in the file)
  const d0 = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(d0.getTime() + i * 864e5);
    if (d.getUTCDay() === 4) { const k = d.toISOString().slice(0, 10); ev.push({ d: k, t: "08:30", k: "claims", u: etToUnix(k, "08:30") }); }
  }
  const next = ev.filter((e) => e.u > now - 3600).sort((a, b) => a.u - b.u).slice(0, 6);
  const lines = next.length ? next.map((e) => `${NEWS[e.k][1] === 3 ? "🔴" : "🟠"} **${NEWS[e.k][0]}**${e.p ? ` (${e.p})` : ""}: <t:${e.u}:F> · <t:${e.u}:R>`) : ["Nothing big scheduled in the next two weeks."];
  lines.push("", "_Times show in your own time zone. 🔴 high impact, 🟠 medium._");
  return reply("Next US news", lines, `${SITE}/calendar`, "Full news calendar");
}

// ---------- /bullrun (and the old /clash, which now shows Bull Run too) ----------
// Bull Run replaced Candle Clash in Dec 2026. Daily Charge scores live in floor_scores (player, day, bal, grid).
function ukDay(offset = 0) {
  const d = new Date(Date.now() + offset * 864e5);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
const k = (n: number) => "$" + (Math.round(n / 100) / 10).toLocaleString("en-GB") + "k";
async function bullrun() {
  const today = ukDay(0), yday = ukDay(-1);
  let day = today, rows = await db(`floor_scores?select=player,bal,grid&day=eq.${today}&order=bal.desc,created_at.asc&limit=200`) as { player: string; bal: number; grid: string }[];
  if (!rows.length) { day = yday; rows = await db(`floor_scores?select=player,bal,grid&day=eq.${yday}&order=bal.desc,created_at.asc&limit=200`); }
  const ids = rows.slice(0, 5).map((r) => r.player);
  const players = ids.length ? await db(`clash_players?select=id,nick&id=in.(${ids.join(",")})`) as { id: string; nick: string }[] : [];
  const nick: Record<string, string> = {}; players.forEach((p) => nick[p.id] = p.nick);
  const medal = ["🥇", "🥈", "🥉", "4.", "5."];
  const lines: string[] = [];
  if (!rows.length) lines.push("Nobody's played today's Daily Charge yet. Be first.");
  else {
    const up = rows.filter((r) => r.bal > 50000).length;
    lines.push(`**${rows.length}** played ${day === today ? "today" : "yesterday"} · **${up}** finished up`);
    lines.push("", `**Top traders ${day === today ? "today" : "yesterday"}**`, ...rows.slice(0, 5).map((r, i) => `${medal[i]} ${nick[r.player] || "Trader"}: ${k(r.bal)} ${r.grid ?? ""}`));
  }
  lines.push("", "7 questions, same for everyone. Or try a 60-second Blitz, or race friends live.");
  return reply("🐂 Bull Run", lines, `${SITE}/bullrun`, "Play today's Daily Charge");
}

// ---------- /league ----------
async function league() {
  const rows = await rpc("league_board", { p_secret: "discord-bot-no-player-000" }) as { wk: string; pos: number; nick: string; xp: number }[];
  const cur = rows.filter((r) => r.wk === "this").slice(0, 5), last = rows.filter((r) => r.wk === "last");
  const medal = (n: number) => ["🥇", "🥈", "🥉"][n - 1] ?? `${n}.`;
  const lines = cur.length ? cur.map((r) => `${medal(r.pos)} ${r.nick}: **${r.xp} XP**`) : ["No scores yet this week. Lessons, tests, Bull Run and your journal all earn XP."];
  if (last.length) lines.push("", `Last week's winner: **${last[0].nick}** (${last[0].xp} XP)`);
  lines.push("", "_Resets every Monday, UK time._");
  return reply("Weekly XP league", lines, `${SITE}/league`, "See the full table and join");
}

// ---------- /start: the answer to "how do I start?" ----------
const PATHS: Record<string, string[]> = {
  new: ["1. **Lesson 1, 5 minutes:** [What is trading?](https://bxtrades.com/learn/what-is-trading)", "2. **Learn to read a candle:** [Candlesticks](https://bxtrades.com/learn/candlesticks)",
    "3. **Set up a free practice account:** [step by step](https://bxtrades.com/learn/open-a-practice-account). No deposit needed.", "4. **Take one practice trade:** [your first practice trade](https://bxtrades.com/learn/your-first-practice-trade)"],
  basics: ["1. **Check what you know:** [Find your level](https://bxtrades.com/learn/find-your-level)", "2. **Pick one setup and test it** in the [replay simulator](https://bxtrades.com/replay)",
    "3. **Write your rules down:** [trading plan](https://bxtrades.com/plan)", "4. **Log 20 trades:** [free journal](https://bxtrades.com/journal)"],
  prop: ["1. **Compare the firms:** [rules side by side](https://bxtrades.com/prop-firms)", "2. **Check your odds before you pay:** [pass simulator](https://bxtrades.com/simulator)",
    "3. **Work out your size:** [prop calculator](https://bxtrades.com/prop-calculator)", "4. **Track your room each day:** [eval tracker](https://bxtrades.com/tracker)"],
};
function start(o: Record<string, number | string>) {
  const p = PATHS[String(o.level)] ? String(o.level) : "new";
  return reply("Where to start", [...PATHS[p], "", "Stuck on something? Ask in the questions channel and say what you've tried. _Most people lose money trading, so practise for free first._"], `${SITE}/learn/`, "See the whole free course");
}

// ---------- /explain: any trading word in plain English ----------
type Term = { id: string; t: string; d: string; m: string[]; l: string | null };
let TERMS: Term[] = [];
async function terms() { if (!TERMS.length) { const r = await fetch(`${SITE}/data/glossary.json`); if (!r.ok) throw new Error("glossary"); TERMS = await r.json(); } return TERMS; }
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
// Best matches first: the exact word, then starts with it, then contains it
async function findTerms(w: string) {
  const q = plain(w), all = await terms(); if (!q) return all.slice(0, 25);
  return all.map((t) => {
    const names = [t.t, ...(t.m ?? [])].map(plain);
    const s = t.id === w || names.includes(q) ? 3 : names.some((n) => n.startsWith(q)) ? 2 : names.some((n) => (" " + n).includes(" " + q)) || (q.length > 3 && names.some((n) => n.length > 2 && (" " + q + " ").includes(" " + n + " "))) ? 1 : 0;
    return { t, s };
  }).filter((x) => x.s).sort((a, b) => b.s - a.s).map((x) => x.t);
}
async function explain(o: Record<string, number | string>) {
  const w = String(o.word ?? "").slice(0, 60), hit = (await findTerms(w))[0];
  if (!hit) return json({ type: 4, data: { content: `I don't have "${w.replace(/[`*_~|<>@\\[\]()]/g, "")}" yet. Try another word, or look through ${SITE}/glossary`, flags: 64, allowed_mentions: { parse: [] } } });
  return reply(hit.t, [hit.d], hit.l ? `${SITE}/learn/${hit.l}` : `${SITE}/glossary`, hit.l ? "Read the free lesson" : "See the full glossary");
}

// ---------- /prop: one firm's rules ----------
async function prop(o: Record<string, number | string>) {
  const r = await fetch(`${SITE}/data/prop-firms.json`); if (!r.ok) throw new Error("firms");
  const d = await r.json(), f = d.firms.find((x: { id: string }) => x.id === o.firm); if (!f) throw new Error("firm");
  const n = (v: number) => "$" + v.toLocaleString("en-US"), dd: Record<string, string> = { eod: "end of day", intraday: "intraday (moves with every new high)" };
  return reply(`${f.name}: ${f.plan}`, [
    `**List price:** ${n(f.price)}${f.monthly ? " a month" : " once"}${f.act ? `, plus ${n(f.act)} when you pass` : ", no activation fee"}`,
    `**Profit target:** ${n(f.target)} · **Max drawdown:** ${n(f.mll)}`,
    `**Drawdown in the eval:** ${dd[f.dd]} · **once funded:** ${dd[f.fdd]}`,
    `**Daily loss limit:** ${f.dll} · **Best day rule:** ${f.cons}`,
    `**Fastest pass:** ${f.days} day${f.days === 1 ? "" : "s"} · **You keep:** ${f.split}`,
    "", `_Checked ${d.checked}. Rules change often, so read the firm's own page before you pay._`,
  ], `${SITE}/prop-firms`, "Compare all six firms");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("BXTrades Discord commands", { status: 200 });
  const body = await req.text();
  if (!(await verified(req, body))) return new Response("Bad signature", { status: 401 });
  const i = JSON.parse(body);
  if (i.type === 1) return json({ type: 1 }); // Discord's check that this address works
  if (i.type === 4) { // suggestions while someone types a word into /explain
    let list: Term[] = [];
    try { list = await findTerms(String((i.data.options ?? []).find((o: { focused?: boolean }) => o.focused)?.value ?? "")); } catch (_e) { /* no suggestions */ }
    return json({ type: 8, data: { choices: list.slice(0, 25).map((t) => ({ name: t.t.slice(0, 100), value: t.id })) } });
  }
  if (i.type !== 2) return json({ type: 4, data: { content: "Not sure what that was." } });
  const opts: Record<string, number | string> = {};
  for (const o of i.data.options ?? []) opts[o.name] = o.value;
  try {
    switch (i.data.name) {
      case "start": return start(opts);
      case "explain": return await explain(opts);
      case "prop": return await prop(opts);
      case "size": return size(opts);
      case "news": return await news();
      case "clash": case "bullrun": return await bullrun();
      case "league": return await league();
    }
  } catch (_e) {
    return json({ type: 4, data: { content: "Couldn't load that just now. Try again in a minute, or use the site: " + SITE, flags: 64 } });
  }
  return json({ type: 4, data: { content: "Unknown command.", flags: 64 } });
});
