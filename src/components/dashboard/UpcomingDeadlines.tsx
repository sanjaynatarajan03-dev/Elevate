import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  EmptyState,
  SectionHeader,
  StatusBadge,
  StatusVariant,
  SubjectChip,
} from '@/components/ui';
import { spacing, typography, useTheme } from '@/theme';
import { DashboardDeadline, DeadlineUrgency } from '@/types/dashboard';

export interface UpcomingDeadlinesProps {
  deadlines: DashboardDeadline[];
  onViewAll: () => void;
}

const URGENCY_MAP: Record<DeadlineUrgency, { label: string; variant: StatusVariant }> = {
  urgent: { label: 'Due Soon', variant: 'error' },
  soon: { label: 'This Week', variant: 'warning' },
  normal: { label: 'Scheduled', variant: 'neutral' },
};

export function UpcomingDeadlines({ deadlines, onViewAll }: UpcomingDeadlinesProps) {
  const { colors } = useTheme();
  const visibleDeadlines = deadlines.slice(0, 3);

  return (
    <View style={styles.section}>
      <SectionHeader
        title="Upcoming Deadlines"
        actionLabel="View All"
        onActionPress={onViewAll}
      />

      {visibleDeadlines.length === 0 ? (
        <AppCard>
          <EmptyState
            iconName="checkmark-done-circle-outline"
            title="All caught up"
            description="You have no upcoming deadlines right now."
          />
        </AppCard>
      ) : (
        <View style={styles.list}>
          {visibleDeadlines.map((item) => {
            const urgency = URGENCY_MAP[item.urgency];
            return (
              <AppCard key={item.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <SubjectChip label={item.category} />
                  <StatusBadge label={urgency.label} variant={urgency.variant} />
                </View>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.dueDate, { color: colors.textMuted }]}>
                  {item.dueDate}
                </Text>
              </AppCard>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    gap: spacing.xs + 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
    marginTop: 2,
  },
  dueDate: {
    fontSize: typography.size.xs,
  },
});
