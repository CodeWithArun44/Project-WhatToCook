# Progress

## Done
- **M1 (Data Model, Aliases & Matching Logic)**: `PLAN.md`, `src/types.ts`, `src/lib/matching.ts`, `src/lib/scale.ts`, 6/6 Vitest unit tests.
- **M2 (Recipe Data & Validation)**: `src/data/ingredients.json` (83 ingredients), `src/data/recipes.json` (162 recipes), `scripts/validate-data.mjs`, `src/test/data.test.ts`.
- **M3 (Core UI, Features 1–6)**: Ingredient picker, 3 result groups, filters, "Use it soon", substitution hints, Recipe page with servings scaler.
- **M4 (Features 7–9)**:
  - Built `CookModePage` (one step at a time, large text, built-in countdown timer).
  - Built `PantryPage` (saved pantry & favourites persisted on device).
  - Wired English & Tamil (`en` / `ta`) language toggle across UI, ingredients, and recipes.
  - Verified `npm run typecheck`, `npm run build`, and `npm run test` (7/7) pass.

## Next
- **M5 (PWA & Offline Support)**: Configure `vite-plugin-pwa` with `base` and `scope` set to repo name (`VITE_BASE_PATH`), add `public/icon.svg`, and run Playwright E2E tests including offline reload and deep `HashRouter` reload.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
