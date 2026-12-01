import {
  AttendanceRecord,
  BreakTiming,
  OverallAttendanceStats,
  PeriodNumber,
  PeriodTiming,
  Subject,
  SubjectAttendanceStats,
  TimetableConfig,
  Weekday,
} from '@/types/attendance';

export const PERIOD_TIME_RANGES: Record<number, string> = {
  1: '09:00 AM - 09:55 AM',
  2: '10:00 AM - 10:55 AM',
  3: '11:10 AM - 12:05 PM',
  4: '12:10 PM - 01:05 PM',
  5: '02:00 PM - 02:55 PM',
  6: '03:00 PM - 03:55 PM',
  7: '04:00 PM - 04:55 PM',
  8: '05:00 PM - 05:55 PM',
};

export const WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const ALL_WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const PERIOD_NUMBERS: PeriodNumber[] = [1, 2, 3, 4, 5, 6, 7, 8];

export function generateDefaultPeriodTimings(count: number): PeriodTiming[] {
  const timings: PeriodTiming[] = [];
  for (let i = 1; i <= count; i++) {
    const startHour = 8 + i;
    const endHour = startHour;
    timings.push({
      periodNumber: i,
      startTime: `${String(startHour).padStart(2, '0')}:00`,
      endTime: `${String(endHour).padStart(2, '0')}:50`,
    });
  }
  return timings;
}

export const DEFAULT_TIMETABLE_CONFIG: TimetableConfig = {
  periodCount: 8,
  periodTimings: generateDefaultPeriodTimings(8),
  breaks: [
    { id: 'brk-1', label: 'Lunch Break', startTime: '12:50', endTime: '13:40' },
  ],
  saturdayEnabled: false,
};

export function getPeriodNumbersForConfig(periodCount: number): number[] {
  const clamped = Math.max(1, Math.min(12, periodCount));
  return Array.from({ length: clamped }, (_, i) => i + 1);
}

export function getPeriodTimeRange(
  periodNumber: number,
  config?: TimetableConfig
): string {
  const found = config?.periodTimings.find((p) => p.periodNumber === periodNumber);
  if (found) return `${found.startTime} - ${found.endTime}`;
  return PERIOD_TIME_RANGES[periodNumber] ?? `Period ${periodNumber}`;
}

export function validateTimetableConfig(config: TimetableConfig): string | null {
  if (config.periodCount < 1 || config.periodCount > 12) {
    return 'Period count must be between 1 and 12.';
  }
  const timeRegex = /^\d{2}:\d{2}$/;
  const intervals: { label: string; start: string; end: string }[] = [];

  for (const p of config.periodTimings.slice(0, config.periodCount)) {
    if (!timeRegex.test(p.startTime) || !timeRegex.test(p.endTime)) {
      return `Period P${p.periodNumber} must use HH:MM format.`;
    }
    if (p.startTime >= p.endTime) {
      return `Period P${p.periodNumber} end time must be after start time.`;
    }
    intervals.push({ label: `P${p.periodNumber}`, start: p.startTime, end: p.endTime });
  }

  for (const b of config.breaks) {
    if (!b.label.trim()) return 'Break label is required.';
    if (!timeRegex.test(b.startTime) || !timeRegex.test(b.endTime)) {
      return `Break "${b.label}" must use HH:MM format.`;
    }
    if (b.startTime >= b.endTime) {
      return `Break "${b.label}" end time must be after start time.`;
    }
    intervals.push({ label: b.label, start: b.startTime, end: b.endTime });
  }

  const sorted = [...intervals].sort((a, b) => a.start.localeCompare(b.start));
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].start < sorted[i - 1].end) {
      return `"${sorted[i].label}" overlaps with "${sorted[i - 1].label}".`;
    }
  }
  return null;
}

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getWeekdayFromDate(date: Date): Weekday | null {
  const day = date.getDay(); // 0=Sun, 1=Mon ... 6=Sat
  const map: Record<number, Weekday> = {
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
    6: 'Sat',
  };
  return map[day] ?? null;
}

export function computeSafeBunks(
  attended: number,
  conducted: number,
  targetPercentage: number
): number {
  if (conducted === 0 || targetPercentage <= 0) return 0;
  const targetRatio = targetPercentage / 100;
  const currentRatio = attended / conducted;
  if (currentRatio < targetRatio) return 0;
  // attended / (conducted + x) >= targetRatio => x <= (attended / targetRatio) - conducted
  return Math.max(0, Math.floor(attended / targetRatio - conducted));
}

export function computeClassesNeeded(
  attended: number,
  conducted: number,
  targetPercentage: number
): number {
  if (targetPercentage >= 100) return 0;
  const targetRatio = targetPercentage / 100;
  if (conducted === 0) return 0;
  if (attended / conducted >= targetRatio) return 0;
  // (attended + x) / (conducted + x) >= targetRatio
  // x >= (targetRatio * conducted - attended) / (1 - targetRatio)
  const numerator = targetRatio * conducted - attended;
  const denominator = 1 - targetRatio;
  return Math.max(0, Math.ceil(numerator / denominator));
}

export function calculateSubjectAttendance(
  subject: Subject,
  records: AttendanceRecord[],
  targetPercentage = 75
): SubjectAttendanceStats {
  const subjectRecords = records.filter((r) => r.subjectId === subject.id);

  let sessionAttended = 0;
  let sessionAbsent = 0;

  for (const record of subjectRecords) {
    if (record.status === 'present') {
      sessionAttended += 1;
    } else if (record.status === 'absent') {
      sessionAbsent += 1;
    }
    // 'cancelled' is excluded from both attended and conducted
  }

  const attended = subject.initialAttended + sessionAttended;
  const conducted = subject.initialConducted + sessionAttended + sessionAbsent;
  const absent = conducted - attended;

  const percentage = conducted > 0 ? Math.round((attended / conducted) * 1000) / 10 : null;
  const isAboveTarget = percentage !== null ? percentage >= targetPercentage : true;

  return {
    subject,
    attended,
    conducted,
    absent,
    percentage,
    isAboveTarget,
    safeBunks: computeSafeBunks(attended, conducted, targetPercentage),
    classesNeeded: computeClassesNeeded(attended, conducted, targetPercentage),
  };
}

export function calculateOverallAttendance(
  subjects: Subject[],
  records: AttendanceRecord[],
  targetPercentage = 75
): OverallAttendanceStats {
  let attended = 0;
  let conducted = 0;

  for (const subject of subjects) {
    const stats = calculateSubjectAttendance(subject, records, targetPercentage);
    attended += stats.attended;
    conducted += stats.conducted;
  }

  const absent = conducted - attended;
  const percentage = conducted > 0 ? Math.round((attended / conducted) * 1000) / 10 : null;
  const isAboveTarget = percentage !== null ? percentage >= targetPercentage : true;

  return {
    attended,
    conducted,
    absent,
    percentage,
    isAboveTarget,
    safeBunks: computeSafeBunks(attended, conducted, targetPercentage),
    classesNeeded: computeClassesNeeded(attended, conducted, targetPercentage),
  };
}
