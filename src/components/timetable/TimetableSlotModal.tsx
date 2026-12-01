import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton, SecondaryButton } from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import {
  PeriodNumber,
  Subject,
  Weekday,
  WeeklyTimetableSlot,
} from '@/types/attendance';
import { PERIOD_NUMBERS, WEEKDAYS } from '@/utils/attendanceCalculations';

export interface TimetableSlotModalProps {
  visible: boolean;
  subjects: Subject[];
  initialWeekday: Weekday;
  initialPeriod: PeriodNumber;
  editingSlot: WeeklyTimetableSlot | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    weekday: Weekday;
    periodNumber: PeriodNumber;
    subjectId: string;
    classroom?: string;
  }) => { ok: boolean; error?: string };
}

export function TimetableSlotModal({
  visible,
  subjects,
  initialWeekday,
  initialPeriod,
  editingSlot,
  onClose,
  onSave,
}: TimetableSlotModalProps) {
  const { colors } = useTheme();
  const [weekday, setWeekday] = useState<Weekday>(initialWeekday);
  const [periodNumber, setPeriodNumber] = useState<PeriodNumber>(initialPeriod);
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? '');
  const [classroom, setClassroom] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      if (editingSlot) {
        setWeekday(editingSlot.weekday);
        setPeriodNumber(editingSlot.periodNumber);
        setSubjectId(editingSlot.subjectId);
        setClassroom(editingSlot.classroom ?? '');
      } else {
        setWeekday(initialWeekday);
        setPeriodNumber(initialPeriod);
        setSubjectId(subjects[0]?.id ?? '');
        setClassroom('');
      }
      setError(null);
    }
  }, [visible, editingSlot, initialWeekday, initialPeriod, subjects]);

  const handleSave = () => {
    if (!subjectId) {
      setError('Please select a subject.');
      return;
    }
    const result = onSave({
      id: editingSlot?.id,
      weekday,
      periodNumber,
      subjectId,
      classroom: classroom.trim() || undefined,
    });
    if (!result.ok) {
      setError(result.error ?? 'Could not save timetable period.');
      return;
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            {editingSlot ? 'Edit Timetable Period' : 'Add Timetable Period'}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.form}>
            {/* Weekday */}
            <Text style={[styles.label, { color: colors.textMuted }]}>Weekday</Text>
            <View style={styles.chipRow}>
              {WEEKDAYS.map((day) => (
                <Pressable
                  key={day}
                  onPress={() => setWeekday(day)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: weekday === day ? colors.primarySoft : colors.background,
                      borderColor: weekday === day ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: weekday === day ? colors.primary : colors.textMuted },
                    ]}
                  >
                    {day}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Period Number */}
            <Text style={[styles.label, { color: colors.textMuted }]}>Period (P1–P8)</Text>
            <View style={styles.chipRow}>
              {PERIOD_NUMBERS.map((num) => (
                <Pressable
                  key={num}
                  onPress={() => setPeriodNumber(num)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: periodNumber === num ? colors.primarySoft : colors.background,
                      borderColor: periodNumber === num ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: periodNumber === num ? colors.primary : colors.textMuted },
                    ]}
                  >
                    P{num}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Subject */}
            <Text style={[styles.label, { color: colors.textMuted }]}>Subject</Text>
            <View style={styles.subjectList}>
              {subjects.map((sub) => (
                <Pressable
                  key={sub.id}
                  onPress={() => setSubjectId(sub.id)}
                  style={[
                    styles.subjectItem,
                    {
                      backgroundColor: subjectId === sub.id ? colors.primarySoft : colors.background,
                      borderColor: subjectId === sub.id ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.subjectText,
                      { color: subjectId === sub.id ? colors.primary : colors.text },
                    ]}
                  >
                    {sub.code} — {sub.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Classroom */}
            <Text style={[styles.label, { color: colors.textMuted }]}>Classroom (Optional)</Text>
            <TextInput
              value={classroom}
              onChangeText={setClassroom}
              placeholder="e.g., Room B-204"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            />

            {error ? (
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <SecondaryButton title="Cancel" onPress={onClose} style={styles.footerBtn} />
            <PrimaryButton title="Save" onPress={handleSave} style={styles.footerBtn} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    maxHeight: '85%',
    gap: spacing.md,
  },
  title: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  form: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  label: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  chipText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  subjectList: {
    gap: spacing.xs,
  },
  subjectItem: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  subjectText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.size.sm,
  },
  errorText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerBtn: {
    flex: 1,
  },
});
