import { supabase } from '@/lib/supabase';
import {
  AttendanceRecord,
  AttendanceStatus,
  PeriodNumber,
} from '@/types/attendance';
import { errResult, okResult, ServiceResult } from './serviceTypes';

export async function fetchAttendanceSettings(
  userId: string
): Promise<ServiceResult<number>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('attendance_settings')
    .select('target_percentage')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return errResult(error.message);
  return okResult(data?.target_percentage ?? 75);
}

export async function saveAttendanceTarget(
  userId: string,
  targetPercentage: number
): Promise<ServiceResult<number>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const clamped = Math.max(1, Math.min(100, Math.round(targetPercentage)));
  const { error } = await supabase.from('attendance_settings').upsert({
    user_id: userId,
    target_percentage: clamped,
    updated_at: new Date().toISOString(),
  });

  if (error) return errResult(error.message);
  return okResult(clamped);
}

export async function fetchAttendanceRecords(
  userId: string
): Promise<ServiceResult<AttendanceRecord[]>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('attendance_records')
    .select('id, class_date, subject_id, period_number, status, special_class_id')
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(
    (data ?? []).map((row) => ({
      id: row.id,
      date: row.class_date,
      slotId: `slot-${row.period_number}`,
      subjectId: row.subject_id ?? '',
      periodNumber: row.period_number as PeriodNumber,
      status: row.status as AttendanceStatus,
      specialClassId: row.special_class_id ?? undefined,
      isExtraClass: Boolean(row.special_class_id),
    }))
  );
}

export async function upsertAttendanceRecord(
  userId: string,
  params: {
    date: string;
    subjectId: string;
    periodNumber: PeriodNumber;
    status: AttendanceStatus;
    specialClassId?: string;
  }
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase.from('attendance_records').upsert(
    {
      user_id: userId,
      subject_id: params.subjectId || null,
      class_date: params.date,
      period_number: params.periodNumber,
      status: params.status,
      special_class_id: params.specialClassId ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,class_date,period_number' }
  );

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function upsertSubjectInitials(
  userId: string,
  subjectId: string,
  initialAttended: number,
  initialHeld: number
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase.from('attendance_subject_initials').upsert(
    {
      user_id: userId,
      subject_id: subjectId,
      initial_attended: initialAttended,
      initial_held: initialHeld,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,subject_id' }
  );

  if (error) return errResult(error.message);
  return okResult(true);
}
