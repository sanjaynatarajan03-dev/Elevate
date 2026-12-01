-- Elevate — Migration 005: Configurable Timetable & Saturday Special Classes

-- 1. Replace auto-named inline CHECK constraints from 001_initial_schema.sql
alter table public.timetable_periods
  drop constraint if exists timetable_periods_weekday_check,
  drop constraint if exists timetable_periods_period_number_check,
  add constraint timetable_periods_weekday_check check (weekday in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat')),
  add constraint timetable_periods_period_number_check check (period_number between 1 and 12);

alter table public.attendance_records
  drop constraint if exists attendance_records_period_number_check,
  add constraint attendance_records_period_number_check check (period_number between 1 and 12);

-- 2. User-configurable timetable settings
create table if not exists public.timetable_configs (
  user_id uuid primary key references auth.users(id) on delete cascade,
  period_count int not null default 8 check (period_count between 1 and 12),
  period_timings jsonb not null default '[]'::jsonb,
  breaks jsonb not null default '[]'::jsonb,
  saturday_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.timetable_configs enable row level security;

create policy "timetable_configs_own"
  on public.timetable_configs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. One-time Saturday / extra special classes
create table if not exists public.special_classes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  class_date date not null,
  period_number int not null check (period_number between 1 and 12),
  start_time time not null,
  end_time time not null check (end_time > start_time),
  classroom text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, class_date, period_number),
  unique (id, user_id, class_date, period_number)
);

create index if not exists idx_special_classes_user_date
  on public.special_classes(user_id, class_date);

alter table public.special_classes enable row level security;

create policy "special_classes_select_own"
  on public.special_classes for select
  using (auth.uid() = user_id);

create policy "special_classes_delete_own"
  on public.special_classes for delete
  using (auth.uid() = user_id);

create policy "special_classes_insert_own"
  on public.special_classes for insert
  with check (
    auth.uid() = user_id
    and (
      special_classes.subject_id is null
      or exists (
        select 1 from public.subjects s
        where s.id = special_classes.subject_id and s.user_id = auth.uid()
      )
    )
  );

create policy "special_classes_update_own"
  on public.special_classes for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      special_classes.subject_id is null
      or exists (
        select 1 from public.subjects s
        where s.id = special_classes.subject_id and s.user_id = auth.uid()
      )
    )
  );

-- 4. Composite FK (ON DELETE SET NULL (special_class_id), ON UPDATE NO ACTION)
alter table public.attendance_records
  add column if not exists special_class_id uuid,
  add constraint fk_attendance_special_class_composite
    foreign key (special_class_id, user_id, class_date, period_number)
    references public.special_classes(id, user_id, class_date, period_number)
    on delete set null (special_class_id)
    on update no action;

-- 5. Deferred trigger on attendance_records: subject_id must match special_classes.subject_id
-- 5. Deferred trigger on attendance_records: re-query current rows at COMMIT time
create or replace function public.check_attendance_special_class_subject()
returns trigger
language plpgsql
as $$
declare
  v_att_subject_id uuid;
  v_special_class_id uuid;
  v_special_subject_id uuid;
begin
  if new.special_class_id is not null then
    select sc.subject_id into v_special_subject_id
    from public.special_classes sc
    where sc.id = new.special_class_id;
  select ar.subject_id, ar.special_class_id
    into v_att_subject_id, v_special_class_id
  from public.attendance_records ar
  where ar.id = new.id;

    if new.subject_id is distinct from v_special_subject_id then
      raise exception 'Attendance subject_id must match linked special_classes.subject_id';
    end if;
  if not found or v_special_class_id is null then
    return null;
  end if;

  select sc.subject_id into v_special_subject_id
  from public.special_classes sc
  where sc.id = v_special_class_id;

  if not found then
    return null;
  end if;

  if v_att_subject_id is distinct from v_special_subject_id then
    raise exception 'Attendance subject_id must match linked special_classes.subject_id';
  end if;

  return null;
end;
$$;

drop trigger if exists trg_check_attendance_special_class_subject on public.attendance_records;

create constraint trigger trg_check_attendance_special_class_subject
  after insert or update on public.attendance_records
  deferrable initially deferred
  for each row
  execute function public.check_attendance_special_class_subject();

-- 6. Deferred trigger on special_classes: subject_id change must match all linked attendance_records
-- 6. Deferred trigger on special_classes: re-query current row at COMMIT time
create or replace function public.check_special_class_attendance_subject()
returns trigger
language plpgsql
as $$
declare
  v_special_subject_id uuid;
begin
  select sc.subject_id into v_special_subject_id
  from public.special_classes sc
  where sc.id = new.id;

  if not found then
    return null;
  end if;

  if exists (
    select 1 from public.attendance_records ar
    where ar.special_class_id = new.id
      and ar.subject_id is distinct from new.subject_id
      and ar.subject_id is distinct from v_special_subject_id
  ) then
    raise exception 'Cannot change special_classes.subject_id while linked attendance_records have a different subject_id';
  end if;

  return null;
end;
$$;

drop trigger if exists trg_check_special_class_attendance_subject on public.special_classes;

create constraint trigger trg_check_special_class_attendance_subject
  after insert or update on public.special_classes
  deferrable initially deferred
  for each row
  execute function public.check_special_class_attendance_subject();
