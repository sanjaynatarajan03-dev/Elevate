import { StudentProfile } from '@/context/ProfileContext';
import {
  AttendanceRecord,
  Subject,
  WeeklyTimetableSlot,
} from '@/types/attendance';
import { DeadlineItem } from '@/types/deadlines';
import { Habit, HabitCompletion, WorkoutExercise } from '@/types/progress';

export const BACKUP_VERSION = 1;

export interface ElevateBackup {
  version: number;
  exportedAt: string;
  profile: StudentProfile;
  attendance: {
    targetPercentage: number;
    subjects: Subject[];
    timetableSlots: WeeklyTimetableSlot[];
    attendanceRecords: AttendanceRecord[];
  };
  deadlines: DeadlineItem[];
  progress: {
    habits: Habit[];
    completions: HabitCompletion[];
    exercises: WorkoutExercise[];
  };
}

export function createBackupPayload(params: {
  profile: StudentProfile;
  targetPercentage: number;
  subjects: Subject[];
  timetableSlots: WeeklyTimetableSlot[];
  attendanceRecords: AttendanceRecord[];
  deadlines: DeadlineItem[];
  habits: Habit[];
  completions: HabitCompletion[];
  exercises: WorkoutExercise[];
}): ElevateBackup {
  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    profile: params.profile,
    attendance: {
      targetPercentage: params.targetPercentage,
      subjects: params.subjects,
      timetableSlots: params.timetableSlots,
      attendanceRecords: params.attendanceRecords,
    },
    deadlines: params.deadlines,
    progress: {
      habits: params.habits,
      completions: params.completions,
      exercises: params.exercises,
    },
  };
}

export function validateBackupJson(raw: string): {
  ok: boolean;
  data?: ElevateBackup;
  error?: string;
} {
  try {
    const parsed = JSON.parse(raw) as Partial<ElevateBackup>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON structure.' };
    }
    if (parsed.version !== BACKUP_VERSION) {
      return {
        ok: false,
        error: `Unsupported backup version: ${String(parsed.version ?? 'unknown')}.`,
      };
    }
    if (
      !parsed.profile ||
      typeof parsed.profile.name !== 'string' ||
      !parsed.attendance ||
      !Array.isArray(parsed.attendance.subjects) ||
      !Array.isArray(parsed.attendance.timetableSlots) ||
      !Array.isArray(parsed.attendance.attendanceRecords) ||
      !Array.isArray(parsed.deadlines) ||
      !parsed.progress ||
      !Array.isArray(parsed.progress.habits) ||
      !Array.isArray(parsed.progress.completions) ||
      !Array.isArray(parsed.progress.exercises)
    ) {
      return { ok: false, error: 'Backup is missing required Elevate data sections.' };
    }

    return { ok: true, data: parsed as ElevateBackup };
  } catch {
    return { ok: false, error: 'Could not parse JSON. Please check the backup text.' };
  }
}
