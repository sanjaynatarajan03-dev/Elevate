import { supabase } from '@/lib/supabase';
import { DeadlineInput } from '@/context/DeadlinesContext';
import {
  DeadlineCategory,
  DeadlineItem,
  DeadlinePriority,
  DeadlineStatus,
} from '@/types/deadlines';
import { errResult, okResult, ServiceResult } from './serviceTypes';

export async function fetchDeadlines(
  userId: string
): Promise<ServiceResult<DeadlineItem[]>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('deadlines')
    .select('id, title, description, category, priority, status, due_date, created_at')
    .eq('user_id', userId)
    .order('due_date', { ascending: true });

  if (error) return errResult(error.message);
  return okResult(
    (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description ?? undefined,
      category: row.category as DeadlineCategory,
      priority: row.priority as DeadlinePriority,
      status: row.status as DeadlineStatus,
      dueDate: row.due_date,
      createdAt: row.created_at,
    }))
  );
}

export async function createDeadlineRecord(
  userId: string,
  input: DeadlineInput
): Promise<ServiceResult<DeadlineItem>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('deadlines')
    .insert({
      user_id: userId,
      title: input.title.trim(),
      description: input.description?.trim() ?? null,
      category: input.category,
      priority: input.priority,
      status: input.status,
      due_date: input.dueDate,
      source: 'manual',
    })
    .select('id, title, description, category, priority, status, due_date, created_at')
    .single();

  if (error || !data) return errResult(error?.message ?? 'Failed to create deadline.');
  return okResult({
    id: data.id,
    title: data.title,
    description: data.description ?? undefined,
    category: data.category as DeadlineCategory,
    priority: data.priority as DeadlinePriority,
    status: data.status as DeadlineStatus,
    dueDate: data.due_date,
    createdAt: data.created_at,
  });
}

export async function updateDeadlineRecord(
  userId: string,
  id: string,
  input: Partial<DeadlineInput>
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.title !== undefined) payload.title = input.title.trim();
  if (input.description !== undefined) payload.description = input.description.trim() || null;
  if (input.category !== undefined) payload.category = input.category;
  if (input.priority !== undefined) payload.priority = input.priority;
  if (input.status !== undefined) payload.status = input.status;
  if (input.dueDate !== undefined) payload.due_date = input.dueDate;

  const { error } = await supabase
    .from('deadlines')
    .update(payload)
    .eq('id', id)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function deleteDeadlineRecord(
  userId: string,
  id: string
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('deadlines')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}
