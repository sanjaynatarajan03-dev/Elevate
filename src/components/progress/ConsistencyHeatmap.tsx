import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppCard, SectionHeader } from '@/components/ui';
import { radius, spacing, typography, useTheme } from '@/theme';
import { HeatmapDay } from '@/types/progress';

export interface ConsistencyHeatmapProps {
  days: HeatmapDay[];
}

export function ConsistencyHeatmap({ days }: ConsistencyHeatmapProps) {
  const { colors, isDark } = useTheme();
  const [selectedDay, setSelectedDay] = useState<HeatmapDay | null>(
    days[days.length - 1] ?? null
  );

  const getCellColor = (intensity: HeatmapDay['intensity']): string => {
    if (intensity === 0) return colors.border;
    if (intensity === 1) return isDark ? '#12363B' : '#CCF0F2';
    if (intensity === 2) return isDark ? '#146E73' : '#7AD3D8';
    if (intensity === 3) return isDark ? '#14A99E' : '#16B8AD';
    return colors.primary;
  };

  return (
    <View style={styles.section}>
      <SectionHeader title="90-Day Consistency" />
      <AppCard style={styles.card}>
        <View style={styles.grid}>
          {days.map((day) => {
            const isSelected = selectedDay?.date === day.date;
            return (
              <Pressable
                key={day.date}
                onPress={() => setSelectedDay(day)}
                style={[
                  styles.cell,
                  {
                    backgroundColor: getCellColor(day.intensity),
                    borderColor: isSelected ? colors.text : 'transparent',
                    borderWidth: isSelected ? 1.5 : 0,
                  },
                ]}
              />
            );
          })}
        </View>

        <View style={styles.footer}>
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            {selectedDay
              ? `${selectedDay.date}: ${selectedDay.completedCount}/${selectedDay.totalCount} completed`
              : 'Tap any day to inspect'}
          </Text>

          <View style={styles.legend}>
            <Text style={[styles.legendLabel, { color: colors.textMuted }]}>Less</Text>
            {([0, 1, 2, 3, 4] as const).map((level) => (
              <View
                key={level}
                style={[styles.legendCell, { backgroundColor: getCellColor(level) }]}
              />
            ))}
            <Text style={[styles.legendLabel, { color: colors.textMuted }]}>More</Text>
          </View>
        </View>
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  card: {
    gap: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  cell: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  detailText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendLabel: {
    fontSize: 11,
  },
  legendCell: {
    width: 10,
    height: 10,
    borderRadius: radius.sm / 4,
  },
});
