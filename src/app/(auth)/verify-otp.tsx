import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppCard, PrimaryButton, ScreenContainer } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { radius, spacing, typography, useTheme } from '@/theme';

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  if (local.length <= 2) return `${local[0] ?? ''}***@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

export default function VerifyOtpScreen() {
  const { colors } = useTheme();
  const { verifyOtp, resendConfirmation, resetPassword } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; type?: string }>();

  const email = typeof params.email === 'string' ? params.email : '';
  const otpType: 'signup' | 'recovery' =
    params.type === 'recovery' ? 'recovery' : 'signup';

  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async () => {
    if (loading) return;
    const cleaned = token.replace(/\D/g, '');
    if (cleaned.length !== 8) {
      setError('Please enter the 8-digit verification code.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatusMessage(null);
    const result = await verifyOtp(email, cleaned, otpType);
    setLoading(false);

    if (!result.ok) {
      setError(result.error ?? 'Invalid or expired verification code.');
      return;
    }

    if (otpType === 'recovery') {
      router.replace('/(auth)/reset-password');
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleResend = async () => {
    if (resending || cooldown > 0 || !email) return;
    setResending(true);
    setError(null);
    setStatusMessage(null);

    const result =
      otpType === 'recovery'
        ? await resetPassword(email)
        : await resendConfirmation(email);
    setResending(false);

    if (!result.ok) {
      setError(result.error ?? 'Could not resend verification code.');
      return;
    }

    setCooldown(60);
    setStatusMessage('A new 8-digit code has been sent to your email.');
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {otpType === 'recovery' ? 'Verify Recovery Code' : 'Verify Your Email'}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Enter the 8-digit {otpType === 'recovery' ? 'password recovery' : 'signup verification'}{' '}
          code sent to {email ? maskEmail(email) : 'your email address'}
        </Text>
      </View>

      <AppCard style={styles.card}>
        <Text style={[styles.label, { color: colors.text }]}>8-Digit Verification Code</Text>
        <TextInput
          style={[
            styles.otpInput,
            {
              color: colors.text,
              borderColor: colors.border,
              backgroundColor: colors.background,
            },
          ]}
          placeholder="00000000"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          maxLength={8}
          value={token}
          onChangeText={(text) => setToken(text.replace(/\D/g, ''))}
        />

        {error ? <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text> : null}
        {statusMessage ? (
          <Text style={[styles.successText, { color: colors.success }]}>{statusMessage}</Text>
        ) : null}

        <PrimaryButton
          title={loading ? 'Verifying...' : 'Verify Code'}
          onPress={handleVerify}
          disabled={loading || token.replace(/\D/g, '').length !== 8}
        />

        <Pressable
          onPress={handleResend}
          disabled={resending || cooldown > 0 || !email}
          style={[
            styles.resendButton,
            {
              borderColor: colors.primary,
              opacity: resending || cooldown > 0 || !email ? 0.5 : 1,
            },
          ]}
        >
          <Text style={[styles.resendText, { color: colors.primary }]}>
            {resending
              ? 'Sending...'
              : cooldown > 0
                ? `Resend Code (${cooldown}s)`
                : 'Resend Code'}
          </Text>
        </Pressable>
      </AppCard>

      <View style={styles.footer}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={[styles.linkText, { color: colors.textMuted }]}>Change Email</Text>
        </Pressable>
        <Pressable onPress={() => router.replace('/(auth)/login')} hitSlop={8}>
          <Text style={[styles.linkText, { color: colors.primary }]}>Back to Sign In</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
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
  },
  otpInput: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    letterSpacing: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: typography.size.xs,
  },
  successText: {
    fontSize: typography.size.xs,
  },
  resendButton: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  resendText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  linkText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
});
