import { computeSubjectStats } from './attendance';
import { isBlockedCalendarDate, parseISODate } from './forecast';
import type {
  AttendanceRecord,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';

export interface InAppReminders {
  unmarkedTodayCount: number;
  nearLimitSubjects: { name: string; code: string; percentage: number; target: number }[];
}

export function computeInAppReminders(
  subjects: Subject[],
  slots: TimetableSlot[],
  records: AttendanceRecord[],
  events: CalendarEvent[],
  todayISO: string,
): InAppReminders {
  let unmarkedTodayCount = 0;
  if (!isBlockedCalendarDate(todayISO, events)) {
    const dow = parseISODate(todayISO).getDay();
    const todaySlots = slots.filter((s) => !s.deleted && s.dayOfWeek === dow);
    const todaySlotIds = new Set(
      records.filter((r) => !r.deleted && r.date === todayISO && r.slotId).map((r) => r.slotId!),
    );
    unmarkedTodayCount = todaySlots.filter((s) => !todaySlotIds.has(s.id)).length;
  }

  const nearLimitSubjects: { name: string; code: string; percentage: number; target: number }[] = [];
  for (const subject of subjects) {
    if (subject.deleted) continue;
    const stats = computeSubjectStats(subject, records);
    if (stats.percentage !== null && stats.health !== 'safe') {
      nearLimitSubjects.push({
        name: subject.name,
        code: subject.code,
        percentage: stats.percentage,
        target: stats.targetPercent,
      });
    }
  }

  return { unmarkedTodayCount, nearLimitSubjects };
}
