import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography, useTheme } from '@/theme';

export interface WelcomeHeaderProps {
  studentName: string;
  onProfilePress: () => void;
  onNotificationsPress?: () => void;
  unreadCount?: number;
}

function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function WelcomeHeader({
  studentName,
  onProfilePress,
  onNotificationsPress,
  unreadCount = 0,
}: WelcomeHeaderProps) {
  const { colors } = useTheme();
  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const dateLabel = getFormattedDate(now);

  return (
    <View style={styles.container}>
      <View style={styles.textGroup}>
        <Text style={[styles.dateText, { color: colors.textMuted }]}>
          {dateLabel}
        </Text>
        <Text style={[styles.greetingText, { color: colors.text }]} numberOfLines={1}>
          {greeting}
        </Text>
      </View>

      {onNotificationsPress ? (
        <Pressable
          onPress={onNotificationsPress}
          accessibilityLabel="Open notifications"
          style={({ pressed }) => [
            styles.profileButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
            pressed && { opacity: 0.75 },
          ]}
        >
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
          {unreadCount > 0 ? (
            <View style={[styles.badgeDot, { backgroundColor: colors.error }]} />
          ) : null}
        </Pressable>
      ) : null}

      <Pressable
        onPress={onProfilePress}
        accessibilityLabel="Open profile"
        style={({ pressed }) => [
          styles.profileButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          pressed && { opacity: 0.75 },
        ]}
      >
        <Ionicons name="person-outline" size={20} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  dateText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
  },
  greetingText: {
    fontSize: typography.size.xxl,
    fontWeight: typography.weight.bold,
  },
  profileButton: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
