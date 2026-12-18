import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { AttendSafeDB, createId } from '../db/dexie';
import { exportAttendanceCSV, exportDatabaseJSON, importDatabaseJSON } from '../db/backup';

describe('Dexie CRUD and JSON/CSV backup', () => {
  it('supports add, edit, delete, and round-trip JSON export/import with identical data', async () => {
    const db1 = new AttendSafeDB(`test-db-1-${Date.now()}`);
    const db2 = new AttendSafeDB(`test-db-2-${Date.now()}`);

    const subId = createId();
    await db1.subjects.put({
      id: subId,
      name: 'Operating Systems',
      code: 'CS301',
      targetPercent: 75,
      medicalLeavePolicy: 'present',
      dutyLeavePolicy: 'excluded',
      updatedAt: 100,
    });

    await db1.subjects.update(subId, { targetPercent: 80, updatedAt: 200 });
    const recId = createId();
    await db1.attendanceRecords.put({
      id: recId,
      date: '2026-10-05',
      subjectId: subId,
      status: 'present',
      periods: 2,
      updatedAt: 200,
    });

    const tempId = createId();
    await db1.subjects.put({
      id: tempId,
      name: 'Temp',
      code: 'TMP',
      targetPercent: 75,
      medicalLeavePolicy: 'present',
      dutyLeavePolicy: 'excluded',
      updatedAt: 100,
    });
    await db1.subjects.delete(tempId);

    const exported = await exportDatabaseJSON(db1);
    await importDatabaseJSON(db2, exported);
    const reExported = await exportDatabaseJSON(db2);

    expect(reExported.subjects).toEqual(exported.subjects);
    expect(reExported.attendanceRecords).toEqual(exported.attendanceRecords);

    const csv = exportAttendanceCSV(reExported.subjects, reExported.attendanceRecords);
    expect(csv).toContain('CS301,Operating Systems,2,2,100.00,80,safe,0,0');

    await db1.delete();
    await db2.delete();
  });
});
