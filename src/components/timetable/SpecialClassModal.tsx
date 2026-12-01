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
import { SpecialClass, Subject } from '@/types/attendance';
import { formatDateKey } from '@/utils/attendanceCalculations';
import { isValidDateKey } from '@/utils/deadlineUtils';

export interface SpecialClassModalProps {
  visible: boolean;
  subjects: Subject[];
  periodCount: number;
  editingSpecialClass?: SpecialClass | null;
  onClose: () => void;
  onSave: (sc: Omit<SpecialClass, 'id'>, editingId?: string) => { ok: boolean; error?: string };
}

export function SpecialClassModal({
  visible,
  subjects,
  periodCount,
  editingSpecialClass,
  onClose,
  onSave,
}: SpecialClassModalProps) {
  const { colors } = useTheme();
  const [classDate, setClassDate] = useState(formatDateKey(new Date()));
  const [periodNumber, setPeriodNumber] = useState(1);
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? '');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:50');
  const [classroom, setClassroom] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      if (editingSpecialClass) {
        setClassDate(editingSpecialClass.classDate);
        setPeriodNumber(editingSpecialClass.periodNumber);
        setSubjectId(editingSpecialClass.subjectId ?? '');
        setStartTime(editingSpecialClass.startTime);
        setEndTime(editingSpecialClass.endTime);
        setClassroom(editingSpecialClass.classroom ?? '');
      } else {
        setClassDate(formatDateKey(new Date()));
        setPeriodNumber(1);
        setSubjectId(subjects[0]?.id ?? '');
        setStartTime('09:00');
        setEndTime('09:50');
        setClassroom('');
      }
      setError(null);
    }
  }, [visible, subjects, editingSpecialClass]);

  const handleSave = () => {
    if (!isValidDateKey(classDate.trim())) {
      setError('Enter a valid date in YYYY-MM-DD format.');
      return;
    }
    if (startTime >= endTime) {
      setError('End time must be after start time.');
      return;
    }
    const result = onSave(
      {
        classDate: classDate.trim(),
        periodNumber,
        subjectId: subjectId || null,
        startTime: startTime.trim(),
        endTime: endTime.trim(),
        classroom: classroom.trim() || undefined,
      },
      editingSpecialClass?.id
    );
    if (!result.ok) {
      setError(result.error ?? 'Could not add special class.');
      return;
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.heading, { color: colors.text }]}>
            {editingSpecialClass ? 'Edit Special Class' : 'Add Saturday / Special Class'}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.form}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Date (YYYY-MM-DD)</Text>
            <TextInput
              value={classDate}
              onChangeText={setClassDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>Period</Text>
            <View style={styles.chipRow}>
              {Array.from({ length: periodCount }, (_, i) => i + 1).map((num) => (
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

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Start (HH:MM)</Text>
                <TextInput
                  value={startTime}
                  onChangeText={setStartTime}
                  style={[
                    styles.input,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
              </View>
              <View style={styles.half}>
                <Text style={[styles.label, { color: colors.textMuted }]}>End (HH:MM)</Text>
                <TextInput
                  value={endTime}
                  onChangeText={setEndTime}
                  style={[
                    styles.input,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: colors.textMuted }]}>Classroom (Optional)</Text>
            <TextInput
              value={classroom}
              onChangeText={setClassroom}
              placeholder="e.g., Room B-204"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            {error ? (
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <SecondaryButton title="Cancel" onPress={onClose} style={styles.footerBtn} />
            <PrimaryButton title="Add" onPress={handleSave} style={styles.footerBtn} />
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
    maxHeight: '88%',
    gap: spacing.md,
  },
  heading: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  form: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  label: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    marginTop: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.size.sm,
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
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
  errorText: {
    fontSize: typography.size.xs,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerBtn: {
    flex: 1,
  },
});
