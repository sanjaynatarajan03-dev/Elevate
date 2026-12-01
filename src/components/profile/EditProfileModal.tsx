import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton, SecondaryButton } from '@/components/ui';
import { StudentProfile } from '@/context/ProfileContext';
import { radius, spacing, typography, useTheme } from '@/theme';

export interface EditProfileModalProps {
  visible: boolean;
  profile: StudentProfile;
  onClose: () => void;
  onSave: (next: StudentProfile) => void;
}

export function EditProfileModal({
  visible,
  profile,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const { colors } = useTheme();
  const [name, setName] = useState(profile.name);
  const [collegeName, setCollegeName] = useState(profile.collegeName);
  const [department, setDepartment] = useState(profile.department);
  const [academicYear, setAcademicYear] = useState(profile.academicYear);
  const [bio, setBio] = useState(profile.bio);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(profile.name);
      setCollegeName(profile.collegeName);
      setDepartment(profile.department);
      setAcademicYear(profile.academicYear);
      setBio(profile.bio);
      setError(null);
    }
  }, [visible, profile]);

  const handleSave = () => {
    if (!name.trim()) {
      setError('Student name is required.');
      return;
    }
    onSave({ name, collegeName, department, academicYear, bio });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.heading, { color: colors.text }]}>Edit Profile</Text>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.form}>
            <Text style={[styles.label, { color: colors.textMuted }]}>Student Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>College Name</Text>
            <TextInput
              value={collegeName}
              onChangeText={setCollegeName}
              placeholder="e.g., State University"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>Department</Text>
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

            <Text style={[styles.label, { color: colors.textMuted }]}>Academic Year</Text>
            <TextInput
              value={academicYear}
              onChangeText={setAcademicYear}
              placeholder="e.g., Year 3 / Semester 5"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>Short Bio</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Goals or focus areas"
              placeholderTextColor={colors.textMuted}
              multiline
              style={[
                styles.input,
                styles.textArea,
                { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
              ]}
            />

            {error ? (
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <SecondaryButton title="Cancel" onPress={onClose} style={styles.footerBtn} />
            <PrimaryButton title="Save" onPress={handleSave} style={styles.footerBtn} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    maxHeight: '88%',
    gap: spacing.md,
  },
  heading: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  form: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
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
    paddingVertical: spacing.sm,
    fontSize: typography.size.sm,
  },
  textArea: {
    minHeight: 64,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerBtn: {
    flex: 1,
  },
});
