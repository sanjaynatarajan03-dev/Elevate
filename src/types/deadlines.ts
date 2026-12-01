export type DeadlineCategory = 'College' | 'Personal' | 'Other';

export type DeadlinePriority = 'Low' | 'Medium' | 'High';

export type DeadlineStatus = 'Pending' | 'In Progress' | 'Completed';

export type DeadlineFilterCategory = 'All' | DeadlineCategory;

export type DeadlineSortBy = 'dueDate' | 'priority';

export interface DeadlineItem {
  id: string;
  title: string;
  description?: string;
  category: DeadlineCategory;
  dueDate: string; // YYYY-MM-DD (device local date)
  priority: DeadlinePriority;
  status: DeadlineStatus;
  source?: 'manual' | 'moodle';
  createdAt: string;
}

export interface GroupedDeadlines {
  overdue: DeadlineItem[];
  dueToday: DeadlineItem[];
  upcoming: DeadlineItem[];
  completed: DeadlineItem[];
}
