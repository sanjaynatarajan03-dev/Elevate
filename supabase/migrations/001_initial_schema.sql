-- Elevate — Initial PostgreSQL Schema & Row Level Security
-- Phase 7: Supabase Backend & Authentication

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Student',
  college text not null default '',
  department text not null default '',
  academic_year text not null default '',
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Subjects
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  subject_code text not null,
  classroom text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_subjects_user_id on public.subjects(user_id);

-- 3. Timetable Periods
create table if not exists public.timetable_periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  weekday text not null check (weekday in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri')),
  period_number int not null check (period_number between 1 and 8),
  classroom text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, weekday, period_number)
);
create index if not exists idx_timetable_user_id on public.timetable_periods(user_id);

-- 4. Attendance Records (nullable subject_id preserves history if subject is deleted)
create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  class_date date not null,
  period_number int not null check (period_number between 1 and 8),
  status text not null check (status in ('present', 'absent', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, class_date, period_number)
);
create index if not exists idx_attendance_user_date on public.attendance_records(user_id, class_date);

-- 5. Mid-Semester Subject Initials
create table if not exists public.attendance_subject_initials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  initial_attended int not null default 0 check (initial_attended >= 0),
  initial_held int not null default 0 check (initial_held >= initial_attended),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, subject_id)
);

-- 6. Attendance Settings
create table if not exists public.attendance_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  target_percentage int not null default 75 check (target_percentage between 1 and 100),
  updated_at timestamptz not null default now()
);

-- 7. Deadlines
create table if not exists public.deadlines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null check (category in ('College', 'Personal', 'Other')),
  priority text not null check (priority in ('Low', 'Medium', 'High')),
  status text not null check (status in ('Pending', 'In Progress', 'Completed')),
  due_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_deadlines_user_due on public.deadlines(user_id, due_date);

-- 8. Habits
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  category text not null check (category in ('Focus', 'Health', 'Learning', 'Mindset')),
  frequency text not null check (frequency in ('Daily', 'Weekdays', 'Weekends')),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_habits_user_id on public.habits(user_id);

-- 9. Habit Completions
create table if not exists public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  completion_date date not null,
  created_at timestamptz not null default now(),
  unique (habit_id, completion_date)
);
create index if not exists idx_habit_completions_user_date on public.habit_completions(user_id, completion_date);

-- 10. Workout Exercises
create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sets int not null check (sets > 0),
  reps int not null check (reps > 0),
  workout_date date not null,
  notes text,
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_workouts_user_date on public.workout_exercises(user_id, workout_date);

-- 11. User Preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme_mode text not null default 'light' check (theme_mode in ('light', 'dark', 'system')),
  updated_at timestamptz not null default now()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.timetable_periods enable row level security;
alter table public.attendance_records enable row level security;
alter table public.attendance_subject_initials enable row level security;
alter table public.attendance_settings enable row level security;
alter table public.deadlines enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.user_preferences enable row level security;

-- Profiles policies
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Generic user_id ownership policies
create policy "subjects_own" on public.subjects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "timetable_own" on public.timetable_periods for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attendance_records_own" on public.attendance_records for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attendance_initials_own" on public.attendance_subject_initials for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attendance_settings_own" on public.attendance_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "deadlines_own" on public.deadlines for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habits_own" on public.habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habit_completions_own" on public.habit_completions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "workout_exercises_own" on public.workout_exercises for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_preferences_own" on public.user_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
