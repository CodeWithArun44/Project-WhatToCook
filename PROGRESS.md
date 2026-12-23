# Progress

## Done
- **M1–M5**: Data model, matching logic, 162 home-style recipes, validation script, Core UI, Cooking Mode, Pantry/Favourites, EN/TA toggle, PWA & Playwright offline E2E.
- **M6 (Deployment Pipeline)**:
  - Created `.github/workflows/deploy.yml` (install, validate data, typecheck, test, build with `VITE_BASE_PATH`, deploy to GitHub Pages).
  - Created `DEPLOY.md` with exact steps to create the public repo, push, and enable GitHub Actions Pages.

## Next
- **M7 (Polish, README & Final Verification)**: Write `README.md`, run clean `npm ci`, `validate:data`, `typecheck`, `build`, `test`, and `test:e2e`.

## Known Issues
- `npm.cmd` is used in this PowerShell environment because execution policy blocks `npm.ps1`.
