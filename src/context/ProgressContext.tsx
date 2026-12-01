import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  createExerciseRecord,
  createHabitRecord,
  deleteExerciseRecord,
  deleteHabitRecord,
  fetchProgressBundle,
  toggleExerciseCompletedRecord,
  toggleHabitCompletionRecord,
  updateExerciseRecord,
  updateHabitRecord,
} from '@/services/progressService';
import {
  DailyProgressSummary,
  Habit,
  HabitCategory,
  HabitCompletion,
  HabitFrequency,
  HeatmapDay,
  WorkoutExercise,
} from '@/types/progress';
import {
  INITIAL_COMPLETIONS_MOCK,
  INITIAL_HABITS_MOCK,
  INITIAL_WORKOUTS_MOCK,
} from '@/data/progressMock';
import {
  build90DayHeatmap,
  calculateDailyCompletion,
  calculatePeriodCompletion,
  calculateStreaks,
  getOffsetDateKey,
} from '@/utils/progressUtils';

export interface HabitInput {
  name: string;
  description?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  isArchived?: boolean;
}

export interface ExerciseInput {
  name: string;
  sets: number;
  reps: number;
  notes?: string;
  date: string;
}

interface ProgressContextValue {
  habits: Habit[];
  completions: HabitCompletion[];
  exercises: WorkoutExercise[];
  todaySummary: DailyProgressSummary;
  weeklyPercentage: number;
  monthlyPercentage: number;
  currentStreak: number;
  longestStreak: number;
  heatmapDays: HeatmapDay[];
  addHabit: (input: HabitInput) => void;
  updateHabit: (id: string, input: HabitInput) => void;
  deleteHabit: (id: string) => void;
  toggleHabitCompletion: (habitId: string, dateKey: string) => void;
  addExercise: (input: ExerciseInput) => void;
  updateExercise: (id: string, input: ExerciseInput) => void;
  deleteExercise: (id: string) => void;
  toggleExerciseCompleted: (id: string) => void;
  replaceProgressData: (data: {
    habits: Habit[];
    completions: HabitCompletion[];
    exercises: WorkoutExercise[];
  }) => void;
  resetProgressData: () => void;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { user, isConfigured } = useAuth();
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS_MOCK);
  const [completions, setCompletions] = useState<HabitCompletion[]>(
    INITIAL_COMPLETIONS_MOCK
  );
  const [exercises, setExercises] = useState<WorkoutExercise[]>(INITIAL_WORKOUTS_MOCK);

  useEffect(() => {
    if (!isConfigured) return;
    if (!user) {
      setHabits([]);
      setCompletions([]);
      setExercises([]);
      return;
    }

    let cancelled = false;
    fetchProgressBundle(user.id).then((res) => {
      if (cancelled || !res.data) return;
      setHabits(res.data.habits);
      setCompletions(res.data.completions);
      setExercises(res.data.exercises);
    });

    return () => {
      cancelled = true;
    };
  }, [isConfigured, user]);

  const todayKey = getOffsetDateKey(0);

  const todaySummary = useMemo(
    () => calculateDailyCompletion(habits, completions, exercises, todayKey),
    [habits, completions, exercises, todayKey]
  );

  const weeklyPercentage = useMemo(
    () => calculatePeriodCompletion(habits, completions, exercises, 7),
    [habits, completions, exercises]
  );

  const monthlyPercentage = useMemo(
    () => calculatePeriodCompletion(habits, completions, exercises, 30),
    [habits, completions, exercises]
  );

  const { currentStreak, longestStreak } = useMemo(
    () => calculateStreaks(habits, completions, exercises, 90),
    [habits, completions, exercises]
  );

  const heatmapDays = useMemo(
    () => build90DayHeatmap(habits, completions, exercises),
    [habits, completions, exercises]
  );

  const addHabit = (input: HabitInput) => {
    if (isConfigured && user) {
      createHabitRecord(user.id, input).then((res) => {
        if (res.data) setHabits((prev) => [res.data!, ...prev]);
      });
      return;
    }
    const newHabit: Habit = {
      id: `hab-${Date.now()}`,
      name: input.name.trim(),
      description: input.description?.trim() || undefined,
      category: input.category,
      frequency: input.frequency,
      createdAt: todayKey,
      isArchived: input.isArchived ?? false,
    };
    setHabits((prev) => [newHabit, ...prev]);
  };

  const updateHabit = (id: string, input: HabitInput) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              name: input.name.trim(),
              description: input.description?.trim() || undefined,
              category: input.category,
              frequency: input.frequency,
              isArchived: input.isArchived ?? h.isArchived,
            }
          : h
      )
    );
    if (isConfigured && user) {
      updateHabitRecord(user.id, id, input);
    }
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setCompletions((prev) => prev.filter((c) => c.habitId !== id));
    if (isConfigured && user) {
      deleteHabitRecord(user.id, id);
    }
  };

  const toggleHabitCompletion = (habitId: string, dateKey: string) => {
    const exists = completions.some((c) => c.habitId === habitId && c.date === dateKey);
    setCompletions((prev) => {
      if (exists) {
        return prev.filter((c) => !(c.habitId === habitId && c.date === dateKey));
      }
      return [...prev, { id: `hc-${habitId}-${dateKey}-${Date.now()}`, habitId, date: dateKey }];
    });
    if (isConfigured && user) {
      toggleHabitCompletionRecord(user.id, habitId, dateKey, !exists);
    }
  };

  const addExercise = (input: ExerciseInput) => {
    if (isConfigured && user) {
      createExerciseRecord(user.id, input).then((res) => {
        if (res.data) setExercises((prev) => [res.data!, ...prev]);
      });
      return;
    }
    const newExercise: WorkoutExercise = {
      id: `wk-${Date.now()}`,
      name: input.name.trim(),
      sets: Math.max(1, input.sets),
      reps: Math.max(1, input.reps),
      notes: input.notes?.trim() || undefined,
      date: input.date,
      completed: false,
    };
    setExercises((prev) => [newExercise, ...prev]);
  };

  const updateExercise = (id: string, input: ExerciseInput) => {
    setExercises((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              name: input.name.trim(),
              sets: Math.max(1, input.sets),
              reps: Math.max(1, input.reps),
              notes: input.notes?.trim() || undefined,
              date: input.date,
            }
          : e
      )
    );
    if (isConfigured && user) {
      updateExerciseRecord(user.id, id, input);
    }
  };

  const deleteExercise = (id: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== id));
    if (isConfigured && user) {
      deleteExerciseRecord(user.id, id);
    }
  };

  const toggleExerciseCompleted = (id: string) => {
    const target = exercises.find((e) => e.id === id);
    const nextCompleted = !(target?.completed ?? false);
    setExercises((prev) =>
      prev.map((e) => (e.id === id ? { ...e, completed: nextCompleted } : e))
    );
    if (isConfigured && user) {
      toggleExerciseCompletedRecord(user.id, id, nextCompleted);
    }
  };

  const replaceProgressData: ProgressContextValue['replaceProgressData'] = (data) => {
    setHabits(data.habits);
    setCompletions(data.completions);
    setExercises(data.exercises);
  };

  const resetProgressData = () => {
    setHabits([]);
    setCompletions([]);
    setExercises([]);
  };

  return (
    <ProgressContext.Provider
      value={{
        habits,
        completions,
        exercises,
        todaySummary,
        weeklyPercentage,
        monthlyPercentage,
        currentStreak,
        longestStreak,
        heatmapDays,
        addHabit,
        updateHabit,
        deleteHabit,
        toggleHabitCompletion,
        addExercise,
        updateExercise,
        deleteExercise,
        toggleExerciseCompleted,
        replaceProgressData,
        resetProgressData,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
