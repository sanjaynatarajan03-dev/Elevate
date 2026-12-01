import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { IntroOverlay } from '@/components/branding/IntroOverlay';
import { ThemeProvider, useTheme } from '@/theme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { DemoProvider, useDemo } from '@/context/DemoContext';
import { AttendanceProvider } from '@/context/AttendanceContext';
import { DeadlinesProvider } from '@/context/DeadlinesContext';
import { ProgressProvider } from '@/context/ProgressContext';
import { ProfileProvider } from '@/context/ProfileContext';
import { CalendarProvider } from '@/context/CalendarContext';
import { NotificationsProvider } from '@/context/NotificationsContext';

function RootNavigator() {
  const { isDark, colors } = useTheme();
  const { session, isLoading, isConfigured } = useAuth();
  const { isDemoMode, isDemoLoading } = useDemo();
  const [showIntro, setShowIntro] = useState(true);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isDemoLoading || (isConfigured && isLoading)) return;
    const inAuthGroup = segments[0] === '(auth)';
    const inAuthCallback = (segments as string[])[0] === 'auth';
    const hasAccess = Boolean(session) || isDemoMode;

    if (inAuthCallback) return;

    if (isConfigured && !hasAccess && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (
      hasAccess &&
      inAuthGroup &&
      (segments as string[])[1] !== 'profile-setup' &&
      (segments as string[])[1] !== 'reset-password'
    ) {
      router.replace('/(tabs)');
    }
  }, [session, isLoading, isConfigured, isDemoMode, isDemoLoading, segments, router]);

  if (isDemoLoading || (isConfigured && isLoading)) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="calendar" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="terms" />
        <Stack.Screen name="privacy" />
      </Stack>
      {showIntro ? <IntroOverlay onFinish={() => setShowIntro(false)} /> : null}
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <DemoProvider>
          <AuthProvider>
          <AttendanceProvider>
            <DeadlinesProvider>
              <ProgressProvider>
                <ProfileProvider>
                  <CalendarProvider>
                    <NotificationsProvider>
                      <RootNavigator />
                    </NotificationsProvider>
                  </CalendarProvider>
                </ProfileProvider>
              </ProgressProvider>
            </DeadlinesProvider>
          </AttendanceProvider>
        </AuthProvider>
      </DemoProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
