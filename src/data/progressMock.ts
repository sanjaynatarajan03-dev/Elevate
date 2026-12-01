import { Habit, HabitCompletion, WorkoutExercise } from '@/types/progress';
import { getOffsetDateKey } from '@/utils/progressUtils';

export const INITIAL_HABITS_MOCK: Habit[] = [
  {
    id: 'hab-1',
    name: 'Deep Work (90 mins)',
    description: 'Focused study or coding without distractions.',
    category: 'Focus',
    frequency: 'Daily',
    createdAt: getOffsetDateKey(-30),
    isArchived: false,
  },
  {
    id: 'hab-2',
    name: 'Read 20 Pages',
    description: 'Technical or personal growth reading.',
    category: 'Learning',
    frequency: 'Daily',
    createdAt: getOffsetDateKey(-30),
    isArchived: false,
  },
  {
    id: 'hab-3',
    name: 'Hydration (3L)',
    description: 'Drink at least 3 liters of water.',
    category: 'Health',
    frequency: 'Daily',
    createdAt: getOffsetDateKey(-30),
    isArchived: false,
  },
];

export const INITIAL_COMPLETIONS_MOCK: HabitCompletion[] = [
  { id: 'hc-1', habitId: 'hab-1', date: getOffsetDateKey(0) },
  { id: 'hc-2', habitId: 'hab-2', date: getOffsetDateKey(0) },
  { id: 'hc-3', habitId: 'hab-1', date: getOffsetDateKey(-1) },
  { id: 'hc-4', habitId: 'hab-2', date: getOffsetDateKey(-1) },
  { id: 'hc-5', habitId: 'hab-3', date: getOffsetDateKey(-1) },
  { id: 'hc-6', habitId: 'hab-1', date: getOffsetDateKey(-2) },
  { id: 'hc-7', habitId: 'hab-3', date: getOffsetDateKey(-2) },
  { id: 'hc-8', habitId: 'hab-1', date: getOffsetDateKey(-3) },
  { id: 'hc-9', habitId: 'hab-2', date: getOffsetDateKey(-4) },
];

export const INITIAL_WORKOUTS_MOCK: WorkoutExercise[] = [
  {
    id: 'wk-1',
    name: 'Push-ups',
    sets: 3,
    reps: 15,
    notes: 'Controlled tempo',
    date: getOffsetDateKey(0),
    completed: true,
  },
  {
    id: 'wk-2',
    name: 'Barbell Squats',
    sets: 4,
    reps: 10,
    notes: 'Focus on depth',
    date: getOffsetDateKey(0),
    completed: false,
  },
  {
    id: 'wk-3',
    name: 'Plank Hold (sec)',
    sets: 3,
    reps: 60,
    date: getOffsetDateKey(-1),
    completed: true,
  },
];
