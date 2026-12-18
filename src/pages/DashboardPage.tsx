import React from 'react';
import { Link } from 'react-router-dom';
import { computeOverallStats, computeSubjectStats } from '../lib/attendance';
import { addDaysISO, countRemainingPeriodsBySubject, toISODate } from '../lib/forecast';
import { StatusBadge } from '../components/StatusBadge';
import type {
  AppSettings,
  AttendanceRecord,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';

interface DashboardPageProps {
  subjects: Subject[];
  slots: TimetableSlot[];
  records: AttendanceRecord[];
  events: CalendarEvent[];
  settings: AppSettings;
  quickMarkBar?: React.ReactNode;
  remindersBanner?: React.ReactNode;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  subjects,
  slots,
  records,
  events,
  settings,
  quickMarkBar,
  remindersBanner,
}) => {
  const todayISO = toISODate(new Date());
  const overall = computeOverallStats(subjects, records);
  const remainingMap = settings.semesterEndDate
    ? countRemainingPeriodsBySubject(
        subjects,
        slots,
        events,
        addDaysISO(todayISO, 1),
        settings.semesterEndDate,
      )
    : {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Track your attendance health and safe skip margins.
          </p>
        </div>
        <Link
          to="/mark"
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
        >
          Mark Attendance
        </Link>
      </div>

      {remindersBanner}
      {quickMarkBar}

      <section
        aria-label="Overall attendance summary"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Overall Attendance
          </p>
          <div className="flex items-baseline gap-3 mt-1">
            <span className="text-3xl font-extrabold" data-testid="overall-percentage">
              {overall.percentage === null ? '—' : `${overall.percentage.toFixed(1)}%`}
            </span>
            <StatusBadge health={overall.health} />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {overall.attended} / {overall.total} periods attended across {subjects.length} subject
            {subjects.length === 1 ? '' : 's'}
          </p>
        </div>

        {settings.semesterEndDate && (
          <div className="text-sm text-right">
            <p className="text-slate-500 dark:text-slate-400">Semester ends</p>
            <p className="font-semibold">{settings.semesterEndDate}</p>
          </div>
        )}
      </section>

      {subjects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
          <p className="text-slate-600 dark:text-slate-400">
            No subjects yet. Add your subjects and weekly timetable to get started.
          </p>
          <Link
            to="/subjects"
            className="inline-block px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold"
          >
            Add First Subject
          </Link>
        </div>
      ) : (
        <section aria-label="Subjects breakdown" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const remaining = settings.semesterEndDate ? (remainingMap[subject.id] ?? 0) : null;
            const stats = computeSubjectStats(subject, records, remaining);
            return (
              <article
                key={subject.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
                data-testid={`subject-card-${subject.code}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {subject.code}
                    </span>
                    <h2 className="font-bold text-base leading-snug">{subject.name}</h2>
                  </div>
                  <StatusBadge health={stats.health} />
                </div>

                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold">
                      {stats.percentage === null ? '—' : `${stats.percentage.toFixed(1)}%`}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Target: {stats.targetPercent}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {stats.attended} / {stats.total} periods
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-sm flex items-center justify-between">
                  {stats.mustAttend > 0 ? (
                    <span className="text-rose-600 dark:text-rose-400 font-semibold">
                      Must attend:{' '}
                      {Number.isFinite(stats.mustAttend) ? `${stats.mustAttend} in a row` : 'Impossible (100%)'}
                    </span>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      Can miss: {stats.canMiss} {stats.canMiss === 1 ? 'class' : 'classes'}
                    </span>
                  )}
                  {stats.reachableBeforeSemesterEnd === false && (
                    <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                      Unreachable
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
