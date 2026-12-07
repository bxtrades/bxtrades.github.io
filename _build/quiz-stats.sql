-- "How you compare" stats for the course quizzes and the trader style quiz.
-- Run once in Supabase (project "candle-clash"): SQL editor -> paste -> Run.
-- Same locked-down pattern as Candle Clash: visitors can't read or write the tables,
-- only call these functions. Each device counts once per question (first try), and
-- only percentages come back out.
begin;
create table if not exists public.quiz_answers (
  voter text not null,
  quiz text not null,
  q smallint not null,
  correct boolean not null,
  created_at timestamptz not null default now(),
  primary key (quiz, q, voter)
);
alter table public.quiz_answers enable row level security;
revoke all on public.quiz_answers from anon, authenticated;

create table if not exists public.style_votes (
  voter text primary key,
  style text not null check (style in ('s','d','w','p')),
  updated_at timestamptz not null default now()
);
alter table public.style_votes enable row level security;
revoke all on public.style_votes from anon, authenticated;

create or replace function public.quiz_answer(p_secret text, p_quiz text, p_q int, p_correct boolean)
returns void language plpgsql security definer set search_path to 'public' as $f$
declare v_id text := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
begin
  if char_length(coalesce(p_secret, '')) < 24 then raise exception 'bad key'; end if;
  if p_quiz !~ '^[a-z0-9-]{2,60}$' then raise exception 'bad quiz'; end if;
  if p_q < 0 or p_q > 9 then raise exception 'bad question'; end if;
  insert into quiz_answers (voter, quiz, q, correct) values (v_id, p_quiz, p_q, p_correct)
    on conflict (quiz, q, voter) do nothing;   -- first try counts
end; $f$;

create or replace function public.quiz_stats(p_quiz text)
returns table (q int, n bigint, pct int) language sql stable security definer set search_path to 'public' as $f$
  select a.q::int, count(*), round(100.0 * avg(case when a.correct then 1 else 0 end))::int
  from quiz_answers a where a.quiz = p_quiz group by a.q order by a.q;
$f$;

create or replace function public.style_vote(p_secret text, p_style text)
returns void language plpgsql security definer set search_path to 'public' as $f$
declare v_id text := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
begin
  if char_length(coalesce(p_secret, '')) < 24 then raise exception 'bad key'; end if;
  if p_style not in ('s','d','w','p') then raise exception 'bad style'; end if;
  insert into style_votes (voter, style) values (v_id, p_style)
    on conflict (voter) do update set style = excluded.style, updated_at = now();
end; $f$;

create or replace function public.style_stats()
returns table (style text, n bigint) language sql stable security definer set search_path to 'public' as $f$
  select v.style, count(*) from style_votes v group by v.style;
$f$;

revoke all on function public.quiz_answer(text, text, int, boolean), public.quiz_stats(text),
  public.style_vote(text, text), public.style_stats() from public;
grant execute on function public.quiz_answer(text, text, int, boolean), public.quiz_stats(text),
  public.style_vote(text, text), public.style_stats() to anon, authenticated;
commit;
