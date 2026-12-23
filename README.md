# WhatToCook

An offline-first, installable web app (PWA) where you select the ingredients you have at home and instantly see what you can cook now—and what you are only 1–2 items away from. No backend, no login; all pantry and favourite data stays on your device.

## The Problem

Most recipe sites force you to browse dozens of dishes only to discover you are missing a key ingredient, or fail to recognize regional ingredient names (like *vengayam* for onion or *thayir* for curd). WhatToCook matches your actual kitchen inventory against 162 everyday South/North Indian and quick home-style recipes, ranks dishes using ingredients that will spoil soon, and keeps working offline even in a kitchen with poor signal.

## Features

1. **Searchable Ingredient Picker with Aliases**: Autocomplete matches English names, Tamil names, and common aliases (e.g., `vengayam` → `Onion`, `yogurt` → `Curd`).
2. **Pantry Staples Toggle**: Switch basics (`Salt`, `Water`, `Cooking Oil`) on or off as assumed available.
3. **Three Clear Result Groups**: **Cook now** (0 missing), **Almost there** (1–2 missing, listing exact missing items), and **Need more** (3+ missing).
4. **Smart Filters**: Veg / Non-Veg, Meal type (`Breakfast`, `Lunch`, `Dinner`, `Snack`), Max cooking time, and Allergens to avoid.
5. **Use It Soon Ranking**: Mark ingredients that will spoil soon so recipes using them rank first.
6. **Substitution Hints**: Helpful swaps (e.g., whisked curd instead of buttermilk) shown as tips—never counted as exact matches.
7. **Recipe Page with Servings Scaler**: Scales quantities cleanly into readable fractions (`1/4`, `1/3`, `1/2`, `2/3`, `3/4`) without repeating decimals.
8. **Cooking Mode**: One step at a time with large text and a built-in countdown timer for timed steps.
9. **Favourites & My Pantry**: Saved locally on your device (`localStorage`).
10. **English & Tamil Labels + Dark Mode + Installable PWA**: Instant language toggle, dark mode, keyboard accessible, and offline-ready via Service Worker + `HashRouter`.

## How Matching Works

1. Every user-entered ingredient or alias is normalized to a canonical ID via `buildAliasIndex()` in [`src/lib/matching.ts`](src/lib/matching.ts).
2. If **Include pantry staples** is enabled, ingredients with `isStaple: true` are added to the available set.
3. For each recipe passing the active filters:
   - Required ingredients not in the available set are added to `missingIds`.
   - Ingredients with `optional: true` never count as missing.
   - `0` missing → **Cook now**; `1–2` missing → **Almost there**; `3+` → **Need more**.
   - Recipes are sorted within each group by count of **Use it soon** ingredients descending, then fewer missing, then shorter cooking time.

## Architecture

```mermaid
flowchart LR
  UI["React 19 + Tailwind + HashRouter"] --> Match["Matching & Scaler (src/lib/)"]
  Match --> Data["Bundled JSON (83 Ingredients, 162 Recipes)"]
  UI --> Store["localStorage (Pantry, Favourites, EN/TA, Dark Mode)"]
  PWA["vite-plugin-pwa (Workbox SW)"] --> UI
```

## Setup & Commands

```powershell
# Install dependencies
npm install

# Validate recipe & ingredient JSON integrity
npm run validate:data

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

## Limitations

- **Allergen tags are a guide, not medical advice**: Always double-check actual ingredient labels and cross-contamination risks for severe allergies.
- **Single-device storage**: Pantry and favourites are stored in browser `localStorage` with no cloud sync.
- **Static recipe catalog**: Recipes are bundled at build time (`src/data/recipes.json`); there is no user recipe editor.

## Next Steps

- Add JSON export/import for backing up pantry & favourites across browsers.
- Add nutritional estimates per serving.
- Add a shopping list view generated from "Almost there" missing items.
