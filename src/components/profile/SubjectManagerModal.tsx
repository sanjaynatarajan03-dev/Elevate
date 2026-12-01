import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton, SecondaryButton } from '@/components/ui';
import { useAttendance } from '@/context/AttendanceContext';
import { radius, spacing, typography, useTheme } from '@/theme';
import { Subject } from '@/types/attendance';

export interface SubjectManagerModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SubjectManagerModal({ visible, onClose }: SubjectManagerModalProps) {
  const { colors } = useTheme();
  const {
    subjects,
    timetableSlots,
    attendanceRecords,
    addSubject,
    updateSubject,
    deleteSubject,
  } = useAttendance();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setCode('');
    setName('');
    setError(null);
  };

  const handleSave = () => {
    if (!code.trim() || !name.trim()) {
      setError('Both subject code and name are required.');
      return;
    }
    if (editingId) {
      updateSubject(editingId, { code, name });
    } else {
      addSubject({ code, name });
    }
    resetForm();
  };

  const handleEdit = (subject: Subject) => {
    setEditingId(subject.id);
    setCode(subject.code);
    setName(subject.name);
    setError(null);
  };

  const confirmDelete = (subject: Subject) => {
    const slotCount = timetableSlots.filter((s) => s.subjectId === subject.id).length;
    const recordCount = attendanceRecords.filter((r) => r.subjectId === subject.id).length;

    const warning =
      slotCount > 0 || recordCount > 0
        ? `This subject is referenced by ${slotCount} timetable period(s) and ${recordCount} attendance record(s). Deleting it will remove its timetable periods, while historical attendance records will be preserved.`
        : `Delete ${subject.code} — ${subject.name}?`;

    Alert.alert('Delete Subject', warning, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteSubject(subject.id);
          if (editingId === subject.id) resetForm();
        },
      },
    ]);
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
          <Text style={[styles.heading, { color: colors.text }]}>Manage Subjects</Text>

          <View style={styles.formBox}>
            <View style={styles.row}>
              <TextInput
                value={code}
                onChangeText={setCode}
                placeholder="Code (e.g. CS301)"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  styles.codeInput,
                  { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                ]}
              />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Subject Name"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  styles.nameInput,
                  { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                ]}
              />
            </View>
            {error ? (
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            ) : null}
            <View style={styles.row}>
              {editingId ? (
                <SecondaryButton title="Cancel Edit" onPress={resetForm} style={styles.flexBtn} />
              ) : null}
              <PrimaryButton
                title={editingId ? 'Update Subject' : 'Add Subject'}
                onPress={handleSave}
                style={styles.flexBtn}
              />
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {subjects.map((sub) => (
              <View
                key={sub.id}
                style={[
                  styles.subjectRow,
                  { backgroundColor: colors.background, borderColor: colors.border },
                ]}
              >
                <View style={styles.subjectInfo}>
                  <Text style={[styles.subjectCode, { color: colors.primary }]}>{sub.code}</Text>
                  <Text style={[styles.subjectName, { color: colors.text }]} numberOfLines={1}>
                    {sub.name}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <Pressable onPress={() => handleEdit(sub)} hitSlop={8}>
                    <Ionicons name="create-outline" size={18} color={colors.primary} />
                  </Pressable>
                  <Pressable onPress={() => confirmDelete(sub)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </Pressable>
                </View>
              </View>
            ))}
          </ScrollView>

          <SecondaryButton title="Done" onPress={onClose} />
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
  formBox: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.size.sm,
  },
  codeInput: {
    flex: 1,
  },
  nameInput: {
    flex: 2,
  },
  flexBtn: {
    flex: 1,
  },
  errorText: {
    fontSize: typography.size.xs,
  },
  list: {
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  subjectInfo: {
    flex: 1,
    gap: 2,
  },
  subjectCode: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
  },
  subjectName: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
