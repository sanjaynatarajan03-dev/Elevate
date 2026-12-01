import { CalendarDayCell } from '@/types/calendar';
import { formatDateKey } from '@/utils/attendanceCalculations';

export const CALENDAR_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function getMonthLabel(year: number, monthIndex: number): string {
  const date = new Date(year, monthIndex, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function buildMonthGrid(year: number, monthIndex: number): CalendarDayCell[] {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay(); // 0=Sun..6=Sat
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const todayKey = formatDateKey(new Date());

  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ dateKey: null, dayNumber: null, isToday: false });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = formatDateKey(new Date(year, monthIndex, day));
    cells.push({
      dateKey,
      dayNumber: day,
      isToday: dateKey === todayKey,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ dateKey: null, dayNumber: null, isToday: false });
  }

  return cells;
}
