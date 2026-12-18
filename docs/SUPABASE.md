# Optional Supabase Cloud Sync Setup

AttendSafe works 100% locally in IndexedDB with no account required. If you want optional multi-device sync using Supabase's free tier:

1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Run the SQL schema**:
   - Open **SQL Editor** in your Supabase dashboard.
   - Paste the contents of [`supabase/schema.sql`](../supabase/schema.sql) and click **Run**.
   - This creates `public.user_data` with Row Level Security (RLS) so each user can only read/write their own rows.
3. **Enable Email Magic Link Auth**:
   - Go to **Authentication → Providers → Email** and ensure **Email** (and magic link / OTP) is enabled.
   - Under **Authentication → URL Configuration**, add your GitHub Pages URL (`https://<YOUR_USERNAME>.github.io/<YOUR_REPO_NAME>/`) to **Redirect URLs**.
4. **Configure public environment variables**:
   - Never use the `service_role` key in the client or repo.
   - Copy **Project URL** (`VITE_SUPABASE_URL`) and **anon public key** (`VITE_SUPABASE_ANON_KEY`) from **Project Settings → API**.
   - For local dev: create `.env.local` (gitignored) with:
     ```env
     VITE_SUPABASE_URL=https://your-project.supabase.co
     VITE_SUPABASE_ANON_KEY=your-public-anon-key
     ```
   - For GitHub Pages: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **GitHub Repo → Settings → Secrets and variables → Actions → Variables**.
