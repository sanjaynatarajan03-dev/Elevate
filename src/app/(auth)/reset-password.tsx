import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard, PrimaryButton, ScreenContainer } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { radius, spacing, typography, useTheme } from '@/theme';

export default function ResetPasswordScreen() {
  const { colors } = useTheme();
  const { updatePassword, session, signOut } = useAuth();
  const router = useRouter();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleUpdatePassword = async () => {
    if (loading) return;
    if (!session) {
      setError('Your recovery session has expired. Please request a new password reset link.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError(null);
    const result = await updatePassword(password);
    setLoading(false);

    if (!result.ok) {
      setError(result.error ?? 'Could not update password.');
      return;
    }

    setSuccess(true);
    await signOut();
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Reset Password</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Enter a new password for your Elevate account
        </Text>
      </View>

      <AppCard style={styles.card}>
        {success ? (
          <View style={styles.successBox}>
            <Text style={[styles.successText, { color: colors.success }]}>
              Your password has been updated successfully. You can now sign in with your new
              password.
            </Text>
            <PrimaryButton
              title="Back to Sign In"
              onPress={() => router.replace('/(auth)/login')}
            />
          </View>
        ) : (
          <>
            <Text style={[styles.label, { color: colors.text }]}>New Password</Text>
            <View
              style={[
                styles.passwordWrap,
                { borderColor: colors.border, backgroundColor: colors.background },
              ]}
            >
              <TextInput
                style={[styles.passwordInput, { color: colors.text }]}
                placeholder="At least 6 characters"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
              />
              <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>

            <Text style={[styles.label, { color: colors.text }]}>Confirm New Password</Text>
            <View
              style={[
                styles.passwordWrap,
                { borderColor: colors.border, backgroundColor: colors.background },
              ]}
            >
              <TextInput
                style={[styles.passwordInput, { color: colors.text }]}
                placeholder="Re-enter your new password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <Pressable onPress={() => setShowConfirm((prev) => !prev)} hitSlop={8}>
                <Ionicons
                  name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>

            {error ? <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text> : null}

            <PrimaryButton
              title={loading ? 'Updating...' : 'Update Password'}
              onPress={handleUpdatePassword}
              disabled={loading}
            />
          </>
        )}
      </AppCard>

      {!success ? (
        <View style={styles.footer}>
          <Pressable onPress={() => router.replace('/(auth)/login')} hitSlop={8}>
            <Text style={[styles.linkText, { color: colors.primary }]}>Back to Sign In</Text>
          </Pressable>
        </View>
      ) : null}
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
    marginTop: spacing.xs,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    fontSize: typography.size.sm,
  },
  errorText: {
    fontSize: typography.size.xs,
  },
  successBox: {
    gap: spacing.md,
  },
  successText: {
    fontSize: typography.size.sm,
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
  },
  linkText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
});
