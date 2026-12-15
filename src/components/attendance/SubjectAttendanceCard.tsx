import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppCard, ProgressBar, StatusBadge, SubjectChip } from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import { SubjectAttendanceStats } from '@/types/attendance';

export interface SubjectAttendanceCardProps {
  stats: SubjectAttendanceStats;
  targetPercentage: number;
}

export function SubjectAttendanceCard({
  stats,
  targetPercentage,
}: SubjectAttendanceCardProps) {
  const { colors } = useTheme();

  const { subject, attended, conducted, percentage, isAboveTarget, safeBunks, classesNeeded } =
    stats;

  const ratio = percentage !== null ? percentage / 100 : 0;
  const badgeLabel =
    percentage === null
      ? 'No Classes'
      : `${percentage}% • ${isAboveTarget ? 'Above Target' : 'Below Target'}`;
  const badgeVariant =
    percentage === null ? 'neutral' : isAboveTarget ? 'success' : 'error';



  return (
    <AppCard style={styles.card}>
      <View style={styles.topRow}>
        <SubjectChip label={subject.code} selected />
        <StatusBadge label={badgeLabel} variant={badgeVariant} />
      </View>

      <Text style={[styles.name, { color: colors.text }]}>{subject.name}</Text>

      <ProgressBar
        progress={ratio}
        color={
          percentage === null
            ? colors.border
            : isAboveTarget
            ? colors.success
            : colors.error
        }
      />

      <View style={styles.metaRow}>
        <Text style={[styles.metaText, { color: colors.textMuted }]}>
          {attended} / {conducted} conducted
        </Text>
        <Text
          style={[
            styles.metaText,
            { color: isAboveTarget ? colors.success : colors.error },
          ]}
        >
          {percentage === null
            ? `Target ${targetPercentage}%`
            : isAboveTarget
            ? `Safe bunks: ${safeBunks}`
            : `Need ${classesNeeded} more`}
        </Text>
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
  name: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  editLink: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
    marginTop: 2,
  },
  initialBox: {
    marginTop: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
  initialTitle: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  inputGroup: {
    flex: 1,
    gap: 4,
  },
  inputLabel: {
    fontSize: typography.size.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    fontSize: typography.size.sm,
  },
  saveBtn: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  saveBtnText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
});
