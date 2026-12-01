import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppCard, PrimaryButton, SectionHeader } from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import {
  PeriodNumber,
  SourceWeekday,
  Subject,
  Weekday,
  WeeklyTimetableSlot,
} from '@/types/attendance';
import {
  ALL_WEEKDAYS,
  getPeriodNumbersForConfig,
  getPeriodTimeRange,
  WEEKDAYS,
} from '@/utils/attendanceCalculations';
import { TimetableConfig } from '@/types/attendance';

export interface TimetableGridProps {
  subjects: Subject[];
  slots: WeeklyTimetableSlot[];
  config: TimetableConfig;
  onAddPeriod: (weekday: Weekday, periodNumber: PeriodNumber) => void;
  onEditPeriod: (slot: WeeklyTimetableSlot) => void;
  onDeletePeriod: (slotId: string) => void;
  onCopyWeekdayToSaturday?: (sourceWeekday: SourceWeekday) => void;
}

export function TimetableGrid({
  subjects,
  slots,
  config,
  onAddPeriod,
  onEditPeriod,
  onDeletePeriod,
  onCopyWeekdayToSaturday,
}: TimetableGridProps) {
  const { colors } = useTheme();
  const [selectedDay, setSelectedDay] = useState<Weekday>('Mon');

  const activeWeekdays = ALL_WEEKDAYS;
  const periodNumbers = getPeriodNumbersForConfig(config.periodCount);
  const daySlots = slots.filter((s) => s.weekday === selectedDay);

  const confirmDelete = (slot: WeeklyTimetableSlot, subjectName: string) => {
    Alert.alert(
      'Delete Period',
      `Remove ${subjectName} from ${slot.weekday} P${slot.periodNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeletePeriod(slot.id),
        },
      ]
    );
  };

  const confirmCopyWeekday = (source: SourceWeekday) => {
    if (!onCopyWeekdayToSaturday) return;
    if (daySlots.length > 0) {
      Alert.alert(
        'Replace Saturday Timetable?',
        `Saturday already has ${daySlots.length} class(es). Replace them with ${source}'s timetable?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Replace',
            style: 'destructive',
            onPress: () => onCopyWeekdayToSaturday(source),
          },
        ]
      );
      return;
    }
    onCopyWeekdayToSaturday(source);
  };

  return (
    <View style={styles.container}>
      <SectionHeader title="Weekly Timetable" />

      {/* Weekday Selector */}
      <View style={styles.dayRow}>
        {activeWeekdays.map((day) => {
          const isSelected = day === selectedDay;
          return (
            <Pressable
              key={day}
              onPress={() => setSelectedDay(day)}
              style={[
                styles.dayChip,
                {
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  { color: isSelected ? colors.textInverse : colors.textMuted },
                ]}
              >
                {day}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {selectedDay === 'Sat' && onCopyWeekdayToSaturday ? (
        <View style={[styles.copyRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.copyLabel, { color: colors.textMuted }]}>Copy from:</Text>
          <View style={styles.copyChips}>
            {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as SourceWeekday[]).map((wd) => (
              <Pressable
                key={wd}
                onPress={() => confirmCopyWeekday(wd)}
                style={[styles.copyChip, { borderColor: colors.primary }]}
              >
                <Text style={[styles.copyChipText, { color: colors.primary }]}>{wd}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {/* Dynamic P1 - Pn Grid with solid borders */}
      <AppCard style={styles.gridCard}>
        {periodNumbers.map((periodNumber, idx) => {
          const slot = daySlots.find((s) => s.periodNumber === periodNumber);
          const subject = slot ? subjects.find((sub) => sub.id === slot.subjectId) : null;

          return (
            <View
              key={periodNumber}
              style={[
                styles.periodRow,
                idx < periodNumbers.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={[styles.periodCol, { borderRightColor: colors.border }]}>
                <Text style={[styles.periodLabel, { color: colors.text }]}>
                  P{periodNumber}
                </Text>
                <Text style={[styles.timeLabel, { color: colors.textMuted }]}>
                  {getPeriodTimeRange(periodNumber, config).split(' - ')[0]}
                </Text>
              </View>

              <View style={styles.contentCol}>
                {slot && subject ? (
                  <View style={styles.filledSlot}>
                    <View style={styles.slotDetails}>
                      <Text style={[styles.subjectTitle, { color: colors.text }]} numberOfLines={1}>
                        {subject.code} • {subject.name}
                      </Text>
                      {slot.classroom ? (
                        <Text style={[styles.roomText, { color: colors.textMuted }]}>
                          {slot.classroom}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.slotActions}>
                      <Pressable
                        onPress={() => onEditPeriod(slot)}
                        hitSlop={8}
                        style={styles.iconBtn}
                      >
                        <Ionicons name="create-outline" size={18} color={colors.primary} />
                      </Pressable>
                      <Pressable
                        onPress={() => confirmDelete(slot, subject.name)}
                        hitSlop={8}
                        style={styles.iconBtn}
                      >
                        <Ionicons name="trash-outline" size={18} color={colors.error} />
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => onAddPeriod(selectedDay, periodNumber)}
                    style={styles.emptySlot}
                  >
                    <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                      Free Period • Tap to assign
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
      </AppCard>

      <PrimaryButton
        title={`Add Period to ${selectedDay}`}
        onPress={() => onAddPeriod(selectedDay, 1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  dayRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dayChip: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  dayText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    gap: spacing.xs,
  },
  copyLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  copyChips: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  copyChip: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  copyChipText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  gridCard: {
    padding: 0,
    overflow: 'hidden',
  },
  periodRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    minHeight: 58,
  },
  periodCol: {
    width: 74,
    borderRightWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  periodLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
  },
  timeLabel: {
    fontSize: 11,
  },
  contentCol: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  filledSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  slotDetails: {
    flex: 1,
    gap: 2,
  },
  subjectTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  roomText: {
    fontSize: typography.size.xs,
  },
  slotActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBtn: {
    padding: 4,
  },
  emptySlot: {
    paddingVertical: spacing.xs,
  },
  emptyText: {
    fontSize: typography.size.xs,
  },
});
