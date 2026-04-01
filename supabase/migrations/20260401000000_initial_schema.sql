-- coffchat / PE Outreach — Supabase schema
-- Run in: Supabase Dashboard → SQL Editor → New query → Paste → Run
-- Mirrors localStorage: contacts, chat_logs, user_firms, weekly_goals, email_pattern_cache
-- Requires Supabase Auth: every row is scoped by auth.users (user_id = auth.uid()).

-- ---------------------------------------------------------------------------
-- Extensions (usually already enabled on Supabase)
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Optional app profile; created on signup.';

-- ---------------------------------------------------------------------------
-- Contacts (pipeline) — activities stored as JSONB (same shape as app)
-- ---------------------------------------------------------------------------
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  school text not null default '',
  firm text not null default '',
  title text not null default '',
  email text not null default '',
  email_verification_status text,
  email_verified boolean not null default false,
  linkedin_url text not null default '',
  notes text not null default '',
  status text not null default 'not_started'
    check (
      status in (
        'not_started',
        'emailed',
        'followed_up',
        'replied',
        'meeting_booked',
        'closed_dead'
      )
    ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_contact_at timestamptz,
  follow_up_due_date date,
  first_message_date date,
  follow_ups_sent integer not null default 0,
  activities jsonb not null default '[]'::jsonb
);

create index contacts_user_id_idx on public.contacts (user_id);
create index contacts_user_updated_idx on public.contacts (user_id, updated_at desc);

-- ---------------------------------------------------------------------------
-- Chat logs (coffee chats / calls)
-- ---------------------------------------------------------------------------
create table public.chat_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  contact_id uuid references public.contacts (id) on delete set null,
  happened_at timestamptz not null,
  notes text not null default '',
  follow_up_reminder_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index chat_logs_user_id_idx on public.chat_logs (user_id);
create index chat_logs_happened_idx on public.chat_logs (user_id, happened_at desc);

-- ---------------------------------------------------------------------------
-- User-added firm names (replaces JSON array in localStorage)
-- ---------------------------------------------------------------------------
create table public.user_firms (
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, name)
);

create index user_firms_user_sort_idx on public.user_firms (user_id, sort_order);

-- ---------------------------------------------------------------------------
-- Weekly goals (one row per user)
-- ---------------------------------------------------------------------------
create table public.weekly_goals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  emails_target integer not null default 5 check (emails_target >= 0),
  new_contacts_target integer not null default 3 check (new_contacts_target >= 0),
  follow_ups_target integer not null default 3 check (follow_ups_target >= 0),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Email pattern cache (learned templates per domain / firm)
-- ---------------------------------------------------------------------------
create table public.email_pattern_cache (
  user_id uuid primary key references auth.users (id) on delete cascade,
  patterns_by_domain jsonb not null default '{}'::jsonb,
  firm_to_domain jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger contacts_set_updated_at
  before update on public.contacts
  for each row
  execute function public.set_updated_at();

create trigger chat_logs_set_updated_at
  before update on public.chat_logs
  for each row
  execute function public.set_updated_at();

create trigger weekly_goals_set_updated_at
  before update on public.weekly_goals
  for each row
  execute function public.set_updated_at();

create trigger email_pattern_cache_set_updated_at
  before update on public.email_pattern_cache
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- On signup: profile + default goals + empty pattern cache
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;

  insert into public.weekly_goals (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.email_pattern_cache (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Trigger on auth.users (Supabase)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.chat_logs enable row level security;
alter table public.user_firms enable row level security;
alter table public.weekly_goals enable row level security;
alter table public.email_pattern_cache enable row level security;

-- Profiles: read/update/insert own row (insert is also covered if trigger is skipped)
create policy "profiles_own"
  on public.profiles for all
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Contacts
create policy "contacts_all_own"
  on public.contacts for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Chat logs
create policy "chat_logs_all_own"
  on public.chat_logs for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- User firms
create policy "user_firms_all_own"
  on public.user_firms for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Weekly goals
create policy "weekly_goals_all_own"
  on public.weekly_goals for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Email pattern cache
create policy "email_pattern_cache_all_own"
  on public.email_pattern_cache for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Grants (Supabase exposes authenticated / anon; RLS enforces isolation)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
