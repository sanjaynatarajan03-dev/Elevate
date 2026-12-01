import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { DEMO_MODE_ENABLED, useDemo } from '@/context/DemoContext';
import { radius, spacing, typography, useTheme } from '@/theme';

const BRAND_PRIMARY = '#0D9488';
const BRAND_MINT_LIGHT = '#E6FFFA';
const BRAND_MINT_DARK = '#134E4A';

export default function LoginScreen() {
  const { colors, isDark } = useTheme();
  const { signIn, resendConfirmation } = useAuth();
  const { enterDemoMode } = useDemo();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [loading, setLoading] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (loading) return;
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    setError(null);
    setUnverifiedEmail(null);
    const result = await signIn(email.trim(), password);
    setLoading(false);

    if (!result.ok) {
      const msg = result.error ?? 'Failed to sign in.';
      setError(msg);
      if (msg.toLowerCase().includes('verify your email')) {
        setUnverifiedEmail(email.trim());
      }
      return;
    }
    router.replace('/(tabs)');
  };

  const handleResendVerificationOtp = async () => {
    if (loading || !unverifiedEmail) return;
    setLoading(true);
    setError(null);
    const result = await resendConfirmation(unverifiedEmail);
    setLoading(false);
    if (!result.ok) {
      setError(result.error ?? 'Could not resend verification code.');
      return;
    }
    router.push({
      pathname: '/(auth)/verify-otp',
      params: { email: unverifiedEmail, type: 'signup' },
    });
  };

  const handleDemo = async () => {
    if (loading) return;
    await enterDemoMode();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Branding Header */}
          <View style={styles.brandSection}>
            <Image
              source={require('../../../assets/branding/elevate-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.eyebrow}>ELEVATE</Text>
            <Text style={[styles.heading, { color: colors.text }]}>
              Ready to Rise?
            </Text>
            <Text style={[styles.subheading, { color: colors.textMuted }]}>
              Your goals. Your growth. Your Elevate.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.formSection}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Email</Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: colors.surface,
                    borderColor: focusedField === 'email' ? BRAND_PRIMARY : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={focusedField === 'email' ? BRAND_PRIMARY : colors.textMuted}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="student@university.edu"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.text }]}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={[styles.label, { color: colors.text }]}>Password</Text>
                <Pressable onPress={() => router.push('/(auth)/forgot-password')} hitSlop={8}>
                  <Text style={styles.forgotLink}>Forgot password?</Text>
                </Pressable>
              </View>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: colors.surface,
                    borderColor: focusedField === 'password' ? BRAND_PRIMARY : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={focusedField === 'password' ? BRAND_PRIMARY : colors.textMuted}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  secureTextEntry={!showPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.text }]}
                />
                <Pressable onPress={() => setShowPassword((p) => !p)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
            </View>

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: colors.errorSoft }]}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
                <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
              </View>
            ) : null}

            {/* Primary Sign In */}
            <Pressable
              onPress={handleLogin}
              disabled={loading}
              style={({ pressed }) => [
                styles.primaryBtn,
                loading && styles.disabled,
                pressed && !loading && { opacity: 0.9 },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Sign In</Text>
              )}
            </Pressable>

            {unverifiedEmail ? (
              <Pressable
                onPress={handleResendVerificationOtp}
                disabled={loading}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: BRAND_PRIMARY,
                  },
                  pressed && !loading && { opacity: 0.85 },
                ]}
              >
                <Text style={[styles.secondaryBtnText, { color: BRAND_PRIMARY }]}>
                  Resend Verification OTP
                </Text>
              </Pressable>
            ) : null}

            {/* Subtle Demo Mode */}
            {DEMO_MODE_ENABLED ? (
              <Pressable
                onPress={handleDemo}
                disabled={loading}
                style={({ pressed }) => [
                  styles.demoBtn,
                  {
                    backgroundColor: isDark ? BRAND_MINT_DARK : BRAND_MINT_LIGHT,
                  },
                  pressed && !loading && { opacity: 0.85 },
                ]}
              >
                <Text
                  style={[
                    styles.demoBtnText,
                    { color: isDark ? '#5EEAD4' : '#0F766E' },
                  ]}
                >
                  Explore Demo Mode
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textMuted }]}>
              New to Elevate?
            </Text>
            <Pressable onPress={() => router.push('/(auth)/register')} hitSlop={8}>
              <Text style={styles.createAccountLink}>Create Account</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    gap: spacing.xxl,
  },
  brandSection: {
    gap: spacing.xs,
  },
  logo: {
    width: 56,
    height: 56,
    marginBottom: spacing.xs,
  },
  eyebrow: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    letterSpacing: 1.6,
    color: BRAND_PRIMARY,
  },
  heading: {
    fontSize: typography.size.xxl,
    fontWeight: typography.weight.bold,
  },
  subheading: {
    fontSize: typography.size.sm,
    lineHeight: typography.size.sm * typography.lineHeight.normal,
  },
  formSection: {
    gap: spacing.md,
  },
  fieldGroup: {
    gap: spacing.xs + 2,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  forgotLink: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: BRAND_PRIMARY,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.2,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 48,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: typography.size.sm,
    height: '100%',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  errorText: {
    flex: 1,
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  primaryBtn: {
    height: 50,
    borderRadius: radius.md,
    backgroundColor: BRAND_PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
  },
  disabled: {
    opacity: 0.6,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.xs,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  secondaryBtn: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  secondaryBtnText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  demoBtn: {
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoBtnText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  footerText: {
    fontSize: typography.size.sm,
  },
  createAccountLink: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: BRAND_PRIMARY,
  },
});
