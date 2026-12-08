-- Email list ("The week ahead"), approved by Boris on 8 Dec 2026.
-- Visitors can only ADD an email, through newsletter_subscribe(). Nobody can read the list with the public key:
-- the table has row level security on and no policies, and anon/authenticated have no table rights.
create table if not exists public.newsletter_signups (
  id bigint generated always as identity primary key,
  email text not null unique,
  source text,
  created_at timestamptz not null default now(),
  constraint newsletter_email_ok check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint newsletter_source_ok check (source is null or char_length(source) <= 40)
);
alter table public.newsletter_signups enable row level security;
revoke all on public.newsletter_signups from anon, authenticated;

create or replace function public.newsletter_subscribe(p_email text, p_source text default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  p_email := lower(trim(p_email));
  if p_email is null or char_length(p_email) > 254 or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return false; end if;
  insert into public.newsletter_signups (email, source) values (p_email, left(p_source, 40)) on conflict (email) do nothing;
  return true;
end $$;
revoke all on function public.newsletter_subscribe(text, text) from public;
grant execute on function public.newsletter_subscribe(text, text) to anon, authenticated;
