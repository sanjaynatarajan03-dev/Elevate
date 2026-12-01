import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppCard,
  EmptyState,
  ScreenContainer,
  SectionHeader,
  SubjectChip,
} from '@/components/ui';
import { DeadlineCard } from '@/components/deadlines/DeadlineCard';
import { DeadlineFormModal } from '@/components/deadlines/DeadlineFormModal';
import { DeadlineInput, useDeadlines } from '@/context/DeadlinesContext';
import { syncMoodle } from '@/services/moodleService';
import { elevation, radius, spacing, typography, useTheme } from '@/theme';
import {
  DeadlineFilterCategory,
  DeadlineItem,
  DeadlineSortBy,
} from '@/types/deadlines';
import { filterAndSortDeadlines, groupDeadlines } from '@/utils/deadlineUtils';

const FILTER_CATEGORIES: DeadlineFilterCategory[] = [
  'All',
  'College',
  'Personal',
  'Other',
];

export default function DeadlinesScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tabBarBottom = Math.max(insets.bottom, 12);
  const fabBottom = tabBarBottom + 64 + 16;
  const scrollBottom = fabBottom + 72;
  const {
    deadlines,
    addDeadline,
    updateDeadline,
    deleteDeadline,
    toggleCompleteDeadline,
    refreshDeadlines,
  } = useDeadlines();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<DeadlineFilterCategory>('All');
  const [sortBy, setSortBy] = useState<DeadlineSortBy>('dueDate');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDeadline, setEditingDeadline] = useState<DeadlineItem | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleSyncMoodle = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncMessage(null);
    const res = await syncMoodle();
    setSyncing(false);

    if (res.error || !res.data) {
      setSyncMessage(res.error ?? 'Moodle sync failed. Check your connection in Profile.');
      return;
    }

    await refreshDeadlines();
    const { imported, updated, skipped, failed } = res.data;
    setSyncMessage(
      `Synced: ${imported} imported, ${updated} updated, ${skipped} skipped${failed ? `, ${failed} failed` : ''}.`
    );
  };

  const grouped = useMemo(() => {
    const filtered = filterAndSortDeadlines(deadlines, {
      search,
      category,
      sortBy,
    });
    return groupDeadlines(filtered);
  }, [deadlines, search, category, sortBy]);

  const totalMatches =
    grouped.overdue.length +
    grouped.dueToday.length +
    grouped.upcoming.length +
    grouped.completed.length;

  const openAddModal = () => {
    setEditingDeadline(null);
    setModalVisible(true);
  };

  const openEditModal = (item: DeadlineItem) => {
    setEditingDeadline(item);
    setModalVisible(true);
  };

  const handleSubmit = (input: DeadlineInput, editingId?: string) => {
    if (editingId) {
      updateDeadline(editingId, input);
    } else {
      addDeadline(input);
    }
  };

  const renderSection = (title: string, items: DeadlineItem[]) => {
    if (items.length === 0) return null;
    return (
      <View style={styles.section}>
        <SectionHeader title={`${title} (${items.length})`} />
        {items.map((item) => (
          <DeadlineCard
            key={item.id}
            deadline={item}
            onToggleComplete={toggleCompleteDeadline}
            onEdit={openEditModal}
            onDelete={deleteDeadline}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScreenContainer contentContainerStyle={{ paddingBottom: scrollBottom }}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerTitleGroup}>
              <Text style={[styles.title, { color: colors.text }]}>Deadlines</Text>
              <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                Academic submissions & personal tasks
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/calendar')}
              style={[
                styles.syncBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="calendar-outline" size={14} color={colors.primary} />
              <Text style={[styles.sortText, { color: colors.text }]}>Calendar</Text>
            </Pressable>
            <Pressable
              onPress={handleSyncMoodle}
              disabled={syncing}
              style={[
                styles.syncBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {syncing ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Ionicons name="sync-outline" size={14} color={colors.primary} />
              )}
              <Text style={[styles.sortText, { color: colors.text }]}>
                {syncing ? 'Syncing...' : 'Sync Moodle'}
              </Text>
            </Pressable>
          </View>
          {syncMessage ? (
            <Text style={[styles.subtitle, { color: colors.primary }]}>
              {syncMessage}
            </Text>
          ) : null}
        </View>

        {/* Search Bar */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search deadlines..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        {/* Category Filters & Sort */}
        <View style={styles.controlsRow}>
          <View style={styles.filterRow}>
            {FILTER_CATEGORIES.map((cat) => (
              <SubjectChip
                key={cat}
                label={cat}
                selected={category === cat}
                onPress={() => setCategory(cat)}
              />
            ))}
          </View>

          <Pressable
            onPress={() =>
              setSortBy((prev) => (prev === 'dueDate' ? 'priority' : 'dueDate'))
            }
            style={[
              styles.sortBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="swap-vertical-outline" size={14} color={colors.primary} />
            <Text style={[styles.sortText, { color: colors.text }]}>
              {sortBy === 'dueDate' ? 'Date' : 'Priority'}
            </Text>
          </Pressable>
        </View>

        {totalMatches === 0 ? (
          <AppCard>
            <EmptyState
              iconName="checkmark-done-circle-outline"
              title="No deadlines found"
              description="Try adjusting your search or filters, or tap + to add a new deadline."
            />
          </AppCard>
        ) : (
          <>
            {renderSection('Overdue', grouped.overdue)}
            {renderSection('Due Today', grouped.dueToday)}
            {renderSection('Upcoming', grouped.upcoming)}
            {renderSection('Completed', grouped.completed)}
          </>
        )}
      </ScreenContainer>

      {/* Floating Add Deadline Button */}
      <Pressable
        onPress={openAddModal}
        accessibilityLabel="Add deadline"
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.primary, bottom: fabBottom },
          elevation.md,
          pressed && { opacity: 0.85 },
        ]}
      >
        <Ionicons name="add" size={26} color={colors.textInverse} />
      </Pressable>

      <DeadlineFormModal
        visible={modalVisible}
        editingDeadline={editingDeadline}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 96,
  },
  header: {
    gap: spacing.xs,
  },
  headerTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitleGroup: {
    flexShrink: 1,
    minWidth: 180,
  },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    gap: 6,
  },
  title: {
    fontSize: typography.size.xxl,
    fontWeight: typography.weight.bold,
  },
  subtitle: {
    fontSize: typography.size.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.size.sm,
    paddingVertical: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  filterRow: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    gap: 4,
  },
  sortText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
  section: {
    gap: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
