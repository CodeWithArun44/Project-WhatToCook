# Progress

## Done
- **M1 (Data Model, Aliases & Matching Logic)**:
  - Created `PLAN.md`, `package.json`, `tsconfig.json`, `vite.config.ts`, `src/types.ts`.
  - Implemented canonical alias resolution (`vengayam` -> `onion`, `yogurt` -> `curd`), recipe matching into `cook_now` / `almost_there` / `need_more`, staple toggle, optional ingredient handling, allergen filtering, "Use it soon" ranking, substitution hints (`src/lib/matching.ts`), and readable fraction servings scaler (`src/lib/scale.ts`).
  - Verified `npm run typecheck` and `npm run test` (6/6 Vitest tests) pass.

## Next
- **M2 (Recipe Data & Validation)**: Create canonical `src/data/ingredients.json`, ~120 original home-style recipes in `src/data/recipes.json`, `scripts/validate-data.mjs`, and `src/test/data.test.ts`.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
