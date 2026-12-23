# Progress

## Done
- **M1 (Data Model, Aliases & Matching Logic)**: `PLAN.md`, `src/types.ts`, `src/lib/matching.ts`, `src/lib/scale.ts`, 6/6 Vitest unit tests.
- **M2 (Recipe Data & Validation)**: `src/data/ingredients.json` (83 ingredients), `src/data/recipes.json` (162 recipes), `scripts/validate-data.mjs`, `src/test/data.test.ts`.
- **M3 (Core UI, Features 1–6)**: Ingredient picker, 3 result groups, filters, "Use it soon", substitution hints, Recipe page with servings scaler.
- **M4 (Features 7–9)**: Cooking mode with timer, Pantry & Favourites page, English/Tamil language toggle.
- **M5 (PWA & Offline Support)**:
  - Configured `vite-plugin-pwa` with `base` and `scope` set via `VITE_BASE_PATH`, `public/icon.svg`, and Workbox precache service worker.
  - Added Playwright E2E test (`e2e/app.spec.ts`) covering alias matching, cook-now matching, favourites, servings scaler, cooking mode, EN/TA toggle, dark mode, deep `HashRouter` reload, and offline reload via Service Worker + `localStorage`.
  - Verified `npm run typecheck`, `npm run validate:data`, `npm run build`, `npm run test` (7/7), and `npm run test:e2e` (1/1) pass.

## Next
- **M6 (Deployment Pipeline)**: Create `.github/workflows/deploy.yml` and `DEPLOY.md` for GitHub Pages.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
