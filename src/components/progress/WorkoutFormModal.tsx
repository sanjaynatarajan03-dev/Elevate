import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton, SecondaryButton } from '@/components/ui';
import { ExerciseInput } from '@/context/ProgressContext';
import { radius, spacing, typography, useTheme } from '@/theme';
import { WorkoutExercise } from '@/types/progress';
import { getOffsetDateKey } from '@/utils/progressUtils';

export interface WorkoutFormModalProps {
  visible: boolean;
  editingExercise: WorkoutExercise | null;
  onClose: () => void;
  onSubmit: (input: ExerciseInput, editingId?: string) => void;
}

export function WorkoutFormModal({
  visible,
  editingExercise,
  onClose,
  onSubmit,
}: WorkoutFormModalProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('12');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getOffsetDateKey(0));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      if (editingExercise) {
        setName(editingExercise.name);
        setSets(String(editingExercise.sets));
        setReps(String(editingExercise.reps));
        setNotes(editingExercise.notes ?? '');
        setDate(editingExercise.date);
      } else {
        setName('');
        setSets('3');
        setReps('12');
        setNotes('');
        setDate(getOffsetDateKey(0));
      }
      setError(null);
    }
  }, [visible, editingExercise]);

  const handleSave = () => {
    if (!name.trim()) {
      setError('Exercise name is required.');
      return;
    }
    const parsedSets = parseInt(sets, 10);
    const parsedReps = parseInt(reps, 10);
    if (!parsedSets || parsedSets <= 0 || !parsedReps || parsedReps <= 0) {
      setError('Sets and reps must be positive numbers.');
      return;
    }

    onSubmit(
      {
        name: name.trim(),
        sets: parsedSets,
        reps: parsedReps,
        notes: notes.trim() || undefined,
        date: date.trim() || getOffsetDateKey(0),
      },
      editingExercise?.id
    );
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
            {editingExercise ? 'Edit Exercise' : 'Add Exercise'}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.form}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Exercise Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., Barbell Squats"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Sets *</Text>
                <TextInput
                  value={sets}
                  onChangeText={setSets}
                  keyboardType="number-pad"
                  style={[
                    styles.input,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
              </View>
              <View style={styles.half}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Reps *</Text>
                <TextInput
                  value={reps}
                  onChangeText={setReps}
                  keyboardType="number-pad"
                  style={[
                    styles.input,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: colors.textMuted }]}>Date (YYYY-MM-DD)</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>Notes</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Optional notes"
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
  heading: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  form: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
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
