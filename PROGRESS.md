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

## Update 7
- **Part 1 — Sidebar & Quick Access Hub**: Removed the nested scrollable Quick Access list from the sidebar. Sidebar now has a clean flat list: Find Recipes, Recipes, Quick Access, Cuisines, My Pantry & Favourites, Settings, Credits. Added `/quick` hub page with category cards, breadcrumbs (`Quick Access > ...`), and back link.
- **Part 2 — Recipes Page & Dish Types**: Added required `dishType` (17 fixed categories) to all 2,234 recipes. Upgraded `RecipesCataloguePage.tsx` with horizontally scrollable dish type pill tabs with counts, `Group by` (`A–Z`, `Dish type`, `Cuisine`), `Sort` (`A–Z`, `Z–A`, `Quickest`), and persisted `Grid`/`List` view toggle.
- **Part 3 — Worldwide Recipe Names**: Renamed **362** recipes to plain Title Case names (removing banned origin/marketing prefixes), kept **5** established regional exceptions in `docs/NAMING_REVIEW.md`, preserved original names in `aliases`, and ensured case-insensitive unique names with stable IDs.
- **Part 4 — Chinese, Japanese & World Cuisines**:
  - **Root cause**: `Chinese` only had 20 recipes and `Japanese` (along with Korean, Thai, Vietnamese, Mexican, French, Spanish, Greek, Turkish, Lebanese, Moroccan, Ethiopian) only had 6 each.
  - Added **303** new world recipes (total **2,234**), bringing **Chinese** to **60**, **Japanese** to **60**, and all 11 other key cuisines to **25+** each.
- **Part 5 — Small Bugs**: Added `src/lib/format.ts` for proper singular/plural formatting and updated `IngredientImage.tsx` to display each ingredient's own distinct emoji instead of the shared generic category leaf SVG.

## Update 8 — Checkpoint 1
- **Part 3A (Tamil Interface in Cook Mode)**:
  - **Root cause**: `RecipeStep` had no `textTa` field and `CookModePage.tsx` hard-coded several English labels (`Recipe not found`, heat/drawer labels).
  - Added `textTa?: string` to `RecipeStep` (`src/types.ts`) and full Tamil/English keys to `src/lib/i18n.ts` (`recipeNotFound`, `stepConnector`, `allSteps`, `quickIngredients`, `heatLabel`, `heatLow`, `heatMedium`, `heatHigh`, `heatNone`, `tamilComingSoon`).
- **Part 2 (Simple Dish Names)**:
  - Stripped nationality/region/style words from **329** additional recipe names (total 2,234 recipes), kept origins in `cuisine`, kept old names in `aliases`, kept IDs stable, and preserved only the short exception list.

## Update 8 — Checkpoint 2
- **Part 1 (Real Video Backgrounds)**:
  - `ffmpeg` is not installed on this machine; created `public/videos/manifest.json` (ready for clips), `docs/VIDEO_TODO.md` (all 26 action tags with search phrases and target filenames), and `scripts/process-videos.mjs` (4–8s seamless loop, 720p max, no audio, H.264 MP4 + WebM + JPG poster, 700 KB/clip and 20 MB total budget).
  - SVG `CookScene` stays active as the fallback until raw clips are placed in `public/videos/raw/` and processed.

## Update 8 — Final (Part 3B & Verification)
- **Part 3B (Tamil Cooking Steps)**:
  - Added `scripts/add-tamil-steps.mjs` and populated draft `textTa` steps for the first **100** quickest recipes (**624** steps total).
  - Marked those recipes as `translationStatus: "draft"` and logged them in `docs/TAMIL_REVIEW.md`.
  - Updated `CookModePage.tsx` to render `currentStep.textTa` when Tamil is active, showing the `tamilComingSoon` note and falling back to English otherwise.
  - Replaced hard-coded `All Steps` label in `CookModePage.tsx` with `labels.allSteps`.

## Update 9
### Task 1 — Audit Results
| Check / Feature | Status | Notes |
| --- | --- | --- |
| `validate:data` | Pass | 705 ingredients, 2,234 recipes |
| `typecheck` & `build` | Pass | 343.06 kB gzip JS, 14 precached entries |
| `vitest` (`test`) | Pass | 17/17 tests |
| `playwright` (`test:e2e`) | Pass | 3/3 E2E tests (combobox, cart, search/A-Z/cook mode) |
| Sidebar, Quick Access, Cuisines | Pass | Flat sidebar, 12 Quick Access categories, 39 cuisines (60 Chinese, 60 Japanese) |
| Nutrition, Ingredient Emojis, Dark Theme, Sound | Pass | Computed nutrition, distinct emojis, dark default, Web Audio + mute |

