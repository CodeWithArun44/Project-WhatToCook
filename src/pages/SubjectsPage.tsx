import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { createId, db } from '../db/dexie';
import { clampTarget } from '../lib/attendance';
import type { AppSettings, LeavePolicy, Subject } from '../types';

interface SubjectsPageProps {
  subjects: Subject[];
  settings: AppSettings;
}

export const SubjectsPage: React.FC<SubjectsPageProps> = ({ subjects, settings }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [targetPercent, setTargetPercent] = useState(settings.defaultTargetPercent || 75);
  const [medicalLeavePolicy, setMedicalLeavePolicy] = useState<LeavePolicy>('present');
  const [dutyLeavePolicy, setDutyLeavePolicy] = useState<LeavePolicy>('excluded');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCode('');
    setTargetPercent(settings.defaultTargetPercent || 75);
    setMedicalLeavePolicy('present');
    setDutyLeavePolicy('excluded');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const now = Date.now();
    const cleanCode = (code.trim() || name.trim().slice(0, 6)).toUpperCase();

    await db.subjects.put({
      id: editingId ?? createId(),
      name: name.trim(),
      code: cleanCode,
      targetPercent: clampTarget(targetPercent),
      medicalLeavePolicy,
      dutyLeavePolicy,
      updatedAt: now,
    });
    resetForm();
  };

  const startEdit = (s: Subject) => {
    setEditingId(s.id);
    setName(s.name);
    setCode(s.code);
    setTargetPercent(s.targetPercent);
    setMedicalLeavePolicy(s.medicalLeavePolicy);
    setDutyLeavePolicy(s.dutyLeavePolicy);
  };

  const handleDelete = async (id: string) => {
    const now = Date.now();
    await db.subjects.update(id, { deleted: true, updatedAt: now });
    const slots = await db.timetableSlots.where('subjectId').equals(id).toArray();
    for (const sl of slots) {
      await db.timetableSlots.update(sl.id, { deleted: true, updatedAt: now });
    }
    if (editingId === id) resetForm();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Subjects</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Configure target percentages and how medical or duty leaves count per subject.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end"
      >
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="sub-name" className="block text-xs font-semibold mb-1">
            Subject Name
          </label>
          <input
            id="sub-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Data Structures"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            data-testid="subject-name-input"
          />
        </div>

        <div>
          <label htmlFor="sub-code" className="block text-xs font-semibold mb-1">
            Code
          </label>
          <input
            id="sub-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="CS201"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            data-testid="subject-code-input"
          />
        </div>

        <div>
          <label htmlFor="sub-target" className="block text-xs font-semibold mb-1">
            Target %
          </label>
          <input
            id="sub-target"
            type="number"
            min={1}
            max={100}
            value={targetPercent}
            onChange={(e) => setTargetPercent(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            data-testid="subject-target-input"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="sub-med" className="block text-xs font-semibold mb-1">
              Medical
            </label>
            <select
              id="sub-med"
              value={medicalLeavePolicy}
              onChange={(e) => setMedicalLeavePolicy(e.target.value as LeavePolicy)}
              className="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="present">Present</option>
              <option value="excluded">Excluded</option>
            </select>
          </div>
          <div>
            <label htmlFor="sub-duty" className="block text-xs font-semibold mb-1">
              Duty
            </label>
            <select
              id="sub-duty"
              value={dutyLeavePolicy}
              onChange={(e) => setDutyLeavePolicy(e.target.value as LeavePolicy)}
              className="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="present">Present</option>
              <option value="excluded">Excluded</option>
            </select>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
            data-testid="save-subject-btn"
          >
            {editingId ? 'Update' : 'Add Subject'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2">
        {subjects.length === 0 ? (
          <p className="text-sm text-slate-500">No subjects added yet.</p>
        ) : (
          subjects.map((s) => (
            <div
              key={s.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                    {s.code}
                  </span>
                  <span className="font-semibold">{s.name}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Target: {s.targetPercent}% · Medical: {s.medicalLeavePolicy} · Duty:{' '}
                  {s.dutyLeavePolicy}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(s)}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label={`Edit ${s.name}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                  aria-label={`Delete ${s.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
