import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppCard, PrimaryButton, ScreenContainer } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { radius, spacing, typography, useTheme } from '@/theme';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const { resetPassword } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async () => {
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    const result = await resetPassword(email.trim());
    setLoading(false);

    if (!result.ok) {
      setError(result.error ?? 'Could not send reset email.');
      return;
    }
    router.push({
      pathname: '/(auth)/verify-otp',
      params: { email: email.trim(), type: 'recovery' },
    });
  };

  return (
    <ScreenContainer scrollable={false} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Reset Password</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Enter your email to receive an 8-digit recovery code
        </Text>
      </View>

      <AppCard style={styles.card}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="student@university.edu"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
          ]}
        />

        {error ? (
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        ) : null}
        {message ? (
          <Text style={[styles.successText, { color: colors.success }]}>{message}</Text>
        ) : null}

        <PrimaryButton
          title={loading ? 'Sending...' : 'Send OTP'}
          onPress={handleReset}
          disabled={loading}
        />

        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={[styles.linkText, { color: colors.primary }]}>Back to Sign In</Text>
        </Pressable>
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
    fontSize: typography.size.xxxl,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    fontSize: typography.size.sm,
  },
  card: {
    gap: spacing.md,
  },
  label: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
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
  successText: {
    fontSize: typography.size.xs,
  },
  linkText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    textAlign: 'center',
  },
});
