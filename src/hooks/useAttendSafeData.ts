import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DEFAULT_SETTINGS, getOrInitSettings } from '../db/dexie';

export function useAttendSafeData() {
  const subjects =
    useLiveQuery(
      () => db.subjects.filter((s) => !s.deleted).toArray(),
      [],
    ) ?? [];

  const timetableSlots =
    useLiveQuery(
      () => db.timetableSlots.filter((s) => !s.deleted).toArray(),
      [],
    ) ?? [];

  const attendanceRecords =
    useLiveQuery(
      () => db.attendanceRecords.filter((r) => !r.deleted).toArray(),
      [],
    ) ?? [];

  const calendarEvents =
    useLiveQuery(
      () => db.calendarEvents.filter((e) => !e.deleted).toArray(),
      [],
    ) ?? [];

  const settings =
    useLiveQuery(() => db.settings.get('app'), []) ?? DEFAULT_SETTINGS;

  useEffect(() => {
    void getOrInitSettings();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  return {
    subjects,
    timetableSlots,
    attendanceRecords,
    calendarEvents,
    settings,
  };
}
