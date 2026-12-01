import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppCard, ProgressRing, SectionHeader } from '@/components/ui';
import { spacing, typography, useTheme } from '@/theme';
import { TodayAttendanceSummary } from '@/types/dashboard';

export interface AttendanceOverviewCardProps {
  summary: TodayAttendanceSummary;
  onViewAttendance: () => void;
}

export function AttendanceOverviewCard({
  summary,
  onViewAttendance,
}: AttendanceOverviewCardProps) {
  const { colors } = useTheme();
  const hasClasses = summary.totalClasses > 0;
  const ratio = hasClasses ? summary.attendedClasses / summary.totalClasses : 0;

  return (
    <View style={styles.section}>
      <SectionHeader
        title="Today's Attendance"
        actionLabel="View Attendance"
        onActionPress={onViewAttendance}
      />

      <AppCard onPress={onViewAttendance}>
        <View style={styles.row}>
          <View style={styles.metrics}>
            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, { color: colors.text }]}>
                {summary.totalClasses}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Total</Text>
            </View>

            <View style={[styles.verticalDivider, { backgroundColor: colors.border }]} />

            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, { color: colors.success }]}>
                {summary.attendedClasses}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Attended</Text>
            </View>

            <View style={[styles.verticalDivider, { backgroundColor: colors.border }]} />

            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, { color: colors.text }]}>
                {summary.remainingClasses}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Remaining</Text>
            </View>
          </View>

          {hasClasses ? (
            <ProgressRing
              progress={ratio}
              size={60}
              strokeWidth={6}
              color={colors.primary}
            />
          ) : null}
        </View>
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  metrics: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricItem: {
    alignItems: 'center',
    gap: 2,
  },
  metricValue: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  metricLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  verticalDivider: {
    width: 1,
    height: 28,
  },
});
