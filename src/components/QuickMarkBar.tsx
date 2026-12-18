import React from 'react';
import { CheckCheck } from 'lucide-react';
import { createId, db } from '../db/dexie';
import { isBlockedCalendarDate, parseISODate, toISODate } from '../lib/forecast';
import type {
  AttendanceRecord,
  CalendarEvent,
  TimetableSlot,
} from '../types';

interface QuickMarkBarProps {
  slots: TimetableSlot[];
  records: AttendanceRecord[];
  events: CalendarEvent[];
}

export const QuickMarkBar: React.FC<QuickMarkBarProps> = ({
  slots,
  records,
  events,
}) => {
  const todayISO = toISODate(new Date());
  if (isBlockedCalendarDate(todayISO, events)) return null;

  const dow = parseISODate(todayISO).getDay();
  const todaySlots = slots.filter((s) => s.dayOfWeek === dow);
  if (todaySlots.length === 0) return null;

  const markedSlotIds = new Set(
    records.filter((r) => r.date === todayISO && r.slotId).map((r) => r.slotId!),
  );
  const unmarked = todaySlots.filter((s) => !markedSlotIds.has(s.id));

  if (unmarked.length === 0) return null;

  const handleQuickMarkAll = async () => {
    const now = Date.now();
    await db.attendanceRecords.bulkPut(
      unmarked.map((slot) => ({
        id: createId(),
        date: todayISO,
        subjectId: slot.subjectId,
        slotId: slot.id,
        status: 'present' as const,
        periods: slot.periods,
        updatedAt: now,
      })),
    );
  };

  return (
    <div className="no-print rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="text-sm">
        <p className="font-semibold text-emerald-900 dark:text-emerald-200">
          Quick Mark Today ({unmarked.length} class{unmarked.length > 1 ? 'es' : ''} remaining)
        </p>
        <p className="text-xs text-emerald-700 dark:text-emerald-400">
          One tap marks all remaining scheduled classes today as Present.
        </p>
      </div>
      <button
        type="button"
        onClick={handleQuickMarkAll}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
        data-testid="quick-mark-btn"
      >
        <CheckCheck className="w-4 h-4" />
        Mark Today as Attended
      </button>
    </div>
  );
};
