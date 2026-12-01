import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import { CalendarDayCell } from '@/types/calendar';
import { CALENDAR_WEEKDAYS, getMonthLabel } from '@/utils/calendarUtils';

export interface DayIndicators {
  collegeDeadline?: boolean;
  personalDeadline?: boolean;
  otherDeadline?: boolean;
  attendance?: boolean;
  importantEvent?: boolean;
}

export interface MonthlyCalendarProps {
  year: number;
  monthIndex: number;
  selectedDate: string;
  cells: CalendarDayCell[];
  indicatorsByDate: Record<string, DayIndicators>;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (dateKey: string) => void;
}

export function MonthlyCalendar({
  year,
  monthIndex,
  selectedDate,
  cells,
  indicatorsByDate,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
}: MonthlyCalendarProps) {
  const { colors } = useTheme();

  return (
    <AppCard style={styles.card}>
      {/* Month Navigation Header */}
      <View style={styles.monthHeader}>
        <Pressable onPress={onPrevMonth} hitSlop={10} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={[styles.monthTitle, { color: colors.text }]}>
          {getMonthLabel(year, monthIndex)}
        </Text>
        <Pressable onPress={onNextMonth} hitSlop={10} style={styles.navBtn}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </Pressable>
      </View>

      {/* Weekday Row */}
      <View style={styles.weekRow}>
        {CALENDAR_WEEKDAYS.map((day) => (
          <Text key={day} style={[styles.weekLabel, { color: colors.textMuted }]}>
            {day}
          </Text>
        ))}
      </View>

      {/* Day Grid */}
      <View style={styles.grid}>
        {cells.map((cell, idx) => {
          if (!cell.dateKey || !cell.dayNumber) {
            return <View key={`empty-${idx}`} style={styles.cellSlot} />;
          }

          const isSelected = cell.dateKey === selectedDate;
          const ind = indicatorsByDate[cell.dateKey] ?? {};

          return (
            <Pressable
              key={cell.dateKey}
              onPress={() => onSelectDate(cell.dateKey!)}
              style={[
                styles.cellSlot,
                styles.dayCell,
                cell.isToday && !isSelected && { borderColor: colors.primary, borderWidth: 1 },
                isSelected && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  { color: isSelected ? colors.textInverse : colors.text },
                ]}
              >
                {cell.dayNumber}
              </Text>
              <View style={styles.dotRow}>
                {ind.collegeDeadline ? (
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: isSelected ? colors.textInverse : colors.error },
                    ]}
                  />
                ) : null}
                {ind.personalDeadline || ind.otherDeadline ? (
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: isSelected ? colors.textInverse : colors.warning },
                    ]}
                  />
                ) : null}
                {ind.attendance ? (
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: isSelected ? colors.textInverse : colors.success },
                    ]}
                  />
                ) : null}
                {ind.importantEvent ? (
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: isSelected ? colors.textInverse : colors.secondary },
                    ]}
                  />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  navBtn: {
    padding: spacing.xs,
  },
  monthTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: typography.weight.semibold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellSlot: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  dayCell: {
    borderRadius: radius.md,
    gap: 2,
  },
  dayText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  dotRow: {
    flexDirection: 'row',
    gap: 2,
    height: 5,
    alignItems: 'center',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
