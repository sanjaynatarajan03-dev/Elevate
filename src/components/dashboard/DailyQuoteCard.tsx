import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '@/components/ui';
import { spacing, typography, useTheme } from '@/theme';
import { DailyQuote } from '@/types/dashboard';

export interface DailyQuoteCardProps {
  quote: DailyQuote;
}

export function DailyQuoteCard({ quote }: DailyQuoteCardProps) {
  const { colors } = useTheme();

  return (
    <AppCard
      elevated={false}
      style={{
        backgroundColor: colors.surface,
        paddingVertical: spacing.md,
      }}
    >
      <View style={[styles.accentBar, { backgroundColor: colors.primary }]} />
      <View style={styles.content}>
        <Text style={[styles.quoteText, { color: colors.text }]}>
          “{quote.text}”
        </Text>
        {quote.author ? (
          <Text style={[styles.authorText, { color: colors.textMuted }]}>
            — {quote.author}
          </Text>
        ) : null}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  accentBar: {
    position: 'absolute',
    left: 0,
    top: spacing.md,
    bottom: spacing.md,
    width: 3,
    borderRadius: 2,
  },
  content: {
    paddingLeft: spacing.sm,
    gap: spacing.xs,
  },
  quoteText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
    lineHeight: typography.size.sm * typography.lineHeight.normal,
  },
  authorText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.regular,
  },
});
