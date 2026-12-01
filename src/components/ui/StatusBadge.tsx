import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { radius, spacing, typography, useTheme } from '@/theme';

export type StatusVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'error';

export interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  style?: ViewStyle;
}

export function StatusBadge({
  label,
  variant = 'neutral',
  style,
}: StatusBadgeProps) {
  const { colors } = useTheme();

  const palette: Record<StatusVariant, { bg: string; text: string }> = {
    neutral: { bg: colors.border, text: colors.textMuted },
    primary: { bg: colors.primarySoft, text: colors.primary },
    success: { bg: colors.successSoft, text: colors.success },
    warning: { bg: colors.warningSoft, text: colors.warning },
    error: { bg: colors.errorSoft, text: colors.error },
  };

  const { bg, text } = palette[variant];

  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  label: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
});
