import {
  DailyProgressSummary,
  Habit,
  HabitCompletion,
  HeatmapDay,
  WorkoutExercise,
} from '@/types/progress';
import { formatDateKey } from '@/utils/attendanceCalculations';

export function getOffsetDateKey(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return formatDateKey(date);
}

export function calculateDailyCompletion(
  habits: Habit[],
  completions: HabitCompletion[],
  exercises: WorkoutExercise[],
  dateKey: string
): DailyProgressSummary {
  const activeHabits = habits.filter((h) => !h.isArchived && h.createdAt <= dateKey);
  const dayCompletions = completions.filter(
    (c) => c.date === dateKey && activeHabits.some((h) => h.id === c.habitId)
  );
  const dayExercises = exercises.filter((e) => e.date === dateKey);
  const completedExercises = dayExercises.filter((e) => e.completed);

  const total = activeHabits.length + dayExercises.length;
  const completed = dayCompletions.length + completedExercises.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { completed, total, percentage };
}

export function calculatePeriodCompletion(
  habits: Habit[],
  completions: HabitCompletion[],
  exercises: WorkoutExercise[],
  days: number
): number {
  let totalCompleted = 0;
  let totalItems = 0;

  for (let i = 0; i < days; i++) {
    const dateKey = getOffsetDateKey(-i);
    const summary = calculateDailyCompletion(habits, completions, exercises, dateKey);
    totalCompleted += summary.completed;
    totalItems += summary.total;
  }

  return totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0;
}

export function calculateStreaks(
  habits: Habit[],
  completions: HabitCompletion[],
  exercises: WorkoutExercise[],
  lookbackDays = 90
): { currentStreak: number; longestStreak: number } {
  let currentStreak = 0;
  let longestStreak = 0;
  let running = 0;
  let currentBroken = false;

  for (let i = 0; i < lookbackDays; i++) {
    const dateKey = getOffsetDateKey(-i);
    const summary = calculateDailyCompletion(habits, completions, exercises, dateKey);
    const isActiveDay = summary.total > 0 && summary.completed > 0;

    if (isActiveDay) {
      running += 1;
      if (!currentBroken) {
        currentStreak = running;
      }
      if (running > longestStreak) {
        longestStreak = running;
      }
    } else {
      // Allow today (i === 0) to still be in progress without breaking yesterday's streak
      if (i > 0) {
        currentBroken = true;
        running = 0;
      }
    }
  }

  return { currentStreak, longestStreak };
}

export function build90DayHeatmap(
  habits: Habit[],
  completions: HabitCompletion[],
  exercises: WorkoutExercise[]
): HeatmapDay[] {
  const days: HeatmapDay[] = [];

  for (let i = 89; i >= 0; i--) {
    const dateKey = getOffsetDateKey(-i);
    const summary = calculateDailyCompletion(habits, completions, exercises, dateKey);
    const score = summary.total > 0 ? summary.completed / summary.total : 0;

    let intensity: 0 | 1 | 2 | 3 | 4 = 0;
    if (score > 0 && score < 0.35) intensity = 1;
    else if (score >= 0.35 && score < 0.65) intensity = 2;
    else if (score >= 0.65 && score < 1) intensity = 3;
    else if (score >= 1) intensity = 4;

    days.push({
      date: dateKey,
      completedCount: summary.completed,
      totalCount: summary.total,
      score,
      intensity,
    });
  }

  return days;
}
