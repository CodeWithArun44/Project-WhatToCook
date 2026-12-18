# Progress

## Done
- **M1 (Data Model & Attendance Logic)**: Dexie schema, attendance & forecast formulas, JSON/CSV backup, 10/10 Vitest unit tests.
- **M2 (Core UI, Features 1–6)**: HashRouter layout, Dashboard, Subjects, Timetable, Daily Marking, Calendar/Semester-End.
- **M3 (Extra Features 7–14)**:
  - `PlannerPage`: Tomorrow skip simulator, semester-end forecast with priority classes, and 14-day safe leave suggestions.
  - `AnalyticsPage`: Recharts subject comparison bar chart, cumulative trend line chart, and 30-day attendance heatmap.
  - `QuickMarkBar` & `RemindersBanner` on Dashboard (unmarked classes today + near/below target warnings).
  - `BackupPage`: JSON export/import, CSV export, print-friendly summary table, and downloadable PNG summary card (`src/lib/shareCard.ts`, percentages only).
  - Verified `npm run typecheck`, `npm run build`, and `npm run test` (10/10) pass.

## Next
- **M4 (PWA & Offline Support)**: Configure `vite-plugin-pwa` with `base` and `scope` matching the GitHub repo name (`VITE_BASE_PATH`), add PWA icon assets, and write Playwright E2E tests for offline reload, CRUD, and HashRouter deep-page refresh.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
