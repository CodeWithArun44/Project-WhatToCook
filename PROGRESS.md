# Progress

## Done
- **M1 (Data Model & Attendance Logic)**: Dexie schema, attendance & forecast formulas, JSON/CSV backup, 10/10 Vitest unit tests.
- **M2 (Core UI, Features 1–6)**: HashRouter layout, Dashboard, Subjects, Timetable, Daily Marking, Calendar/Semester-End.
- **M3 (Extra Features 7–14)**: Planner (simulator, forecast, leave suggestions), Analytics (Recharts + heatmap), Quick Mark, Reminders, Backup/Print, PNG Summary Card.
- **M4 (PWA & Offline Support)**: `vite-plugin-pwa`, offline caching, Playwright E2E tests (2/2 passing).
- **M5 (Deployment Pipeline)**:
  - Created `.github/workflows/deploy.yml` (install, typecheck, test, build with dynamic `VITE_BASE_PATH`, deploy to GitHub Pages).
  - Created `DEPLOY.md` with exact steps to create the public repo, push, and enable GitHub Actions Pages.

## Next
- **M6 (Optional Cloud Sync)**: Add optional Supabase magic-link auth + single `user_data` table with RLS (`supabase/schema.sql`, `docs/SUPABASE.md`, `src/sync/supabaseSync.ts`), disabled cleanly when env keys are absent.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
