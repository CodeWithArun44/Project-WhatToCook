import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  AttendanceRecord,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';

export class AttendSafeDB extends Dexie {
  subjects!: Table<Subject, string>;
  timetableSlots!: Table<TimetableSlot, string>;
  attendanceRecords!: Table<AttendanceRecord, string>;
  calendarEvents!: Table<CalendarEvent, string>;
  settings!: Table<AppSettings, string>;

  constructor(name = 'attendsafe-db') {
    super(name);
    this.version(1).stores({
      subjects: 'id, code, updatedAt',
      timetableSlots: 'id, subjectId, dayOfWeek, updatedAt',
      attendanceRecords: 'id, date, subjectId, slotId, updatedAt',
      calendarEvents: 'id, date, type, updatedAt',
      settings: 'id',
    });
  }
}

export const db = new AttendSafeDB();

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'app',
  semesterEndDate: '',
  defaultTargetPercent: 75,
  darkMode: false,
  updatedAt: 0,
};

export async function getOrInitSettings(database: AttendSafeDB = db): Promise<AppSettings> {
  const existing = await database.settings.get('app');
  if (existing) return existing;
  const fresh: AppSettings = { ...DEFAULT_SETTINGS, updatedAt: Date.now() };
  await database.settings.put(fresh);
  return fresh;
}
