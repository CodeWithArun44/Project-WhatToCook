# Progress

## Done
- **M1 (Data Model & Attendance Logic)**: Dexie schema, attendance & forecast formulas, JSON/CSV backup, 10/10 Vitest unit tests.
- **M2 (Core UI, Features 1–6)**:
  - Built `HashRouter` layout (`src/components/Layout.tsx`) with dark mode toggle, offline indicator, and responsive navigation.
  - Built `DashboardPage` (overall & per-subject %, Safe/Warning/Danger badges, Can I miss / Must attend), `SubjectsPage` (target % & leave policies), `TimetablePage` (lectures + 2/3-period labs), `MarkPage` (all 6 statuses + ad-hoc records), and `CalendarPage` (semester end date, holidays, exams).
  - Verified `npm run typecheck`, `npm run build`, and `npm run test` pass.

## Next
- **M3 (Extra Features 7–14)**: Tomorrow simulator, semester-end forecast, smart leave suggestions, Recharts (trend, comparison, heatmap), one-tap Quick Mark, in-app reminders, JSON/CSV/Print backup, and downloadable PNG summary card.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
