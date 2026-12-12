-- The Floor (Opening Bell) leaderboard. Run once in Supabase (already applied Dec 2026).
-- Shares players (and nicknames) with Candle Clash via clash_players.
create table if not exists public.floor_scores (
  player text not null references public.clash_players(id) on delete cascade,
  day date not null,
  bal integer not null,
  grid text not null,
  created_at timestamptz not null default now(),
  primary key (player, day)
);
create index if not exists floor_scores_day_bal on public.floor_scores (day, bal desc);
alter table public.floor_scores enable row level security;
create policy "Anyone can read floor scores" on public.floor_scores for select to anon, authenticated using (true);
-- Visitors can only add their own score for today, once, through this function (first score counts).
create or replace function public.floor_submit(p_secret text, p_nick text, p_day date, p_bal integer, p_grid text)
 returns void language plpgsql security definer set search_path to 'public' as $f$
declare
  v_pid  text := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  v_nick text := btrim(coalesce(p_nick, ''));
  v_utc  date := (now() at time zone 'utc')::date;
begin
  if char_length(coalesce(p_secret, '')) < 24 then raise exception 'bad player key'; end if;
  if v_nick = '' or char_length(v_nick) > 24 then raise exception 'name must be 1 to 24 characters'; end if;
  if p_day < v_utc - 1 or p_day > v_utc + 1 then raise exception 'you can only post today''s game'; end if;
  if p_bal < 20000 or p_bal > 90000 then raise exception 'score out of range'; end if;
  insert into clash_players (id, nick) values (v_pid, v_nick) on conflict (id) do update set nick = excluded.nick;
  insert into floor_scores (player, day, bal, grid) values (v_pid, p_day, p_bal, left(coalesce(p_grid, ''), 40))
    on conflict (player, day) do nothing;
end;
$f$;
revoke all on function public.floor_submit(text, text, date, integer, text) from public;
grant execute on function public.floor_submit(text, text, date, integer, text) to anon, authenticated;

-- "Name one" answer counts, so rarity can come from what real players answer (like Krillion).
create table if not exists public.br_name_counts (q text not null, a text not null, n integer not null default 0, primary key (q, a));
alter table public.br_name_counts enable row level security;
create policy "Anyone can read name counts" on public.br_name_counts for select to anon, authenticated using (true);
create or replace function public.br_name_hit(p_q text, p_a text) returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  if p_q is null or p_a is null or char_length(p_q) > 24 or char_length(p_a) > 48 or char_length(p_a) < 1 then raise exception 'bad answer'; end if;
  insert into br_name_counts (q, a, n) values (p_q, p_a, 1) on conflict (q, a) do update set n = br_name_counts.n + 1;
end;
$f$;
grant execute on function public.br_name_hit(text, text) to anon, authenticated;
