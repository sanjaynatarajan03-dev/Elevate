-- Migration 006: Saturday working-day decisions
create table if not exists public.saturday_decisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  saturday_date date not null,
  is_working_day boolean not null,
  source_weekday text null check (source_weekday in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri')),
  confirmed_at timestamptz not null default now(),
  unique (user_id, saturday_date)
);

alter table public.saturday_decisions enable row level security;

create policy "Users can view their own saturday decisions"
  on public.saturday_decisions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own saturday decisions"
  on public.saturday_decisions for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own saturday decisions"
  on public.saturday_decisions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own saturday decisions"
  on public.saturday_decisions for delete
  using (auth.uid() = user_id);
