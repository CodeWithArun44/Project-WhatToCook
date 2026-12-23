# Deploying WhatToCook to GitHub Pages

WhatToCook builds to a static PWA bundle and deploys automatically via GitHub Actions (`.github/workflows/deploy.yml`).

## Step-by-Step Deployment

1. **Create a public GitHub repository**
   - Go to [github.com/new](https://github.com/new).
   - Name the repository (for example, `what-to-cook`).
   - Set visibility to **Public** and leave "Initialize this repository" unchecked.

2. **Push your local repository**
   ```powershell
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
   git push -u origin main
   ```

3. **Enable GitHub Pages via GitHub Actions**
   - Open your repository on GitHub.
   - Go to **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.

4. **Verify deployment**
   - Open the **Actions** tab and wait for **Deploy WhatToCook to GitHub Pages** to complete.
   - Your live public URL will be:
     `https://<YOUR_USERNAME>.github.io/<YOUR_REPO_NAME>/`

## Notes
- The workflow sets `VITE_BASE_PATH=/<YOUR_REPO_NAME>/` so Vite asset URLs and the PWA service worker scope match your repository name.
- `HashRouter` is used so refreshing any deep route (`#/pantry`, `#/recipe/...`, `#/cook/...`) never returns a 404.
