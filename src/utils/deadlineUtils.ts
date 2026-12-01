import {
  DeadlineFilterCategory,
  DeadlineItem,
  DeadlinePriority,
  DeadlineSortBy,
  GroupedDeadlines,
} from '@/types/deadlines';
import { DashboardDeadline, DeadlineUrgency } from '@/types/dashboard';
import { formatDateKey } from '@/utils/attendanceCalculations';

const PRIORITY_WEIGHT: Record<DeadlinePriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function getTodayDateKey(): string {
  return formatDateKey(new Date());
}

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
  );
}

export function formatDeadlineDateLabel(dateKey: string): string {
  const todayKey = getTodayDateKey();
  if (dateKey === todayKey) return 'Today';

  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function filterAndSortDeadlines(
  deadlines: DeadlineItem[],
  options: {
    search: string;
    category: DeadlineFilterCategory;
    sortBy: DeadlineSortBy;
  }
): DeadlineItem[] {
  const query = options.search.trim().toLowerCase();

  const filtered = deadlines.filter((item) => {
    const matchesCategory =
      options.category === 'All' || item.category === options.category;
    const matchesSearch =
      query.length === 0 ||
      item.title.toLowerCase().includes(query) ||
      (item.description?.toLowerCase().includes(query) ?? false);
    return matchesCategory && matchesSearch;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'priority') {
      const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (diff !== 0) return diff;
    }
    return a.dueDate.localeCompare(b.dueDate);
  });
}

export function groupDeadlines(deadlines: DeadlineItem[]): GroupedDeadlines {
  const todayKey = getTodayDateKey();
  const overdue: DeadlineItem[] = [];
  const dueToday: DeadlineItem[] = [];
  const upcoming: DeadlineItem[] = [];
  const completed: DeadlineItem[] = [];

  for (const item of deadlines) {
    if (item.status === 'Completed') {
      completed.push(item);
    } else if (item.dueDate < todayKey) {
      overdue.push(item);
    } else if (item.dueDate === todayKey) {
      dueToday.push(item);
    } else {
      upcoming.push(item);
    }
  }

  return { overdue, dueToday, upcoming, completed };
}

export function getDashboardDeadlines(
  deadlines: DeadlineItem[],
  limit = 3
): DashboardDeadline[] {
  const todayKey = getTodayDateKey();

  return deadlines
    .filter((d) => d.status !== 'Completed')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit)
    .map((d) => {
      let urgency: DeadlineUrgency = 'normal';
      if (d.dueDate <= todayKey) {
        urgency = 'urgent';
      } else if (d.priority === 'High') {
        urgency = 'soon';
      }

      return {
        id: d.id,
        title: d.title,
        category: d.category,
        dueDate: formatDeadlineDateLabel(d.dueDate),
        urgency,
      };
    });
}
