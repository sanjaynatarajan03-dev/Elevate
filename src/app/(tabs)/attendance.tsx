import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard, ProgressRing, ScreenContainer, SectionHeader } from '@/components/ui';
import { SubjectAttendanceCard } from '@/components/attendance/SubjectAttendanceCard';
import { AttendanceHistorySection } from '@/components/attendance/AttendanceHistorySection';
import { TimetableGrid } from '@/components/timetable/TimetableGrid';
import { TimetableSlotModal } from '@/components/timetable/TimetableSlotModal';
import { SpecialClassModal } from '@/components/timetable/SpecialClassModal';
import { useAttendance } from '@/context/AttendanceContext';
import { radius, spacing, typography, useTheme } from '@/theme';
import { PeriodNumber, Weekday, WeeklyTimetableSlot } from '@/types/attendance';

type Segment = 'attendance' | 'timetable';

export default function AttendanceScreen() {
  const { colors } = useTheme();
  const {
    subjects,
    timetableSlots,
    attendanceRecords,
    specialClasses,
    targetPercentage,
    overallStats,
    subjectStats,
    markAttendance,
    addTimetableSlot,
    updateTimetableSlot,
    deleteTimetableSlot,
    addAdditionalClasses,
    copyWeekdayToSaturday,
    saturdayDecisions,
    saveSaturdayDecision,
  } = useAttendance();

  const [segment, setSegment] = useState<Segment>('attendance');
  const [modalVisible, setModalVisible] = useState(false);
  const [specialVisible, setSpecialVisible] = useState(false);
  const [additionalSuccessMessage, setAdditionalSuccessMessage] = useState<string | null>(null);
  const [modalWeekday, setModalWeekday] = useState<Weekday>('Mon');
  const [modalPeriod, setModalPeriod] = useState<PeriodNumber>(1);
  const [editingSlot, setEditingSlot] = useState<WeeklyTimetableSlot | null>(null);

  const openAddModal = (weekday: Weekday, periodNumber: PeriodNumber) => {
    setEditingSlot(null);
    setModalWeekday(weekday);
    setModalPeriod(periodNumber);
    setModalVisible(true);
  };

  const openEditModal = (slot: WeeklyTimetableSlot) => {
    setEditingSlot(slot);
    setModalWeekday(slot.weekday);
    setModalPeriod(slot.periodNumber);
    setModalVisible(true);
  };

  const handleSaveSlot = (data: {
    id?: string;
    weekday: Weekday;
    periodNumber: PeriodNumber;
    subjectId: string;
    classroom?: string;
  }) => {
    if (data.id) {
      return updateTimetableSlot({
        id: data.id,
        weekday: data.weekday,
        periodNumber: data.periodNumber,
        subjectId: data.subjectId,
        classroom: data.classroom,
      });
    }
    return addTimetableSlot({
      weekday: data.weekday,
      periodNumber: data.periodNumber,
      subjectId: data.subjectId,
      classroom: data.classroom,
    });
  };

  const overallRatio =
    overallStats.percentage !== null ? overallStats.percentage / 100 : 0;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Attendance & Timetable
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Target: {targetPercentage}% minimum
        </Text>
      </View>

      {/* Segmented Control */}
      <View
        style={[
          styles.segmentedControl,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {(['attendance', 'timetable'] as Segment[]).map((item) => {
          const isActive = segment === item;
          return (
            <Pressable
              key={item}
              onPress={() => setSegment(item)}
              style={[
                styles.segmentBtn,
                isActive && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  { color: isActive ? colors.textInverse : colors.textMuted },
                ]}
              >
                {item === 'attendance' ? 'Attendance' : 'Timetable'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {segment === 'attendance' ? (
        <>
          {/* Overall Attendance Overview */}
          <AppCard>
            <View style={styles.overviewRow}>
              <View style={styles.overviewText}>
                <Text style={[styles.cardLabel, { color: colors.textMuted }]}>
                  OVERALL ATTENDANCE
                </Text>
                <Text style={[styles.overviewHeadline, { color: colors.text }]}>
                  {overallStats.attended} / {overallStats.conducted} conducted
                </Text>
                <Text style={[styles.overviewSub, { color: colors.textMuted }]}>
                  Absent: {overallStats.absent} •{' '}
                  {overallStats.percentage === null
                    ? 'No classes yet'
                    : overallStats.isAboveTarget
                    ? `Safe bunks: ${overallStats.safeBunks}`
                    : `Need ${overallStats.classesNeeded} more`}
                </Text>
              </View>
              <ProgressRing
                progress={overallRatio}
                size={68}
                strokeWidth={6}
                label={
                  overallStats.percentage !== null
                    ? `${Math.round(overallStats.percentage)}%`
                    : '0%'
                }
                color={
                  overallStats.isAboveTarget ? colors.success : colors.error
                }
              />
            </View>
          </AppCard>

          {/* Subject-Wise Attendance */}
          <SectionHeader
            title="Subjects"
            actionLabel="+ Additional Class"
            onActionPress={() => {
              setAdditionalSuccessMessage(null);
              setSpecialVisible(true);
            }}
          />
          {additionalSuccessMessage ? (
            <View
              style={{
                backgroundColor: colors.successSoft,
                borderColor: colors.success,
                borderWidth: 1,
                borderRadius: radius.md,
                padding: spacing.sm,
              }}
            >
              <Text style={{ color: colors.success, fontSize: typography.size.xs, fontWeight: typography.weight.semibold }}>
                {additionalSuccessMessage}
              </Text>
            </View>
          ) : null}
          {subjectStats.map((stats) => (
            <SubjectAttendanceCard
              key={stats.subject.id}
              stats={stats}
              targetPercentage={targetPercentage}
            />
          ))}

          {/* Date-Based Attendance History & Marking */}
          <AttendanceHistorySection
            subjects={subjects}
            timetableSlots={timetableSlots}
            specialClasses={specialClasses}
            saturdayDecisions={saturdayDecisions}
            onSaveSaturdayDecision={saveSaturdayDecision}
            attendanceRecords={attendanceRecords}
            onMarkAttendance={markAttendance}
          />
        </>
      ) : (
        <>
          <SectionHeader title="Weekly Timetable" />
          <TimetableGrid
            subjects={subjects}
            slots={timetableSlots}
            onAddPeriod={openAddModal}
            onEditPeriod={openEditModal}
            onDeletePeriod={deleteTimetableSlot}
            onCopyWeekdayToSaturday={copyWeekdayToSaturday}
          />
        </>
      )}

      <TimetableSlotModal
        visible={modalVisible}
        subjects={subjects}
        initialWeekday={modalWeekday}
        initialPeriod={modalPeriod}
        editingSlot={editingSlot}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveSlot}
      />

      <SpecialClassModal
        visible={specialVisible}
        subjects={subjects}
        onClose={() => setSpecialVisible(false)}
        onSave={async (subjectId, count, status) => {
          const res = await addAdditionalClasses(subjectId, count, status);
          if (res.ok) {
            const sub = subjects.find((s) => s.id === subjectId);
            setAdditionalSuccessMessage(
              `Added ${count} additional ${count === 1 ? 'class' : 'classes'} (${status === 'present' ? 'Present' : 'Absent'}) to ${sub ? sub.code : 'subject'}.`
            );
          }
          return res;
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: typography.size.xxl,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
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
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  overviewText: {
    flex: 1,
    gap: spacing.xs,
  },
  cardLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    letterSpacing: 0.6,
  },
  overviewHeadline: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  overviewSub: {
    fontSize: typography.size.xs,
  },
});
