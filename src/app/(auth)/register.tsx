import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard, PrimaryButton, ScreenContainer } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { radius, spacing, typography, useTheme } from '@/theme';

const ACADEMIC_YEARS = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
] as const;

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { signUp, resendConfirmation } = useAuth();
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState<string>('First Year');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleRegister = async () => {
    if (loading) return;
    if (
      !fullName.trim() ||
      !collegeName.trim() ||
      !department.trim() ||
      !email.trim() ||
      !password
    ) {
      setError('Please complete all required personal and account details.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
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
    const result = await signUp(email.trim(), password, {
      fullName: fullName.trim(),
      collegeName: collegeName.trim(),
      department: department.trim(),
      academicYear,
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error ?? 'Registration failed.');
      return;
    }
    if (result.needsEmailVerification) {
      router.replace({
        pathname: '/(auth)/verify-otp',
        params: { email: email.trim(), type: 'signup' },
      });
      return;
    }
    router.replace('/(tabs)');
  };

  const handleResendConfirmation = async () => {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    setError(null);
    setResendMessage(null);
    const result = await resendConfirmation(email.trim());
    setResending(false);

    if (!result.ok) {
      setError(result.error ?? 'Could not resend confirmation email.');
      return;
    }
    setResendCooldown(60);
    setResendMessage('Confirmation email resent! Please check your inbox.');
  };

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Set up your student profile and Elevate workspace
        </Text>
      </View>

      <AppCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          PERSONAL DETAILS
        </Text>

        <Text style={[styles.label, { color: colors.textMuted }]}>Full Name *</Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          placeholder="Alex Johnson"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
          ]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>College Name *</Text>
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

        <Text style={[styles.label, { color: colors.textMuted }]}>Academic Year *</Text>
        <View style={styles.yearRow}>
          {ACADEMIC_YEARS.map((yr) => {
            const selected = academicYear === yr;
            return (
              <Pressable
                key={yr}
                onPress={() => setAcademicYear(yr)}
                style={[
                  styles.yearChip,
                  {
                    backgroundColor: selected ? colors.primarySoft : colors.background,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.yearText,
                    { color: selected ? colors.primary : colors.textMuted },
                  ]}
                >
                  {yr}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          ACCOUNT DETAILS
        </Text>

        <Text style={[styles.label, { color: colors.textMuted }]}>Email Address *</Text>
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

        <Text style={[styles.label, { color: colors.textMuted }]}>Password *</Text>
        <View
          style={[
            styles.passwordWrap,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            placeholder="At least 6 characters"
            placeholderTextColor={colors.textMuted}
            style={[styles.passwordInput, { color: colors.text }]}
          />
          <Pressable onPress={() => setShowPassword((p) => !p)} hitSlop={8}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={colors.textMuted}
            />
          </Pressable>
        </View>

        <Text style={[styles.label, { color: colors.textMuted }]}>Confirm Password *</Text>
        <View
          style={[
            styles.passwordWrap,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirm}
            placeholder="Repeat password"
            placeholderTextColor={colors.textMuted}
            style={[styles.passwordInput, { color: colors.text }]}
          />
          <Pressable onPress={() => setShowConfirm((p) => !p)} hitSlop={8}>
            <Ionicons
              name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={colors.textMuted}
            />
          </Pressable>
        </View>

        {error ? (
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        ) : null}

        {verificationSent ? (
          <View style={styles.verificationBox}>
            <Text style={[styles.successText, { color: colors.success }]}>
              {resendMessage ??
                'Verification email sent! Please check your inbox and then sign in.'}
            </Text>
            <Pressable
              onPress={handleResendConfirmation}
              disabled={resending || resendCooldown > 0}
              style={[
                styles.resendButton,
                {
                  borderColor: colors.primary,
                  opacity: resending || resendCooldown > 0 ? 0.5 : 1,
                },
              ]}
            >
              <Text style={[styles.resendText, { color: colors.primary }]}>
                {resending
                  ? 'Resending...'
                  : resendCooldown > 0
                    ? `Resend Confirmation Email (${resendCooldown}s)`
                    : 'Resend Confirmation Email'}
              </Text>
            </Pressable>
          </View>
        ) : null}

        <PrimaryButton
          title={loading ? 'Creating account...' : 'Sign Up'}
          onPress={handleRegister}
          disabled={loading}
        />
      </AppCard>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          Already have an account?
        </Text>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={[styles.linkText, { color: colors.primary }]}>Sign In</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xl,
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
  sectionTitle: {
    fontSize: 11,
    fontWeight: typography.weight.bold,
    letterSpacing: 1,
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
  yearRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  yearChip: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  yearText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  divider: {
    height: 1,
    width: '100%',
    marginVertical: spacing.sm,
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
  verificationBox: {
    gap: spacing.sm,
  },
  resendButton: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  resendText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  errorText: {
    fontSize: typography.size.xs,
  },
  successText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  linkText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  footerText: {
    fontSize: typography.size.sm,
  },
});
