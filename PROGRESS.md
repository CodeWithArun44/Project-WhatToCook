# Progress

## Done
- **M1 (Data Model & Attendance Logic)**: Dexie schema, attendance & forecast formulas, JSON/CSV backup, 10/10 Vitest unit tests.
- **M2 (Core UI, Features 1–6)**: HashRouter layout, Dashboard, Subjects, Timetable, Daily Marking, Calendar/Semester-End.
- **M3 (Extra Features 7–14)**: Planner (simulator, forecast, leave suggestions), Analytics (Recharts + heatmap), Quick Mark, Reminders, Backup/Print, PNG Summary Card.
- **M4 (PWA & Offline Support)**: `vite-plugin-pwa`, offline caching, Playwright E2E tests (2/2 passing).
- **M5 (Deployment Pipeline)**: `.github/workflows/deploy.yml` and `DEPLOY.md`.
- **M6 (Optional Cloud Sync)**:
  - Added `supabase/schema.sql` (`user_data` table + RLS) and `docs/SUPABASE.md`.
  - Implemented `src/sync/supabaseSync.ts` (LWW merge by `updatedAt`, disabled cleanly when `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are absent) and `src/components/SyncControl.tsx`.
  - Verified `npm run typecheck`, `npm run build`, and `npm run test` (11/11) pass.

## Next
- **M7 (Polish, README & Final Verification)**: Write `README.md`, run clean install + build + Vitest + Playwright E2E, and leave the local server running with the final clickable URL.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
- Optional Supabase cloud sync is disabled by default until `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured.
