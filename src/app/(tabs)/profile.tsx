import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import {
  AppCard,
  PrimaryButton,
  ScreenContainer,
  SecondaryButton,
  SectionHeader,
  StatusBadge,
} from '@/components/ui';
import { EditProfileModal } from '@/components/profile/EditProfileModal';
import { SubjectManagerModal } from '@/components/profile/SubjectManagerModal';
import { ImportBackupModal } from '@/components/profile/ImportBackupModal';
import { MoodleIntegrationCard } from '@/components/profile/MoodleIntegrationCard';
import { NotificationSettingsCard } from '@/components/profile/NotificationSettingsCard';
import { useAttendance } from '@/context/AttendanceContext';
import { useAuth } from '@/context/AuthContext';
import { useDemo } from '@/context/DemoContext';
import { useDeadlines } from '@/context/DeadlinesContext';
import { useProfile } from '@/context/ProfileContext';
import { useProgress } from '@/context/ProgressContext';
import { radius, spacing, ThemeMode, typography, useTheme } from '@/theme';
import { createBackupPayload, ElevateBackup } from '@/utils/backupUtils';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProfileScreen() {
  const { colors, mode, setMode } = useTheme();
  const router = useRouter();
  const { user, isConfigured, signOut } = useAuth();
  const { isDemoMode, exitDemoMode } = useDemo();
  const { profile, updateProfile, resetProfile } = useProfile();
  const {
    subjects,
    timetableSlots,
    attendanceRecords,
    targetPercentage,
    setTargetPercentage,
    resetTimetable,
    replaceAttendanceData,
    resetAttendanceData,
  } = useAttendance();
  const { deadlines, replaceDeadlines, resetDeadlines } = useDeadlines();
  const {
    habits,
    completions,
    exercises,
    replaceProgressData,
    resetProgressData,
  } = useProgress();

  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [subjectModalVisible, setSubjectModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [targetInput, setTargetInput] = useState(String(targetPercentage));
  const [targetError, setTargetError] = useState<string | null>(null);

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  const handleSaveTarget = () => {
    const parsed = parseInt(targetInput, 10);
    if (isNaN(parsed) || parsed < 1 || parsed > 100) {
      setTargetError('Enter a percentage between 1 and 100.');
      return;
    }
    setTargetError(null);
    setTargetPercentage(parsed);
    Alert.alert('Updated', `Minimum attendance target set to ${parsed}%.`);
  };

  const handleResetTimetable = () => {
    Alert.alert(
      'Reset Timetable',
      'This will clear all scheduled weekly periods (Mon–Fri). Your attendance history will be preserved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Timetable',
          style: 'destructive',
          onPress: () => {
            resetTimetable();
            Alert.alert('Timetable Reset', 'All weekly timetable periods have been cleared.');
          },
        },
      ]
    );
  };

  const handleExportBackup = async () => {
    try {
      const payload = createBackupPayload({
        profile,
        targetPercentage,
        subjects,
        timetableSlots,
        attendanceRecords,
        deadlines,
        habits,
        completions,
        exercises,
      });
      await Share.share({
        title: 'Elevate Backup',
        message: JSON.stringify(payload, null, 2),
      });
    } catch {
      Alert.alert('Export Failed', 'Could not export backup data.');
    }
  };

  const handleImportBackup = (backup: ElevateBackup) => {
    updateProfile(backup.profile);
    replaceAttendanceData({
      subjects: backup.attendance.subjects,
      timetableSlots: backup.attendance.timetableSlots,
      attendanceRecords: backup.attendance.attendanceRecords,
      targetPercentage: backup.attendance.targetPercentage,
    });
    setTargetInput(String(backup.attendance.targetPercentage));
    replaceDeadlines(backup.deadlines);
    replaceProgressData({
      habits: backup.progress.habits,
      completions: backup.progress.completions,
      exercises: backup.progress.exercises,
    });
    Alert.alert('Import Successful', 'Your Elevate data has been restored.');
  };

  const handleResetAllData = () => {
    Alert.alert(
      'Reset Application Data',
      'This will permanently remove all locally stored profile, subjects, timetable, attendance, deadlines, habits, and workout data.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: () => {
            resetProfile();
            resetAttendanceData();
            resetDeadlines();
            resetProgressData();
            setTargetInput('75');
            Alert.alert('Reset Complete', 'All local application data has been cleared.');
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]}>Profile & Settings</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Preferences, academics & local backup
          </Text>
        </View>
      </View>

      {/* Student Profile Card */}
      <AppCard style={styles.profileCard}>
        <View style={styles.profileTop}>
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {getInitials(profile.name)}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
              {profile.name}
            </Text>
            {user?.email ? (
              <Text style={[styles.secondaryMeta, { color: colors.textMuted }]} numberOfLines={1}>
                {user.email}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={[styles.groupDivider, { backgroundColor: colors.border }]} />

        <View style={styles.infoGroup}>
          <Text style={[styles.groupLabel, { color: colors.primary }]}>Personal Information</Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.textMuted }]}>Full Name</Text>
            <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={2}>
              {profile.name}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.textMuted }]}>Email</Text>
            <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={2}>
              {user?.email ?? 'Demo Account'}
            </Text>
          </View>
        </View>

        <View style={[styles.groupDivider, { backgroundColor: colors.border }]} />

        <View style={styles.infoGroup}>
          <Text style={[styles.groupLabel, { color: colors.primary }]}>College Information</Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.textMuted }]}>College</Text>
            <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={2}>
              {profile.collegeName || 'Not set'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.textMuted }]}>Department</Text>
            <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={2}>
              {profile.department || 'Not set'}
            </Text>
          </View>
        </View>

        <View style={[styles.groupDivider, { backgroundColor: colors.border }]} />

        <View style={styles.infoGroup}>
          <Text style={[styles.groupLabel, { color: colors.primary }]}>Academic Information</Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoKey, { color: colors.textMuted }]}>Academic Year</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {profile.academicYear || 'Not set'}
            </Text>
          </View>
        </View>

        {profile.bio ? (
          <>
            <View style={[styles.groupDivider, { backgroundColor: colors.border }]} />
            <Text style={[styles.bio, { color: colors.textMuted }]}>{profile.bio}</Text>
          </>
        ) : null}

        <View style={styles.editBtnWrap}>
          <SecondaryButton title="Edit Profile" onPress={() => setEditProfileVisible(true)} />
        </View>
      </AppCard>

      {/* Appearance Settings */}
      <SectionHeader title="Appearance" />
      <AppCard style={styles.cardGap}>
        <View
          style={[
            styles.segmentedTrack,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          {(['light', 'dark', 'system'] as ThemeMode[]).map((item) => {
            const active = mode === item;
            return (
              <Pressable
                key={item}
                onPress={() => setMode(item)}
                style={[
                  styles.segmentBtn,
                  active && { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: active ? colors.textInverse : colors.textMuted },
                  ]}
                >
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </AppCard>

      {/* Academic Settings */}
      <SectionHeader title="Academic Settings" />
      <AppCard style={styles.cardGap}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>
          Minimum Attendance Target
        </Text>
        <View style={styles.targetRow}>
          <TextInput
            value={targetInput}
            onChangeText={(t) => {
              setTargetInput(t);
              setTargetError(null);
            }}
            keyboardType="number-pad"
            placeholder="75"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.targetInput,
              {
                color: colors.text,
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          />
          <PrimaryButton title="Apply" onPress={handleSaveTarget} style={styles.applyBtn} />
        </View>
        {targetError ? (
          <Text style={[styles.errorText, { color: colors.error }]}>{targetError}</Text>
        ) : null}

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <SecondaryButton
          title={`Manage Subjects (${subjects.length})`}
          onPress={() => setSubjectModalVisible(true)}
        />
      </AppCard>

      {/* Timetable Section */}
      <SectionHeader title="Timetable" />
      <AppCard style={styles.cardGap}>
        <Text style={[styles.settingSub, { color: colors.textMuted }]}>
          Clear all scheduled weekly periods while preserving your historical attendance records.
        </Text>
        <Pressable
          onPress={handleResetTimetable}
          style={[
            styles.destructiveRow,
            { backgroundColor: colors.errorSoft, borderColor: colors.error },
          ]}
        >
          <Ionicons name="refresh-outline" size={18} color={colors.error} />
          <Text style={[styles.destructiveText, { color: colors.error }]}>
            Reset Timetable
          </Text>
        </Pressable>
      </AppCard>

      {/* Moodle Integration */}
      <SectionHeader title="Moodle Integration" />
      <MoodleIntegrationCard />

      {/* Notification Settings */}
      <SectionHeader title="Notifications" />
      <NotificationSettingsCard />

      {/* Data & Backup Section */}
      <SectionHeader title="Data & Backup" />
      <AppCard style={styles.cardGap}>
        <Pressable
          onPress={handleExportBackup}
          style={[styles.actionRow, { borderColor: colors.border }]}
        >
          <Ionicons name="share-outline" size={18} color={colors.primary} />
          <Text style={[styles.actionRowText, { color: colors.text }]}>
            Export Backup (JSON)
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </Pressable>

        <Pressable
          onPress={() => setImportModalVisible(true)}
          style={[styles.actionRow, { borderColor: colors.border }]}
        >
          <Ionicons name="download-outline" size={18} color={colors.primary} />
          <Text style={[styles.actionRowText, { color: colors.text }]}>
            Import Backup (JSON)
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </Pressable>

        <Pressable
          onPress={handleResetAllData}
          style={[
            styles.destructiveRow,
            { backgroundColor: colors.errorSoft, borderColor: colors.error },
          ]}
        >
          <Ionicons name="trash-outline" size={18} color={colors.error} />
          <Text style={[styles.destructiveText, { color: colors.error }]}>
            Reset Application Data
          </Text>
        </Pressable>
      </AppCard>

      {/* Account Section */}
      <SectionHeader title="Account" />
      <AppCard style={styles.cardGap}>
        <View style={styles.accountRow}>
          <View style={styles.accountInfo}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>
              {user ? user.email : isDemoMode ? 'Demo Mode (Local Only)' : 'Cloud Sync & Sign In'}
            </Text>
            <Text style={[styles.settingSub, { color: colors.textMuted }]}>
              {user
                ? 'Signed in with Supabase Auth.'
                : isDemoMode
                ? 'Exploring locally without a Supabase account.'
                : isConfigured
                ? 'Not signed in.'
                : 'Configure .env with Supabase keys to enable cloud sync.'}
            </Text>
          </View>
          <StatusBadge
            label={user ? 'Connected' : isDemoMode ? 'Demo Mode' : isConfigured ? 'Signed Out' : 'Local Mode'}
            variant={user ? 'success' : isDemoMode ? 'warning' : 'neutral'}
          />
        </View>
        {isDemoMode ? (
          <SecondaryButton
            title="Exit Demo"
            onPress={() => {
              Alert.alert(
                'Exit Demo Mode',
                'Return to the Welcome screen? Your local demo session will be cleared.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Exit Demo',
                    style: 'destructive',
                    onPress: () => exitDemoMode(),
                  },
                ]
              );
            }}
          />
        ) : null}
        {user ? (
          <SecondaryButton
            title="Sign Out"
            onPress={() => {
              Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
              ]);
            }}
          />
        ) : null}
      </AppCard>

      {/* About Elevate */}
      <SectionHeader title="About Elevate" />
      <AppCard style={styles.cardGap}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>
          Elevate v{appVersion}
        </Text>
        <Text style={[styles.settingSub, { color: colors.textMuted }]}>
          Student productivity and personal growth companion for attendance, deadlines, and daily habits.
        </Text>
        <Pressable onPress={() => router.push('/terms')} style={styles.actionRow}>
          <Ionicons name="document-text-outline" size={18} color={colors.text} />
          <Text style={[styles.actionRowText, { color: colors.text }]}>Terms & Conditions</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
        <View style={[styles.groupDivider, { backgroundColor: colors.border }]} />
        <Pressable onPress={() => router.push('/privacy')} style={styles.actionRow}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.text} />
          <Text style={[styles.actionRowText, { color: colors.text }]}>Privacy Policy</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      </AppCard>

      <EditProfileModal
        visible={editProfileVisible}
        profile={profile}
        onClose={() => setEditProfileVisible(false)}
        onSave={updateProfile}
      />

      <SubjectManagerModal
        visible={subjectModalVisible}
        onClose={() => setSubjectModalVisible(false)}
      />

      <ImportBackupModal
        visible={importModalVisible}
        onClose={() => setImportModalVisible(false)}
        onImport={handleImportBackup}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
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
  profileCard: {
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  profileInfo: {
    flex: 1,
    flexShrink: 1,
    gap: 2,
  },
  name: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  secondaryMeta: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  groupDivider: {
    height: 1,
    width: '100%',
  },
  infoGroup: {
    gap: spacing.xs,
  },
  groupLabel: {
    fontSize: 11,
    fontWeight: typography.weight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  infoKey: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  infoValue: {
    flex: 1,
    flexShrink: 1,
    textAlign: 'right',
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  editBtnWrap: {
    marginTop: spacing.xs,
  },
  bio: {
    fontSize: typography.size.xs,
    lineHeight: typography.size.xs * typography.lineHeight.normal,
  },
  cardGap: {
    gap: spacing.sm,
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: radius.md,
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
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  settingTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  settingSub: {
    fontSize: typography.size.xs,
    lineHeight: typography.size.xs * typography.lineHeight.normal,
  },
  targetRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  targetInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: typography.size.md,
  },
  applyBtn: {
    height: 44,
    paddingVertical: 0,
    paddingHorizontal: spacing.lg,
  },
  errorText: {
    fontSize: typography.size.xs,
  },
  divider: {
    height: 1,
    width: '100%',
    marginVertical: spacing.xs,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  actionRowText: {
    flex: 1,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
  },
  destructiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  destructiveText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  accountInfo: {
    flex: 1,
    gap: 2,
  },
});
