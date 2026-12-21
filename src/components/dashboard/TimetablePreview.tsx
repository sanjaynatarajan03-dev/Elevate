import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AppCard,
  EmptyState,
  SectionHeader,
  StatusBadge,
  StatusVariant,
} from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import { PeriodStatus, TimetablePeriod } from '@/types/dashboard';

export interface TimetablePreviewProps {
  periods: TimetablePeriod[];
  onViewTimetable: () => void;
}

const STATUS_MAP: Record<PeriodStatus, { label: string; variant: StatusVariant }> = {
  present: { label: 'Present', variant: 'success' },
  absent: { label: 'Absent', variant: 'error' },
  cancelled: { label: 'Cancelled', variant: 'warning' },
  not_marked: { label: 'Not Marked', variant: 'neutral' },
};

export function TimetablePreview({ periods, onViewTimetable }: TimetablePreviewProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <SectionHeader
        title="Today's Timetable"
        actionLabel="View Timetable"
        onActionPress={onViewTimetable}
      />

      {periods.length === 0 ? (
        <AppCard>
          <EmptyState
            iconName="calendar-clear-outline"
            title="No classes scheduled today"
            description="Enjoy your free day or use the time to catch up on upcoming deadlines."
          />
        </AppCard>
      ) : (
        <AppCard style={styles.listCard}>
          {periods.map((period, index) => {
            const statusInfo = STATUS_MAP[period.status];

            return (
              <React.Fragment key={period.id}>
                <View style={styles.periodRow}>
                  <View
                    style={[
                      styles.periodBadge,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.periodNumber, { color: colors.textMuted }]}>
                      P{period.periodNumber}
                    </Text>
                  </View>

                  <View style={styles.periodInfo}>
                    <Text style={[styles.subjectName, { color: colors.text }]} numberOfLines={1}>
                      {period.subjectName}
                    </Text>
                  </View>

                  <StatusBadge label={statusInfo.label} variant={statusInfo.variant} />
                </View>

                {index < periods.length - 1 ? (
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                ) : null}
              </React.Fragment>
            );
          })}
        </AppCard>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  listCard: {
    gap: spacing.md,
  },
  periodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  periodBadge: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodNumber: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
  },
  periodInfo: {
    flex: 1,
    gap: 2,
  },
  subjectName: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  metaText: {
    fontSize: typography.size.xs,
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
