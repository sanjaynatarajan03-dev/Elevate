import { supabase } from '@/lib/supabase';
import { ExerciseInput, HabitInput } from '@/context/ProgressContext';
import {
  Habit,
  HabitCategory,
  HabitCompletion,
  HabitFrequency,
  WorkoutExercise,
} from '@/types/progress';
import { errResult, okResult, ServiceResult } from './serviceTypes';

export async function fetchProgressBundle(userId: string): Promise<
  ServiceResult<{
    habits: Habit[];
    completions: HabitCompletion[];
    exercises: WorkoutExercise[];
  }>
> {
  if (!supabase) return errResult('Supabase is not configured.');

  const [habitsRes, compRes, exRes] = await Promise.all([
    supabase
      .from('habits')
      .select('id, name, description, category, frequency, is_archived, created_at')
      .eq('user_id', userId),
    supabase
      .from('habit_completions')
      .select('id, habit_id, completion_date')
      .eq('user_id', userId),
    supabase
      .from('workout_exercises')
      .select('id, name, sets, reps, workout_date, notes, is_completed')
      .eq('user_id', userId),
  ]);

  if (habitsRes.error) return errResult(habitsRes.error.message);
  if (compRes.error) return errResult(compRes.error.message);
  if (exRes.error) return errResult(exRes.error.message);

  return okResult({
    habits: (habitsRes.data ?? []).map((h) => ({
      id: h.id,
      name: h.name,
      description: h.description ?? undefined,
      category: h.category as HabitCategory,
      frequency: h.frequency as HabitFrequency,
      isArchived: h.is_archived,
      createdAt: h.created_at.slice(0, 10),
    })),
    completions: (compRes.data ?? []).map((c) => ({
      id: c.id,
      habitId: c.habit_id,
      date: c.completion_date,
    })),
    exercises: (exRes.data ?? []).map((e) => ({
      id: e.id,
      name: e.name,
      sets: e.sets,
      reps: e.reps,
      date: e.workout_date,
      notes: e.notes ?? undefined,
      completed: e.is_completed,
    })),
  });
}

export async function createHabitRecord(
  userId: string,
  input: HabitInput
): Promise<ServiceResult<Habit>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('habits')
    .insert({
      user_id: userId,
      name: input.name.trim(),
      description: input.description?.trim() ?? null,
      category: input.category,
      frequency: input.frequency,
      is_archived: input.isArchived ?? false,
    })
    .select('id, name, description, category, frequency, is_archived, created_at')
    .single();

  if (error || !data) return errResult(error?.message ?? 'Failed to create habit.');
  return okResult({
    id: data.id,
    name: data.name,
    description: data.description ?? undefined,
    category: data.category as HabitCategory,
    frequency: data.frequency as HabitFrequency,
    isArchived: data.is_archived,
    createdAt: data.created_at.slice(0, 10),
  });
}

export async function toggleHabitCompletionRecord(
  userId: string,
  habitId: string,
  dateKey: string,
  shouldComplete: boolean
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');

  if (shouldComplete) {
    const { error } = await supabase
      .from('habit_completions')
      .upsert(
        { user_id: userId, habit_id: habitId, completion_date: dateKey },
        { onConflict: 'habit_id,completion_date' }
      );
    if (error) return errResult(error.message);
  } else {
    const { error } = await supabase
      .from('habit_completions')
      .delete()
      .eq('user_id', userId)
      .eq('habit_id', habitId)
      .eq('completion_date', dateKey);
    if (error) return errResult(error.message);
  }

  return okResult(true);
}

export async function createExerciseRecord(
  userId: string,
  input: ExerciseInput
): Promise<ServiceResult<WorkoutExercise>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('workout_exercises')
    .insert({
      user_id: userId,
      name: input.name.trim(),
      sets: input.sets,
      reps: input.reps,
      workout_date: input.date,
      notes: input.notes?.trim() ?? null,
      is_completed: false,
    })
    .select('id, name, sets, reps, workout_date, notes, is_completed')
    .single();

  if (error || !data) return errResult(error?.message ?? 'Failed to create exercise.');
  return okResult({
    id: data.id,
    name: data.name,
    sets: data.sets,
    reps: data.reps,
    date: data.workout_date,
    notes: data.notes ?? undefined,
    completed: data.is_completed,
  });
}

export async function updateHabitRecord(
  userId: string,
  habitId: string,
  input: HabitInput
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('habits')
    .update({
      name: input.name.trim(),
      description: input.description?.trim() ?? null,
      category: input.category,
      frequency: input.frequency,
      is_archived: input.isArchived ?? false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', habitId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function deleteHabitRecord(
  userId: string,
  habitId: string
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('habits')
    .delete()
    .eq('id', habitId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function updateExerciseRecord(
  userId: string,
  exerciseId: string,
  input: ExerciseInput
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('workout_exercises')
    .update({
      name: input.name.trim(),
      sets: input.sets,
      reps: input.reps,
      workout_date: input.date,
      notes: input.notes?.trim() ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', exerciseId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function deleteExerciseRecord(
  userId: string,
  exerciseId: string
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('workout_exercises')
    .delete()
    .eq('id', exerciseId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function toggleExerciseCompletedRecord(
  userId: string,
  exerciseId: string,
  isCompleted: boolean
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('workout_exercises')
    .update({
      is_completed: isCompleted,
      updated_at: new Date().toISOString(),
    })
    .eq('id', exerciseId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}
