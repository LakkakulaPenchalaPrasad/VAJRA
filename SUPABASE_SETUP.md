# Supabase Setup Guide (Tables + Google & GitHub OAuth)

Follow these steps to connect **VAJRA X** to your Supabase project for authentication (Google, GitHub, Email/Username & Password) and PostgreSQL storage.

---

## 1. Create Database Tables & Policies
1. Open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **SQL Editor** → **New query**.
3. Copy the entire contents of `scripts/supabase_setup.sql` and click **Run**.

This creates:
- `public.profiles` — auto-populated whenever a user signs up via Google, GitHub, or Email/Password (`on_auth_user_created` trigger).
- `public.domain_verifications` — stores verified domains per user.
- `public.scans` — stores scan history and health scores per user.
- `public.findings` — stores findings, evidence, AI remediation, and `Verify Fix` status.
- **Row Level Security (RLS)** policies so users can only view and manage their own data.

---

## 2. Configure URL & Redirects in Supabase
1. In Supabase Dashboard, go to **Authentication → URL Configuration**.
2. Set **Site URL** to:
   ```
   http://127.0.0.1:5173
   ```
3. Under **Redirect URLs**, add:
   ```
   http://127.0.0.1:5173
   http://localhost:5173
   ```

---

## 3. Enable Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → **Create Credentials → OAuth client ID** (Web application).
2. Under **Authorized redirect URIs**, add your Supabase callback URL:
   ```
   https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback
   ```
3. Copy the **Client ID** and **Client Secret**.
4. In Supabase Dashboard, go to **Authentication → Providers → Google**, toggle **Enable**, paste the Client ID & Client Secret, and click **Save**.

---

## 4. Enable GitHub OAuth
1. Go to [GitHub Developer Settings → OAuth Apps](https://github.com/settings/developers) → **New OAuth App**.
2. Set:
   - **Homepage URL:** `http://127.0.0.1:5173`
   - **Authorization callback URL:**
     ```
     https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback
     ```
3. Generate a **Client Secret**, then copy both **Client ID** and **Client Secret**.
4. In Supabase Dashboard, go to **Authentication → Providers → GitHub**, toggle **Enable**, paste the Client ID & Client Secret, and click **Save**.

---

## 5. Enable Email / Username & Password
1. In Supabase Dashboard, go to **Authentication → Providers → Email** and ensure it is **Enabled** (enabled by default).
2. *(Optional for faster local testing)* Toggle off **Confirm email** if you want immediate login right after signing up without checking email.

---

## 6. Connect Frontend & Backend `.env` Files

### Frontend (`frontend/.env`)
From Supabase **Project Settings → API**, copy your Project URL and `anon` public key into `frontend/.env`:
```env
VITE_SUPABASE_URL=https://<YOUR_PROJECT_REF>.supabase.co
VITE_SUPABASE_ANON_KEY=<YOUR_ANON_KEY>
```
Restart Vite (`npm run dev`) after updating `.env`.

### Backend (`backend/.env`) — Optional (to store backend scans in Supabase Postgres)
From Supabase **Project Settings → Database → Connection string (URI)**, paste your asyncpg URL into `backend/.env`:
```env
DATABASE_URL=postgresql+asyncpg://postgres:<YOUR_DB_PASSWORD>@db.<YOUR_PROJECT_REF>.supabase.co:5432/postgres?ssl=require
```
