import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { AppCard } from '@/components/ui';
import { useNotifications } from '@/context/NotificationsContext';
import { spacing, typography, useTheme } from '@/theme';

export function NotificationSettingsCard() {
  const { colors } = useTheme();
  const { preferences, updatePreferences } = useNotifications();

  const formatTime = (h: number, m: number) =>
    `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  return (
    <AppCard style={styles.card}>
      <View style={styles.row}>
        <View style={styles.labelCol}>
          <Text style={[styles.title, { color: colors.text }]}>
            Enable Notifications
          </Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            Master toggle for all local reminders
          </Text>
        </View>
        <Switch
          value={preferences.enabled}
          onValueChange={(v) => updatePreferences({ enabled: v })}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.row}>
        <View style={styles.labelCol}>
          <Text style={[styles.title, { color: colors.text }]}>
            Deadline Reminders
          </Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            Notify at 09:00 on due date
          </Text>
        </View>
        <Switch
          value={preferences.deadlineReminders}
          disabled={!preferences.enabled}
          onValueChange={(v) => updatePreferences({ deadlineReminders: v })}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>

      <View style={styles.row}>
        <View style={styles.labelCol}>
          <Text style={[styles.title, { color: colors.text }]}>
            Attendance Reminder
          </Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            Daily at {formatTime(preferences.attendanceHour, preferences.attendanceMinute)} if unmarked
          </Text>
        </View>
        <Switch
          value={preferences.attendanceReminders}
          disabled={!preferences.enabled}
          onValueChange={(v) => updatePreferences({ attendanceReminders: v })}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>

      <View style={styles.row}>
        <View style={styles.labelCol}>
          <Text style={[styles.title, { color: colors.text }]}>
            Habit Reminder
          </Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            Daily at {formatTime(preferences.habitHour, preferences.habitMinute)} for incomplete habits
          </Text>
        </View>
        <Switch
          value={preferences.habitReminders}
          disabled={!preferences.enabled}
          onValueChange={(v) => updatePreferences({ habitReminders: v })}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  labelCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  sub: {
    fontSize: typography.size.xs,
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
