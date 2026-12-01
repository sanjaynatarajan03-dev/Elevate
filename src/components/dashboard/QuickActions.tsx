import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SectionHeader } from '@/components/ui';
import { elevation, radius, spacing, typography, useTheme } from '@/theme';

export interface QuickActionsProps {
  onMarkAttendance: () => void;
  onAddDeadline: () => void;
  onTrackHabit: () => void;
}

interface ActionItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

export function QuickActions({
  onMarkAttendance,
  onAddDeadline,
  onTrackHabit,
}: QuickActionsProps) {
  const { colors } = useTheme();

  const actions: ActionItem[] = [
    { label: 'Mark Attendance', icon: 'calendar-outline', onPress: onMarkAttendance },
    { label: 'Add Deadline', icon: 'add-circle-outline', onPress: onAddDeadline },
    { label: 'Track Habit', icon: 'trending-up-outline', onPress: onTrackHabit },
  ];

  return (
    <View style={styles.section}>
      <SectionHeader title="Quick Actions" />
      <View style={styles.row}>
        {actions.map((action) => (
          <Pressable
            key={action.label}
            onPress={action.onPress}
            style={({ pressed }) => [
              styles.actionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              elevation.sm,
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name={action.icon} size={20} color={colors.primary} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.text }]} numberOfLines={2}>
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    textAlign: 'center',
  },
});
