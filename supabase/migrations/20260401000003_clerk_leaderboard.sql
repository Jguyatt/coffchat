-- Multi-user leaderboard (Clerk user ids). Updated via Next.js API + service role.

create table if not exists public.clerk_leaderboard (
  clerk_user_id text primary key,
  display_name text not null default '',
  email text,
  image_url text,
  school text not null default '',
  chats_count integer not null default 0,
  sent_emails_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.clerk_leaderboard is 'Leaderboard row per Clerk user; stats pushed from client; school editable.';

create index if not exists clerk_leaderboard_chats_idx
  on public.clerk_leaderboard (chats_count desc, sent_emails_count desc);

alter table public.clerk_leaderboard enable row level security;

grant select, insert, update, delete on public.clerk_leaderboard to service_role;
