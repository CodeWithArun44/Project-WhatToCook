# Deploying AttendSafe to GitHub Pages

AttendSafe builds to a static PWA bundle and deploys automatically via GitHub Actions (`.github/workflows/deploy.yml`).

## Step-by-Step Deployment

1. **Create a public GitHub repository**
   - Go to [github.com/new](https://github.com/new).
   - Name the repository (for example, `attend-safe`).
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

4. **Wait for the workflow to finish**
   - Open the **Actions** tab and wait for **Deploy AttendSafe to GitHub Pages** to turn green.
   - Your public URL will be:
     `https://<YOUR_USERNAME>.github.io/<YOUR_REPO_NAME>/`

## Notes
- The workflow automatically sets `VITE_BASE_PATH=/<YOUR_REPO_NAME>/` so both Vite assets and the PWA service worker scope match your repository name.
- `HashRouter` is used for routing so refreshing any sub-route (such as `#/planner` or `#/analytics`) never returns a 404.
- Optional Supabase sync remains disabled unless you add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Settings → Secrets and variables → Actions → Variables**.
