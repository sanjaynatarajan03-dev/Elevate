import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard, ScreenContainer } from '@/components/ui';
import { spacing, typography, useTheme } from '@/theme';

const SECTIONS = [
  {
    title: '1. Overview',
    body: 'Elevate is developed and maintained by an individual developer. This Privacy Policy explains how your information is handled when you use the Elevate mobile application.',
  },
  {
    title: '2. Information You Provide',
    body: 'When you register and use Elevate, we store your email address, profile details (name, college, department, academic year), timetable, attendance records, deadlines, habits, and optional Moodle iCal URL.',
  },
  {
    title: '3. How Your Data Is Used',
    body: 'Your data is used solely to provide Elevate features, sync your records across sessions, and schedule local reminders on your device. Elevate does not sell your personal data or display third-party advertisements.',
  },
  {
    title: '4. Data Storage and Security',
    body: 'Account and academic data are stored in Supabase with Row Level Security (RLS) so each user can only access their own records. Moodle calendar URLs are encrypted server-side.',
  },
  {
    title: '5. Notifications',
    body: 'If you grant notification permissions, Elevate schedules local reminders on your device for deadlines, attendance, habits, and Saturday working-day checks.',
  },
  {
    title: '6. Contact Information',
    body: 'For privacy questions or data requests, contact: sanjaynatarajan03@gmail.com',
  },
];

export default function PrivacyScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>Privacy Policy</Text>
      </View>

      <AppCard style={styles.card}>
        {SECTIONS.map((sec) => (
          <View key={sec.title} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{sec.title}</Text>
            <Text style={[styles.sectionBody, { color: colors.textMuted }]}>{sec.body}</Text>
          </View>
        ))}
      </AppCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    padding: 4,
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  card: {
    gap: spacing.md,
  },
  section: {
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
  },
  sectionBody: {
    fontSize: typography.size.xs,
    lineHeight: 18,
  },
});
