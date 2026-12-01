import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AppCard,
  EmptyState,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
  StatusBadge,
  SubjectChip,
} from '@/components/ui';
import {
  DayIndicators,
  MonthlyCalendar,
} from '@/components/calendar/MonthlyCalendar';
import { EventFormModal } from '@/components/calendar/EventFormModal';
import { useAttendance } from '@/context/AttendanceContext';
import { ImportantEventInput, useCalendar } from '@/context/CalendarContext';
import { useDeadlines } from '@/context/DeadlinesContext';
import { spacing, typography, useTheme } from '@/theme';
import { ImportantEvent } from '@/types/calendar';
import {
  formatDateKey,
  getWeekdayFromDate,
  PERIOD_TIME_RANGES,
} from '@/utils/attendanceCalculations';
import { buildMonthGrid } from '@/utils/calendarUtils';
import { formatDeadlineDateLabel } from '@/utils/deadlineUtils';

export default function CalendarScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { deadlines } = useDeadlines();
  const { subjects, timetableSlots, attendanceRecords } = useAttendance();
  const { events, addEvent, updateEvent, deleteEvent } = useCalendar();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [monthIndex, setMonthIndex] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(formatDateKey(now));
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ImportantEvent | null>(null);

  const cells = useMemo(() => buildMonthGrid(year, monthIndex), [year, monthIndex]);

  const indicatorsByDate = useMemo(() => {
    const map: Record<string, DayIndicators> = {};
    const ensure = (d: string) => {
      if (!map[d]) map[d] = {};
      return map[d];
    };

    for (const dl of deadlines) {
      const entry = ensure(dl.dueDate);
      if (dl.category === 'College') entry.collegeDeadline = true;
      else if (dl.category === 'Personal') entry.personalDeadline = true;
      else entry.otherDeadline = true;
    }

    for (const rec of attendanceRecords) {
      ensure(rec.date).attendance = true;
    }

    for (const evt of events) {
      ensure(evt.date).importantEvent = true;
    }

    return map;
  }, [deadlines, attendanceRecords, events]);

  const handlePrevMonth = () => {
    if (monthIndex === 0) {
      setYear((y) => y - 1);
      setMonthIndex(11);
    } else {
      setMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (monthIndex === 11) {
      setYear((y) => y + 1);
      setMonthIndex(0);
    } else {
      setMonthIndex((m) => m + 1);
    }
  };

  const selectedDeadlines = useMemo(
    () => deadlines.filter((d) => d.dueDate === selectedDate),
    [deadlines, selectedDate]
  );

  const selectedEvents = useMemo(
    () => events.filter((e) => e.date === selectedDate),
    [events, selectedDate]
  );

  const selectedAttendance = useMemo(
    () => attendanceRecords.filter((r) => r.date === selectedDate),
    [attendanceRecords, selectedDate]
  );

  const selectedTimetable = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const weekday = getWeekdayFromDate(new Date(y, m - 1, d));
    if (!weekday) return [];
    return timetableSlots
      .filter((s) => s.weekday === weekday)
      .sort((a, b) => a.periodNumber - b.periodNumber);
  }, [selectedDate, timetableSlots]);

  const handleEventSubmit = (input: ImportantEventInput, editingId?: string) => {
    if (editingId) updateEvent(editingId, input);
    else addEvent(input);
  };

  const confirmDeleteEvent = (evt: ImportantEvent) => {
    Alert.alert('Delete Event', `Delete "${evt.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteEvent(evt.id) },
    ]);
  };

  const hasAnyAgenda =
    selectedDeadlines.length > 0 ||
    selectedEvents.length > 0 ||
    selectedAttendance.length > 0 ||
    selectedTimetable.length > 0;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]}>Calendar</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Deadlines, attendance & important events
          </Text>
        </View>
      </View>

      <MonthlyCalendar
        year={year}
        monthIndex={monthIndex}
        selectedDate={selectedDate}
        cells={cells}
        indicatorsByDate={indicatorsByDate}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onSelectDate={setSelectedDate}
      />

      <SectionHeader
        title={`Agenda • ${formatDeadlineDateLabel(selectedDate)}`}
        actionLabel="+ Add Event"
        onActionPress={() => {
          setEditingEvent(null);
          setModalVisible(true);
        }}
      />

      {!hasAnyAgenda ? (
        <AppCard>
          <EmptyState
            iconName="calendar-clear-outline"
            title="Nothing scheduled"
            description="No deadlines, classes, or important events on this date."
          />
        </AppCard>
      ) : (
        <View style={styles.agendaList}>
          {selectedEvents.map((evt) => (
            <AppCard key={evt.id} style={styles.agendaCard}>
              <View style={styles.rowBetween}>
                <SubjectChip label={evt.category} selected />
                <View style={styles.iconActions}>
                  <Pressable
                    onPress={() => {
                      setEditingEvent(evt);
                      setModalVisible(true);
                    }}
                    hitSlop={8}
                  >
                    <Ionicons name="create-outline" size={18} color={colors.primary} />
                  </Pressable>
                  <Pressable onPress={() => confirmDeleteEvent(evt)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </Pressable>
                </View>
              </View>
              <Text style={[styles.itemTitle, { color: colors.text }]}>{evt.title}</Text>
              {evt.description ? (
                <Text style={[styles.itemSub, { color: colors.textMuted }]}>
                  {evt.description}
                </Text>
              ) : null}
            </AppCard>
          ))}

          {selectedDeadlines.map((dl) => (
            <AppCard
              key={dl.id}
              onPress={() => router.push('/(tabs)/deadlines')}
              style={styles.agendaCard}
            >
              <View style={styles.rowBetween}>
                <SubjectChip label={dl.category} />
                <StatusBadge
                  label={dl.status}
                  variant={dl.status === 'Completed' ? 'success' : 'warning'}
                />
              </View>
              <Text style={[styles.itemTitle, { color: colors.text }]}>{dl.title}</Text>
              <Text style={[styles.itemSub, { color: colors.textMuted }]}>
                Deadline • Priority: {dl.priority}
              </Text>
            </AppCard>
          ))}

          {selectedTimetable.map((slot) => {
            const sub = subjects.find((s) => s.id === slot.subjectId);
            const rec = selectedAttendance.find(
              (r) => r.periodNumber === slot.periodNumber
            );
            return (
              <AppCard
                key={slot.id}
                onPress={() => router.push('/(tabs)/attendance')}
                style={styles.agendaCard}
              >
                <View style={styles.rowBetween}>
                  <Text style={[styles.itemSub, { color: colors.textMuted }]}>
                    P{slot.periodNumber} • {PERIOD_TIME_RANGES[slot.periodNumber]}
                  </Text>
                  <StatusBadge
                    label={rec ? rec.status.toUpperCase() : 'SCHEDULED'}
                    variant={
                      rec?.status === 'present'
                        ? 'success'
                        : rec?.status === 'absent'
                        ? 'error'
                        : 'neutral'
                    }
                  />
                </View>
                <Text style={[styles.itemTitle, { color: colors.text }]}>
                  {sub ? `${sub.code} — ${sub.name}` : 'Scheduled Class'}
                </Text>
              </AppCard>
            );
          })}
        </View>
      )}

      <PrimaryButton
        title="Add Important Event"
        onPress={() => {
          setEditingEvent(null);
          setModalVisible(true);
        }}
      />

      <EventFormModal
        visible={modalVisible}
        defaultDate={selectedDate}
        editingEvent={editingEvent}
        onClose={() => setModalVisible(false)}
        onSubmit={handleEventSubmit}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backBtn: {
    padding: 4,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    fontSize: typography.size.xs,
  },
  agendaList: {
    gap: spacing.sm,
  },
  agendaCard: {
    gap: spacing.xs + 2,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  itemTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  itemSub: {
    fontSize: typography.size.xs,
  },
});