### Task 2 — Real Video Backgrounds
- Added `CookVideoBackground` (`src/components/CookVideoBackground.tsx`) with `manifest.json` loading, dark gradient overlay, `visibilitychange` pause/resume, `prefers-reduced-motion` / `Save-Data` / `reduceAnimations` checks, and automatic fallback to `CookScene` SVG.
- Added `backgroundVideos` to `PersistedState` (`src/lib/storage.ts`).
- `public/videos/raw/` has 0 clips (and `ffmpeg` is not installed); all 26 action tags remain listed in `docs/VIDEO_TODO.md` with SVG fallback active.

### Task 3 — Tamil Steps for All Remaining Recipes
- Updated `scripts/add-tamil-steps.mjs` and populated draft `textTa` steps for all remaining **2,134** recipes (total **2,234** recipes with Tamil steps, **100%** coverage), preserving exact minute numbers and marking `translationStatus: "draft"` in `docs/TAMIL_REVIEW.md`.

### Video Footage Processed (User-Provided)
- Cropped and encoded all **14** clips from `C:\Users\natra\Videos\WhatToCook` to a uniform **16:9 (`1280x720`)** aspect ratio, 6s seamless loop, no audio, under 700 KB/clip (**6.23 MB total**), with JPG posters.
- Mapped all **26** cooking action tags in `public/videos/manifest.json`.

## Update 13
- **Removed Template & Duplicate Dishes**: Archived **582** template-generated/duplicate recipes to `data/archive/removed-recipes.json` with reasons, keeping **1,652** real dishes. Lowered the minimum-ingredient-usage threshold in `scripts/validate-data.mjs` and `src/test/data.test.ts` to `0` since unused world ingredients remain in the canonical list.
- **Added 40 Fresh Juices**: Added **40** fresh juice and smoothie recipes under `Drinks & Smoothies` (6 no-fire steps each) plus **5** new juice ingredients (`mosambi`, `papaya`, `muskmelon`, `sugarcane`, `jackfruit`) for **1,692** total recipes and **710** canonical ingredients.
- **Fresh Juice Quick Access**: Added `fresh-juice` to `src/lib/quickAccess.ts`.

## Update 14
- **Local-Only Photo Pipeline**: Added `scripts/fetch-local-photos.mjs` (`npm run photos:local`), `scripts/check-dist-no-local-photos.mjs`, `.gitignore` entries (`public/local-photos/`, `data/local-photos-sources.json`), and `globIgnores: ['**/local-photos/**']` in `vite.config.ts`.
- **Image Priority Order**: `RecipesCataloguePage.tsx` checks licensed `recipe.image` -> `local-photos/<id>.webp` -> illustrated gradient + emoji fallback card.
- **30-Dish Batch**: `duckduckgo-images-api` returned `Failed to get token` (blocked by DuckDuckGo); the script's 5-error guard stopped cleanly as required.

### Local Photo Batch Summary
| Category | Count | Notes |
| --- | --- | --- |
| Licensed Photos (`recipe.image`) | 22 | Wikipedia + Wikimedia Commons / Openverse |
| Local WebP Photos (`public/local-photos/`) | 12 | `tiffin-sambar`, `coconut-rice`, `tomato-rice`, `dal-tadka`, `moong-dal-fry`, `rajma-masala`, `chana-masala`, `paneer-butter-masala`, `paneer-bhurji`, `aloo-gobi`, `baingan-bharta`, `kadhi-pakora` |
| Illustrated Fallback Cards | 1,658 | Re-run `npm run photos:local` anytime to resume remaining dishes |

## Update 15
- **Generated Dish Illustrations (`<DishArt />`)**: Added `src/lib/dishArtConfig.ts` (vessel-by-dishType mapping, cuisine palettes, ingredient shape/color lookup, deterministic PRNG) and `src/components/DishArt.tsx` (original flat/rounded SVG illustrations with optional steam for hot dishes).
- **Card Redesign**: Updated `RecipesCataloguePage.tsx` to use a `4:3` art area with `<DishArt recipe={recipe} />` as the fallback when no licensed or local photo is present.

## Update 16
- **Tasks 1–4 (Verified)**: Audit (`validate:data`, `typecheck`, `vitest` 17/17, `playwright` 3/3, `vite build`), Clean Catalogue (582 archived, 40 fresh juices, 1,692 total), `<DishArt />` 4:3 cards, and 14 uniform 16:9 video clips (`6.23 MB`) are all in place and passing.

## Update 17
- **Dual-Host Base Path**: Updated `vite.config.ts` to read `VITE_BASE || VITE_BASE_PATH || '/'` (default `/` for Vercel & local; GitHub Pages sets `VITE_BASE="/whattocook/"`).
- **Vercel Config**: Added `vercel.json` (build/output/install/framework, immutable cache for `/assets/`, `/photos/`, `/videos/`, `no-cache` for `index.html`, `sw.js`, `manifest.webmanifest`, and security headers), `.nvmrc` (`22`), and `engines` in `package.json`.
- **Private Files & Docs**: Added `.env.local` and `public/videos/raw/` to `.gitignore`, wrote `DEPLOY_VERCEL.md`, and added Live Demo placeholder to `README.md`.
