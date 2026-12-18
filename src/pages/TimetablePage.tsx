import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { createId, db } from '../db/dexie';
import type { Subject, TimetableSlot } from '../types';

const DAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
];

interface TimetablePageProps {
  subjects: Subject[];
  slots: TimetableSlot[];
}

export const TimetablePage: React.FC<TimetablePageProps> = ({ subjects, slots }) => {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('09:00');
  const [isLab, setIsLab] = useState(false);
  const [labPeriods, setLabPeriods] = useState(2);

  const effectiveSubjectId = subjectId || subjects[0]?.id || '';

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveSubjectId) return;

    await db.timetableSlots.put({
      id: createId(),
      subjectId: effectiveSubjectId,
      dayOfWeek,
      startTime,
      isLab,
      periods: isLab ? labPeriods : 1,
      updatedAt: Date.now(),
    });
  };

  const handleDeleteSlot = async (id: string) => {
    await db.timetableSlots.update(id, { deleted: true, updatedAt: Date.now() });
  };

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Weekly Timetable</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Add lectures (1 period) or labs (2 or 3 periods) to power daily marking and forecasts.
        </p>
      </div>

      <form
        onSubmit={handleAddSlot}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end"
      >
        <div>
          <label htmlFor="tt-subject" className="block text-xs font-semibold mb-1">
            Subject
          </label>
          <select
            id="tt-subject"
            value={effectiveSubjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            data-testid="tt-subject-select"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tt-day" className="block text-xs font-semibold mb-1">
            Day
          </label>
          <select
            id="tt-day"
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            data-testid="tt-day-select"
          >
            {DAYS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tt-time" className="block text-xs font-semibold mb-1">
            Start Time
          </label>
          <input
            id="tt-time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={isLab}
              onChange={(e) => setIsLab(e.target.checked)}
              data-testid="tt-lab-checkbox"
            />
            Lab
          </label>
          {isLab && (
            <select
              aria-label="Lab periods"
              value={labPeriods}
              onChange={(e) => setLabPeriods(Number(e.target.value))}
              className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              data-testid="tt-lab-periods"
            >
              <option value={2}>2 periods</option>
              <option value={3}>3 periods</option>
            </select>
          )}
        </div>

        <button
          type="submit"
          disabled={subjects.length === 0}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold"
          data-testid="add-slot-btn"
        >
          Add Class
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DAYS.map((day) => {
          const daySlots = slots
            .filter((s) => s.dayOfWeek === day.value)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));

          return (
            <section
              key={day.value}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
            >
              <h2 className="font-bold text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {day.label}
              </h2>
              {daySlots.length === 0 ? (
                <p className="text-xs text-slate-400">No classes scheduled</p>
              ) : (
                <ul className="space-y-2">
                  {daySlots.map((slot) => {
                    const sub = subjectMap.get(slot.subjectId);
                    return (
                      <li
                        key={slot.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-sm"
                      >
                        <div>
                          <p className="font-semibold">
                            {sub ? `${sub.code} — ${sub.name}` : 'Unknown subject'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {slot.startTime} · {slot.isLab ? `Lab (${slot.periods} periods)` : 'Lecture (1 period)'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slot.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded"
                          aria-label="Remove timetable slot"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
