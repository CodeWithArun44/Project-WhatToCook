# Progress

## Done
- **M1–M7 & Update 2**: Data model, matching logic, Enter-key comma flow, Framer Motion layout animations, dark default, Web Audio SFX, PWA & GitHub Pages workflow.

## Update 3
- **Step 1 — Root Cause Diagnosis**:
  1. `matchRecipes` in `src/lib/matching.ts` had no minimum non-staple match requirement and no `mainIngredientId` check. Any recipe with 1–2 non-staple ingredients (e.g., `idli-steamed`, `plain-dosa`, `wheat-roti`, `set-dosa`, `ghee-roast`, `oats-porridge`) always had `missingIds.length <= 2` even when the user had **0** of its non-staple ingredients, so those same 6–7 recipes always appeared at the top of `"Possible with 1-2 more items"`.
  2. Scoring sorted by `missingIds.length` and `timeMin` instead of share of non-staple ingredients matched, so tiny recipes always beat 5-ingredient dishes that matched the user's pantry.
  3. Tie-breaking fell back to array insertion order instead of alphabetical `name`.
- **Step 2 — Matching Rules & Controls**:
  - Staples never count toward a match; recipes require at least `min(2, totalNonStaple)` non-staple matches AND `mainIngredientId` match.
  - Scored by: `usesSpoilingCount` -> non-staple match ratio -> fewer missing -> cooking time -> alphabetical `name`.
  - Added **"Show more"** pagination (`PAGE_SIZE = 12`) and **"Surprise me"** random picker.
- **Step 3 — Variety & Coverage**:
  - Grew `src/data/recipes.json` to **287 original recipes** (**61** with `<= 4` ingredients) across South/North Indian, street food, rice/one-pot, gravies, egg, dals, millet/healthy, 10-min meals, sweets, and international dishes.
  - Updated `src/data/ingredients.json` (84 ingredients with `category` tags; every ingredient used in `>= 5` recipes).
  - Updated `scripts/validate-data.mjs` and added 30-set coverage test in `src/test/data.test.ts` (no recipe exceeds 40% frequency).
- **Steps 4–6 — UI, Cooking Mode, Animations & Sound**:
  - Added `"How to cook"` expandable step preview on `RecipeCard`, `"you have X/Y"` animated progress ring, dish-type gradients/emojis, and shared-element `layoutId` title transition.
  - Added one-tap `+ Shopping list` on missing ingredients (`RecipePage` + `PantryPage`).
  - Added Cooking Mode progress bar, Wake Lock API (`navigator.wakeLock`), celebration banner on last step, and `timerDone` Web Audio sound.
  - Added hero floating icon, category-grouped popular chips, collapsible `FilterBar` with removable active chips, sticky summary bar, and thumb-friendly mobile bottom navigation.
- **Step 7 — Verification**:
  - `npm run validate:data`, `npm run typecheck`, `npm run build` (192.02 kB gzipped JS), `npm test` (12/12 Vitest), and `npm run test:e2e` (Playwright laptop + phone + offline) all pass.

## Next
- Push to your public GitHub repository and verify the GitHub Pages workflow redeploys.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
