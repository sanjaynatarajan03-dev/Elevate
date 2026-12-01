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
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton, SecondaryButton } from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import { BreakTiming, PeriodTiming, TimetableConfig } from '@/types/attendance';
import {
  generateDefaultPeriodTimings,
  validateTimetableConfig,
} from '@/utils/attendanceCalculations';

export interface TimetableSettingsModalProps {
  visible: boolean;
  config: TimetableConfig;
  onClose: () => void;
  onSave: (next: TimetableConfig) => void;
}

export function TimetableSettingsModal({
  visible,
  config,
  onClose,
  onSave,
}: TimetableSettingsModalProps) {
  const { colors } = useTheme();
  const [periodCount, setPeriodCount] = useState(config.periodCount);
  const [periodTimings, setPeriodTimings] = useState<PeriodTiming[]>(config.periodTimings);
  const [breaks, setBreaks] = useState<BreakTiming[]>(config.breaks);
  const [saturdayEnabled, setSaturdayEnabled] = useState(config.saturdayEnabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setPeriodCount(config.periodCount);
      setPeriodTimings(config.periodTimings);
      setBreaks(config.breaks);
      setSaturdayEnabled(config.saturdayEnabled);
      setError(null);
    }
  }, [visible, config]);

  const handleCountChange = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(12, nextCount));
    setPeriodCount(clamped);
    if (clamped > periodTimings.length) {
      const defaults = generateDefaultPeriodTimings(clamped);
      setPeriodTimings((prev) => [
        ...prev,
        ...defaults.slice(prev.length),
      ]);
    }
  };

  const updatePeriodTime = (
    periodNumber: number,
    field: 'startTime' | 'endTime',
    value: string
  ) => {
    setPeriodTimings((prev) =>
      prev.map((p) => (p.periodNumber === periodNumber ? { ...p, [field]: value } : p))
    );
  };

  const addBreak = () => {
    setBreaks((prev) => [
      ...prev,
      {
        id: `brk-${Date.now()}`,
        label: 'Short Break',
        startTime: '10:50',
        endTime: '11:05',
      },
    ]);
  };

  const updateBreak = (
    id: string,
    field: 'label' | 'startTime' | 'endTime',
    value: string
  ) => {
    setBreaks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  const removeBreak = (id: string) => {
    setBreaks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleSave = () => {
    const candidate: TimetableConfig = {
      periodCount,
      periodTimings: periodTimings.slice(0, periodCount),
      breaks,
      saturdayEnabled,
    };
    const validationError = validateTimetableConfig(candidate);
    if (validationError) {
      setError(validationError);
      return;
    }
    onSave(candidate);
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
            Timetable Settings
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.form}>
            {/* Period Count (1-12) */}
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Periods per Day (1–12)
            </Text>
            <View style={styles.counterRow}>
              <Pressable
                onPress={() => handleCountChange(periodCount - 1)}
                style={[styles.stepBtn, { borderColor: colors.border }]}
              >
                <Ionicons name="remove" size={18} color={colors.text} />
              </Pressable>
              <Text style={[styles.countValue, { color: colors.text }]}>
                {periodCount}
              </Text>
              <Pressable
                onPress={() => handleCountChange(periodCount + 1)}
                style={[styles.stepBtn, { borderColor: colors.border }]}
              >
                <Ionicons name="add" size={18} color={colors.text} />
              </Pressable>
            </View>

            {/* Recurring Saturday */}
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Recurring Saturday Timetable
                </Text>
                <Text style={[styles.sub, { color: colors.textMuted }]}>
                  One-time Saturday special classes work even when off
                </Text>
              </View>
              <Switch
                value={saturdayEnabled}
                onValueChange={setSaturdayEnabled}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            {/* Period Timings */}
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Period Timings (HH:MM)
            </Text>
            {periodTimings.slice(0, periodCount).map((p) => (
              <View key={p.periodNumber} style={styles.timeRow}>
                <Text style={[styles.pLabel, { color: colors.text }]}>
                  P{p.periodNumber}
                </Text>
                <TextInput
                  value={p.startTime}
                  onChangeText={(v) => updatePeriodTime(p.periodNumber, 'startTime', v)}
                  placeholder="09:00"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.timeInput,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
                <Text style={{ color: colors.textMuted }}>–</Text>
                <TextInput
                  value={p.endTime}
                  onChangeText={(v) => updatePeriodTime(p.periodNumber, 'endTime', v)}
                  placeholder="09:50"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.timeInput,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
              </View>
            ))}

            {/* Breaks */}
            <View style={styles.breakHeader}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                Breaks & Lunch
              </Text>
              <Pressable onPress={addBreak} hitSlop={8}>
                <Text style={[styles.addLink, { color: colors.primary }]}>+ Add Break</Text>
              </Pressable>
            </View>
            {breaks.map((b) => (
              <View key={b.id} style={styles.breakRow}>
                <TextInput
                  value={b.label}
                  onChangeText={(v) => updateBreak(b.id, 'label', v)}
                  placeholder="Break"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.breakNameInput,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
                <TextInput
                  value={b.startTime}
                  onChangeText={(v) => updateBreak(b.id, 'startTime', v)}
                  placeholder="12:50"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.timeInput,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
                <TextInput
                  value={b.endTime}
                  onChangeText={(v) => updateBreak(b.id, 'endTime', v)}
                  placeholder="13:40"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.timeInput,
                    { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                />
                <Pressable onPress={() => removeBreak(b.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                </Pressable>
              </View>
            ))}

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
  sub: {
    fontSize: 11,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countValue: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    minWidth: 28,
    textAlign: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  switchInfo: {
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pLabel: {
    width: 28,
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
  },
  timeInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    fontSize: typography.size.xs,
    textAlign: 'center',
  },
  breakHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  addLink: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  breakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  breakNameInput: {
    flex: 1.4,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    fontSize: typography.size.xs,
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
