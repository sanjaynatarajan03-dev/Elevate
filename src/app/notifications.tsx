import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AppCard,
  EmptyState,
  ScreenContainer,
  StatusBadge,
} from '@/components/ui';
import { useNotifications } from '@/context/NotificationsContext';
import { spacing, typography, useTheme } from '@/theme';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { history, unreadCount, markAsRead, markAllAsRead, clearHistory } =
    useNotifications();

  const handleClear = () => {
    Alert.alert(
      'Clear Notifications',
      'Remove all notification history?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearHistory },
      ]
    );
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]}>Notifications</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {unreadCount} unread
          </Text>
        </View>
        {history.length > 0 ? (
          <View style={styles.headerActions}>
            <Pressable onPress={markAllAsRead} hitSlop={8}>
              <Text style={[styles.actionLink, { color: colors.primary }]}>
                Read all
              </Text>
            </Pressable>
            <Pressable onPress={handleClear} hitSlop={8}>
              <Text style={[styles.actionLink, { color: colors.error }]}>Clear</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {history.length === 0 ? (
        <AppCard>
          <EmptyState
            iconName="notifications-off-outline"
            title="No notifications yet"
            description="Reminders for deadlines, attendance, and habits will appear here."
          />
        </AppCard>
      ) : (
        <View style={styles.list}>
          {history.map((item) => (
            <AppCard
              key={item.id}
              onPress={() => markAsRead(item.id)}
              style={
                !item.read
                  ? { ...styles.card, borderColor: colors.primary }
                  : styles.card
              }
            >
              <View style={styles.topRow}>
                <StatusBadge
                  label={item.category}
                  variant={item.read ? 'neutral' : 'primary'}
                />
                <Text style={[styles.dateText, { color: colors.textMuted }]}>
                  {new Date(item.date).toLocaleDateString()}
                </Text>
              </View>
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {item.title}
              </Text>
              <Text style={[styles.itemDesc, { color: colors.textMuted }]}>
                {item.description}
              </Text>
            </AppCard>
          ))}
        </View>
      )}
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
  headerActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionLink: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 11,
  },
  itemTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  itemDesc: {
    fontSize: typography.size.xs,
  },
});
