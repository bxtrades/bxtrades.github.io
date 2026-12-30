-- Automatic MetaTrader 5 updates for /terminal.
-- Run once in Supabase (project "candle-clash"): SQL editor -> paste -> Run.
-- Same locked-down pattern as the league: nobody can read or write the tables, only call these functions with their own key.
-- The key is made in the visitor's browser and only its hash is stored. No MT5 login, password or full account number ever arrives here.
begin;
create table if not exists public.mt5_links (
  id text primary key,
  made timestamptz not null default now(),
  seen timestamptz not null default now()
);
create table if not exists public.mt5_trades (
  seq bigint generated always as identity,
  link text not null references public.mt5_links(id) on delete cascade,
  acct text not null check (char_length(acct) between 1 and 80),
  ticket bigint not null,
  sym text not null check (char_length(sym) <= 32),
  side text not null check (side in ('Long', 'Short')),
  lots numeric not null check (lots > 0),
  opened timestamptz not null,
  closed timestamptz not null,
  px_in numeric, px_out numeric,
  net numeric not null,
  primary key (link, acct, ticket)
);
create index if not exists mt5_trades_seq on public.mt5_trades (link, acct, seq);
create index if not exists mt5_links_made on public.mt5_links (made);
alter table public.mt5_links enable row level security;
alter table public.mt5_trades enable row level security;
revoke all on public.mt5_links, public.mt5_trades from anon, authenticated;

create or replace function public.mt5_id(p_key text) returns text language plpgsql immutable set search_path to 'public' as $f$
begin
  if p_key is null or p_key !~ '^BX-[0-9A-Za-z]{32}$' then raise exception 'bad key'; end if;
  return encode(sha256(convert_to(p_key, 'UTF8')), 'hex');
end; $f$;

-- A new key. At most 300 new ones a day across the site, and keys nobody has used for 90 days are cleared out.
create or replace function public.mt5_start(p_key text) returns void language plpgsql security definer set search_path to 'public' as $f$
declare v_id text := mt5_id(p_key);
begin
  delete from mt5_links where seen < now() - interval '90 days';
  if exists (select 1 from mt5_links where id = v_id) then return; end if;
  if (select count(*) from mt5_links where made > now() - interval '1 day') >= 300 then raise exception 'too many new keys today'; end if;
  insert into mt5_links (id) values (v_id);
end; $f$;

-- Called by the MT5 add-on. Finished trades only. The same trade sent twice is ignored.
create or replace function public.mt5_push(p_key text, p_acct text, p_rows jsonb) returns int language plpgsql security definer set search_path to 'public' as $f$
declare v_id text := mt5_id(p_key); n int;
begin
  update mt5_links set seen = now() where id = v_id;
  if not found then raise exception 'unknown key'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 100 then raise exception 'bad rows'; end if;
  if (select count(*) from mt5_trades where link = v_id) + jsonb_array_length(p_rows) > 10000 then raise exception 'key is full'; end if;
  insert into mt5_trades (link, acct, ticket, sym, side, lots, opened, closed, px_in, px_out, net)
    select v_id, btrim(p_acct), r.ticket, r.sym, r.side, r.lots, to_timestamp(r.opened), to_timestamp(r.closed), r.px_in, r.px_out, round(r.net, 2)
    from jsonb_to_recordset(p_rows) as r(ticket bigint, sym text, side text, lots numeric, opened bigint, closed bigint, px_in numeric, px_out numeric, net numeric)
    where r.closed between 1262304000 and extract(epoch from now())::bigint + 86400 and r.opened between 1262304000 and r.closed and abs(r.net) < 1e9
    on conflict do nothing;
  get diagnostics n = row_count; return n;
end; $f$;

-- Called by the page: which accounts have sent something, then their trades a few hundred at a time.
create or replace function public.mt5_accounts(p_key text) returns table (acct text, trades int, latest bigint) language sql stable security definer set search_path to 'public' as $f$
  select t.acct, count(*)::int, max(t.seq) from mt5_trades t where t.link = mt5_id(p_key) group by t.acct order by 1;
$f$;
create or replace function public.mt5_pull(p_key text, p_acct text, p_after bigint)
returns table (seq bigint, ticket bigint, sym text, side text, lots numeric, opened timestamptz, closed timestamptz, px_in numeric, px_out numeric, net numeric)
language sql stable security definer set search_path to 'public' as $f$
  select t.seq, t.ticket, t.sym, t.side, t.lots, t.opened, t.closed, t.px_in, t.px_out, t.net
  from mt5_trades t where t.link = mt5_id(p_key) and t.acct = p_acct and t.seq > coalesce(p_after, 0) order by t.seq limit 500;
$f$;

-- Disconnect: deletes the key and every trade sent with it.
create or replace function public.mt5_stop(p_key text) returns void language sql security definer set search_path to 'public' as $f$
  delete from mt5_links where id = mt5_id(p_key);
$f$;

revoke all on function public.mt5_id(text), public.mt5_start(text), public.mt5_push(text, text, jsonb), public.mt5_accounts(text), public.mt5_pull(text, text, bigint), public.mt5_stop(text) from public, anon, authenticated;
grant execute on function public.mt5_start(text), public.mt5_push(text, text, jsonb), public.mt5_accounts(text), public.mt5_pull(text, text, bigint), public.mt5_stop(text) to anon, authenticated;
commit;
