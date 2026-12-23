# Progress

## Done
- **M1 (Data Model, Aliases & Matching Logic)**: `PLAN.md`, `src/types.ts`, `src/lib/matching.ts`, `src/lib/scale.ts`, 6/6 Vitest unit tests.
- **M2 (Recipe Data & Validation)**:
  - Created `src/data/ingredients.json` (83 canonical ingredients with Tamil names, aliases, and staple flags).
  - Created `src/data/recipes.json` (162 original home-style South/North Indian & quick-meal recipes with steps, timers, allergens, and substitutions).
  - Created `scripts/validate-data.mjs` and `src/test/data.test.ts`.
  - Verified `npm run validate:data`, `npm run typecheck`, and `npm run test` (7/7 Vitest tests) pass.

## Next
- **M3 (Core UI, Features 1–6)**: Ingredient picker with autocomplete & aliases, 3 result groups ("Cook now", "Almost there", "Need more"), filters, "Use it soon" ranking, substitution hints, and Recipe page with servings scaler.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
