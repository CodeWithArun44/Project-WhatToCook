import type { AttendSafeDB } from '../db/dexie';
import type {
  AppSettings,
  AttendanceRecord,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';
import { computeSubjectStats } from '../lib/attendance';

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  subjects: Subject[];
  timetableSlots: TimetableSlot[];
  attendanceRecords: AttendanceRecord[];
  calendarEvents: CalendarEvent[];
  settings?: AppSettings;
}

export async function exportDatabaseJSON(database: AttendSafeDB): Promise<BackupPayload> {
  const [subjects, timetableSlots, attendanceRecords, calendarEvents, settings] =
    await Promise.all([
      database.subjects.toArray(),
      database.timetableSlots.toArray(),
      database.attendanceRecords.toArray(),
      database.calendarEvents.toArray(),
      database.settings.get('app'),
    ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    subjects,
    timetableSlots,
    attendanceRecords,
    calendarEvents,
    settings,
  };
}

export async function importDatabaseJSON(
  database: AttendSafeDB,
  payload: BackupPayload,
): Promise<void> {
  if (!payload || payload.version !== 1 || !Array.isArray(payload.subjects)) {
    throw new Error('Invalid AttendSafe backup file.');
  }

  await database.transaction(
    'rw',
    [
      database.subjects,
      database.timetableSlots,
      database.attendanceRecords,
      database.calendarEvents,
      database.settings,
    ],
    async () => {
      await Promise.all([
        database.subjects.clear(),
        database.timetableSlots.clear(),
        database.attendanceRecords.clear(),
        database.calendarEvents.clear(),
      ]);
      if (payload.subjects.length) await database.subjects.bulkPut(payload.subjects);
      if (payload.timetableSlots?.length) {
        await database.timetableSlots.bulkPut(payload.timetableSlots);
      }
      if (payload.attendanceRecords?.length) {
        await database.attendanceRecords.bulkPut(payload.attendanceRecords);
      }
      if (payload.calendarEvents?.length) {
        await database.calendarEvents.bulkPut(payload.calendarEvents);
      }
      if (payload.settings) {
        await database.settings.put(payload.settings);
      }
    },
  );
}

export function exportAttendanceCSV(
  subjects: Subject[],
  records: AttendanceRecord[],
): string {
  const header = 'Code,Subject,Attended,Total,Percentage,Target,Status,CanMiss,MustAttend';
  const rows = subjects
    .filter((s) => !s.deleted)
    .map((subject) => {
      const stats = computeSubjectStats(subject, records);
      const pct = stats.percentage === null ? 'N/A' : stats.percentage.toFixed(2);
      const must = Number.isFinite(stats.mustAttend) ? String(stats.mustAttend) : 'Unreachable';
      return [
        csvEscape(subject.code),
        csvEscape(subject.name),
        stats.attended,
        stats.total,
        pct,
        stats.targetPercent,
        stats.health,
        stats.canMiss,
        must,
      ].join(',');
    });
  return [header, ...rows].join('\n');
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
