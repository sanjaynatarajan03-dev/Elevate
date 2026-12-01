export type CalendarEventCategory = 'Academic' | 'Personal' | 'Exam' | 'Other';

export interface ImportantEvent {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD (device local date)
  category: CalendarEventCategory;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarDayCell {
  dateKey: string | null; // null for leading/trailing empty cells
  dayNumber: number | null;
  isToday: boolean;
}
