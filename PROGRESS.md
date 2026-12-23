# Progress

## Done
- **M1–M7**: Data model, matching logic, 162 home-style recipes, validation script, Core UI, Cooking Mode, Pantry/Favourites, EN/TA toggle, PWA & Playwright offline E2E, GitHub Actions Pages workflow + `DEPLOY.md` + `README.md`.

## Update 2
- **Enter Key Flow**: Added `src/lib/ingredientInput.ts` and updated `IngredientPicker` for comma-separated Enter input, alias resolution, duplicate hints, shake + "Not found" with closest suggestions, empty Enter scroll-to-results, and Backspace chip removal.
- **Instant Results & Layout Animations**: Installed `framer-motion`; updated `HomePage` and `RecipeCard` with `Available now` (live dish count) and `Possible with 1-2 more items`, staggered pop-in, smooth `layout` reordering, and `MotionConfig reducedMotion="user"`.
- **Dark Theme Default & Micro-interactions**: Set `darkMode: true` by default in `src/lib/storage.ts`, added `.pressable` tap scale and visible focus rings in `src/index.css`, heart burst animation, and `< 200ms` route transitions.
- **Web Audio Sound Effects**: Added `src/lib/sound.ts` (pop, buzz, whoosh, tick, chime) with cooldown throttling and header Mute/Unmute + volume slider persisted in `localStorage`.
- **Verification**: `npm run validate:data` (83 ingredients, 162 recipes), `npm run typecheck`, `npm run build` (173.55 kB gzipped JS), `npm test` (10/10 Vitest), and `npm run test:e2e` (1/1 Playwright) all pass.

## Next
- Push to your public GitHub repository and verify the GitHub Pages workflow redeploys.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
