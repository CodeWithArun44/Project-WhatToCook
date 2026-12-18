import type {
  AttendanceRecord,
  HealthStatus,
  Subject,
  SubjectStats,
} from '../types';

/**
 * Classes I can still miss: floor(a / p - t), never below 0.
 * Handles t = 0 and p = 1 (100% target).
 */
export function computeCanMiss(attended: number, total: number, targetPercent: number): number {
  if (total <= 0) return 0;
  const p = clampTarget(targetPercent) / 100;
  if (p <= 0) return Infinity;
  const raw = Math.floor(attended / p - total + 1e-9);
  return Math.max(0, raw);
}

/**
 * Classes I must attend in a row: ceil((p * t - a) / (1 - p)), never below 0.
 * If p = 1 (100% target) and attended < total, it is mathematically impossible (Infinity).
 */
export function computeMustAttend(attended: number, total: number, targetPercent: number): number {
  if (total <= 0) return 0;
  const p = clampTarget(targetPercent) / 100;
  if (attended / total >= p - 1e-9) return 0;
  if (p >= 1) return Infinity;
  const raw = Math.ceil((p * total - attended) / (1 - p) - 1e-9);
  return Math.max(0, raw);
}

export function clampTarget(targetPercent: number): number {
  if (!Number.isFinite(targetPercent)) return 75;
  return Math.min(100, Math.max(1, targetPercent));
}

export function getHealthStatus(percentage: number | null, targetPercent: number): HealthStatus {
  if (percentage === null) return 'safe';
  if (percentage >= targetPercent) return 'safe';
  if (percentage >= targetPercent - 5) return 'warning';
  return 'danger';
}

export function tallySubjectAttendance(
  subject: Subject,
  records: AttendanceRecord[],
): { attended: number; total: number } {
  let attended = 0;
  let total = 0;

  for (const record of records) {
    if (record.deleted || record.subjectId !== subject.id) continue;
    const periods = Math.max(0, record.periods);
    if (periods === 0) continue;

    switch (record.status) {
      case 'present':
        attended += periods;
        total += periods;
        break;
      case 'absent':
        total += periods;
        break;
      case 'cancelled':
      case 'holiday':
        // Excluded from both attended and total
        break;
      case 'medical':
        if (subject.medicalLeavePolicy === 'present') {
          attended += periods;
          total += periods;
        }
        break;
      case 'duty':
        if (subject.dutyLeavePolicy === 'present') {
          attended += periods;
          total += periods;
        }
        break;
    }
  }

  return { attended, total };
}

export function computeSubjectStats(
  subject: Subject,
  records: AttendanceRecord[],
  remainingScheduledPeriods?: number | null,
): SubjectStats {
  const { attended, total } = tallySubjectAttendance(subject, records);
  const percentage = total > 0 ? (attended / total) * 100 : null;
  const targetPercent = clampTarget(subject.targetPercent);
  const canMiss = computeCanMiss(attended, total, targetPercent);
  const mustAttend = computeMustAttend(attended, total, targetPercent);
  const health = getHealthStatus(percentage, targetPercent);

  let reachableBeforeSemesterEnd: boolean | null = null;
  if (typeof remainingScheduledPeriods === 'number') {
    if (mustAttend === 0) {
      reachableBeforeSemesterEnd = true;
    } else if (!Number.isFinite(mustAttend)) {
      reachableBeforeSemesterEnd = false;
    } else {
      reachableBeforeSemesterEnd = mustAttend <= remainingScheduledPeriods;
    }
  }

  return {
    subjectId: subject.id,
    attended,
    total,
    percentage,
    targetPercent,
    health,
    canMiss,
    mustAttend,
    reachableBeforeSemesterEnd,
  };
}

export function computeOverallStats(
  subjects: Subject[],
  records: AttendanceRecord[],
): { attended: number; total: number; percentage: number | null; health: HealthStatus } {
  const activeSubjects = subjects.filter((s) => !s.deleted);
  let attended = 0;
  let total = 0;
  let weightedTargetSum = 0;

  for (const subject of activeSubjects) {
    const tally = tallySubjectAttendance(subject, records);
    attended += tally.attended;
    total += tally.total;
    weightedTargetSum += tally.total * clampTarget(subject.targetPercent);
  }

  const percentage = total > 0 ? (attended / total) * 100 : null;
  const avgTarget = total > 0 ? weightedTargetSum / total : 75;
  const health = getHealthStatus(percentage, avgTarget);

  return { attended, total, percentage, health };
}
