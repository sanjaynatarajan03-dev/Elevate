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
import { Subject } from '@/types/attendance';

export type AdditionalClassStatus = 'present' | 'absent';

export interface SpecialClassModalProps {
  visible: boolean;
  subjects: Subject[];
  onClose: () => void;
  onSave: (
    subjectId: string,
    count: number,
    status: AdditionalClassStatus
  ) => Promise<{ ok: boolean; error?: string }>;
}

export function SpecialClassModal({
  visible,
  subjects,
  onClose,
  onSave,
}: SpecialClassModalProps) {
  const { colors } = useTheme();
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? '');
  const [countInput, setCountInput] = useState('1');
  const [status, setStatus] = useState<AdditionalClassStatus>('present');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setSubjectId(subjects[0]?.id ?? '');
      setCountInput('1');
      setStatus('present');
      setSubmitting(false);
      setError(null);
    }
  }, [visible, subjects]);

  const handleSave = async () => {
    if (submitting) return;
    if (!subjectId) {
      setError('Please select a subject.');
      return;
    }

    const trimmed = countInput.trim();
    if (!/^\d+$/.test(trimmed)) {
      setError('Enter a valid positive whole number.');
      return;
    }

    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setError('Number of additional classes must be at least 1.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const result = await onSave(subjectId, parsed, status);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Could not add additional classes.');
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
            Add Additional Class
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.form}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Select Subject</Text>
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

            <Text style={[styles.label, { color: colors.textMuted }]}>
              Number of Additional Classes
            </Text>
            <TextInput
              value={countInput}
              onChangeText={setCountInput}
              keyboardType="number-pad"
              placeholder="e.g. 1"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>
              Attendance Status
            </Text>
            <View
              style={[
                styles.segmentedControl,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              {(['present', 'absent'] as const).map((option) => {
                const selected = status === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setStatus(option)}
                    disabled={submitting}
                    style={[
                      styles.segmentBtn,
                      selected && {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        { color: selected ? colors.primary : colors.textMuted },
                      ]}
                    >
                      {option === 'present' ? 'Present' : 'Absent'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {error ? (
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            ) : null}
          </ScrollView>

          <View style={styles.actions}>
            <SecondaryButton
              title="Cancel"
              onPress={onClose}
              style={styles.actionBtn}
              disabled={submitting}
            />
            <PrimaryButton
              title={submitting ? 'Adding...' : 'Add'}
              onPress={handleSave}
              style={styles.actionBtn}
              disabled={submitting}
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
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    padding: spacing.lg,
    maxHeight: '85%',
    gap: spacing.md,
  },
  heading: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  form: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  label: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    marginTop: spacing.xs,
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
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  errorText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
});
