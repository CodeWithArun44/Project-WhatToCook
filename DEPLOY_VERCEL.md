# Deploy WhatToCook on Vercel (Hobby Plan)

1. Push this repository to a **public or private GitHub repository**.
2. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
3. Click **Import** next to your `what-to-cook` repository.
4. Confirm the detected settings (already configured in `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm ci`
   - Leave `VITE_BASE` unset (defaults to `/`).
5. Click **Deploy**. Your live URL will be `https://<your-project>.vercel.app`.
6. **Custom Domain**: In Vercel Project → **Settings → Domains**, add your domain and update your DNS `CNAME` / `A` record as shown.
7. **Redeploy / Rollback**: Every `git push` to `main` redeploys automatically. To roll back, open **Deployments**, click `...` on a previous deployment, and choose **Instant Rollback**.
