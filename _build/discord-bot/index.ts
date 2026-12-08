// BXTrades Discord commands: /size, /news, /clash, /league  (a Supabase Edge Function, slug "discord")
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

// ---------- /clash ----------
async function clash() {
  const today = new Date().toISOString().slice(0, 10);
  const [rows, players] = await Promise.all([
    db("clash_scores?select=player,day,guess,correct&order=day.desc&limit=10000"),
    db("clash_players?select=id,nick&limit=10000"),
  ]) as [{ player: string; day: string; guess: string; correct: boolean | null }[], { id: string; nick: string }[]];
  const nick: Record<string, string> = {}; players.forEach((p) => nick[p.id] = p.nick);
  const t = rows.filter((r) => r.day === today);
  const up = t.filter((r) => /up|high|bull|long/i.test(String(r.guess))).length;
  const wins: Record<string, number> = {};
  rows.forEach((r) => { if (r.correct) wins[r.player] = (wins[r.player] ?? 0) + 1; });
  const top = Object.entries(wins).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const medal = ["🥇", "🥈", "🥉", "4.", "5."];
  const lines = [t.length ? `**${t.length}** played today · **${Math.round(up / t.length * 100)}%** said higher` : "Nobody's played today's chart yet. Be first."];
  if (top.length) lines.push("", "**Most correct calls**", ...top.map(([p, n], i) => `${medal[i]} ${nick[p] ?? "Player"}: ${n}`));
  return reply("Candle Clash", lines, `${SITE}/clash`, "Play today's chart");
}

// ---------- /league ----------
async function league() {
  const rows = await rpc("league_board", { p_secret: "discord-bot-no-player-000" }) as { wk: string; pos: number; nick: string; xp: number }[];
  const cur = rows.filter((r) => r.wk === "this").slice(0, 5), last = rows.filter((r) => r.wk === "last");
  const medal = (n: number) => ["🥇", "🥈", "🥉"][n - 1] ?? `${n}.`;
  const lines = cur.length ? cur.map((r) => `${medal(r.pos)} ${r.nick}: **${r.xp} XP**`) : ["No scores yet this week. Lessons, tests, the Clash and your journal all earn XP."];
  if (last.length) lines.push("", `Last week's winner: **${last[0].nick}** (${last[0].xp} XP)`);
  lines.push("", "_Resets every Monday, UK time._");
  return reply("Weekly XP league", lines, `${SITE}/league`, "See the full table and join");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("BXTrades Discord commands", { status: 200 });
  const body = await req.text();
  if (!(await verified(req, body))) return new Response("Bad signature", { status: 401 });
  const i = JSON.parse(body);
  if (i.type === 1) return json({ type: 1 }); // Discord's check that this address works
  if (i.type !== 2) return json({ type: 4, data: { content: "Not sure what that was." } });
  const opts: Record<string, number | string> = {};
  for (const o of i.data.options ?? []) opts[o.name] = o.value;
  try {
    switch (i.data.name) {
      case "size": return size(opts);
      case "news": return await news();
      case "clash": return await clash();
      case "league": return await league();
    }
  } catch (_e) {
    return json({ type: 4, data: { content: "Couldn't load that just now. Try again in a minute, or use the site: " + SITE, flags: 64 } });
  }
  return json({ type: 4, data: { content: "Unknown command.", flags: 64 } });
});
