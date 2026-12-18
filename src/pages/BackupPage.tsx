import React, { useRef, useState } from 'react';
import { Download, ImageDown, Printer, Upload } from 'lucide-react';
import { db } from '../db/dexie';
import {
  exportAttendanceCSV,
  exportDatabaseJSON,
  importDatabaseJSON,
  type BackupPayload,
} from '../db/backup';
import { computeSubjectStats } from '../lib/attendance';
import { generateSummaryCardPNG } from '../lib/shareCard';
import type { AttendanceRecord, Subject } from '../types';

interface BackupPageProps {
  subjects: Subject[];
  records: AttendanceRecord[];
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
}

export const BackupPage: React.FC<BackupPageProps> = ({ subjects, records }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleExportJSON = async () => {
    const payload = await exportDatabaseJSON(db);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `attendsafe-backup-${new Date().toISOString().slice(0, 10)}.json`);
    URL.revokeObjectURL(url);
    setMessage('Exported JSON backup.');
  };

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      await importDatabaseJSON(db, parsed);
      setMessage('Backup imported successfully.');
    } catch {
      setMessage('Failed to import backup: invalid JSON format.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportCSV = () => {
    const csv = exportAttendanceCSV(subjects, records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `attendsafe-summary-${new Date().toISOString().slice(0, 10)}.csv`);
    URL.revokeObjectURL(url);
    setMessage('Exported CSV summary.');
  };

  const handleDownloadCard = () => {
    const dataUrl = generateSummaryCardPNG(subjects, records);
    if (dataUrl) {
      triggerDownload(dataUrl, 'attendsafe-summary-card.png');
      setMessage('Downloaded shareable PNG summary card.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-2xl font-bold tracking-tight">Backup, Reports & Share</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Export or restore your local IndexedDB data, print a report, or share a PNG card.
        </p>
      </div>

      {message && (
        <div
          role="status"
          className="no-print rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-2.5 text-sm"
        >
          {message}
        </div>
      )}

      <div className="no-print grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <button
          type="button"
          onClick={handleExportJSON}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm"
          data-testid="export-json-btn"
        >
          <Download className="w-4 h-4" />
          Export JSON Backup
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm"
          data-testid="import-json-btn"
        >
          <Upload className="w-4 h-4" />
          Import JSON Backup
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleImportJSON}
          className="hidden"
          aria-label="Import JSON backup file"
        />

        <button
          type="button"
          onClick={handleExportCSV}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm"
          data-testid="export-csv-btn"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm"
        >
          <Printer className="w-4 h-4" />
          Print Report
        </button>

        <button
          type="button"
          onClick={handleDownloadCard}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
          data-testid="download-png-btn"
        >
          <ImageDown className="w-4 h-4" />
          Download Share Card (PNG)
        </button>
      </div>

      {/* Print-friendly summary table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 overflow-x-auto">
        <h2 className="font-bold text-base mb-3">Attendance Summary Report</h2>
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <th className="py-2 pr-3">Code</th>
              <th className="py-2 pr-3">Subject</th>
              <th className="py-2 pr-3">Attended / Total</th>
              <th className="py-2 pr-3">Percentage</th>
              <th className="py-2 pr-3">Target</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s) => {
              const stats = computeSubjectStats(s, records);
              return (
                <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800/60">
                  <td className="py-2 pr-3 font-mono text-xs">{s.code}</td>
                  <td className="py-2 pr-3 font-medium">{s.name}</td>
                  <td className="py-2 pr-3">
                    {stats.attended} / {stats.total}
                  </td>
                  <td className="py-2 pr-3 font-semibold">
                    {stats.percentage === null ? '—' : `${stats.percentage.toFixed(1)}%`}
                  </td>
                  <td className="py-2 pr-3">{stats.targetPercent}%</td>
                  <td className="py-2 capitalize">{stats.health}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
};
