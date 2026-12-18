# Progress

## Done
- **M1 (Data Model & Attendance Logic)**: Dexie schema, attendance & forecast formulas, JSON/CSV backup, 10/10 Vitest unit tests.
- **M2 (Core UI, Features 1–6)**: HashRouter layout, Dashboard, Subjects, Timetable, Daily Marking, Calendar/Semester-End.
- **M3 (Extra Features 7–14)**: Planner (simulator, forecast, leave suggestions), Analytics (Recharts + heatmap), Quick Mark, Reminders, Backup/Print, PNG Summary Card.
- **M4 (PWA & Offline Support)**: `vite-plugin-pwa`, offline caching, Playwright E2E tests (2/2 passing).
- **M5 (Deployment Pipeline)**: `.github/workflows/deploy.yml` and `DEPLOY.md`.
- **M6 (Optional Cloud Sync)**: `supabase/schema.sql`, `docs/SUPABASE.md`, `src/sync/supabaseSync.ts`, `src/components/SyncControl.tsx` (11/11 Vitest tests passing).
- **M7 (Polish, README & Final Verification)**: Wrote `README.md`, verified clean `npm ci`, `typecheck`, `build`, `test`, and `test:e2e`, and started local server.

## Next
- Push to a public GitHub repo and enable **Settings → Pages → Source: GitHub Actions** per `DEPLOY.md`.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
- Optional Supabase cloud sync is disabled by default until `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured.
