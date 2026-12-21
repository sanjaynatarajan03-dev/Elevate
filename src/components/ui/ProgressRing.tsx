import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { typography, useTheme } from '@/theme';

export interface ProgressRingProps {
  progress: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  style?: ViewStyle;
}

export function ProgressRing({
  progress,
  size = 64,
  strokeWidth = 6,
  color,
  label,
  style,
}: ProgressRingProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, progress));
  const percentage = Math.round(clamped * 100);
  const activeColor = color ?? colors.primary;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reducedMotion) return;
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.04,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 40,
        bounciness: 4,
      }),
    ]).start();
  }, [percentage, scale, reducedMotion]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: colors.border,
          transform: [{ scale }],
        },
        style,
      ]}
    >
      <View
        style={[
          styles.innerRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: 'transparent',
            borderTopColor: percentage > 0 ? activeColor : 'transparent',
            borderRightColor: percentage >= 25 ? activeColor : 'transparent',
            borderBottomColor: percentage >= 50 ? activeColor : 'transparent',
            borderLeftColor: percentage >= 75 ? activeColor : 'transparent',
          },
        ]}
      />
      <Text style={[styles.label, { color: colors.text }]}>
        {label ?? `${percentage}%`}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRing: {
    position: 'absolute',
  },
  label: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
  },
});
