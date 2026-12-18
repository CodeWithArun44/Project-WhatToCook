export type LeavePolicy = 'present' | 'excluded';

export type AttendanceStatus =
  | 'present'
  | 'absent'
  | 'cancelled'
  | 'holiday'
  | 'medical'
  | 'duty';

export type HealthStatus = 'safe' | 'warning' | 'danger';

export interface Subject {
  id: string;
  name: string;
  code: string;
  targetPercent: number; // 1..100 (default 75)
  medicalLeavePolicy: LeavePolicy;
  dutyLeavePolicy: LeavePolicy;
  updatedAt: number;
  deleted?: boolean;
}

export interface TimetableSlot {
  id: string;
  subjectId: string;
  dayOfWeek: number; // 0 (Sun) .. 6 (Sat)
  startTime: string; // HH:mm
  periods: number; // 1 for lecture, 2 or 3 for lab
  isLab: boolean;
  updatedAt: number;
  deleted?: boolean;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  subjectId: string;
  slotId?: string;
  status: AttendanceStatus;
  periods: number; // >= 1
  note?: string;
  updatedAt: number;
  deleted?: boolean;
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  type: 'holiday' | 'exam';
  updatedAt: number;
  deleted?: boolean;
}

export interface AppSettings {
  id: 'app';
  semesterEndDate: string; // YYYY-MM-DD or ''
  defaultTargetPercent: number;
  darkMode: boolean;
  updatedAt: number;
}

export interface SubjectStats {
  subjectId: string;
  attended: number;
  total: number;
  percentage: number | null; // null when total === 0
  targetPercent: number;
  health: HealthStatus;
  canMiss: number;
  mustAttend: number; // Infinity when target is 100% and attended < total
  reachableBeforeSemesterEnd: boolean | null;
}
