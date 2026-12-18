import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { computeSubjectStats } from '../lib/attendance';
import { addDaysISO, toISODate } from '../lib/forecast';
import type { AttendanceRecord, Subject } from '../types';

interface AnalyticsPageProps {
  subjects: Subject[];
  records: AttendanceRecord[];
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  subjects,
  records,
}) => {
  // Subject comparison bar chart data
  const subjectData = subjects.map((subject) => {
    const stats = computeSubjectStats(subject, records);
    return {
      code: subject.code,
      percentage: stats.percentage === null ? 0 : Number(stats.percentage.toFixed(1)),
      target: stats.targetPercent,
    };
  });

  // Trend over time (cumulative overall % by date)
  const activeRecords = records.filter((r) => !r.deleted);
  const dates = Array.from(new Set(activeRecords.map((r) => r.date))).sort();
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  let cumAttended = 0;
  let cumTotal = 0;
  const trendData = dates.map((date) => {
    for (const rec of activeRecords) {
      if (rec.date !== date) continue;
      const sub = subjectMap.get(rec.subjectId);
      if (!sub) continue;
      if (rec.status === 'present') {
        cumAttended += rec.periods;
        cumTotal += rec.periods;
      } else if (rec.status === 'absent') {
        cumTotal += rec.periods;
      } else if (rec.status === 'medical' && sub.medicalLeavePolicy === 'present') {
        cumAttended += rec.periods;
        cumTotal += rec.periods;
      } else if (rec.status === 'duty' && sub.dutyLeavePolicy === 'present') {
        cumAttended += rec.periods;
        cumTotal += rec.periods;
      }
    }
    return {
      date: date.slice(5),
      overall: cumTotal > 0 ? Number(((cumAttended / cumTotal) * 100).toFixed(1)) : 0,
    };
  });

  // 30-day heatmap
  const todayISO = toISODate(new Date());
  const heatmapDays = Array.from({ length: 30 }, (_, idx) => {
    const iso = addDaysISO(todayISO, idx - 29);
    const dayRecs = activeRecords.filter((r) => r.date === iso);
    const presentCount = dayRecs.filter((r) => r.status === 'present').length;
    const absentCount = dayRecs.filter((r) => r.status === 'absent').length;
    let level: 'none' | 'good' | 'mixed' | 'bad' = 'none';
    if (dayRecs.length > 0) {
      if (absentCount === 0 && presentCount > 0) level = 'good';
      else if (presentCount > 0 && absentCount > 0) level = 'mixed';
      else if (absentCount > 0) level = 'bad';
    }
    return { iso, level, count: dayRecs.length };
  });

  const HEATMAP_COLOR = {
    none: 'bg-slate-200 dark:bg-slate-800',
    good: 'bg-emerald-500',
    mixed: 'bg-amber-400',
    bad: 'bg-rose-500',
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Visualize your attendance trend, subject comparison, and 30-day activity heatmap.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <h2 className="font-bold text-base">Subject Comparison</h2>
        {subjectData.length === 0 ? (
          <p className="text-sm text-slate-500">Add subjects to view comparison chart.</p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="code" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="percentage" name="Current %" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Target %" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <h2 className="font-bold text-base">Overall Trend Over Time</h2>
        {trendData.length === 0 ? (
          <p className="text-sm text-slate-500">Mark attendance to view trend over time.</p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="overall"
                  name="Overall %"
                  stroke="#10b981"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <h2 className="font-bold text-base">30-Day Attendance Heatmap</h2>
        <div className="grid grid-cols-10 sm:grid-cols-15 gap-2">
          {heatmapDays.map((day) => (
            <div
              key={day.iso}
              title={`${day.iso}: ${day.count} record(s)`}
              className={`h-7 rounded ${HEATMAP_COLOR[day.level]}`}
              aria-label={`${day.iso}: ${day.level}`}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-500" /> All Present
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-400" /> Mixed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500" /> Absent
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-800" /> No classes logged
          </span>
        </div>
      </section>
    </div>
  );
};
