import React, { useState } from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton, SecondaryButton } from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import { ElevateBackup, validateBackupJson } from '@/utils/backupUtils';

export interface ImportBackupModalProps {
  visible: boolean;
  onClose: () => void;
  onImport: (backup: ElevateBackup) => void;
}

export function ImportBackupModal({
  visible,
  onClose,
  onImport,
}: ImportBackupModalProps) {
  const { colors } = useTheme();
  const [rawJson, setRawJson] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleValidateAndConfirm = () => {
    const result = validateBackupJson(rawJson);
    if (!result.ok || !result.data) {
      setError(result.error ?? 'Invalid backup.');
      return;
    }

    const backupData = result.data;
    Alert.alert(
      'Restore Backup',
      'This will replace your current profile, subjects, timetable, attendance, deadlines, and progress data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: () => {
            onImport(backupData);
            setRawJson('');
            setError(null);
            onClose();
          },
        },
      ]
    );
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
          <Text style={[styles.heading, { color: colors.text }]}>Import JSON Backup</Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            Paste your previously exported Elevate JSON backup below.
          </Text>

          <TextInput
            value={rawJson}
            onChangeText={(t) => {
              setRawJson(t);
              setError(null);
            }}
            placeholder='{"version": 1, ...}'
            placeholderTextColor={colors.textMuted}
            multiline
            style={[
              styles.input,
              { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
            ]}
          />

          {error ? (
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          ) : null}

          <View style={styles.footer}>
            <SecondaryButton title="Cancel" onPress={onClose} style={styles.footerBtn} />
            <PrimaryButton
              title="Validate & Import"
              onPress={handleValidateAndConfirm}
              style={styles.footerBtn}
            />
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
    gap: spacing.md,
  },
  heading: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
  },
  sub: {
    fontSize: typography.size.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 140,
    maxHeight: 220,
    fontSize: typography.size.xs,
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
