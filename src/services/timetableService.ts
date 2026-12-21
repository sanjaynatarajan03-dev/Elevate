import { supabase } from '@/lib/supabase';
import {
  BreakTiming,
  PeriodNumber,
  PeriodTiming,
  SaturdayDecision,
  SourceWeekday,
  SpecialClass,
  TimetableConfig,
  Weekday,
  WeeklyTimetableSlot,
} from '@/types/attendance';
import { DEFAULT_TIMETABLE_CONFIG } from '@/utils/attendanceCalculations';
import { errResult, okResult, ServiceResult } from './serviceTypes';

export async function fetchTimetable(
  userId: string
): Promise<ServiceResult<WeeklyTimetableSlot[]>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('timetable_periods')
    .select('id, weekday, period_number, subject_id, classroom')
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(
    (data ?? []).map((row) => ({
      id: row.id,
      weekday: row.weekday as Weekday,
      periodNumber: row.period_number as PeriodNumber,
      subjectId: row.subject_id,
      classroom: row.classroom ?? undefined,
    }))
  );
}

export async function createTimetablePeriod(
  userId: string,
  slot: Omit<WeeklyTimetableSlot, 'id'>
): Promise<ServiceResult<WeeklyTimetableSlot>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('timetable_periods')
    .insert({
      user_id: userId,
      subject_id: slot.subjectId,
      weekday: slot.weekday,
      period_number: slot.periodNumber,
      classroom: slot.classroom ?? null,
    })
    .select('id, weekday, period_number, subject_id, classroom')
    .single();

  if (error || !data) return errResult(error?.message ?? 'Failed to add period.');
  return okResult({
    id: data.id,
    weekday: data.weekday as Weekday,
    periodNumber: data.period_number as PeriodNumber,
    subjectId: data.subject_id,
    classroom: data.classroom ?? undefined,
  });
}

export async function updateTimetablePeriod(
  userId: string,
  slot: WeeklyTimetableSlot
): Promise<ServiceResult<WeeklyTimetableSlot>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('timetable_periods')
    .update({
      subject_id: slot.subjectId,
      weekday: slot.weekday,
      period_number: slot.periodNumber,
      classroom: slot.classroom ?? null,
    })
    .eq('id', slot.id)
    .eq('user_id', userId)
    .select('id, weekday, period_number, subject_id, classroom')
    .single();

  if (error || !data) return errResult(error?.message ?? 'Failed to update period.');
  return okResult({
    id: data.id,
    weekday: data.weekday as Weekday,
    periodNumber: data.period_number as PeriodNumber,
    subjectId: data.subject_id,
    classroom: data.classroom ?? undefined,
  });
}

export async function deleteTimetablePeriod(
  userId: string,
  slotId: string
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('timetable_periods')
    .delete()
    .eq('id', slotId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function clearTimetable(userId: string): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('timetable_periods')
    .delete()
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function fetchTimetableConfig(
  userId: string
): Promise<ServiceResult<TimetableConfig>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('timetable_configs')
    .select('period_count, period_timings, breaks, saturday_enabled')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return errResult(error.message);
  if (!data) return okResult(DEFAULT_TIMETABLE_CONFIG);

  return okResult({
    periodCount: data.period_count ?? DEFAULT_TIMETABLE_CONFIG.periodCount,
    periodTimings: Array.isArray(data.period_timings)
      ? (data.period_timings as PeriodTiming[])
      : DEFAULT_TIMETABLE_CONFIG.periodTimings,
    breaks: Array.isArray(data.breaks)
      ? (data.breaks as BreakTiming[])
      : DEFAULT_TIMETABLE_CONFIG.breaks,
    saturdayEnabled: Boolean(data.saturday_enabled),
  });
}

export async function upsertTimetableConfig(
  userId: string,
  config: TimetableConfig
): Promise<ServiceResult<TimetableConfig>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase.from('timetable_configs').upsert({
    user_id: userId,
    period_count: config.periodCount,
    period_timings: config.periodTimings,
    breaks: config.breaks,
    saturday_enabled: config.saturdayEnabled,
    updated_at: new Date().toISOString(),
  });

  if (error) return errResult(error.message);
  return okResult(config);
}

