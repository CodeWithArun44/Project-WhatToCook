import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { createId, db } from '../db/dexie';
import type { AppSettings, CalendarEvent } from '../types';

interface CalendarPageProps {
  events: CalendarEvent[];
  settings: AppSettings;
}

export const CalendarPage: React.FC<CalendarPageProps> = ({ events, settings }) => {
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'holiday' | 'exam'>('holiday');

  const handleSemesterEndChange = async (value: string) => {
    await db.settings.put({
      ...settings,
      id: 'app',
      semesterEndDate: value,
      updatedAt: Date.now(),
    });
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !title.trim()) return;
    await db.calendarEvents.put({
      id: createId(),
      date,
      title: title.trim(),
      type,
      updatedAt: Date.now(),
    });
    setDate('');
    setTitle('');
  };

  const handleDeleteEvent = async (id: string) => {
    await db.calendarEvents.update(id, { deleted: true, updatedAt: Date.now() });
  };

  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Calendar & Semester</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Set your semester end date, holidays, and exam dates so forecasts skip non-teaching days.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 max-w-md space-y-2">
        <label htmlFor="sem-end" className="block text-sm font-bold">
          Semester End Date
        </label>
        <input
          id="sem-end"
          type="date"
          value={settings.semesterEndDate}
          onChange={(e) => handleSemesterEndChange(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          data-testid="semester-end-input"
        />
      </section>

      <form
        onSubmit={handleAddEvent}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid gap-3 sm:grid-cols-4 items-end"
      >
        <div>
          <label htmlFor="ev-date" className="block text-xs font-semibold mb-1">
            Date
          </label>
          <input
            id="ev-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>
        <div>
          <label htmlFor="ev-title" className="block text-xs font-semibold mb-1">
            Title
          </label>
          <input
            id="ev-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Mid-Sem Exam"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>
        <div>
          <label htmlFor="ev-type" className="block text-xs font-semibold mb-1">
            Type
          </label>
          <select
            id="ev-type"
            value={type}
            onChange={(e) => setType(e.target.value as 'holiday' | 'exam')}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="holiday">Holiday</option>
            <option value="exam">Exam</option>
          </select>
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
        >
          Add Date
        </button>
      </form>

      <div className="space-y-2">
        {sorted.length === 0 ? (
          <p className="text-sm text-slate-500">No holidays or exam dates added.</p>
        ) : (
          sorted.map((ev) => (
            <div
              key={ev.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex items-center justify-between text-sm"
            >
              <div>
                <span className="font-mono text-xs mr-2 text-slate-500">{ev.date}</span>
                <span className="font-semibold">{ev.title}</span>
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 capitalize">
                  {ev.type}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteEvent(ev.id)}
                className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded"
                aria-label={`Delete ${ev.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
