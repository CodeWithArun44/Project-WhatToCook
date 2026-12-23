# WhatToCook — Architecture & Plan

## Architecture
- **Static Offline-First PWA**: React 19 + TypeScript (strict) + Vite + Tailwind CSS + `HashRouter` (prevents 404 on GitHub Pages refresh).
- **Bundled Data**: `src/data/ingredients.json` (canonical ingredients, Tamil names, aliases, staple flag) and `src/data/recipes.json` (~120 original home-style recipes).
- **Local Persistence**: `localStorage` for pantry, "use it soon" items, staples toggle, favourites, language (`en`|`ta`), and dark mode.
- **Deployment**: Static build via `.github/workflows/deploy.yml` to GitHub Pages with `VITE_BASE_PATH` matching the repo name.

## Data Model (`src/types.ts`)
- `IngredientDef`: `{ id, name, taName, aliases[], isStaple }`
- `RecipeIngredient`: `{ id, qty, unit, optional? }`
- `RecipeSubstitution`: `{ missingId, useId, note }`
- `RecipeStep`: `{ text, timerSec? }`
- `Recipe`: `{ id, name, taName, mealType ('breakfast'|'lunch'|'dinner'|'snack'), isVeg, timeMin, servings, ingredients[], steps[], allergens[], substitutions[] }`
- `MatchResult`: `{ recipe, group ('cook_now'|'almost_there'|'need_more'), missingIds[], optionalMissingIds[], usesSpoilingCount, matchingSubstitutions[] }`

## File Tree
```text
├── .github/workflows/deploy.yml
├── scripts/validate-data.mjs
├── e2e/app.spec.ts
├── src/
│   ├── main.tsx, App.tsx, index.css, types.ts
│   ├── data/ (ingredients.json, recipes.json)
│   ├── lib/ (matching.ts, scale.ts, storage.ts, i18n.ts)
│   ├── components/ (Layout, IngredientPicker, FilterBar, RecipeCard)
│   ├── pages/ (HomePage, RecipePage, CookModePage, PantryPage)
│   └── test/ (matching.test.ts, data.test.ts)
├── PLAN.md, PROGRESS.md, DEPLOY.md, README.md
└── package.json, tsconfig.json, vite.config.ts, playwright.config.ts
```

## Milestones
- **M1**: Types, canonical alias resolver, matching & scaler logic + Vitest tests.
- **M2**: ~120 original recipes + `scripts/validate-data.mjs` + data tests.
- **M3**: UI for features 1–6 (picker, 3 groups, filters, use-it-soon, substitutions, recipe scaler).
- **M4**: Features 7–9 (cooking mode w/ timer, favourites & pantry, EN/TA toggle).
- **M5**: `vite-plugin-pwa`, dark mode, a11y, Playwright offline tests.
- **M6**: `.github/workflows/deploy.yml` + `DEPLOY.md`.
- **M7**: Polish, `README.md`, clean install + validate + build + test verification.
