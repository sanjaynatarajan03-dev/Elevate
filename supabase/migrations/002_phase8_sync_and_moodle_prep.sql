-- Elevate — Phase 8 Incremental Migration
-- Adds Moodle-ready deadline metadata and migration tracking without modifying 001_initial_schema.sql

alter table public.deadlines
  add column if not exists source text not null default 'manual' check (source in ('manual', 'moodle')),
  add column if not exists external_id text;

create unique index if not exists idx_deadlines_user_external_id
  on public.deadlines(user_id, external_id)
  where external_id is not null;

create table if not exists public.user_migrations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  source_version int not null default 1,
  migrated_at timestamptz not null default now()
);

alter table public.user_migrations enable row level security;

create policy "user_migrations_own"
  on public.user_migrations
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
