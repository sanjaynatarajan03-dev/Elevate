-- Elevate — Phase 9: Moodle iCal Integration
-- Private table for encrypted Moodle calendar subscription URLs.
-- RLS is enabled with NO client-readable policies; accessed only via Edge Functions.

create table if not exists public.moodle_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  encrypted_feed_url text not null,
  encryption_iv text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_synced_at timestamptz
);

create index if not exists idx_moodle_connections_user_id
  on public.moodle_connections(user_id);

alter table public.moodle_connections enable row level security;
