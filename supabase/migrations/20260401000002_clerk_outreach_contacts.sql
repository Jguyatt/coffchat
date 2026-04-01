-- Clerk + Supabase: store full contact pipeline JSON per Clerk user (no Supabase Auth required).
-- Run in Supabase SQL Editor after the initial schema if you use Clerk only.

create table if not exists public.clerk_outreach_contacts (
  clerk_user_id text primary key,
  contacts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

comment on table public.clerk_outreach_contacts is 'Full Contact[] JSON per Clerk user; synced from browser localStorage via /api/sync-contacts';

create index if not exists clerk_outreach_contacts_updated_idx
  on public.clerk_outreach_contacts (updated_at desc);

-- RLS: block direct client access; app uses service role on the server only.
alter table public.clerk_outreach_contacts enable row level security;

-- No policies for anon/authenticated — only service_role / dashboard SQL can read/write.

grant select, insert, update, delete on public.clerk_outreach_contacts to service_role;
