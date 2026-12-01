import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppCard, ProgressBar, StatusBadge, SubjectChip } from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import { SubjectAttendanceStats } from '@/types/attendance';

export interface SubjectAttendanceCardProps {
  stats: SubjectAttendanceStats;
  targetPercentage: number;
  onUpdateInitial: (subjectId: string, attended: number, conducted: number) => void;
}

export function SubjectAttendanceCard({
  stats,
  targetPercentage,
  onUpdateInitial,
}: SubjectAttendanceCardProps) {
  const { colors } = useTheme();
  const [editingInitial, setEditingInitial] = useState(false);
  const [attendedInput, setAttendedInput] = useState(String(stats.subject.initialAttended));
  const [conductedInput, setConductedInput] = useState(String(stats.subject.initialConducted));

  const { subject, attended, conducted, percentage, isAboveTarget, safeBunks, classesNeeded } =
    stats;

  const ratio = percentage !== null ? percentage / 100 : 0;
  const badgeLabel =
    percentage === null
      ? 'No Classes'
      : `${percentage}% • ${isAboveTarget ? 'Above Target' : 'Below Target'}`;
  const badgeVariant =
    percentage === null ? 'neutral' : isAboveTarget ? 'success' : 'error';

  const handleSaveInitial = () => {
    const parsedAttended = Math.max(0, parseInt(attendedInput, 10) || 0);
    const parsedConducted = Math.max(parsedAttended, parseInt(conductedInput, 10) || 0);
    onUpdateInitial(subject.id, parsedAttended, parsedConducted);
    setEditingInitial(false);
  };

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

      <Pressable
        onPress={() => {
          setAttendedInput(String(subject.initialAttended));
          setConductedInput(String(subject.initialConducted));
          setEditingInitial((prev) => !prev);
        }}
        hitSlop={6}
      >
        <Text style={[styles.editLink, { color: colors.primary }]}>
          {editingInitial
            ? 'Cancel'
            : `Initial baseline: ${subject.initialAttended}/${subject.initialConducted} (Edit)`}
        </Text>
      </Pressable>

      {editingInitial ? (
        <View style={[styles.initialBox, { borderColor: colors.border, backgroundColor: colors.background }]}>
          <Text style={[styles.initialTitle, { color: colors.text }]}>
            Mid-Semester Baseline
          </Text>
          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Attended</Text>
              <TextInput
                value={attendedInput}
                onChangeText={setAttendedInput}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface },
                ]}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.textMuted }]}>Conducted</Text>
              <TextInput
                value={conductedInput}
                onChangeText={setConductedInput}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface },
                ]}
              />
            </View>
            <Pressable
              onPress={handleSaveInitial}
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.saveBtnText, { color: colors.textInverse }]}>Save</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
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
