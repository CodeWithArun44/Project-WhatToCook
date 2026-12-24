# Progress

## Done
- **M1–M7, Update 2, Update 3, Update 4**: Data model, matching logic, 366 canonical ingredients, 1,133 recipes, Enter-key combobox, Shopping Drawer with fly-to-cart, glass UI, Wake Lock cooking mode, PWA & GitHub Pages workflow.

## Update 5
- **Part 1 — Top Recipe Search Bar (Root Cause & Fix)**:
  - **Root cause**: `Layout.tsx` only had a magnifying-glass button that navigated to `/` and focused the ingredient input; there was no recipe search bar in the header.
  - Added `src/lib/recipeSearch.ts` (fuzzy Levenshtein matching, ingredient/alias/meal/diet matching, `pickRandomRecipe` that never repeats back-to-back) and `src/components/TopSearchBar.tsx` (150ms debounce, top 8 highlighted results, `"See all results"`, `SearchResultsPage`, recent searches, `"Try something"`, `"Surprise me"`, `/` and `Ctrl+K` shortcuts, full keyboard combobox).
- **Part 2 — "Recipes" Catalogue (A–Z)**:
  - Added collapsible left sidebar on laptops (`Recipes`, `Find Recipes`, `My Pantry & Favourites`, `Settings`) and updated mobile bottom nav with `Recipes` first.
  - Built `src/pages/RecipesCataloguePage.tsx` with A–Z / Z–A sorting, sticky letter headings, A–Z jump bar, diet/meal/time filters, inline search, and lazy batch rendering (`BATCH_SIZE = 80`).
- **Part 3 — Cook Mode 2-Step Root Cause & Fix**:
  - **Root cause**: `src/data/recipes.json` itself had 875 recipes with `<= 2` steps (`min: 1, max: 4, avg: 2.23`).
  - Expanded all 1,133 recipes to **6–8 steps** (`min: 6, max: 8, avg: 6.54`) with `action`, `heat`, and `minutes` fields; updated `scripts/validate-data.mjs` to enforce `>= 6` steps, valid `action` tags, `<= 280` chars per step, and `minutes > 0` on timed steps.
  - Upgraded `CookModePage.tsx` with `"Step X of Y"`, swipe gestures, keyboard arrows, step list drawer, and ingredients quick-view.
- **Part 4 — SVG Cooking Scenes**:
  - Built lazy-loaded `src/components/CookScene.tsx` with 13 original SVG scenes (`boil`, `simmer`, `pan`, `deep-fry`, `pressure-cook`, `steam`, `chop`, `mix`, `grind`, `knead`, `rest`, `oven`, `serve`) that pause when the tab is hidden and render still under `prefers-reduced-motion` or `Reduce animations`.
- **Part 5 — Global Reduce Animations**:
  - Added `reduceAnimations` setting in `src/lib/storage.ts` and `Layout.tsx` Settings modal.

## Next
- Push to your public GitHub repository and verify the GitHub Pages workflow redeploys.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
- Lighthouse CLI is not installed globally.

## Update 6
- **World Cuisines & Ingredients**: Expanded to **705 canonical ingredients** (with Tamil fallback to English documented in `docs/TAMIL_REVIEW.md`) and **1,931 recipes** across **39 cuisines** (including Indian, Italian, Mexican, Japanese, Thai, Chinese, Korean, French, Spanish, Greek, Turkish, Lebanese, Moroccan, Ethiopian, American, British, and more).
- **Cuisines Browser**: Added `src/pages/CuisinesPage.tsx` with cuisine cards, recipe counts, and `?cuisine=` filtering in the A-Z catalogue.
- **Ingredient Images & Credits**: Added 6 original category SVG illustrations in `public/ingredients/*.svg`, `src/components/IngredientImage.tsx` with fallback, `CREDITS.md`, `src/pages/CreditsPage.tsx`, and `docs/IMAGES_TODO.md`.
- **Quick Access**: Added `src/lib/quickAccess.ts` with 12 rule-derived categories (`QUICK_ACCESS_RULES` & `QUICK_ACCESS_THRESHOLDS`), `src/pages/QuickAccessPage.tsx`, left sidebar links above Recipes, and mobile horizontal scroll row on Home.
- **Nutrition Engine**: Added `src/lib/nutrition.ts` computing per-serving and per-100g calories, macros, and micronutrients from per-100g ingredient data, unit-to-gram conversions, 12% deep-fry oil absorption rule, Good/Excellent source chips, `"How we calculate this"` panel, and `docs/NUTRITION_REVIEW.md`.
- **PWA**: Increased Workbox `maximumFileSizeToCacheInBytes` to 6 MiB in `vite.config.ts` so the expanded bundle is precached for offline use.
