# Progress

## Done
- **M1 (Data Model & Attendance Logic)**: Dexie schema, attendance & forecast formulas, JSON/CSV backup, 10/10 Vitest unit tests.
- **M2 (Core UI, Features 1–6)**: HashRouter layout, Dashboard, Subjects, Timetable, Daily Marking, Calendar/Semester-End.
- **M3 (Extra Features 7–14)**: Planner (simulator, forecast, leave suggestions), Analytics (Recharts + heatmap), Quick Mark, Reminders, Backup/Print, PNG Summary Card.
- **M4 (PWA & Offline Support)**:
  - Configured `vite-plugin-pwa` with `base` and `scope` set via `VITE_BASE_PATH` (default `/attend-safe/` on build), `public/icon.svg`, and Workbox precache service worker.
  - Added Playwright E2E suite (`e2e/app.spec.ts`) verifying full CRUD, 2-period lab timetable, dark mode, deep `HashRouter` reload, offline reload via Service Worker + IndexedDB, JSON export, and PNG summary card download.
  - Verified `npm run typecheck`, `npm run build`, `npm run test` (10/10), and `npm run test:e2e` (2/2) all pass.

## Next
- **M5 (Deployment Pipeline)**: Create `.github/workflows/deploy.yml` and `DEPLOY.md` for GitHub Pages.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
