import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAttendance } from '@/context/AttendanceContext';
import { useDeadlines } from '@/context/DeadlinesContext';
import { useProgress } from '@/context/ProgressContext';
import { isExpoGo, syncScheduledNotifications } from '@/services/notificationService';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NotificationItem,
  NotificationPreferences,
} from '@/types/notifications';
import { formatDateKey, getWeekdayFromDate } from '@/utils/attendanceCalculations';
import { getOffsetDateKey } from '@/utils/progressUtils';

const PREFS_KEY = '@elevate/notification_prefs';
const HISTORY_KEY = '@elevate/notification_history';

interface NotificationsContextValue {
  preferences: NotificationPreferences;
  history: NotificationItem[];
  unreadCount: number;
  updatePreferences: (patch: Partial<NotificationPreferences>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearHistory: () => void;
}

const NotificationsContext = createContext<NotificationsContextValue | undefined>(undefined);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { deadlines } = useDeadlines();
  const { timetableSlots, attendanceRecords } = useAttendance();
  const { habits, completions } = useProgress();

  const [preferences, setPreferences] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFERENCES
  );
  const [history, setHistory] = useState<NotificationItem[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(PREFS_KEY)
      .then((raw) => {
        if (raw) {
          setPreferences({ ...DEFAULT_NOTIFICATION_PREFERENCES, ...JSON.parse(raw) });
        }
      })
      .catch(() => {});

    AsyncStorage.getItem(HISTORY_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setHistory(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const today = new Date();
  const todayKey = formatDateKey(today);
  const todayWeekday = getWeekdayFromDate(today);

  const hasUnmarkedAttendanceToday = useMemo(() => {
    if (!todayWeekday) return false;
    const todaySlots = timetableSlots.filter((s) => s.weekday === todayWeekday);
    if (todaySlots.length === 0) return false;
    const markedSlotIds = new Set(
      attendanceRecords.filter((r) => r.date === todayKey).map((r) => r.slotId)
    );
    return todaySlots.some((s) => !markedSlotIds.has(s.id));
  }, [todayWeekday, todayKey, timetableSlots, attendanceRecords]);

  const hasIncompleteHabitsToday = useMemo(() => {
    const activeHabits = habits.filter((h) => !h.isArchived);
    if (activeHabits.length === 0) return false;
    const key = getOffsetDateKey(0);
    return activeHabits.some(
      (h) => !completions.some((c) => c.habitId === h.id && c.date === key)
    );
  }, [habits, completions]);

  useEffect(() => {
    if (isExpoGo()) return;
    syncScheduledNotifications({
      preferences,
      deadlines,
      hasUnmarkedAttendanceToday,
      hasIncompleteHabitsToday,
    });
  }, [preferences, deadlines, hasUnmarkedAttendanceToday, hasIncompleteHabitsToday]);

  const updatePreferences = (patch: Partial<NotificationPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(PREFS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const persistHistory = (next: NotificationItem[]) => {
    setHistory(next);
    AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next)).catch(() => {});
  };

  const markAsRead = (id: string) => {
    persistHistory(history.map((item) => (item.id === id ? { ...item, read: true } : item)));
  };

  const markAllAsRead = () => {
    persistHistory(history.map((item) => ({ ...item, read: true })));
  };

  const clearHistory = () => {
    persistHistory([]);
  };

  const unreadCount = useMemo(
    () => history.filter((item) => !item.read).length,
    [history]
  );

  return (
    <NotificationsContext.Provider
      value={{
        preferences,
        history,
        unreadCount,
        updatePreferences,
        markAsRead,
        markAllAsRead,
        clearHistory,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
}
