import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppCard, StatusBadge, StatusVariant, SubjectChip } from '@/components/ui';
import { spacing, typography, useTheme } from '@/theme';
import { DeadlineItem, DeadlinePriority } from '@/types/deadlines';
import { formatDeadlineDateLabel, getTodayDateKey } from '@/utils/deadlineUtils';

export interface DeadlineCardProps {
  deadline: DeadlineItem;
  onToggleComplete: (id: string) => void;
  onEdit: (deadline: DeadlineItem) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_VARIANT: Record<DeadlinePriority, StatusVariant> = {
  High: 'error',
  Medium: 'warning',
  Low: 'neutral',
};

export function DeadlineCard({
  deadline,
  onToggleComplete,
  onEdit,
  onDelete,
}: DeadlineCardProps) {
  const { colors } = useTheme();
  const isCompleted = deadline.status === 'Completed';
  const todayKey = getTodayDateKey();
  const isOverdue = !isCompleted && deadline.dueDate < todayKey;
  const isDueToday = !isCompleted && deadline.dueDate === todayKey;

  const confirmDelete = () => {
    Alert.alert(
      'Delete Deadline',
      `Are you sure you want to delete "${deadline.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(deadline.id) },
      ]
    );
  };

  return (
    <AppCard style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.leftBadges}>
          <SubjectChip label={deadline.category} />
          <StatusBadge
            label={deadline.priority}
            variant={PRIORITY_VARIANT[deadline.priority]}
          />
          {deadline.source === 'moodle' ? (
            <StatusBadge label="Moodle" variant="primary" />
          ) : null}
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => onEdit(deadline)} hitSlop={8} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={18} color={colors.primary} />
          </Pressable>
          <Pressable onPress={confirmDelete} hitSlop={8} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={18} color={colors.error} />
          </Pressable>
        </View>
      </View>

      <View style={styles.bodyRow}>
        <Pressable
          onPress={() => onToggleComplete(deadline.id)}
          hitSlop={8}
          style={styles.checkBtn}
        >
          <Ionicons
            name={isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
            size={24}
            color={isCompleted ? colors.success : colors.textMuted}
          />
        </Pressable>

        <View style={styles.textCol}>
          <Text
            style={[
              styles.title,
              { color: isCompleted ? colors.textMuted : colors.text },
              isCompleted && styles.completedTitle,
            ]}
          >
            {deadline.title}
          </Text>
          {deadline.description ? (
            <Text style={[styles.description, { color: colors.textMuted }]} numberOfLines={2}>
              {deadline.description}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.footerRow}>
        <Text
          style={[
            styles.dueText,
            {
              color: isOverdue
                ? colors.error
                : isDueToday
                ? colors.warning
                : colors.textMuted,
            },
          ]}
        >
          Due: {formatDeadlineDateLabel(deadline.dueDate)}
        </Text>

        <StatusBadge
          label={deadline.status}
          variant={
            isCompleted
              ? 'success'
              : deadline.status === 'In Progress'
              ? 'primary'
              : 'neutral'
          }
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBtn: {
    padding: 4,
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  checkBtn: {
    marginTop: 2,
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
  },
  description: {
    fontSize: typography.size.xs,
    lineHeight: typography.size.xs * typography.lineHeight.normal,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  dueText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
});
