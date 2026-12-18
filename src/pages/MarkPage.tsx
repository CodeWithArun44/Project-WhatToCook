import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { createId, db } from '../db/dexie';
import { isBlockedCalendarDate, parseISODate, toISODate } from '../lib/forecast';
import type {
  AttendanceRecord,
  AttendanceStatus,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';

const STATUS_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'holiday', label: 'Holiday' },
  { value: 'medical', label: 'Medical Leave' },
  { value: 'duty', label: 'Duty Leave' },
];

interface MarkPageProps {
  subjects: Subject[];
  slots: TimetableSlot[];
  records: AttendanceRecord[];
  events: CalendarEvent[];
}

export const MarkPage: React.FC<MarkPageProps> = ({
  subjects,
  slots,
  records,
  events,
}) => {
  const [date, setDate] = useState(() => toISODate(new Date()));
  const [adHocSubjectId, setAdHocSubjectId] = useState(subjects[0]?.id ?? '');
  const [adHocStatus, setAdHocStatus] = useState<AttendanceStatus>('present');
  const [adHocPeriods, setAdHocPeriods] = useState(1);

  const dow = parseISODate(date).getDay();
  const daySlots = slots
    .filter((s) => s.dayOfWeek === dow)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const dateRecords = records.filter((r) => r.date === date);
  const blocked = isBlockedCalendarDate(date, events);
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const markSlot = async (slot: TimetableSlot, status: AttendanceStatus) => {
    const existing = dateRecords.find((r) => r.slotId === slot.id);
    await db.attendanceRecords.put({
      id: existing?.id ?? createId(),
      date,
      subjectId: slot.subjectId,
      slotId: slot.id,
      status,
      periods: slot.periods,
      updatedAt: Date.now(),
    });
  };

  const handleAdHocSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const subId = adHocSubjectId || subjects[0]?.id;
    if (!subId) return;

    await db.attendanceRecords.put({
      id: createId(),
      date,
      subjectId: subId,
      status: adHocStatus,
      periods: Math.max(1, adHocPeriods),
      updatedAt: Date.now(),
    });
  };

  const handleDeleteRecord = async (id: string) => {
    await db.attendanceRecords.update(id, { deleted: true, updatedAt: Date.now() });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Daily Attendance</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Mark scheduled classes or log extra sessions for any date.
          </p>
        </div>
        <div>
          <label htmlFor="mark-date" className="sr-only">
            Select date
          </label>
          <input
            id="mark-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            data-testid="mark-date-input"
          />
        </div>
      </div>

      {blocked && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/50 dark:border-amber-800 px-4 py-2.5 text-sm text-amber-800 dark:text-amber-300">
          This date is marked as a Holiday or Exam in your calendar.
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-base font-bold">Scheduled Classes</h2>
        {daySlots.length === 0 ? (
          <p className="text-sm text-slate-500">No timetable classes on this day.</p>
        ) : (
          <div className="space-y-2">
            {daySlots.map((slot) => {
              const sub = subjectMap.get(slot.subjectId);
              const existing = dateRecords.find((r) => r.slotId === slot.id);
              return (
                <div
                  key={slot.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold">
                      {sub ? `${sub.code} — ${sub.name}` : 'Unknown subject'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {slot.startTime} · {slot.periods} period{slot.periods > 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {STATUS_OPTIONS.map((opt) => {
                      const active = existing?.status === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => markSlot(slot, opt.value)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold">Add / Extra Class Record</h2>
        <form
          onSubmit={handleAdHocSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid gap-3 sm:grid-cols-4 items-end"
        >
          <div>
            <label htmlFor="adhoc-sub" className="block text-xs font-semibold mb-1">
              Subject
            </label>
            <select
              id="adhoc-sub"
              value={adHocSubjectId || subjects[0]?.id || ''}
              onChange={(e) => setAdHocSubjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="adhoc-status" className="block text-xs font-semibold mb-1">
              Status
            </label>
            <select
              id="adhoc-status"
              value={adHocStatus}
              onChange={(e) => setAdHocStatus(e.target.value as AttendanceStatus)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="adhoc-periods" className="block text-xs font-semibold mb-1">
              Periods
            </label>
            <input
              id="adhoc-periods"
              type="number"
              min={1}
              max={6}
              value={adHocPeriods}
              onChange={(e) => setAdHocPeriods(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={subjects.length === 0}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold"
            data-testid="add-adhoc-record-btn"
          >
            Log Record
          </button>
        </form>
      </section>

      {dateRecords.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-base font-bold">Logged on {date}</h2>
          {dateRecords.map((rec) => {
            const sub = subjectMap.get(rec.subjectId);
            return (
              <div
                key={rec.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 flex items-center justify-between text-sm"
              >
                <span>
                  <strong>{sub?.code ?? 'Subject'}</strong> · {rec.status} ({rec.periods} period
                  {rec.periods > 1 ? 's' : ''})
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteRecord(rec.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded"
                  aria-label="Delete attendance record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
