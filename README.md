# AttendSafe

An offline-first, installable web app (PWA) that helps college students track attendance, stay above their required percentage, and plan which classes they can safely miss.

## The Problem

College students often lose track of how many classes they have missed—especially when labs count as 2 or 3 periods, medical/duty leaves follow different rules per subject, and cancelled classes or holidays skew raw counts. AttendSafe runs 100% locally in the browser (offline-capable after the first visit) and gives exact, deterministic answers to *"Can I miss tomorrow?"* and *"How many classes must I attend in a row?"*

## Features

1. **Subjects & Custom Targets**: Per-subject required percentage (default 75%) and configurable Medical/Duty leave policies (`Present` or `Excluded`).
2. **Weekly Timetable**: Schedule lectures (1 period) and labs (2 or 3 periods).
3. **Daily Marking**: Mark Present, Absent, Cancelled, Holiday, Medical Leave, or Duty Leave.
4. **Live Health Status**: Per-subject and overall percentage with **Safe**, **Warning**, and **Danger** badges.
5. **Skip & Recovery Math**: Exact **Can miss** and **Must attend in a row** counts per subject.
6. **Holidays, Exams & Semester End Date**: Excludes non-teaching days from forecasts.
7. **Tomorrow Simulator**: Preview the impact of skipping all of tomorrow's classes.
8. **Semester-End Forecast**: Lowest/highest possible final percentages and highest-priority classes this week.
9. **Smart Leave Suggestions**: Best upcoming days to take leave without breaking any target.
10. **Analytics Charts**: Subject comparison bar chart, cumulative trend line chart, and 30-day attendance heatmap (Recharts).
11. **One-Tap Quick Mark**: Mark all remaining scheduled classes today as Present in one click.
12. **In-App Reminders**: Highlights unmarked classes today and subjects near/below target on app open.
13. **Backup & Print**: Export/import JSON, export CSV summary, and print-friendly report.
14. **Shareable PNG Summary Card**: Download a PNG card with attendance percentages only (no personal details).
15. **Dark Mode, Responsive & Installable PWA**: Works offline after the first visit with `HashRouter` so refreshing any route never 404s.
16. **Optional Cloud Sync**: Free Supabase email magic-link sync with Row Level Security and `updated_at` Last-Write-Wins (disabled unless `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured).

## Attendance Formulas

With attended periods $a$, total countable periods $t$, and target fraction $p = \text{target\%} / 100$:

- **Classes you can still miss**:
  $$\max\left(0,\ \left\lfloor \frac{a}{p} - t \right\rfloor\right)$$
- **Classes you must attend in a row**:
  $$\max\left(0,\ \left\lceil \frac{p \cdot t - a}{1 - p} \right\rceil\right)$$
- **Excluded statuses**: `cancelled` and `holiday` never add to $a$ or $t$. `medical` and `duty` add to both $a$ and $t$ if configured as `present`, or neither if `excluded`.
- **Edge cases**: $t = 0$ returns `0`; $p = 1$ (100% target) with $a < t$ returns `Infinity` (mathematically unreachable).

## Architecture

```mermaid
flowchart LR
  UI["React 19 + Tailwind + HashRouter"] --> Logic["Attendance & Forecast Math (src/lib/)"]
  UI --> Dexie["Dexie (IndexedDB)"]
  UI --> Charts["Recharts + Canvas PNG Card"]
  Dexie <-->|"Optional LWW (updatedAt)"| Supa["Supabase (RLS user_data)"]
  VitePWA["vite-plugin-pwa (Workbox SW)"] --> UI
```

## Setup & Commands

```powershell
# Install dependencies
npm install

# Start local dev server (http://localhost:5173/)
npm run dev

# Type check & unit tests (Vitest)
npm run typecheck
npm test

# Production PWA build & E2E tests (Playwright)
npm run build
npm run test:e2e
```

## Deployment

See [DEPLOY.md](./DEPLOY.md) for step-by-step GitHub Pages deployment using [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).
Once deployed from your repository, the live URL will be:
`https://<YOUR_USERNAME>.github.io/<YOUR_REPO_NAME>/`

For optional cloud sync, see [docs/SUPABASE.md](./docs/SUPABASE.md) and [supabase/schema.sql](./supabase/schema.sql).

## Limitations

- **No push notifications**: Reminders are shown in-app when opened (push notifications require a backend server).
- **Single-device by default**: Data lives in browser IndexedDB unless you configure optional Supabase sync or export/import JSON backups.
- **Last-Write-Wins sync**: Optional Supabase sync resolves concurrent offline edits per record using `updatedAt` timestamps rather than field-level CRDTs.

## Next Steps

- Add custom semester templates / CSV timetable import.
- Add multi-semester archiving.
- Add optional end-to-end encryption for Supabase `payload` blobs.
