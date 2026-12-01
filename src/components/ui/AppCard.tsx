import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { elevation, radius, spacing, useTheme } from '@/theme';

export interface AppCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  elevated?: boolean;
}

export function AppCard({ children, style, onPress, elevated = true }: AppCardProps) {
  const { colors } = useTheme();

  const cardStyle: ViewStyle[] = [
    styles.card,
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    elevated ? elevation.sm : elevation.none,
    style ?? {},
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          ...cardStyle,
          pressed && { opacity: 0.92 },
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
});
