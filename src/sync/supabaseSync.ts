import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AttendSafeDB } from '../db/dexie';
import type {
  AppSettings,
  AttendanceRecord,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return cachedClient;
}

export interface TimestampedRecord {
  id: string;
  updatedAt: number;
}

/**
 * Last-Write-Wins (LWW) merge by `updatedAt` per record id.
 */
export function mergeRecordsLWW<T extends TimestampedRecord>(
  local: T[],
  remote: T[],
): T[] {
  const merged = new Map<string, T>();
  for (const item of local) {
    merged.set(item.id, item);
  }
  for (const item of remote) {
    const existing = merged.get(item.id);
    if (!existing || item.updatedAt > existing.updatedAt) {
      merged.set(item.id, item);
    }
  }
  return Array.from(merged.values());
}

type RecordType = 'subject' | 'slot' | 'record' | 'event' | 'settings';

interface RemoteRow {
  user_id: string;
  record_type: RecordType;
  record_id: string;
  payload: unknown;
  updated_at: number;
}

export async function syncWithSupabase(database: AttendSafeDB): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return;

  const { data: remoteRows, error: fetchError } = await client
    .from('user_data')
    .select('*')
    .eq('user_id', user.id);

  if (fetchError) throw fetchError;

  const remoteByType = {
    subject: [] as Subject[],
    slot: [] as TimetableSlot[],
    record: [] as AttendanceRecord[],
    event: [] as CalendarEvent[],
    settings: [] as AppSettings[],
  };

  for (const row of (remoteRows ?? []) as RemoteRow[]) {
    if (row.record_type in remoteByType) {
      (remoteByType[row.record_type] as unknown[]).push(row.payload);
    }
  }

  const [localSubjects, localSlots, localRecords, localEvents, localSettings] =
    await Promise.all([
      database.subjects.toArray(),
      database.timetableSlots.toArray(),
      database.attendanceRecords.toArray(),
      database.calendarEvents.toArray(),
      database.settings.toArray(),
    ]);

  const mergedSubjects = mergeRecordsLWW(localSubjects, remoteByType.subject);
  const mergedSlots = mergeRecordsLWW(localSlots, remoteByType.slot);
  const mergedRecords = mergeRecordsLWW(localRecords, remoteByType.record);
  const mergedEvents = mergeRecordsLWW(localEvents, remoteByType.event);
  const mergedSettings = mergeRecordsLWW(localSettings, remoteByType.settings);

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
      if (mergedSubjects.length) await database.subjects.bulkPut(mergedSubjects);
      if (mergedSlots.length) await database.timetableSlots.bulkPut(mergedSlots);
      if (mergedRecords.length) await database.attendanceRecords.bulkPut(mergedRecords);
      if (mergedEvents.length) await database.calendarEvents.bulkPut(mergedEvents);
      if (mergedSettings.length) await database.settings.bulkPut(mergedSettings);
    },
  );

  const upserts: RemoteRow[] = [
    ...mergedSubjects.map((p) => ({
      user_id: user.id,
      record_type: 'subject' as const,
      record_id: p.id,
      payload: p,
      updated_at: p.updatedAt,
    })),
    ...mergedSlots.map((p) => ({
      user_id: user.id,
      record_type: 'slot' as const,
      record_id: p.id,
      payload: p,
      updated_at: p.updatedAt,
    })),
    ...mergedRecords.map((p) => ({
      user_id: user.id,
      record_type: 'record' as const,
      record_id: p.id,
      payload: p,
      updated_at: p.updatedAt,
    })),
    ...mergedEvents.map((p) => ({
      user_id: user.id,
      record_type: 'event' as const,
      record_id: p.id,
      payload: p,
      updated_at: p.updatedAt,
    })),
    ...mergedSettings.map((p) => ({
      user_id: user.id,
      record_type: 'settings' as const,
      record_id: p.id,
      payload: p,
      updated_at: p.updatedAt,
    })),
  ];

  if (upserts.length > 0) {
    const { error: upsertError } = await client
      .from('user_data')
      .upsert(upserts, { onConflict: 'user_id,record_type,record_id' });
    if (upsertError) throw upsertError;
  }
}
