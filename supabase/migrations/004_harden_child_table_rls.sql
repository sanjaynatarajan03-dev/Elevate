-- Elevate — Migration 004: Harden Child Table RLS Policies
-- Replaces the four broad FOR ALL policies from 001_initial_schema.sql with
-- explicit SELECT, DELETE, INSERT, and UPDATE policies that enforce same-user
-- ownership of referenced parent records (subjects and habits).

-- 1. timetable_periods -> subjects
drop policy if exists "timetable_own" on public.timetable_periods;

create policy "timetable_select_own"
  on public.timetable_periods for select
  using (auth.uid() = user_id);

create policy "timetable_delete_own"
  on public.timetable_periods for delete
  using (auth.uid() = user_id);

create policy "timetable_insert_own"
  on public.timetable_periods for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.subjects s
      where s.id = timetable_periods.subject_id and s.user_id = auth.uid()
    )
  );

create policy "timetable_update_own"
  on public.timetable_periods for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.subjects s
      where s.id = timetable_periods.subject_id and s.user_id = auth.uid()
    )
  );

-- 2. attendance_records -> subjects (nullable subject_id preserved)
drop policy if exists "attendance_records_own" on public.attendance_records;

create policy "attendance_records_select_own"
  on public.attendance_records for select
  using (auth.uid() = user_id);

create policy "attendance_records_delete_own"
  on public.attendance_records for delete
  using (auth.uid() = user_id);

create policy "attendance_records_insert_own"
  on public.attendance_records for insert
  with check (
    auth.uid() = user_id
    and (
      attendance_records.subject_id is null
      or exists (
        select 1 from public.subjects s
        where s.id = attendance_records.subject_id and s.user_id = auth.uid()
      )
    )
  );

create policy "attendance_records_update_own"
  on public.attendance_records for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      attendance_records.subject_id is null
      or exists (
        select 1 from public.subjects s
        where s.id = attendance_records.subject_id and s.user_id = auth.uid()
      )
    )
  );

-- 3. attendance_subject_initials -> subjects
drop policy if exists "attendance_initials_own" on public.attendance_subject_initials;

create policy "attendance_initials_select_own"
  on public.attendance_subject_initials for select
  using (auth.uid() = user_id);

create policy "attendance_initials_delete_own"
  on public.attendance_subject_initials for delete
  using (auth.uid() = user_id);

create policy "attendance_initials_insert_own"
  on public.attendance_subject_initials for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.subjects s
      where s.id = attendance_subject_initials.subject_id and s.user_id = auth.uid()
    )
  );

create policy "attendance_initials_update_own"
  on public.attendance_subject_initials for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.subjects s
      where s.id = attendance_subject_initials.subject_id and s.user_id = auth.uid()
    )
  );

-- 4. habit_completions -> habits
drop policy if exists "habit_completions_own" on public.habit_completions;

create policy "habit_completions_select_own"
  on public.habit_completions for select
  using (auth.uid() = user_id);

create policy "habit_completions_delete_own"
  on public.habit_completions for delete
  using (auth.uid() = user_id);

create policy "habit_completions_insert_own"
  on public.habit_completions for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.habits h
      where h.id = habit_completions.habit_id and h.user_id = auth.uid()
    )
  );

create policy "habit_completions_update_own"
  on public.habit_completions for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.habits h
      where h.id = habit_completions.habit_id and h.user_id = auth.uid()
    )
  );
