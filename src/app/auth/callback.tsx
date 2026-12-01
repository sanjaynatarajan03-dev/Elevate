import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { PrimaryButton, ScreenContainer } from '@/components/ui';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { spacing, typography, useTheme } from '@/theme';

function extractParamsFromUrl(url: string | null): Record<string, string> {
  if (!url) return {};
  const result: Record<string, string> = {};
  const [, queryPart] = url.split('?');
  if (queryPart) {
    const [q, hash] = queryPart.split('#');
    for (const part of [q, hash]) {
      if (!part) continue;
      const searchParams = new URLSearchParams(part);
      searchParams.forEach((value, key) => {
        result[key] = value;
      });
    }
  } else if (url.includes('#')) {
    const [, hash] = url.split('#');
    if (hash) {
      const searchParams = new URLSearchParams(hash);
      searchParams.forEach((value, key) => {
        result[key] = value;
      });
    }
  }
  return result;
}

export default function AuthCallbackScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const routeParams = useLocalSearchParams<Record<string, string>>();
  const incomingUrl = Linking.useURL();

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let isRecoveryEvent = false;

    const { data: authListener } = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        isRecoveryEvent = true;
      }
    }) ?? { data: null };

    async function handleCallback() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setError('Supabase is not configured.');
        return;
      }

      const urlParams = extractParamsFromUrl(incomingUrl);
      const code = routeParams.code ?? urlParams.code;
      const accessToken = routeParams.access_token ?? urlParams.access_token;
      const refreshToken = routeParams.refresh_token ?? urlParams.refresh_token;
      const type = routeParams.type ?? urlParams.type;
      const errorDescription =
        routeParams.error_description ?? urlParams.error_description;

      if (errorDescription) {
        if (active) setError(errorDescription);
        return;
      }

      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          if (active) setError(exchangeError.message);
          return;
        }
      } else if (accessToken && refreshToken) {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (sessionError) {
          if (active) setError(sessionError.message);
          return;
        }
      } else {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          if (active) {
            setError('Invalid or expired authentication link. Please try again.');
          }
          return;
        }
      }

      if (!active) return;
      if (type === 'recovery' || isRecoveryEvent) {
        router.replace('/(auth)/reset-password');
      } else {
        router.replace('/(tabs)');
      }
    }

    handleCallback();

    return () => {
      active = false;
      authListener?.subscription.unsubscribe();
    };
  }, [incomingUrl, routeParams.access_token, routeParams.code, routeParams.error_description, routeParams.refresh_token, routeParams.type, router]);

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      {error ? (
        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.text }]}>Authentication Error</Text>
          <Text style={[styles.message, { color: colors.error }]}>{error}</Text>
          <PrimaryButton
            title="Back to Sign In"
            onPress={() => router.replace('/(auth)/login')}
          />
        </View>
      ) : (
        <View style={styles.content}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.message, { color: colors.textMuted }]}>
            Completing authentication...
          </Text>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  content: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
  },
  message: {
    fontSize: typography.size.sm,
    textAlign: 'center',
  },
});
