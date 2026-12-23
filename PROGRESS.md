# Progress

## Done
- **M1 (Data Model, Aliases & Matching Logic)**: `PLAN.md`, `src/types.ts`, `src/lib/matching.ts`, `src/lib/scale.ts`, 6/6 Vitest unit tests.
- **M2 (Recipe Data & Validation)**: `src/data/ingredients.json` (83 ingredients), `src/data/recipes.json` (162 recipes), `scripts/validate-data.mjs`, `src/test/data.test.ts`.
- **M3 (Core UI, Features 1–6)**:
  - Implemented `localStorage` persistence (`src/lib/storage.ts`) and EN/TA i18n dictionary (`src/lib/i18n.ts`).
  - Built `Layout`, `IngredientPicker` (autocomplete + aliases + staples toggle + "Use it soon" toggle), `FilterBar` (veg/non-veg, meal type, max time, allergens), `RecipeCard`, `HomePage` (3 result groups), and `RecipePage` (servings scaler, ingredients, steps, substitution hints).
  - Verified `npm run typecheck`, `npm run build`, and `npm run test` (7/7) pass.

## Next
- **M4 (Features 7–9)**: Build `CookModePage` (one step at a time, large text, built-in timer) and `PantryPage` (saved pantry & favourites).

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
