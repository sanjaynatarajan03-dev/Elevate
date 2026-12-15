import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppCard, EmptyState, SecondaryButton, SectionHeader, StatusBadge } from '@/components/ui';
import { MonthlyCalendar } from '@/components/calendar/MonthlyCalendar';
import { buildMonthGrid } from '@/utils/calendarUtils';
import { radius, spacing, typography, useTheme } from '@/theme';
import {
  AttendanceRecord,
  AttendanceStatus,
  PeriodNumber,
  SaturdayDecision,
  SourceWeekday,
  SpecialClass,
  Subject,
  WeeklyTimetableSlot,
} from '@/types/attendance';
import { SaturdayDecisionModal } from '@/components/attendance/SaturdayDecisionModal';
import {
  formatDateKey,
  getWeekdayFromDate,
  PERIOD_TIME_RANGES,
} from '@/utils/attendanceCalculations';

export interface AttendanceHistorySectionProps {
  subjects: Subject[];
  timetableSlots: WeeklyTimetableSlot[];
  specialClasses?: SpecialClass[];
  saturdayDecisions?: SaturdayDecision[];
  onSaveSaturdayDecision?: (
    saturdayDate: string,
    isWorkingDay: boolean,
    sourceWeekday?: SourceWeekday
  ) => void;
  attendanceRecords: AttendanceRecord[];
  onMarkAttendance: (params: {
    date: string;
    slotId: string;
    subjectId: string;
    periodNumber: PeriodNumber;
    status: AttendanceStatus;
    isExtraClass?: boolean;
    specialClassId?: string;
  }) => Promise<{ ok: boolean; error?: string }> | void;
}

const STATUS_ACTIONS: { key: AttendanceStatus; label: string }[] = [
  { key: 'present', label: 'Present' },
  { key: 'absent', label: 'Absent' },
  { key: 'cancelled', label: 'Cancelled' },
];

