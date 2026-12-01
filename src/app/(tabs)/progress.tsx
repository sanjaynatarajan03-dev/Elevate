import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppCard,
  EmptyState,
  ProgressRing,
  ScreenContainer,
  SectionHeader,
  StatusBadge,
  SubjectChip,
} from '@/components/ui';
import { ConsistencyHeatmap } from '@/components/progress/ConsistencyHeatmap';
import { HabitFormModal } from '@/components/progress/HabitFormModal';
import { WorkoutFormModal } from '@/components/progress/WorkoutFormModal';
import { ExerciseInput, HabitInput, useProgress } from '@/context/ProgressContext';
import { spacing, typography, useTheme } from '@/theme';
import { Habit, WorkoutExercise } from '@/types/progress';
import { getOffsetDateKey } from '@/utils/progressUtils';

export default function ProgressScreen() {
  const { colors } = useTheme();
  const {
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
  } = useProgress();

  const [habitModalVisible, setHabitModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [workoutModalVisible, setWorkoutModalVisible] = useState(false);
  const [editingExercise, setEditingExercise] = useState<WorkoutExercise | null>(null);

  const todayKey = getOffsetDateKey(0);
  const activeHabits = habits.filter((h) => !h.isArchived);
  const todayExercises = exercises.filter((e) => e.date === todayKey);

  const confirmDeleteHabit = (habit: Habit) => {
    Alert.alert('Delete Habit', `Delete "${habit.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(habit.id) },
    ]);
  };

  const confirmDeleteExercise = (exercise: WorkoutExercise) => {
    Alert.alert('Delete Exercise', `Delete "${exercise.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteExercise(exercise.id) },
    ]);
  };

  const handleHabitSubmit = (input: HabitInput, editingId?: string) => {
    if (editingId) updateHabit(editingId, input);
    else addHabit(input);
  };

  const handleWorkoutSubmit = (input: ExerciseInput, editingId?: string) => {
    if (editingId) updateExercise(editingId, input);
    else addExercise(input);
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>1% Better</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Daily habits, fitness & consistency
        </Text>
      </View>

      {/* Today's Progress Summary */}
      <AppCard>
        <View style={styles.summaryRow}>
          <View style={styles.summaryText}>
            <Text style={[styles.cardLabel, { color: colors.textMuted }]}>
              TODAY'S PROGRESS
            </Text>
            <Text style={[styles.summaryHeadline, { color: colors.text }]}>
              {todaySummary.completed} / {todaySummary.total} completed
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Weekly: {weeklyPercentage}% • Monthly: {monthlyPercentage}%
            </Text>
          </View>
          <ProgressRing
            progress={todaySummary.percentage / 100}
            size={68}
            strokeWidth={6}
            label={`${todaySummary.percentage}%`}
            color={colors.secondary}
          />
        </View>
      </AppCard>

      {/* Streaks */}
      <View style={styles.statsRow}>
        <AppCard style={styles.statCard}>
          <Text style={[styles.statValue, { color: colors.text }]}>{currentStreak}d</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Current Streak</Text>
        </AppCard>
        <AppCard style={styles.statCard}>
          <Text style={[styles.statValue, { color: colors.text }]}>{longestStreak}d</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Longest Streak</Text>
        </AppCard>
      </View>

      {/* 90-Day Consistency Heatmap */}
      <ConsistencyHeatmap days={heatmapDays} />

      {/* Daily Habit Checklist */}
      <SectionHeader
        title="Daily Habits"
        actionLabel="+ Add Habit"
        onActionPress={() => {
          setEditingHabit(null);
          setHabitModalVisible(true);
        }}
      />

      {activeHabits.length === 0 ? (
        <AppCard>
          <EmptyState
            iconName="sparkles-outline"
            title="No active habits"
            description="Tap + Add Habit to start building your daily routine."
          />
        </AppCard>
      ) : (
        activeHabits.map((habit) => {
          const isDone = completions.some(
            (c) => c.habitId === habit.id && c.date === todayKey
          );
          return (
            <AppCard key={habit.id} style={styles.itemCard}>
              <View style={styles.itemRow}>
                <Pressable
                  onPress={() => toggleHabitCompletion(habit.id, todayKey)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={isDone ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={isDone ? colors.success : colors.textMuted}
                  />
                </Pressable>

                <View style={styles.itemInfo}>
                  <Text
                    style={[
                      styles.itemTitle,
                      { color: isDone ? colors.textMuted : colors.text },
                      isDone && styles.strike,
                    ]}
                  >
                    {habit.name}
                  </Text>
                  <View style={styles.badgeRow}>
                    <SubjectChip label={habit.category} />
                    <StatusBadge
                      label={isDone ? 'Completed' : 'Pending'}
                      variant={isDone ? 'success' : 'neutral'}
                    />
                  </View>
                </View>

                <View style={styles.itemActions}>
                  <Pressable
                    onPress={() => {
                      setEditingHabit(habit);
                      setHabitModalVisible(true);
                    }}
                    hitSlop={8}
                  >
                    <Ionicons name="create-outline" size={18} color={colors.primary} />
                  </Pressable>
                  <Pressable onPress={() => confirmDeleteHabit(habit)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </Pressable>
                </View>
              </View>
            </AppCard>
          );
        })
      )}

      {/* Daily Workout Checklist */}
      <SectionHeader
        title="Today's Workout"
        actionLabel="+ Add Exercise"
        onActionPress={() => {
          setEditingExercise(null);
          setWorkoutModalVisible(true);
        }}
      />

      {todayExercises.length === 0 ? (
        <AppCard>
          <EmptyState
            iconName="barbell-outline"
            title="No exercises for today"
            description="Tap + Add Exercise to log your workout."
          />
        </AppCard>
      ) : (
        todayExercises.map((ex) => (
          <AppCard key={ex.id} style={styles.itemCard}>
            <View style={styles.itemRow}>
              <Pressable onPress={() => toggleExerciseCompleted(ex.id)} hitSlop={8}>
                <Ionicons
                  name={ex.completed ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={ex.completed ? colors.success : colors.textMuted}
                />
              </Pressable>

              <View style={styles.itemInfo}>
                <Text
                  style={[
                    styles.itemTitle,
                    { color: ex.completed ? colors.textMuted : colors.text },
                    ex.completed && styles.strike,
                  ]}
                >
                  {ex.name}
                </Text>
                <Text style={[styles.itemMeta, { color: colors.textMuted }]}>
                  {ex.sets} sets × {ex.reps} reps{ex.notes ? ` • ${ex.notes}` : ''}
                </Text>
              </View>

              <View style={styles.itemActions}>
                <Pressable
                  onPress={() => {
                    setEditingExercise(ex);
                    setWorkoutModalVisible(true);
                  }}
                  hitSlop={8}
                >
                  <Ionicons name="create-outline" size={18} color={colors.primary} />
                </Pressable>
                <Pressable onPress={() => confirmDeleteExercise(ex)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                </Pressable>
              </View>
            </View>
          </AppCard>
        ))
      )}

      <HabitFormModal
        visible={habitModalVisible}
        editingHabit={editingHabit}
        onClose={() => setHabitModalVisible(false)}
        onSubmit={handleHabitSubmit}
      />

      <WorkoutFormModal
        visible={workoutModalVisible}
        editingExercise={editingExercise}
        onClose={() => setWorkoutModalVisible(false)}
        onSubmit={handleWorkoutSubmit}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: typography.size.xxl,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    fontSize: typography.size.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  summaryText: {
    flex: 1,
    gap: spacing.xs,
  },
  cardLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    letterSpacing: 0.6,
  },
  summaryHeadline: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    gap: spacing.xs,
  },
  statValue: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  statLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  itemCard: {
    paddingVertical: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  itemInfo: {
    flex: 1,
    gap: 4,
  },
  itemTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  strike: {
    textDecorationLine: 'line-through',
  },
  itemMeta: {
    fontSize: typography.size.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
