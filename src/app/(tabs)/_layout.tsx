import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { elevation, spacing, typography, useTheme } from '@/theme';

export default function TabsLayout() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  // Lifted by +10dp above the safe-area / system gesture bar
  const bottomOffset = Math.max(insets.bottom, 12) + 10;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: {
          fontSize: 10.5,
          fontWeight: typography.weight.semibold,
          marginTop: 2,
          marginBottom: 0,
        },
        tabBarIconStyle: {
          width: 44,
          height: 30,
          alignItems: 'center',
          justifyContent: 'center',
        },
        tabBarItemStyle: {
          paddingVertical: 6,
          paddingHorizontal: 0,
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarStyle: [
          styles.tabBar,
          elevation.md,
          {
            bottom: bottomOffset,
            borderColor: isDark
              ? 'rgba(255, 255, 255, 0.14)'
              : 'rgba(15, 23, 42, 0.08)',
            backgroundColor: isDark
              ? 'rgba(17, 24, 39, 0.72)'
              : 'rgba(255, 255, 255, 0.72)',
          },
        ],
        tabBarBackground: () => (
          <View style={styles.blurContainer}>
            <BlurView
              intensity={isDark ? 55 : 75}
              tint={isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
            {/* Subtle upper-edge liquid glass highlight */}
            <View
              style={[
                styles.topHighlight,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.16)'
                    : 'rgba(255, 255, 255, 0.85)',
                },
              ]}
            />
          </View>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home tab',
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={20}
                color={focused ? colors.primary : colors.tabInactive}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'Attendance',
          tabBarAccessibilityLabel: 'Attendance tab',
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name={focused ? 'calendar' : 'calendar-outline'}
                size={20}
                color={focused ? colors.primary : colors.tabInactive}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="deadlines"
        options={{
          title: 'Deadlines',
          tabBarAccessibilityLabel: 'Deadlines tab',
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name={focused ? 'time' : 'time-outline'}
                size={20}
                color={focused ? colors.primary : colors.tabInactive}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarAccessibilityLabel: 'Progress tab',
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name={focused ? 'trending-up' : 'trending-up-outline'}
                size={20}
                color={focused ? colors.primary : colors.tabInactive}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarAccessibilityLabel: 'Profile tab',
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconPill,
                focused && { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name={focused ? 'person' : 'person-outline'}
                size={20}
                color={focused ? colors.primary : colors.tabInactive}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    height: 68,
    borderRadius: 30,
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
    overflow: 'hidden',
  },
  blurContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 30,
    overflow: 'hidden',
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
  },
  iconPill: {
    width: 40,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
