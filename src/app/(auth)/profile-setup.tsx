import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppCard, PrimaryButton, ScreenContainer } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { radius, spacing, typography, useTheme } from '@/theme';

export default function ProfileSetupScreen() {
  const { colors } = useTheme();
  const { profile, updateProfile } = useProfile();
  const router = useRouter();

  const [name, setName] = useState(profile.name === 'Student' ? '' : profile.name);
  const [collegeName, setCollegeName] = useState(profile.collegeName);
  const [department, setDepartment] = useState(profile.department);
  const [academicYear, setAcademicYear] = useState(profile.academicYear);
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (!name.trim() || !collegeName.trim() || !department.trim() || !academicYear.trim()) {
      setError('Please complete all required academic details.');
      return;
    }

    updateProfile({
      name: name.trim(),
      collegeName: collegeName.trim(),
      department: department.trim(),
      academicYear: academicYear.trim(),
      bio: profile.bio,
    });
    router.replace('/(tabs)');
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Complete Your Profile</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Personalize your academic workspace
        </Text>
      </View>

      <AppCard style={styles.card}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Full Name *</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Alex Johnson"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
          ]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>College / University *</Text>
        <TextInput
          value={collegeName}
          onChangeText={setCollegeName}
          placeholder="e.g., SSN College of Engineering"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
          ]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>Department *</Text>
        <TextInput
          value={department}
          onChangeText={setDepartment}
          placeholder="e.g., Computer Science"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
          ]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>Academic Year & Semester *</Text>
        <TextInput
          value={academicYear}
          onChangeText={setAcademicYear}
          placeholder="e.g., Year 3 • Semester 5"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
          ]}
        />

        {error ? (
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        ) : null}

        <PrimaryButton title="Continue to Elevate" onPress={handleContinue} />
      </AppCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    gap: spacing.xl,
  },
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
  card: {
    gap: spacing.sm,
  },
  label: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    marginTop: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: typography.size.sm,
  },
  errorText: {
    fontSize: typography.size.xs,
  },
});
