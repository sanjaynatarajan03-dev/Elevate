import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton, SecondaryButton } from '@/components/ui';
import { HabitInput } from '@/context/ProgressContext';
import { radius, spacing, typography, useTheme } from '@/theme';
import { Habit, HabitCategory, HabitFrequency } from '@/types/progress';

export interface HabitFormModalProps {
  visible: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSubmit: (input: HabitInput, editingId?: string) => void;
}

const CATEGORIES: HabitCategory[] = ['Focus', 'Health', 'Learning', 'Mindset'];
const FREQUENCIES: HabitFrequency[] = ['Daily', 'Weekdays', 'Weekends'];

export function HabitFormModal({
  visible,
  editingHabit,
  onClose,
  onSubmit,
}: HabitFormModalProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Focus');
  const [frequency, setFrequency] = useState<HabitFrequency>('Daily');
  const [isArchived, setIsArchived] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      if (editingHabit) {
        setName(editingHabit.name);
        setDescription(editingHabit.description ?? '');
        setCategory(editingHabit.category);
        setFrequency(editingHabit.frequency);
        setIsArchived(editingHabit.isArchived);
      } else {
        setName('');
        setDescription('');
        setCategory('Focus');
        setFrequency('Daily');
        setIsArchived(false);
      }
      setError(null);
    }
  }, [visible, editingHabit]);

  const handleSave = () => {
    if (!name.trim()) {
      setError('Habit name is required.');
      return;
    }
    onSubmit(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        frequency,
        isArchived,
      },
      editingHabit?.id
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
            {editingHabit ? 'Edit Habit' : 'New Habit'}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.form}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Habit Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., Deep Work (90 mins)"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Optional description"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>Category</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: category === cat ? colors.primarySoft : colors.background,
                      borderColor: category === cat ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: category === cat ? colors.primary : colors.textMuted },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textMuted }]}>Frequency</Text>
            <View style={styles.chipRow}>
              {FREQUENCIES.map((freq) => (
                <Pressable
                  key={freq}
                  onPress={() => setFrequency(freq)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: frequency === freq ? colors.primarySoft : colors.background,
                      borderColor: frequency === freq ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: frequency === freq ? colors.primary : colors.textMuted },
                    ]}
                  >
                    {freq}
                  </Text>
                </Pressable>
              ))}
            </View>

            {editingHabit ? (
              <View style={styles.switchRow}>
                <Text style={[styles.label, { color: colors.text }]}>Archive Habit</Text>
                <Switch
                  value={isArchived}
                  onValueChange={setIsArchived}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              </View>
            ) : null}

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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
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
