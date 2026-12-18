import { describe, expect, it } from 'vitest';
import {
  computeCanMiss,
  computeMustAttend,
  computeOverallStats,
  computeSubjectStats,
} from '../lib/attendance';
import {
  forecastToSemesterEnd,
  simulateTomorrowSkip,
  suggestBestLeaveDays,
} from '../lib/forecast';
import type { AttendanceRecord, CalendarEvent, Subject, TimetableSlot } from '../types';

function makeSubject(overrides: Partial<Subject> = {}): Subject {
  return {
    id: 'sub-1',
    name: 'Data Structures',
    code: 'CS201',
    targetPercent: 75,
    medicalLeavePolicy: 'present',
    dutyLeavePolicy: 'excluded',
    updatedAt: 1,
    ...overrides,
  };
}

function makeRecord(overrides: Partial<AttendanceRecord> = {}): AttendanceRecord {
  return {
    id: Math.random().toString(36).slice(2),
    date: '2026-10-01',
    subjectId: 'sub-1',
    status: 'present',
    periods: 1,
    updatedAt: 1,
    ...overrides,
  };
}

describe('attendance formulas', () => {
  it('computes floor(a/p - t) for classes I can still miss, never below 0', () => {
    // 18/20 = 90%, target 75% => floor(18/0.75 - 20) = floor(24 - 20) = 4
    expect(computeCanMiss(18, 20, 75)).toBe(4);
    // 14/20 = 70%, target 75% => floor(14/0.75 - 20) = -2 => clamped to 0
    expect(computeCanMiss(14, 20, 75)).toBe(0);
    // t = 0 => 0
    expect(computeCanMiss(0, 0, 75)).toBe(0);
  });

  it('computes ceil((p*t - a)/(1 - p)) for classes I must attend in a row, never below 0', () => {
    // 14/20 = 70%, target 75% => ceil((15 - 14) / 0.25) = 4
    expect(computeMustAttend(14, 20, 75)).toBe(4);
    // 18/20 = 90%, target 75% => 0
    expect(computeMustAttend(18, 20, 75)).toBe(0);
    // t = 0 => 0
    expect(computeMustAttend(0, 0, 75)).toBe(0);
  });

  it('handles 100% target edge cases', () => {
    expect(computeCanMiss(10, 10, 100)).toBe(0);
    expect(computeMustAttend(10, 10, 100)).toBe(0);
    expect(computeMustAttend(9, 10, 100)).toBe(Infinity);
  });

  it('excludes cancelled and holiday records from total t', () => {
    const subject = makeSubject();
    const records: AttendanceRecord[] = [
      makeRecord({ status: 'present', periods: 3 }),
      makeRecord({ status: 'absent', periods: 1 }),
      makeRecord({ status: 'cancelled', periods: 2 }),
      makeRecord({ status: 'holiday', periods: 2 }),
    ];
    const stats = computeSubjectStats(subject, records);
    expect(stats.attended).toBe(3);
    expect(stats.total).toBe(4);
    expect(stats.percentage).toBe(75);
  });

  it('applies per-subject medical and duty leave policies', () => {
    const subject = makeSubject({
      medicalLeavePolicy: 'present',
      dutyLeavePolicy: 'excluded',
    });
    const records: AttendanceRecord[] = [
      makeRecord({ status: 'present', periods: 2 }),
      makeRecord({ status: 'absent', periods: 1 }),
      makeRecord({ status: 'medical', periods: 1 }), // counts as present
      makeRecord({ status: 'duty', periods: 2 }), // excluded
    ];
    const stats = computeSubjectStats(subject, records);
    expect(stats.attended).toBe(3);
    expect(stats.total).toBe(4);
    expect(stats.percentage).toBe(75);
  });

  it('counts labs as 2 or 3 periods and recalculates when target changes', () => {
    const subject = makeSubject({ targetPercent: 75 });
    const records: AttendanceRecord[] = [
      makeRecord({ status: 'present', periods: 3 }), // 3-period lab
      makeRecord({ status: 'absent', periods: 2 }), // 2-period lab
    ];
    const stats75 = computeSubjectStats(subject, records);
    expect(stats75.attended).toBe(3);
    expect(stats75.total).toBe(5);
    expect(stats75.percentage).toBe(60);
    expect(stats75.mustAttend).toBe(3); // (0.75*5 - 3)/0.25 = 3

    const stricter = { ...subject, targetPercent: 80 };
    const stats80 = computeSubjectStats(stricter, records);
    expect(stats80.mustAttend).toBe(5); // (0.8*5 - 3)/0.2 = 5
    expect(stats80.health).toBe('danger');
  });

  it('flags target unreachable before semester end date when remaining periods are insufficient', () => {
    const subject = makeSubject({ targetPercent: 75 });
    const records: AttendanceRecord[] = [
      makeRecord({ status: 'present', periods: 2 }),
      makeRecord({ status: 'absent', periods: 8 }),
    ];
    // Needs ceil((7.5 - 2)/0.25) = 22 classes, only 5 remaining
    const stats = computeSubjectStats(subject, records, 5);
    expect(stats.mustAttend).toBe(22);
    expect(stats.reachableBeforeSemesterEnd).toBe(false);
  });

  it('computes overall weighted stats across active subjects', () => {
    const s1 = makeSubject({ id: 's1' });
    const s2 = makeSubject({ id: 's2', code: 'CS202' });
    const records = [
      makeRecord({ subjectId: 's1', status: 'present', periods: 4 }),
      makeRecord({ subjectId: 's2', status: 'absent', periods: 1 }),
      makeRecord({ subjectId: 's2', status: 'present', periods: 3 }),
    ];
    const overall = computeOverallStats([s1, s2], records);
    expect(overall.attended).toBe(7);
    expect(overall.total).toBe(8);
    expect(overall.percentage).toBe(87.5);
  });
});

