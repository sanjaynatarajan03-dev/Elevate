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
import { DeadlineInput } from '@/context/DeadlinesContext';
import { radius, spacing, typography, useTheme } from '@/theme';
import {
  DeadlineCategory,
  DeadlineItem,
  DeadlinePriority,
  DeadlineStatus,
} from '@/types/deadlines';
import { formatDateKey } from '@/utils/attendanceCalculations';
import { getTodayDateKey, isValidDateKey } from '@/utils/deadlineUtils';

export interface DeadlineFormModalProps {
  visible: boolean;
  editingDeadline: DeadlineItem | null;
  onClose: () => void;
  onSubmit: (input: DeadlineInput, editingId?: string) => void;
}

const CATEGORIES: DeadlineCategory[] = ['College', 'Personal', 'Other'];
const PRIORITIES: DeadlinePriority[] = ['Low', 'Medium', 'High'];
const STATUSES: DeadlineStatus[] = ['Pending', 'In Progress', 'Completed'];

function getOffsetDateKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDateKey(d);
}

export function DeadlineFormModal({
  visible,
  editingDeadline,
  onClose,
  onSubmit,
}: DeadlineFormModalProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DeadlineCategory>('College');
  const [dueDate, setDueDate] = useState(getTodayDateKey());
  const [priority, setPriority] = useState<DeadlinePriority>('Medium');
  const [status, setStatus] = useState<DeadlineStatus>('Pending');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      if (editingDeadline) {
        setTitle(editingDeadline.title);
        setDescription(editingDeadline.description ?? '');
        setCategory(editingDeadline.category);
        setDueDate(editingDeadline.dueDate);
        setPriority(editingDeadline.priority);
        setStatus(editingDeadline.status);
      } else {
        setTitle('');
        setDescription('');
        setCategory('College');
        setDueDate(getTodayDateKey());
        setPriority('Medium');
        setStatus('Pending');
      }
      setError(null);
      setSubmitting(false);
    }
  }, [visible, editingDeadline]);

  const handleSave = () => {
    if (submitting) return;

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!isValidDateKey(dueDate.trim())) {
      setError('Please enter a valid due date in YYYY-MM-DD format.');
      return;
    }

    setSubmitting(true);
    onSubmit(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        dueDate: dueDate.trim(),
        priority,
        status,
      },
      editingDeadline?.id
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
            {editingDeadline ? 'Edit Deadline' : 'Add Deadline'}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.form}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Title *</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., OS Lab Report"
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

            <Text style={[styles.label, { color: colors.textMuted }]}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Optional notes or submission details"
              placeholderTextColor={colors.textMuted}
              multiline
              style={[
                styles.input,
                styles.textArea,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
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
                      backgroundColor:
                        category === cat ? colors.primarySoft : colors.background,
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

            <Text style={[styles.label, { color: colors.textMuted }]}>
              Due Date * (YYYY-MM-DD)
            </Text>
            <View style={styles.chipRow}>
              {[
                { label: 'Today', value: getOffsetDateKey(0) },
                { label: 'Tomorrow', value: getOffsetDateKey(1) },
                { label: '+3 Days', value: getOffsetDateKey(3) },
                { label: '+1 Week', value: getOffsetDateKey(7) },
              ].map((preset) => (
                <Pressable
                  key={preset.label}
                  onPress={() => setDueDate(preset.value)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        dueDate === preset.value ? colors.primarySoft : colors.background,
                      borderColor:
                        dueDate === preset.value ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color:
                          dueDate === preset.value ? colors.primary : colors.textMuted,
                      },
                    ]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="YYYY-MM-DD"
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

            <Text style={[styles.label, { color: colors.textMuted }]}>Priority</Text>
            <View style={styles.chipRow}>
              {PRIORITIES.map((p) => (
                <Pressable
                  key={p}
                  onPress={() => setPriority(p)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        priority === p ? colors.primarySoft : colors.background,
                      borderColor: priority === p ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: priority === p ? colors.primary : colors.textMuted },
                    ]}
                  >
                    {p}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textMuted }]}>Status</Text>
            <View style={styles.chipRow}>
              {STATUSES.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setStatus(s)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        status === s ? colors.primarySoft : colors.background,
                      borderColor: status === s ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: status === s ? colors.primary : colors.textMuted },
                    ]}
                  >
                    {s}
                  </Text>
                </Pressable>
              ))}
            </View>

            {error ? (
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <SecondaryButton title="Cancel" onPress={onClose} style={styles.footerBtn} />
            <PrimaryButton
              title={editingDeadline ? 'Update' : 'Add'}
              onPress={handleSave}
              disabled={submitting}
              style={styles.footerBtn}
            />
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
  textArea: {
    minHeight: 68,
    textAlignVertical: 'top',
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
