-- Weekly XP league (the Brilliant idea): an opt-in leaderboard of XP earned this week.
-- Run once in Supabase (project "candle-clash"): SQL editor -> paste -> Run.
-- Same locked-down pattern as Candle Clash: visitors can't read or write the table,
-- only call these two functions. Players are the same hashed key and nickname as the Clash.
-- Weeks run Monday to Sunday, UK time.
begin;
create table if not exists public.league_xp (
  week date not null,
  player text not null,
  xp int not null default 0 check (xp >= 0),
  updated_at timestamptz not null default now(),
  primary key (week, player)
);
alter table public.league_xp enable row level security;
revoke all on public.league_xp from anon, authenticated;

create or replace function public.league_week() returns date language sql stable as $f$
  select date_trunc('week', now() at time zone 'Europe/London')::date;
$f$;

-- Post this week's XP. It can only go up, and is capped so a broken device can't flood the board.
create or replace function public.league_submit(p_secret text, p_nick text, p_xp int)
returns void language plpgsql security definer set search_path to 'public' as $f$
declare
  v_pid  text := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  v_nick text := btrim(coalesce(p_nick, ''));
  v_xp   int  := least(greatest(coalesce(p_xp, 0), 0), 3000);
begin
  if char_length(coalesce(p_secret, '')) < 24 then raise exception 'bad player key'; end if;
  if v_nick = '' or char_length(v_nick) > 24 then raise exception 'name must be 1 to 24 characters'; end if;
  insert into clash_players (id, nick) values (v_pid, v_nick)
    on conflict (id) do update set nick = excluded.nick;
  insert into league_xp (week, player, xp) values (league_week(), v_pid, v_xp)
    on conflict (week, player) do update set xp = greatest(league_xp.xp, excluded.xp), updated_at = now();
end; $f$;

-- This week's top 30, your own row if you're further down, and last week's top 3.
create or replace function public.league_board(p_secret text)
returns table (wk text, pos int, nick text, xp int, me boolean) language sql stable security definer set search_path to 'public' as $f$
  with me as (select encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex') as id),
  cur as (
    select l.player, p.nick, l.xp, rank() over (order by l.xp desc, l.updated_at asc)::int as pos
    from league_xp l join clash_players p on p.id = l.player
    where l.week = league_week() and l.xp > 0
  ),
  prev as (
    select p.nick, l.xp, rank() over (order by l.xp desc, l.updated_at asc)::int as pos
    from league_xp l join clash_players p on p.id = l.player
    where l.week = league_week() - 7 and l.xp > 0
  )
  select 'this', c.pos, c.nick, c.xp, c.player = (select id from me) from cur c
    where c.pos <= 30 or c.player = (select id from me)
  union all
  select 'last', v.pos, v.nick, v.xp, false from prev v where v.pos <= 3
  order by 1 desc, 2;
$f$;

revoke all on function public.league_week(), public.league_submit(text, text, int), public.league_board(text) from public;
revoke execute on function public.league_week() from anon, authenticated;
grant execute on function public.league_submit(text, text, int), public.league_board(text) to anon, authenticated;
commit;