export async function fetchSpecialClasses(
  userId: string
): Promise<ServiceResult<SpecialClass[]>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('special_classes')
    .select('id, class_date, period_number, subject_id, start_time, end_time, classroom')
    .eq('user_id', userId)
    .order('class_date', { ascending: true });

  if (error) return errResult(error.message);
  return okResult(
    (data ?? []).map((row) => ({
      id: row.id,
      classDate: row.class_date,
      periodNumber: row.period_number,
      subjectId: row.subject_id ?? null,
      startTime: String(row.start_time).slice(0, 5),
      endTime: String(row.end_time).slice(0, 5),
      classroom: row.classroom ?? undefined,
    }))
  );
}

export async function createSpecialClassRecord(
  userId: string,
  sc: Omit<SpecialClass, 'id'>
): Promise<ServiceResult<SpecialClass>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('special_classes')
    .insert({
      user_id: userId,
      class_date: sc.classDate,
      period_number: sc.periodNumber,
      subject_id: sc.subjectId || null,
      start_time: sc.startTime,
      end_time: sc.endTime,
      classroom: sc.classroom ?? null,
    })
    .select('id, class_date, period_number, subject_id, start_time, end_time, classroom')
    .single();

  if (error || !data) {
    return errResult(error?.message ?? 'Failed to add special class.');
  }
  return okResult({
    id: data.id,
    classDate: data.class_date,
    periodNumber: data.period_number,
    subjectId: data.subject_id ?? null,
    startTime: String(data.start_time).slice(0, 5),
    endTime: String(data.end_time).slice(0, 5),
    classroom: data.classroom ?? undefined,
  });
}

export async function deleteSpecialClassRecord(
  userId: string,
  specialClassId: string
): Promise<ServiceResult<boolean>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase
    .from('special_classes')
    .delete()
    .eq('id', specialClassId)
    .eq('user_id', userId);

  if (error) return errResult(error.message);
  return okResult(true);
}

export async function updateSpecialClassRecord(
  userId: string,
  sc: SpecialClass
): Promise<ServiceResult<SpecialClass>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('special_classes')
    .update({
      class_date: sc.classDate,
      period_number: sc.periodNumber,
      subject_id: sc.subjectId || null,
      start_time: sc.startTime,
      end_time: sc.endTime,
      classroom: sc.classroom ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', sc.id)
    .eq('user_id', userId)
    .select('id, class_date, period_number, subject_id, start_time, end_time, classroom')
    .single();

  if (error || !data) {
    return errResult(error?.message ?? 'Failed to update special class.');
  }
  return okResult({
    id: data.id,
    classDate: data.class_date,
    periodNumber: data.period_number,
    subjectId: data.subject_id ?? null,
    startTime: String(data.start_time).slice(0, 5),
    endTime: String(data.end_time).slice(0, 5),
    classroom: data.classroom ?? undefined,
  });
}

export async function fetchSaturdayDecisions(
  userId: string
): Promise<ServiceResult<SaturdayDecision[]>> {
  if (!supabase) return okResult([]);
  const { data, error } = await supabase
    .from('saturday_decisions')
    .select('id, saturday_date, is_working_day, source_weekday, confirmed_at')
    .eq('user_id', userId);
  if (error) return errResult(error.message);
  return okResult(
    (data ?? []).map((row: any) => ({
      id: row.id,
      saturdayDate: row.saturday_date,
      isWorkingDay: Boolean(row.is_working_day),
      sourceWeekday: (row.source_weekday as SourceWeekday | null) ?? undefined,
      confirmedAt: row.confirmed_at,
    }))
  );
}

export async function upsertSaturdayDecision(
  userId: string,
  decision: {
    saturdayDate: string;
    isWorkingDay: boolean;
    sourceWeekday?: SourceWeekday;
  }
): Promise<ServiceResult<SaturdayDecision>> {
  if (!supabase) {
    return errResult('Supabase is not configured.');
  }
  const confirmedAt = new Date().toISOString();
  const { data, error } = await supabase
    .from('saturday_decisions')
    .upsert(
      {
        user_id: userId,
        saturday_date: decision.saturdayDate,
        is_working_day: decision.isWorkingDay,
        source_weekday: decision.isWorkingDay ? (decision.sourceWeekday ?? null) : null,
        confirmed_at: confirmedAt,
      },
      { onConflict: 'user_id,saturday_date' }
    )
    .select('id, saturday_date, is_working_day, source_weekday, confirmed_at')
    .single();
  if (error || !data) {
    return errResult(error?.message ?? 'Failed to save Saturday decision.');
  }
  return okResult({
    id: data.id,
    saturdayDate: data.saturday_date,
    isWorkingDay: Boolean(data.is_working_day),
    sourceWeekday: (data.source_weekday as SourceWeekday | null) ?? undefined,
    confirmedAt: data.confirmed_at,
  });
}
