export type HabitCategory = 'Focus' | 'Health' | 'Learning' | 'Mindset';

export type HabitFrequency = 'Daily' | 'Weekdays' | 'Weekends';

export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  createdAt: string; // YYYY-MM-DD
  isArchived: boolean;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  notes?: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
}

export interface DailyProgressSummary {
  completed: number;
  total: number;
  percentage: number;
}

export interface HeatmapDay {
  date: string;
  completedCount: number;
  totalCount: number;
  score: number; // 0 to 1
  intensity: 0 | 1 | 2 | 3 | 4;
}