export function AttendanceHistorySection({
  subjects,
  timetableSlots,
  specialClasses = [],
  saturdayDecisions = [],
  onSaveSaturdayDecision,
  attendanceRecords,
  onMarkAttendance,
}: AttendanceHistorySectionProps) {
  const { colors } = useTheme();
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerYear, setPickerYear] = useState(() => selectedDate.getFullYear());
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleMark = async (params: Parameters<AttendanceHistorySectionProps['onMarkAttendance']>[0]) => {
    setSaveError(null);
    const res = await onMarkAttendance(params);
    if (res && !res.ok) {
      setSaveError(res.error ?? 'Failed to save attendance. Please try again.');
    }
  };
  const [pickerMonth, setPickerMonth] = useState(() => selectedDate.getMonth());

  const pickerCells = useMemo(
    () => buildMonthGrid(pickerYear, pickerMonth),
    [pickerYear, pickerMonth]
  );

  const openPicker = () => {
    setPickerYear(selectedDate.getFullYear());
    setPickerMonth(selectedDate.getMonth());
    setPickerVisible(true);
  };

  const handlePrevMonth = () => {
    if (pickerMonth === 0) {
      setPickerYear((y) => y - 1);
      setPickerMonth(11);
    } else {
      setPickerMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (pickerMonth === 11) {
      setPickerYear((y) => y + 1);
      setPickerMonth(0);
    } else {
      setPickerMonth((m) => m + 1);
    }
  };

  const handleSelectPickerDate = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    setSelectedDate(new Date(y, m - 1, d));
    setPickerVisible(false);
  };

  const dateKey = formatDateKey(selectedDate);
  const weekday = getWeekdayFromDate(selectedDate);

  const saturdayDecision =
    weekday === 'Sat'
      ? saturdayDecisions.find((d) => d.saturdayDate === dateKey)
      : undefined;

  const [dismissedSatDate, setDismissedSatDate] = useState<string | null>(null);
  const showSaturdayPrompt =
    weekday === 'Sat' &&
    !saturdayDecision &&
    Boolean(onSaveSaturdayDecision) &&
    dismissedSatDate !== dateKey;

  const effectiveWeekday =
    weekday === 'Sat'
      ? saturdayDecision?.isWorkingDay
        ? saturdayDecision.sourceWeekday ?? 'Sat'
        : null
      : weekday;

  const scheduledSlots = effectiveWeekday
    ? timetableSlots
        .filter((s) => s.weekday === effectiveWeekday)
        .sort((a, b) => a.periodNumber - b.periodNumber)
    : [];

  const daySpecialClasses = specialClasses
    .filter((sc) => sc.classDate === dateKey)
    .sort((a, b) => a.periodNumber - b.periodNumber);

  const shiftDate = (days: number) => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + days);
      return next;
    });
  };

  const formattedDate = selectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const getSubject = (subjectId: string) => subjects.find((s) => s.id === subjectId);

  return (
    <View style={styles.section}>
      <SectionHeader title="Daily Attendance & History" />

      {/* Date Navigator */}
      <AppCard style={styles.dateBar}>
        <Pressable onPress={() => shiftDate(-1)} hitSlop={10} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>

        <Pressable onPress={openPicker} style={styles.dateCenter} hitSlop={6}>
          <Ionicons name="calendar-outline" size={16} color={colors.primary} />
          <Text style={[styles.dateText, { color: colors.text }]}>{formattedDate}</Text>
          {dateKey === formatDateKey(new Date()) ? (
            <StatusBadge label="Today" variant="primary" />
          ) : null}
        </Pressable>

        <Pressable onPress={() => shiftDate(1)} hitSlop={10} style={styles.navBtn}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </Pressable>
      </AppCard>

      {saveError ? (
        <View style={{ backgroundColor: colors.errorSoft, borderRadius: 10, padding: 10, borderWidth: 1, borderColor: colors.error }}>
          <Text style={{ color: colors.error, fontSize: 13, fontWeight: '600' }}>{saveError}</Text>
        </View>
      ) : null}

      {scheduledSlots.length === 0 && daySpecialClasses.length === 0 ? (
        <AppCard>
          <EmptyState
            iconName="calendar-clear-outline"
            title="No scheduled classes"
            description={
              weekday
                ? `No classes configured for ${weekday}.`
                : 'Weekend — no regular classes scheduled.'
            }
          />
        </AppCard>
      ) : (
        <>
          {daySpecialClasses.map((sc) => {
            const subject = sc.subjectId ? getSubject(sc.subjectId) : undefined;
            const record = attendanceRecords.find(
              (r) =>
                r.date === dateKey &&
                (r.specialClassId === sc.id || r.periodNumber === sc.periodNumber)
            );
            return (
              <AppCard key={sc.id} style={styles.slotCard}>
                <View style={styles.slotHeader}>
                  <View style={styles.slotInfo}>
                    <Text style={[styles.slotPeriod, { color: colors.primary }]}>
                      Additional Class • P{sc.periodNumber}
                    </Text>
                    <Text style={[styles.slotSubject, { color: colors.text }]}>
                      {subject ? `${subject.code} — ${subject.name}` : 'Special Session'}
                    </Text>
                    {sc.classroom ? (
                      <Text style={[styles.slotRoom, { color: colors.textMuted }]}>
                        {sc.classroom}
                      </Text>
                    ) : null}
                  </View>
                  <StatusBadge
                    label={
                      record
                        ? record.status === 'present'
                          ? 'Present'
                          : record.status === 'absent'
                          ? 'Absent'
                          : 'No Class'
                        : 'Unmarked'
                    }
                    variant={
                      record?.status === 'present'
                        ? 'success'
                        : record?.status === 'absent'
                        ? 'error'
                        : record?.status === 'cancelled'
                        ? 'neutral'
                        : 'warning'
                    }
                  />
                </View>

                <View style={styles.actionsRow}>
                  {STATUS_ACTIONS.map((action) => {
                    const isSelected = record?.status === action.key;
                    const activeBg =
                      action.key === 'present'
                        ? colors.successSoft
                        : action.key === 'absent'
                        ? colors.errorSoft
                        : colors.border;
                    const activeText =
                      action.key === 'present'
                        ? colors.success
                        : action.key === 'absent'
                        ? colors.error
                        : colors.text;
                    return (
                      <Pressable
                        key={action.key}
                        onPress={() =>
                          handleMark({
                            date: dateKey,
                            slotId: `sc-${sc.id}`,
                            subjectId: sc.subjectId ?? '',
                            periodNumber: sc.periodNumber,
                            status: action.key,
                            isExtraClass: true,
                            specialClassId: sc.id,
                          })
                        }
                        style={[
                          styles.actionBtn,
                          {
                            backgroundColor: isSelected ? activeBg : colors.background,
                            borderColor: isSelected ? activeText : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.actionText,
                            { color: isSelected ? activeText : colors.textMuted },
                          ]}
                        >
                          {action.key === 'cancelled' ? 'No Class' : action.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </AppCard>
            );
          })}

          {scheduledSlots.map((slot) => {
          const subject = getSubject(slot.subjectId);
          const record = attendanceRecords.find(
            (r) => r.date === dateKey && r.periodNumber === slot.periodNumber
          );

          return (
            <AppCard key={slot.id} style={styles.slotCard}>
              <View style={styles.slotHeader}>
                <View style={styles.slotInfo}>
                  <Text style={[styles.slotPeriod, { color: colors.textMuted }]}>
                    Period {slot.periodNumber} (P{slot.periodNumber})
                  </Text>
                  <Text style={[styles.slotSubject, { color: colors.text }]}>
                    {subject ? `${subject.code} — ${subject.name}` : 'Unknown Subject'}
                  </Text>
                  {slot.classroom ? (
                    <Text style={[styles.slotRoom, { color: colors.textMuted }]}>
                      {slot.classroom}
                    </Text>
                  ) : null}
                </View>

                {record ? (
                  <StatusBadge
                    label={
                      record.status === 'present'
                        ? 'Present'
                        : record.status === 'absent'
                        ? 'Absent'
                        : 'Cancelled'
                    }
                    variant={
                      record.status === 'present'
                        ? 'success'
                        : record.status === 'absent'
                        ? 'error'
                        : 'neutral'
                    }
                  />
                ) : (
                  <StatusBadge label="Unmarked" variant="warning" />
                )}
              </View>

              <View style={styles.actionsRow}>
                {STATUS_ACTIONS.map((action) => {
                  const isSelected = record?.status === action.key;
                  const activeBg =
                    action.key === 'present'
                      ? colors.successSoft
                      : action.key === 'absent'
                      ? colors.errorSoft
                      : colors.border;
                  const activeText =
                    action.key === 'present'
                      ? colors.success
                      : action.key === 'absent'
                      ? colors.error
                      : colors.text;

                  return (
                    <Pressable
                      key={action.key}
                      onPress={() =>
                        handleMark({
                          date: dateKey,
                          slotId: slot.id,
                          subjectId: slot.subjectId,
                          periodNumber: slot.periodNumber,
                          status: action.key,
                        })
                      }
                      style={[
                        styles.actionBtn,
                        {
                          backgroundColor: isSelected ? activeBg : colors.background,
                          borderColor: isSelected ? activeText : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.actionText,
                          { color: isSelected ? activeText : colors.textMuted },
                        ]}
                      >
                        {action.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </AppCard>
          );
        })}
        </>
      )}

      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <MonthlyCalendar
              year={pickerYear}
              monthIndex={pickerMonth}
              selectedDate={dateKey}
              cells={pickerCells}
              indicatorsByDate={{}}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onSelectDate={handleSelectPickerDate}
            />
            <SecondaryButton
              title="Close"
              onPress={() => setPickerVisible(false)}
            />
          </View>
        </View>
      </Modal>

      <SaturdayDecisionModal
        visible={showSaturdayPrompt}
        saturdayDate={dateKey}
        onSelectHoliday={() => {
          onSaveSaturdayDecision?.(dateKey, false);
        }}
        onSelectWorkingDay={(sourceWeekday) => {
          onSaveSaturdayDecision?.(dateKey, true, sourceWeekday);
        }}
        onDismiss={() => setDismissedSatDate(dateKey)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  navBtn: {
    padding: spacing.xs,
  },
  dateCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dateText: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  slotCard: {
    gap: spacing.md,
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  slotInfo: {
    flex: 1,
    gap: 2,
  },
  slotPeriod: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  slotSubject: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  slotRoom: {
    fontSize: typography.size.xs,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  modalContent: {
    gap: spacing.sm,
  },
});
