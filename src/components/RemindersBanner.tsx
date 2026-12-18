import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell } from 'lucide-react';
import { computeInAppReminders } from '../lib/reminders';
import { toISODate } from '../lib/forecast';
import type {
  AttendanceRecord,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';

interface RemindersBannerProps {
  subjects: Subject[];
  slots: TimetableSlot[];
  records: AttendanceRecord[];
  events: CalendarEvent[];
}

export const RemindersBanner: React.FC<RemindersBannerProps> = ({
  subjects,
  slots,
  records,
  events,
}) => {
  const todayISO = toISODate(new Date());
  const { unmarkedTodayCount, nearLimitSubjects } = computeInAppReminders(
    subjects,
    slots,
    records,
    events,
    todayISO,
  );

  if (unmarkedTodayCount === 0 && nearLimitSubjects.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="In-app reminders"
      className="no-print space-y-2"
      data-testid="reminders-banner"
    >
      {unmarkedTodayCount > 0 && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="inline-flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-medium">
            <Bell className="w-4 h-4 shrink-0" />
            You have {unmarkedTodayCount} unmarked class{unmarkedTodayCount > 1 ? 'es' : ''} scheduled today.
          </span>
          <Link to="/mark" className="font-semibold text-indigo-700 dark:text-indigo-300 underline">
            Review & Mark
          </Link>
        </div>
      )}

      {nearLimitSubjects.length > 0 && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 px-4 py-3 flex items-start gap-2 text-sm text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Near or below target: </span>
            {nearLimitSubjects
              .map((s) => `${s.code} (${s.percentage.toFixed(1)}% / ${s.target}%)`)
              .join(', ')}
          </div>
        </div>
      )}
    </section>
  );
};
