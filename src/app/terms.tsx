import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard, ScreenContainer } from '@/components/ui';
import { spacing, typography, useTheme } from '@/theme';

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: 'By creating an account or using Elevate, you agree to these Terms & Conditions. If you do not agree, please discontinue use of the application.',
  },
  {
    title: '2. Description of Elevate',
    body: 'Elevate is a student productivity and personal growth companion developed by an individual developer. It helps students track class timetables, attendance, deadlines, habits, and personal progress.',
  },
  {
    title: '3. User Responsibilities',
    body: 'You are responsible for using Elevate lawfully and for maintaining accurate personal academic records, timetables, and attendance entries.',
  },
  {
    title: '4. Account Registration and Security',
    body: 'You must provide a valid email address and keep your login credentials confidential. You are responsible for activity performed under your account.',
  },
  {
    title: '5. Attendance, Timetable, Tasks, Habits and Other App Data',
    body: 'Data you enter—including subjects, weekly timetables, Saturday working-day decisions, attendance records, deadlines, and habits—is stored to provide app functionality across sessions.',
  },
  {
    title: '6. Moodle Integration and User-Provided Calendar Links',
    body: 'If you connect a Moodle iCal calendar URL, Elevate fetches and filters calendar events to help surface submission deadlines. You are responsible for ensuring you have permission to use any calendar URL you provide.',
  },
  {
    title: '7. Data Accuracy and User Responsibility',
    body: 'Attendance percentages, reminders, and synced deadlines are provided for convenience only. Elevate does not guarantee institutional attendance accuracy or official academic compliance; always verify with your institution.',
  },
  {
    title: '8. Service Availability and Changes',
    body: 'Elevate is provided on an "as is" and "as available" basis without guarantees of uninterrupted availability. Features may be updated, modified, or discontinued at any time.',
  },
  {
    title: '9. Limitation of Liability',
    body: 'To the maximum extent permitted by law, the developer of Elevate shall not be liable for any indirect, incidental, or consequential damages, missed deadlines, or academic outcomes resulting from use of the app.',
  },
  {
    title: '10. Termination and Account Use',
    body: 'You may stop using Elevate and sign out at any time. Self-service in-app account deletion is not currently available; you may contact support for assistance.',
  },
  {
    title: '11. Changes to These Terms',
    body: 'These Terms & Conditions may be updated periodically. Continued use of Elevate after updates constitutes acceptance of the revised terms.',
  },
  {
    title: '12. Contact Information',
    body: 'For questions or support regarding Elevate, contact: sanjaynatarajan03@gmail.com',
  },
];

export default function TermsScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>Terms & Conditions</Text>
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
