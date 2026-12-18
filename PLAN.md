# AttendSafe — Architecture & Plan

## Architecture
- **SPA + Offline-First**: React 19 + TypeScript (strict) + Vite + Tailwind CSS + `HashRouter` (prevents 404 on GitHub Pages refresh).
- **Local Storage**: Dexie (IndexedDB) for subjects, timetable slots, attendance records, holidays/exam dates, and app settings.
- **PWA**: `vite-plugin-pwa` with `base` and `scope` set to `/<repo-name>/` (`VITE_BASE_PATH`, default `/attend-safe/`).
- **Charts & Export**: Recharts for trend, comparison, and heatmap; Canvas API for shareable PNG summary card; JSON/CSV/Print export.
- **Deployment**: Static build deployed via `.github/workflows/deploy.yml` to GitHub Pages.
- **Optional Cloud Sync (M6)**: Supabase magic-link auth + single `user_data` table with RLS and `updated_at` LWW; disabled unless `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set.

## Data Model (Dexie / IndexedDB)
- `subjects`: `{ id, name, code, targetPercent (default 75), medicalLeavePolicy ('present'|'excluded'), dutyLeavePolicy ('present'|'excluded'), updatedAt, deleted? }`
- `timetableSlots`: `{ id, subjectId, dayOfWeek (0-6), startTime, periods (1|2|3, labs=2 or 3), isLab, updatedAt, deleted? }`
- `attendanceRecords`: `{ id, date ('YYYY-MM-DD'), subjectId, slotId?, status ('present'|'absent'|'cancelled'|'holiday'|'medical'|'duty'), periods, note?, updatedAt, deleted? }`
- `calendarEvents`: `{ id, date ('YYYY-MM-DD'), title, type ('holiday'|'exam'), updatedAt, deleted? }`
- `settings`: `{ id: 'app', semesterEndDate, defaultTargetPercent, darkMode, updatedAt }`

## Attendance Math (`src/lib/attendance.ts`)
- Attended `a` and total `t`: `present` adds `periods` to both `a` & `t`; `absent` adds to `t`; `cancelled` & `holiday` excluded from both; `medical`/`duty` follow subject policy (`present` -> `a` & `t`, `excluded` -> neither).
- Safe to miss: `max(0, floor(a / p - t))` (handles `p = 1` -> `0`, `t = 0` -> `0`).
- Must attend: `max(0, ceil((p * t - a) / (1 - p)))` (if `p = 1` and `a < t`, returns `Infinity` / unreachable).
- Status: `Safe` (`>= target`), `Warning` (`>= target - 5%`), `Danger` (`< target - 5%`).

## File Tree
```text
├── .github/workflows/deploy.yml
├── docs/SUPABASE.md
├── supabase/schema.sql
├── e2e/app.spec.ts
├── src/
│   ├── main.tsx, App.tsx, index.css
│   ├── db/dexie.ts, backup.ts
│   ├── lib/attendance.ts, forecast.ts, shareCard.ts, reminders.ts
│   ├── sync/supabaseSync.ts
│   ├── components/ (Layout, StatusBadge, SubjectModal, QuickMarkBar, Charts...)
│   ├── pages/ (Dashboard, Subjects, Timetable, Calendar, Planner, Analytics, Backup)
│   └── test/ (attendance.test.ts, forecast.test.ts, backup.test.ts)
├── PLAN.md, PROGRESS.md, DEPLOY.md, README.md
└── package.json, tsconfig.json, vite.config.ts, playwright.config.ts
```

## Milestones
- **M1**: Project setup, Dexie schema, attendance & forecast math + Vitest unit tests.
- **M2**: Core UI (Features 1–6): Dashboard, Subjects, Timetable, Daily Marking, Calendar/Semester End.
- **M3**: Extra features (7–14): Simulator, Forecast, Suggestions, Charts, Quick Mark, Reminders, Backup/Print, PNG Card.
- **M4**: `vite-plugin-pwa`, offline caching, dark mode, a11y, Playwright offline tests.
- **M5**: `.github/workflows/deploy.yml` + `DEPLOY.md`.
- **M6**: Optional Supabase sync + `supabase/schema.sql` + `docs/SUPABASE.md`.
- **M7**: Final polish, `README.md`, clean install + build + Vitest + Playwright verification.
