import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { ScreenContainer, AppCard, ProgressBar, SectionHeader } from '@/components/ui';
import {
  AttendanceOverviewCard,
  DailyQuoteCard,
  QuickActions,
  TimetablePreview,
  UpcomingDeadlines,
  WelcomeHeader,
} from '@/components/dashboard';
import {
  DAILY_QUOTES,
} from '@/data/dashboardMock';
import { useProfile } from '@/context/ProfileContext';
import { useNotifications } from '@/context/NotificationsContext';
import { useAttendance } from '@/context/AttendanceContext';
import { useDeadlines } from '@/context/DeadlinesContext';
import { useProgress } from '@/context/ProgressContext';
import { getDashboardDeadlines } from '@/utils/deadlineUtils';
import { getDailyQuote } from '@/services/quoteService';
import { TimetablePeriod } from '@/types/dashboard';
import {
  formatDateKey,
  getWeekdayFromDate,
  PERIOD_TIME_RANGES,
} from '@/utils/attendanceCalculations';

export default function HomeScreen() {
  const router = useRouter();
  const [dailyQuote, setDailyQuote] = useState(DAILY_QUOTES[0]);

  useEffect(() => {
    getDailyQuote().then(setDailyQuote);
  }, []);
  const { profile } = useProfile();
  const { unreadCount } = useNotifications();
  const { subjects, timetableSlots, attendanceRecords } = useAttendance();
  const { deadlines } = useDeadlines();
  const { todaySummary: progressSummary, currentStreak } = useProgress();

  const dashboardDeadlines = useMemo(
    () => getDashboardDeadlines(deadlines, 3),
    [deadlines]
  );

  const today = new Date();
  const todayKey = formatDateKey(today);
  const todayWeekday = getWeekdayFromDate(today);

  const todayPeriods: TimetablePeriod[] = useMemo(() => {
    if (!todayWeekday) return [];

    return timetableSlots
      .filter((slot) => slot.weekday === todayWeekday)
      .sort((a, b) => a.periodNumber - b.periodNumber)
      .map((slot) => {
        const subject = subjects.find((s) => s.id === slot.subjectId);
        const record = attendanceRecords.find(
          (r) => r.date === todayKey && r.slotId === slot.id
        );

        const status =
          record?.status === 'present' || record?.status === 'absent'
            ? 'completed'
            : 'upcoming';

        return {
          id: slot.id,
          periodNumber: slot.periodNumber,
          subjectName: subject ? subject.name : 'Unknown Subject',
          timeRange: PERIOD_TIME_RANGES[slot.periodNumber],
          classroom: slot.classroom,
          status,
        };
      });
  }, [todayWeekday, todayKey, timetableSlots, subjects, attendanceRecords]);

  const todaySummary = useMemo(() => {
    const todayRecords = attendanceRecords.filter((r) => r.date === todayKey);
    const totalClasses = todayPeriods.length;
    const attendedClasses = todayRecords.filter((r) => r.status === 'present').length;
    const markedCount = todayRecords.filter(
      (r) => r.status === 'present' || r.status === 'absent' || r.status === 'cancelled'
    ).length;
    const remainingClasses = Math.max(0, totalClasses - markedCount);

    return {
      totalClasses,
      attendedClasses,
      remainingClasses,
    };
  }, [todayPeriods.length, attendanceRecords, todayKey]);

  return (
    <ScreenContainer>
      <WelcomeHeader
        studentName={profile.name}
        onProfilePress={() => router.push('/(tabs)/profile')}
        onNotificationsPress={() => router.push('/notifications')}
        unreadCount={unreadCount}
      />

      <DailyQuoteCard quote={dailyQuote} />

      <AttendanceOverviewCard
        summary={todaySummary}
        onViewAttendance={() => router.push('/(tabs)/attendance')}
      />

      <TimetablePreview
        periods={todayPeriods}
        onViewTimetable={() => router.push('/(tabs)/attendance')}
      />

      <UpcomingDeadlines
        deadlines={dashboardDeadlines}
        onViewAll={() => router.push('/(tabs)/deadlines')}
      />

      <SectionHeader
        title="1% Better Today"
        actionLabel="View Progress"
        onActionPress={() => router.push('/(tabs)/progress')}
      />
      <AppCard onPress={() => router.push('/(tabs)/progress')}>
        <ProgressBar progress={progressSummary.percentage / 100} />
      </AppCard>

      <QuickActions
        onMarkAttendance={() => router.push('/(tabs)/attendance')}
        onAddDeadline={() => router.push('/(tabs)/deadlines')}
        onTrackHabit={() => router.push('/(tabs)/progress')}
      />
    </ScreenContainer>
  );
}
