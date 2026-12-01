import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  AppCard,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from '@/components/ui';
import {
  deleteMoodleConnection,
  getMoodleConnectionStatus,
  saveMoodleConnection,
  validateMoodleUrl,
} from '@/services/moodleService';
import { radius, spacing, typography, useTheme } from '@/theme';

export function MoodleIntegrationCard() {
  const { colors } = useTheme();
  const [connected, setConnected] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [feedUrl, setFeedUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMoodleConnectionStatus().then((res) => {
      if (res.data) {
        setConnected(res.data.connected);
        setLastSyncedAt(res.data.lastSyncedAt);
      }
    });
  }, []);

  const handleSave = async () => {
    const check = validateMoodleUrl(feedUrl);
    if (!check.ok) {
      setError(check.error ?? 'Invalid Moodle URL.');
      return;
    }

    setLoading(true);
    setError(null);
    const res = await saveMoodleConnection(feedUrl);
    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setConnected(true);
    setFeedUrl(''); // Never keep or display the saved URL in client state
    Alert.alert('Moodle Connected', 'Your calendar subscription URL is encrypted and saved.');
  };

  const handleRemove = () => {
    Alert.alert(
      'Remove Moodle Connection',
      'This will delete your stored Moodle calendar URL. Previously imported deadlines will remain.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            const res = await deleteMoodleConnection();
            setLoading(false);
            if (res.error) {
              setError(res.error);
              return;
            }
            setConnected(false);
            setLastSyncedAt(null);
          },
        },
      ]
    );
  };

  return (
    <AppCard style={styles.card}>
      <View style={styles.topRow}>
        <Text style={[styles.title, { color: colors.text }]}>
          Moodle Calendar (lms.ssn.edu.in)
        </Text>
        <StatusBadge
          label={connected ? 'Connected' : 'Not Connected'}
          variant={connected ? 'success' : 'neutral'}
        />
      </View>

      {lastSyncedAt ? (
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          Last synced: {new Date(lastSyncedAt).toLocaleString()}
        </Text>
      ) : null}

      <Text style={[styles.instructions, { color: colors.textMuted }]}>
        In Moodle → Calendar → Export Calendar → All events → Get calendar URL, then paste the HTTPS link below.
      </Text>

      <TextInput
        value={feedUrl}
        onChangeText={(t) => {
          setFeedUrl(t);
          setError(null);
        }}
        placeholder={
          connected
            ? 'Paste new URL to update connection'
            : 'https://lms.ssn.edu.in/calendar/export_execute.php?...'
        }
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.background,
            borderColor: colors.border,
          },
        ]}
      />

      <Text style={[styles.privacy, { color: colors.textMuted }]}>
        Privacy: This URL grants read access to your calendar feed. It is encrypted with AES-256-GCM on the server and never displayed again.
      </Text>

      {error ? (
        <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
      ) : null}

      <PrimaryButton
        title={
          loading
            ? 'Saving...'
            : connected
            ? 'Update Moodle Connection'
            : 'Save Moodle Connection'
        }
        onPress={handleSave}
        disabled={loading}
      />

      {connected ? (
        <SecondaryButton
          title="Remove Connection"
          onPress={handleRemove}
          disabled={loading}
        />
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  meta: {
    fontSize: typography.size.xs,
  },
  instructions: {
    fontSize: typography.size.xs,
    lineHeight: typography.size.xs * typography.lineHeight.normal,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.size.xs,
  },
  privacy: {
    fontSize: 11,
    lineHeight: 15,
  },
  errorText: {
    fontSize: typography.size.xs,
  },
});
