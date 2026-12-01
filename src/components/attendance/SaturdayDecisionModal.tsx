import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SourceWeekday } from '@/types/attendance';
import { radius, spacing, typography, useTheme } from '@/theme';

const WEEKDAY_OPTIONS: { key: SourceWeekday; label: string }[] = [
  { key: 'Mon', label: 'Monday' },
  { key: 'Tue', label: 'Tuesday' },
  { key: 'Wed', label: 'Wednesday' },
  { key: 'Thu', label: 'Thursday' },
  { key: 'Fri', label: 'Friday' },
];

export interface SaturdayDecisionModalProps {
  visible: boolean;
  saturdayDate: string;
  onSelectHoliday: () => void;
  onSelectWorkingDay: (sourceWeekday: SourceWeekday) => void;
  onDismiss: () => void;
}

export function SaturdayDecisionModal({
  visible,
  saturdayDate,
  onSelectHoliday,
  onSelectWorkingDay,
  onDismiss,
}: SaturdayDecisionModalProps) {
  const { colors } = useTheme();
  const [step, setStep] = useState<'confirm' | 'weekday'>('confirm');

  const handleClose = () => {
    setStep('confirm');
    onDismiss();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <Pressable
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={(e) => e.stopPropagation()}
        >
          {step === 'confirm' ? (
            <>
              <Text style={[styles.title, { color: colors.text }]}>Is today a working day?</Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                Saturday • {saturdayDate}
              </Text>
              <View style={styles.actions}>
                <Pressable
                  onPress={() => setStep('weekday')}
                  style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={[styles.primaryText, { color: colors.textInverse }]}>
                    Yes, working day
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setStep('confirm');
                    onSelectHoliday();
                  }}
                  style={[styles.secondaryBtn, { borderColor: colors.border }]}
                >
                  <Text style={[styles.secondaryText, { color: colors.text }]}>No, holiday</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text style={[styles.title, { color: colors.text }]}>
                Which weekday timetable should Saturday follow?
              </Text>
              <View style={styles.weekdayList}>
                {WEEKDAY_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.key}
                    onPress={() => {
                      setStep('confirm');
                      onSelectWorkingDay(opt.key);
                    }}
                    style={[
                      styles.weekdayBtn,
                      { borderColor: colors.border, backgroundColor: colors.background },
                    ]}
                  >
                    <Text style={[styles.weekdayText, { color: colors.text }]}>{opt.label}</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable onPress={() => setStep('confirm')} hitSlop={8}>
                <Text style={[styles.backText, { color: colors.textMuted }]}>Back</Text>
              </Pressable>
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    fontSize: typography.size.xs,
  },
  actions: {
    gap: spacing.sm,
  },
  primaryBtn: {
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
  },
  secondaryText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  weekdayList: {
    gap: spacing.xs,
  },
  weekdayBtn: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  weekdayText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  backText: {
    fontSize: typography.size.xs,
    textAlign: 'center',
  },
});
