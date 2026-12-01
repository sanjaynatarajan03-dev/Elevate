export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
export type SourceWeekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface SaturdayDecision {
  id: string;
  saturdayDate: string; // YYYY-MM-DD
  isWorkingDay: boolean;
  sourceWeekday?: SourceWeekday;
  confirmedAt: string;
}

export type PeriodNumber = number; // 1..12

export type AttendanceStatus = 'present' | 'absent' | 'cancelled';

export interface PeriodTiming {
  periodNumber: number;
  startTime: string; // HH:MM (24h)
  endTime: string;   // HH:MM (24h)
}

export interface BreakTiming {
  id: string;
  label: string;
  startTime: string; // HH:MM (24h)
  endTime: string;   // HH:MM (24h)
}

export interface TimetableConfig {
  periodCount: number; // 1..12
  periodTimings: PeriodTiming[];
  breaks: BreakTiming[];
  saturdayEnabled: boolean;
}

export interface SpecialClass {
  id: string;
  classDate: string; // YYYY-MM-DD
  periodNumber: number;
  subjectId: string | null;
  startTime: string;
  endTime: string;
  classroom?: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  initialAttended: number;
  initialConducted: number;
}

export interface WeeklyTimetableSlot {
  id: string;
  weekday: Weekday;
  periodNumber: PeriodNumber;
  subjectId: string;
  classroom?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  slotId: string;
  subjectId: string;
  periodNumber: PeriodNumber;
  status: AttendanceStatus;
  isExtraClass?: boolean;
  specialClassId?: string;
}

export interface SubjectAttendanceStats {
  subject: Subject;
  attended: number;
  conducted: number;
  absent: number;
  percentage: number | null; // null when conducted === 0
  isAboveTarget: boolean;
  safeBunks: number;
  classesNeeded: number;
}

export interface OverallAttendanceStats {
  attended: number;
  conducted: number;
  absent: number;
  percentage: number | null;
  isAboveTarget: boolean;
  safeBunks: number;
  classesNeeded: number;
}
