import React from 'react';
import {
  forecastToSemesterEnd,
  simulateTomorrowSkip,
  suggestBestLeaveDays,
  toISODate,
} from '../lib/forecast';
import type {
  AppSettings,
  AttendanceRecord,
  CalendarEvent,
  Subject,
  TimetableSlot,
} from '../types';

interface PlannerPageProps {
  subjects: Subject[];
  slots: TimetableSlot[];
  records: AttendanceRecord[];
  events: CalendarEvent[];
  settings: AppSettings;
}

export const PlannerPage: React.FC<PlannerPageProps> = ({
  subjects,
  slots,
  records,
  events,
  settings,
}) => {
  const todayISO = toISODate(new Date());
  const tomorrowSim = simulateTomorrowSkip(subjects, slots, records, events, todayISO);
  const forecasts = settings.semesterEndDate
    ? forecastToSemesterEnd(
        subjects,
        slots,
        records,
        events,
        todayISO,
        settings.semesterEndDate,
      )
    : [];
  const leaveSuggestions = suggestBestLeaveDays(
    subjects,
    slots,
    records,
    events,
    todayISO,
    14,
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Smart Planner</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Simulate skipping tomorrow, forecast to semester end, and find safe days for leave.
        </p>
      </div>

      {/* Feature 7: Tomorrow Simulator */}
      <section className="space-y-3" aria-label="Tomorrow simulator">
        <h2 className="text-lg font-bold">If I skip tomorrow&apos;s classes...</h2>
        {tomorrowSim.length === 0 ? (
          <p className="text-sm text-slate-500">
            No classes scheduled tomorrow (or tomorrow is a holiday/exam).
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tomorrowSim.map((item) => (
              <div
                key={item.subject.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">
                    {item.subject.code} — {item.subject.name}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      item.breaksTarget
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                  >
                    {item.breaksTarget ? 'Breaks Target' : 'Safe to Skip'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Skipping {item.tomorrowPeriods} period{item.tomorrowPeriods > 1 ? 's' : ''}:{' '}
                  {item.currentPercent === null ? '—' : `${item.currentPercent.toFixed(1)}%`} →{' '}
                  <strong>
                    {item.afterSkipPercent === null ? '—' : `${item.afterSkipPercent.toFixed(1)}%`}
                  </strong>{' '}
                  (target {item.subject.targetPercent}%)
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feature 8: Semester End Forecast */}
      <section className="space-y-3" aria-label="Semester end forecast">
        <h2 className="text-lg font-bold">Semester-End Forecast & Priority Classes</h2>
        {!settings.semesterEndDate ? (
          <p className="text-sm text-slate-500">
            Set a Semester End Date in the Calendar tab to see end-of-term projections.
          </p>
        ) : forecasts.length === 0 ? (
          <p className="text-sm text-slate-500">Add subjects and timetable slots to see forecasts.</p>
        ) : (
          <div className="space-y-2">
            {forecasts.map((f, index) => (
              <div
                key={f.subject.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    {index === 0 && f.priorityScore > 0 && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        Top Priority This Week
                      </span>
                    )}
                    <span className="font-semibold">
                      {f.subject.code} — {f.subject.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {f.remainingPeriods} periods left until {settings.semesterEndDate} ·{' '}
                    {f.thisWeekPeriods} periods in the next 7 days
                  </p>
                </div>
                <div className="text-sm text-right">
                  <p>
                    Lowest possible:{' '}
                    <strong>
                      {f.lowestPossiblePercent === null
                        ? '—'
                        : `${f.lowestPossiblePercent.toFixed(1)}%`}
                    </strong>
                  </p>
                  <p className="text-xs text-slate-500">
                    Max possible:{' '}
                    {f.highestPossiblePercent === null
                      ? '—'
                      : `${f.highestPossiblePercent.toFixed(1)}%`}{' '}
                    · {f.reachable ? 'Target reachable' : 'Target unreachable'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feature 9: Smart Leave Suggestions */}
      <section className="space-y-3" aria-label="Best days for leave">
        <h2 className="text-lg font-bold">Best Days to Take Leave (Next 14 Days)</h2>
        {leaveSuggestions.length === 0 ? (
          <p className="text-sm text-slate-500">
            No full-day leave in the next 14 days keeps all subjects above their target.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {leaveSuggestions.slice(0, 8).map((s) => (
              <div
                key={s.date}
                className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900 p-3.5"
              >
                <p className="font-bold text-sm">
                  {s.dayName}, {s.date}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Misses {s.totalPeriodsMissed} period{s.totalPeriodsMissed > 1 ? 's' : ''} · Min
                  margin +{s.minMarginAfterMiss.toFixed(1)}%
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
