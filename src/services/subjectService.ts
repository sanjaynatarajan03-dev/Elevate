import { supabase } from '@/lib/supabase';
import { Subject } from '@/types/attendance';
import { errResult, okResult, ServiceResult } from './serviceTypes';

export async function fetchSubjects(userId: string): Promise<ServiceResult<Subject[]>> {
  if (!supabase) return errResult('Supabase is not configured.');

  const { data: subjectRows, error: subErr } = await supabase
    .from('subjects')
    .select('id, subject_code, name')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (subErr) return errResult(subErr.message);

  const { data: initialRows, error: initErr } = await supabase
    .from('attendance_subject_initials')
    .select('subject_id, initial_attended, initial_held')
    .eq('user_id', userId);

  if (initErr) return errResult(initErr.message);

  const initialsMap = new Map(
    (initialRows ?? []).map((r) => [r.subject_id, r])
  );

  const mapped: Subject[] = (subjectRows ?? []).map((row) => {
    const init = initialsMap.get(row.id);
    return {
      id: row.id,
      code: row.subject_code,
      name: row.name,
      initialAttended: init?.initial_attended ?? 0,
      initialConducted: init?.initial_held ?? 0,
    };
  });

  return okResult(mapped);
}

export async function createSubject(
  userId: string,
  input: { code: string; name: string }
): Promise<ServiceResult<Subject>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('subjects')
    .insert({
      user_id: userId,
      subject_code: input.code.trim().toUpperCase(),
      name: input.name.trim(),
    })
    .select('id, subject_code, name')
    .single();

  if (error || !data) return errResult(error?.message ?? 'Failed to create subject.');
  return okResult({
    id: data.id,
    code: data.subject_code,
    name: data.name,
    initialAttended: 0,
    initialConducted: 0,
  });
}

export async function updateSubjectRecord(
  userId: string,
  subjectId: string,
  input: { code: string; name: string }
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('subjects')
    .update({
      subject_code: input.code.trim().toUpperCase(),
      name: input.name.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', subjectId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function deleteSubjectRecord(
  userId: string,
  subjectId: string
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('subjects')
    .delete()
    .eq('id', subjectId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}