describe('forecast, simulator, and leave suggestions', () => {
  it('simulates tomorrow skip, forecasts to semester end, and suggests safe leave days', () => {
    const subject = makeSubject({ id: 's1', targetPercent: 75 });
    const records = [makeRecord({ subjectId: 's1', status: 'present', periods: 9 }), makeRecord({ subjectId: 's1', status: 'absent', periods: 1 })];
    // 2026-10-01 is Thursday (dow 4); Friday is 5
    const slots: TimetableSlot[] = [
      { id: 'slot-1', subjectId: 's1', dayOfWeek: 5, startTime: '09:00', periods: 2, isLab: true, updatedAt: 1 },
    ];
    const events: CalendarEvent[] = [
      { id: 'ev-1', date: '2026-10-09', title: 'Holiday', type: 'holiday', updatedAt: 1 },
    ];

    const sim = simulateTomorrowSkip([subject], slots, records, events, '2026-10-01');
    expect(sim).toHaveLength(1);
    expect(sim[0]?.afterSkipPercent).toBe(75); // 9 / (10 + 2) = 75%
    expect(sim[0]?.breaksTarget).toBe(false);

    const forecasts = forecastToSemesterEnd([subject], slots, records, events, '2026-10-01', '2026-10-16');
    expect(forecasts).toHaveLength(1);
    // Fridays in Oct 2..16: Oct 2 (2), Oct 9 (holiday), Oct 16 (2) => 4 remaining periods
    expect(forecasts[0]?.remainingPeriods).toBe(4);
    expect(forecasts[0]?.lowestPossiblePercent).toBeCloseTo((9 / 14) * 100);

    const suggestions = suggestBestLeaveDays([subject], slots, records, events, '2026-10-01', 14);
    // Oct 2 is safe (75%), Oct 9 is holiday (skipped)
    expect(suggestions.some((s) => s.date === '2026-10-02')).toBe(true);
    expect(suggestions.some((s) => s.date === '2026-10-09')).toBe(false);
  });
});
