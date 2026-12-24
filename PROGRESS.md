# Progress

## Done
- **M1–M7, Update 2, Update 3**: Data model, matching logic, Enter-key comma flow, Framer Motion layout animations, dark default, Web Audio SFX, 287 recipes, Wake Lock cooking mode, PWA & GitHub Pages workflow.

## Update 4
- **Part 1 — Keyboard Combobox**:
  - Updated `src/components/IngredientPicker.tsx` with `role="combobox"`, `role="listbox"`, `role="option"`, `aria-expanded`, `aria-activedescendant`, and `aria-live` suggestion count announcement.
  - Added `ArrowDown` / `ArrowUp` (with wrap-around and `scrollIntoView`), `Home` / `End`, `Escape`, and `listMode` (`W` = up, `S` = down only after `ArrowDown`/`Tab`; typing any other letter or `Backspace` returns to normal typing).
- **Part 2 — Expanded Library**:
  - Expanded `src/data/ingredients.json` to **366 canonical ingredients** (vegetables, leafy greens, fruits, non-veg, whole & ground spices, pulses/grains/millets, dairy, nuts, oils, sauces) with English + Tamil names, Hindi/spoken aliases, categories, and emoji icons.
  - Expanded `src/data/recipes.json` to **1,133 recipes** (**233** with `<= 4` ingredients; every ingredient used in `>= 3` recipes).
  - Updated `scripts/validate-data.mjs` to check for alias collisions, missing Tamil names/emojis/categories, and `< 3` uses; kept 30-set coverage test passing.
  - Added category tabs in `IngredientPicker` (`Vegetables`, `Non-Veg`, `Spices`, `Grains & Pulses`, `Dairy`, `Other`).
- **Part 3 — Shopping List & Fly-to-Cart**:
  - Added sticky top-right cart button with live badge count in `src/components/Layout.tsx`.
  - Built `src/components/ShoppingDrawer.tsx` (right drawer on desktop, bottom sheet on mobile) grouped by category with tick, inline quantity edit, "I bought it" move-to-pantry, Clear ticked, Clear all + Undo toast, and Copy list.
  - Added `src/lib/flyToCart.ts` using Web Animations API (`getBoundingClientRect` arc to cart, bounce, pop sound, respects `prefers-reduced-motion`) and "Add all missing" stagger on `RecipePage`.
- **Part 4 — Visual Redesign**:
  - Added CSS design tokens (`--wtc-bg`, `--wtc-surface`, `--wtc-border`, `--wtc-accent`, `--wtc-radius`, `--wtc-shadow`) and `.glass-panel` in `src/index.css` with warm amber accent and soft dark gradient glow.
  - Added responsive 4-tab mobile bottom nav (`Home`, `Favourites`, `Shopping`, `Settings`) and laptop filter sidebar.
- **Part 5 — Verification**:
  - `npm run validate:data`, `npm run typecheck`, `npm run build` (`dist/assets/index-CNPG6kjT.js`, `238.07 kB` gzipped), `npm test` (13/13 Vitest), and `npm run test:e2e` (2/2 Playwright) all pass.

## Next
- Push to your public GitHub repository and verify the GitHub Pages workflow redeploys.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
- Lighthouse CLI is not installed globally; Playwright Chromium audit verified load timing, zero console/page errors, active Service Worker, manifest, and accessible button/heading checks.
