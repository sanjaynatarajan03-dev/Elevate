export type PeriodStatus = 'completed' | 'current' | 'upcoming';

export interface TimetablePeriod {
  id: string;
  periodNumber: number;
  subjectName: string;
  timeRange: string;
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
