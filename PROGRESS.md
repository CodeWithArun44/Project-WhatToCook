# Progress

## Done
- **Setup**: Created `PLAN.md`, `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/index.css`, `.gitignore`, and initialized git.
- **M1 (Data Model & Attendance Logic)**:
  - Implemented `src/types.ts` and Dexie IndexedDB schema (`src/db/dexie.ts`).
  - Implemented attendance math (`src/lib/attendance.ts`: `Can I miss?`, `Must attend`, leave policies, lab periods, target recalculation, 100%/t=0/unreachable edge cases).
  - Implemented forecast & simulator math (`src/lib/forecast.ts`: tomorrow simulator, semester-end forecast, leave-day suggestions).
  - Implemented JSON/CSV backup (`src/db/backup.ts`).
  - Verified `npm run typecheck` and `npm run test` (10/10 Vitest tests pass).

## Next
- **M2 (Core UI, Features 1–6)**: Build HashRouter layout, Dashboard, Subjects, Timetable (with 2/3-period labs), Daily Marking, and Calendar/Semester-End pages.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
