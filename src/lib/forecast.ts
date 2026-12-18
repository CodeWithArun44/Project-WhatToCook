import type {
  AttendanceRecord,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';
import { clampTarget, computeSubjectStats, tallySubjectAttendance } from './attendance';

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}

export function addDaysISO(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function isBlockedCalendarDate(
  isoDate: string,
  events: CalendarEvent[],
): boolean {
  return events.some(
    (e) => !e.deleted && e.date === isoDate && (e.type === 'holiday' || e.type === 'exam'),
  );
}

/**
 * Counts remaining scheduled periods per subject from `startDateISO` (inclusive)
 * through `semesterEndDateISO` (inclusive), skipping holiday and exam dates.
 */
export function countRemainingPeriodsBySubject(
  subjects: Subject[],
  slots: TimetableSlot[],
  events: CalendarEvent[],
  startDateISO: string,
  semesterEndDateISO: string,
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const s of subjects) {
    if (!s.deleted) result[s.id] = 0;
  }
  if (!semesterEndDateISO || semesterEndDateISO < startDateISO) {
    return result;
  }

  const activeSlots = slots.filter((sl) => !sl.deleted);
  const start = parseISODate(startDateISO);
  const end = parseISODate(semesterEndDateISO);
  const cursor = new Date(start);

  while (cursor <= end) {
    const iso = toISODate(cursor);
    if (!isBlockedCalendarDate(iso, events)) {
      const dow = cursor.getDay();
      for (const slot of activeSlots) {
        if (slot.dayOfWeek === dow && slot.subjectId in result) {
          result[slot.subjectId] = (result[slot.subjectId] ?? 0) + slot.periods;
        }
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}

export interface TomorrowSimulationItem {
  subject: Subject;
  tomorrowPeriods: number;
  currentPercent: number | null;
  afterSkipPercent: number | null;
  breaksTarget: boolean;
}

export function simulateTomorrowSkip(
  subjects: Subject[],
  slots: TimetableSlot[],
  records: AttendanceRecord[],
  events: CalendarEvent[],
  todayISO: string,
): TomorrowSimulationItem[] {
  const tomorrowISO = addDaysISO(todayISO, 1);
  if (isBlockedCalendarDate(tomorrowISO, events)) {
    return [];
  }
  const tomorrowDow = parseISODate(tomorrowISO).getDay();
  const activeSlots = slots.filter((sl) => !sl.deleted && sl.dayOfWeek === tomorrowDow);

  const periodsBySubject = new Map<string, number>();
  for (const slot of activeSlots) {
    periodsBySubject.set(
      slot.subjectId,
      (periodsBySubject.get(slot.subjectId) ?? 0) + slot.periods,
    );
  }

  const items: TomorrowSimulationItem[] = [];
  for (const subject of subjects) {
    if (subject.deleted) continue;
    const tomorrowPeriods = periodsBySubject.get(subject.id) ?? 0;
    if (tomorrowPeriods === 0) continue;

    const { attended, total } = tallySubjectAttendance(subject, records);
    const currentPercent = total > 0 ? (attended / total) * 100 : null;
    const newTotal = total + tomorrowPeriods;
    const afterSkipPercent = newTotal > 0 ? (attended / newTotal) * 100 : null;
    const target = clampTarget(subject.targetPercent);
    const breaksTarget = afterSkipPercent !== null && afterSkipPercent < target;

    items.push({
      subject,
      tomorrowPeriods,
      currentPercent,
      afterSkipPercent,
      breaksTarget,
    });
  }

  return items;
}

export interface SubjectForecast {
  subject: Subject;
  remainingPeriods: number;
  lowestPossiblePercent: number | null;
  highestPossiblePercent: number | null;
  reachable: boolean;
  thisWeekPeriods: number;
  priorityScore: number;
}

export function forecastToSemesterEnd(
  subjects: Subject[],
  slots: TimetableSlot[],
  records: AttendanceRecord[],
  events: CalendarEvent[],
  todayISO: string,
  semesterEndDateISO: string,
): SubjectForecast[] {
  const tomorrowISO = addDaysISO(todayISO, 1);
  const remainingMap = countRemainingPeriodsBySubject(
    subjects,
    slots,
    events,
    tomorrowISO,
    semesterEndDateISO,
  );
  const weekEndISO = addDaysISO(todayISO, 7);
  const thisWeekMap = countRemainingPeriodsBySubject(
    subjects,
    slots,
    events,
    todayISO,
    semesterEndDateISO && semesterEndDateISO < weekEndISO ? semesterEndDateISO : weekEndISO,
  );

  return subjects
    .filter((s) => !s.deleted)
    .map((subject) => {
      const remainingPeriods = remainingMap[subject.id] ?? 0;
      const thisWeekPeriods = thisWeekMap[subject.id] ?? 0;
      const { attended, total } = tallySubjectAttendance(subject, records);
      const stats = computeSubjectStats(subject, records, remainingPeriods);

      const maxTotal = total + remainingPeriods;
      const lowestPossiblePercent = maxTotal > 0 ? (attended / maxTotal) * 100 : null;
      const highestPossiblePercent =
        maxTotal > 0 ? ((attended + remainingPeriods) / maxTotal) * 100 : null;
      const reachable = stats.reachableBeforeSemesterEnd ?? true;
      const deficit = stats.mustAttend === Infinity ? 100 : stats.mustAttend;
      const priorityScore = deficit * 10 + thisWeekPeriods;

      return {
        subject,
        remainingPeriods,
        lowestPossiblePercent,
        highestPossiblePercent,
        reachable,
        thisWeekPeriods,
        priorityScore,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

export interface LeaveDaySuggestion {
  date: string;
  dayName: string;
  totalPeriodsMissed: number;
  safeForAllSubjects: boolean;
  minMarginAfterMiss: number;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function suggestBestLeaveDays(
  subjects: Subject[],
  slots: TimetableSlot[],
  records: AttendanceRecord[],
  events: CalendarEvent[],
  todayISO: string,
  daysAhead = 14,
): LeaveDaySuggestion[] {
  const activeSubjects = subjects.filter((s) => !s.deleted);
  const activeSlots = slots.filter((sl) => !sl.deleted);
  const suggestions: LeaveDaySuggestion[] = [];

  for (let offset = 1; offset <= daysAhead; offset += 1) {
    const iso = addDaysISO(todayISO, offset);
    if (isBlockedCalendarDate(iso, events)) continue;

    const dow = parseISODate(iso).getDay();
    const daySlots = activeSlots.filter((sl) => sl.dayOfWeek === dow);
    if (daySlots.length === 0) continue;

    const missedBySubject = new Map<string, number>();
    let totalPeriodsMissed = 0;
    for (const sl of daySlots) {
      missedBySubject.set(sl.subjectId, (missedBySubject.get(sl.subjectId) ?? 0) + sl.periods);
      totalPeriodsMissed += sl.periods;
    }

    let safeForAllSubjects = true;
    let minMarginAfterMiss = Infinity;

    for (const subject of activeSubjects) {
      const missed = missedBySubject.get(subject.id) ?? 0;
      if (missed === 0) continue;
      const { attended, total } = tallySubjectAttendance(subject, records);
      const newTotal = total + missed;
      const newPct = (attended / newTotal) * 100;
      const margin = newPct - clampTarget(subject.targetPercent);
      if (margin < 0) safeForAllSubjects = false;
      if (margin < minMarginAfterMiss) minMarginAfterMiss = margin;
    }

    if (minMarginAfterMiss === Infinity) minMarginAfterMiss = 0;
    suggestions.push({
      date: iso,
      dayName: DAY_NAMES[dow] ?? '',
      totalPeriodsMissed,
      safeForAllSubjects,
      minMarginAfterMiss,
    });
  }

  return suggestions
    .filter((s) => s.safeForAllSubjects)
    .sort((a, b) => b.minMarginAfterMiss - a.minMarginAfterMiss);
}
