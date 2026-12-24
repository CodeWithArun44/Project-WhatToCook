# WhatToCook

An offline-first, installable web app (PWA) where you select the ingredients you have at home and instantly see what you can cook now—and what you are only 1–2 items away from. No backend, no login; all pantry and favourite data stays on your device.

## The Problem

Most recipe sites force you to browse dozens of dishes only to discover you are missing a key ingredient, or fail to recognize regional ingredient names (like *vengayam* for onion or *thayir* for curd). WhatToCook matches your actual kitchen inventory against **1,133 everyday home-style recipes** across **366 canonical ingredients** (South/North Indian, street food, dals, millet meals, 10-minute dishes, sweets, non-veg, and simple international meals), ranks dishes using ingredients that will spoil soon, and keeps working offline even in a kitchen with poor signal.

## Features

1. **Keyboard-Accessible Combobox & Category Tabs**: `role="combobox"` search with `ArrowUp`/`ArrowDown` (or `W`/`S` in list mode), `Home`/`End`, `Escape`, comma-separated Enter input, Tamil/Hindi aliases, and category tabs (`Vegetables`, `Non-Veg`, `Spices`, `Grains & Pulses`, `Dairy`, `Other`).
2. **Smart Non-Staple Matching**: Staples (`Salt`, `Water`, `Cooking Oil`) never count toward qualifying a recipe—a dish only appears if its main ingredient and at least 2 non-staple ingredients (or all if fewer) are in your pantry.
3. **Instant Results, Progress Rings & "Surprise Me"**: Live **Available now** and **Possible with 1-2 more items** sections with `"you have X/Y"` progress rings, **"Show more"** pagination, a sticky summary bar, and a **"Surprise me"** picker.
4. **Shopping List Drawer & Fly-to-Cart Animation**: Sticky top-right cart icon with live badge, category-grouped drawer (bottom sheet on mobile), quantity editing, "I bought it" move-to-pantry, Copy list, Clear all + Undo toast, and animated fly-to-cart arc (`prefers-reduced-motion` aware).
5. **Top Recipe Search Bar (`/` or `Ctrl+K`)**: Instant 150 ms debounced recipe search with fuzzy matching (`panner` → `Paneer`), highlighted matches, recent searches, and a non-repeating **"Surprise me"** button.
6. **A–Z Recipes Catalogue**: Collapsible left sidebar on laptops and mobile bottom nav opening all 1,133 recipes sorted A–Z / Z–A with sticky letter headings, A–Z jump bar, and lazy batch rendering.
7. **Cooking Mode with SVG Scenes & Wake Lock**: 6–8 structured steps per recipe (`Step X of Y`), swipe & arrow-key navigation, step list & ingredients drawers, countdown timers with completion chime, Wake Lock API, and 13 original SVG cooking scenes behind each step.
8. **Web Audio Sound Effects & Reduce Animations**: Lightweight synthesized tones (`pop`, `buzz`, `whoosh`, `tick`, `chime`, `timerDone`) with persistent Mute/Unmute, volume slider, and a global **Reduce animations** setting.
9. **Favourites, My Pantry & Shopping List**: Saved locally on your device (`localStorage`).
10. **Dark Theme by Default, English/Tamil & Mobile Bottom Nav**: WCAG AA contrast, visible focus rings, thumb-friendly mobile bottom navigation, EN/TA toggle, and offline-ready PWA.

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

## Update 6 Highlights
- **39 World Cuisines & 1,931 Recipes**: Browse dishes from 39 cuisines via the **Cuisines** page or filter the A-Z **Recipes** catalogue.
- **705 Canonical Ingredients**: Includes world ingredients, cost tiers, per-100g nutrition data, and local category SVG illustrations (`public/ingredients/`).
- **12 Quick Access Categories**: Auto-derived collections (Bachelor's Cook, Full-Fledged Cook, Rush Cook, Low Ingredient Cook, Gym Cook, Light & Healthy, Budget Cook, Comfort Cook, Party Cook, No-Fire Cook, Kids' Lunchbox, Veg & Vegan).
- **Nutrition Facts**: Per-serving and per-100g calories, macros, micronutrients, and Good/Excellent source chips computed from ingredient data, with a "How we calculate this" panel and disclaimer.

## Live Demo
- **Vercel**: https://project-what-to-cook.vercel.app (see [DEPLOY_VERCEL.md](./DEPLOY_VERCEL.md))
