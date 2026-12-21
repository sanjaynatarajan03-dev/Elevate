import {
  DailyQuote,
  DashboardDeadline,
  TimetablePeriod,
  TodayAttendanceSummary,
} from '@/types/dashboard';

export const SAMPLE_STUDENT_NAME = 'Alex';

export const DAILY_QUOTES: DailyQuote[] = [
  {
    text: 'Small daily improvements over time lead to stunning results.',
    author: 'Robin Sharma',
  },
  {
    text: 'Discipline is choosing between what you want now and what you want most.',
    author: 'Abraham Lincoln',
  },
  {
    text: 'Success is the sum of small efforts, repeated day in and day out.',
    author: 'Robert Collier',
  },
];

export const TODAY_TIMETABLE_MOCK: TimetablePeriod[] = [
  {
    id: 'p1',
    periodNumber: 1,
    subjectName: 'Data Structures & Algorithms',
    classroom: 'Room B-204',
    status: 'present',
  },
  {
    id: 'p2',
    periodNumber: 2,
    subjectName: 'Operating Systems',
    classroom: 'Lab 3',
    status: 'present',
  },
  {
    id: 'p3',
    periodNumber: 3,
    subjectName: 'Linear Algebra',
    classroom: 'Room A-102',
    status: 'absent',
  },
  {
    id: 'p4',
    periodNumber: 4,
    subjectName: 'Database Management Systems',
    classroom: 'Room C-301',
    status: 'not_marked',
  },
];

export const TODAY_ATTENDANCE_MOCK: TodayAttendanceSummary = {
  totalClasses: 4,
  attendedClasses: 2,
  remainingClasses: 2,
};

export const UPCOMING_DEADLINES_MOCK: DashboardDeadline[] = [
  {
    id: 'd1',
    title: 'OS Process Scheduler Report',
    category: 'Moodle',
    dueDate: 'Tomorrow, 11:59 PM',
    urgency: 'urgent',
  },
  {
    id: 'd2',
    title: 'Eigenvalues Problem Set 4',
    category: 'College',
    dueDate: 'Thu, Dec 3 • 5:00 PM',
    urgency: 'soon',
  },
  {
    id: 'd3',
    title: 'Update Internship Resume',
    category: 'Personal',
    dueDate: 'Sun, Dec 6 • 8:00 PM',
    urgency: 'normal',
  },
];
