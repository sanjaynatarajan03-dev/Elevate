import { AttendanceRecord, Subject, WeeklyTimetableSlot } from '@/types/attendance';
import { formatDateKey } from '@/utils/attendanceCalculations';

export const INITIAL_SUBJECTS_MOCK: Subject[] = [
  {
    id: 'sub-cs301',
    code: 'CS301',
    name: 'Operating Systems',
    initialAttended: 18,
    initialConducted: 21,
  },
  {
    id: 'sub-cs304',
    code: 'CS304',
    name: 'Data Structures & Algorithms',
    initialAttended: 20,
    initialConducted: 24,
  },
  {
    id: 'sub-ma202',
    code: 'MA202',
    name: 'Linear Algebra',
    initialAttended: 13,
    initialConducted: 19,
  },
  {
    id: 'sub-cs308',
    code: 'CS308',
    name: 'Database Management Systems',
    initialAttended: 15,
    initialConducted: 18,
  },
];

export const INITIAL_TIMETABLE_MOCK: WeeklyTimetableSlot[] = [
  // Monday
  { id: 'slot-mon-1', weekday: 'Mon', periodNumber: 1, subjectId: 'sub-cs304', classroom: 'Room B-204' },
  { id: 'slot-mon-2', weekday: 'Mon', periodNumber: 2, subjectId: 'sub-cs301', classroom: 'Lab 3' },
  { id: 'slot-mon-3', weekday: 'Mon', periodNumber: 3, subjectId: 'sub-ma202', classroom: 'Room A-102' },
  { id: 'slot-mon-5', weekday: 'Mon', periodNumber: 5, subjectId: 'sub-cs308', classroom: 'Room C-301' },
  // Tuesday
  { id: 'slot-tue-1', weekday: 'Tue', periodNumber: 1, subjectId: 'sub-ma202', classroom: 'Room A-102' },
  { id: 'slot-tue-2', weekday: 'Tue', periodNumber: 2, subjectId: 'sub-cs308', classroom: 'Lab 1' },
  { id: 'slot-tue-4', weekday: 'Tue', periodNumber: 4, subjectId: 'sub-cs301', classroom: 'Room B-201' },
  // Wednesday
  { id: 'slot-wed-1', weekday: 'Wed', periodNumber: 1, subjectId: 'sub-cs301', classroom: 'Room B-201' },
  { id: 'slot-wed-3', weekday: 'Wed', periodNumber: 3, subjectId: 'sub-cs304', classroom: 'Room B-204' },
  { id: 'slot-wed-6', weekday: 'Wed', periodNumber: 6, subjectId: 'sub-ma202', classroom: 'Room A-102' },
  // Thursday
  { id: 'slot-thu-2', weekday: 'Thu', periodNumber: 2, subjectId: 'sub-cs308', classroom: 'Room C-301' },
  { id: 'slot-thu-3', weekday: 'Thu', periodNumber: 3, subjectId: 'sub-cs304', classroom: 'Lab 2' },
  // Friday
  { id: 'slot-fri-1', weekday: 'Fri', periodNumber: 1, subjectId: 'sub-ma202', classroom: 'Room A-102' },
  { id: 'slot-fri-2', weekday: 'Fri', periodNumber: 2, subjectId: 'sub-cs301', classroom: 'Room B-201' },
  { id: 'slot-fri-4', weekday: 'Fri', periodNumber: 4, subjectId: 'sub-cs308', classroom: 'Room C-301' },
];

const todayKey = formatDateKey(new Date());

export const INITIAL_ATTENDANCE_RECORDS_MOCK: AttendanceRecord[] = [
  {
    id: `rec-${todayKey}-slot-mon-1`,
    date: todayKey,
    slotId: 'slot-mon-1',
    subjectId: 'sub-cs304',
    periodNumber: 1,
    status: 'present',
  },
  {
    id: `rec-${todayKey}-slot-mon-2`,
    date: todayKey,
    slotId: 'slot-mon-2',
    subjectId: 'sub-cs301',
    periodNumber: 2,
    status: 'present',
  },
];
