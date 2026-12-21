export type PeriodStatus = 'present' | 'absent' | 'cancelled' | 'not_marked';

export interface TimetablePeriod {
  id: string;
  periodNumber: number;
  subjectName: string;
  classroom?: string;
  status: PeriodStatus;
}

export interface TodayAttendanceSummary {
  totalClasses: number;
  attendedClasses: number;
  remainingClasses: number;
}

export type DeadlineUrgency = 'urgent' | 'soon' | 'normal';

export interface DashboardDeadline {
  id: string;
  title: string;
  category: string;
  dueDate: string;
  urgency: DeadlineUrgency;
}

export interface DailyQuote {
  text: string;
  author?: string;
}
