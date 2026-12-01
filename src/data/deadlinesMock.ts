import { DeadlineItem } from '@/types/deadlines';
import { formatDateKey } from '@/utils/attendanceCalculations';

function addDaysKey(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDateKey(date);
}

export const INITIAL_DEADLINES_MOCK: DeadlineItem[] = [
  {
    id: 'dl-1',
    title: 'OS Process Scheduler Report',
    description: 'Submit PDF report and benchmarks on Moodle.',
    category: 'College',
    dueDate: addDaysKey(0),
    priority: 'High',
    status: 'In Progress',
    createdAt: addDaysKey(-3),
  },
  {
    id: 'dl-2',
    title: 'Eigenvalues Problem Set 4',
    description: 'Complete questions 1–8 from Chapter 5.',
    category: 'College',
    dueDate: addDaysKey(2),
    priority: 'Medium',
    status: 'Pending',
    createdAt: addDaysKey(-2),
  },
  {
    id: 'dl-3',
    title: 'Update Internship Resume',
    description: 'Add recent React Native & TypeScript projects.',
    category: 'Personal',
    dueDate: addDaysKey(5),
    priority: 'Low',
    status: 'Pending',
    createdAt: addDaysKey(-1),
  },
  {
    id: 'dl-4',
    title: 'Lab 2 Peer Review',
    description: 'Review two assigned submissions.',
    category: 'College',
    dueDate: addDaysKey(-1),
    priority: 'High',
    status: 'Pending',
    createdAt: addDaysKey(-5),
  },
  {
    id: 'dl-5',
    title: 'Renew Gym Membership',
    description: 'Annual student plan renewal.',
    category: 'Other',
    dueDate: addDaysKey(-2),
    priority: 'Low',
    status: 'Completed',
    createdAt: addDaysKey(-6),
  },
];
