# ANTIGRAVITY — Movie Discovery

A React + Vite single-page app for browsing movies and watching **official trailers**.
All film data (metadata, posters, ratings, cast, videos) comes from **TMDB**.
There is no full-movie streaming — only embedded YouTube trailers.

> This product uses the TMDB API but is not endorsed or certified by TMDB.

## Stack

- **React 19** + **Vite 8** (JSX SPA)
- **Tailwind CSS 3**
- **TanStack Query** (data fetching + caching) · **axios**
- **Zustand** (state, persisted to localStorage)
- **react-router-dom 7**
- TMDB accessed through a **server-side proxy** (Vercel function) so the API key is never exposed to the browser.

## Local development

```bash
npm install
cp .env.example .env      # then put your TMDB v3 key in .env
npm run dev               # http://localhost:3000
```

The Vite dev server proxies `/api/tmdb/*` to TMDB and injects `TMDB_API_KEY`
server-side (see `vite.config.js`), mirroring the production function — so the
key never ships to the client, even in dev.

## Environment variables

| Variable | Where | Required | Description |
|---|---|---|---|
| `TMDB_API_KEY` | Server only | **Yes** | TMDB **v3** API key. Used by the proxy (`api/tmdb/[...path].js`) and the Vite dev proxy. Never exposed to the browser. |
| `VITE_TMDB_PROXY` | Client (build) | No | Overrides the proxy path the frontend calls. Defaults to `/api/tmdb`. |
| `VITE_SUPABASE_URL` | Client (build) | For accounts/admin | Supabase project URL. Enables real login + admin dashboard. |
| `VITE_SUPABASE_ANON_KEY` | Client (build) | For accounts/admin | Supabase anon public key (safe in browser; RLS enforces access). |

Get a key at https://www.themoviedb.org/settings/api

## Deploying to Vercel

The repo already contains `vercel.json` (framework, rewrites, security headers)
and the serverless proxy under `api/`.

1. Import the project into Vercel (it auto-detects Vite).
2. **Build settings** (usually auto-filled):
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
   - Node.js Version: **20.x** (or 18.x)
3. **Environment Variables** → add `TMDB_API_KEY` = *your rotated TMDB v3 key*
   (add it to Production, Preview, and Development).
4. Deploy.

Client-side routing, security headers (CSP, HSTS, X-Frame-Options, etc.), and
`/api/tmdb` are all wired up by `vercel.json` + the `api/` function.

### Before going live — checklist

- [ ] **Rotate the TMDB key** (the previous one was hardcoded in source history) and set the new value in Vercel env vars.
- [ ] Add `public/og-image.png` (1200×630) for social share previews.
- [ ] Update the domain in `public/robots.txt` and `public/sitemap.xml` (currently `your-domain.vercel.app`).
- [ ] Verify the TMDB attribution in the footer stays visible (required by TMDB terms).

## Accounts + Admin dashboard (Supabase)

Real user accounts, watch tracking, and the admin analytics dashboard are powered
by **Supabase** (managed auth + Postgres + Row Level Security). Until you add the
Supabase env vars, the app falls back to the old simulated login and the admin
page shows a "not configured" notice — so the site keeps working either way.

### One-time setup

1. Create a free project at https://supabase.com.
2. **Run the schema**: Supabase Dashboard → SQL Editor → New query → paste the
   contents of [`supabase/schema.sql`](supabase/schema.sql) → **Run**. This creates
   the `profiles` and `watch_events` tables, the signup trigger, and all RLS policies.
3. **Env vars** — from Dashboard → Project Settings → API, copy the Project URL and
   the `anon` public key. Add locally to `.env` and on Vercel:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```
4. **Create your account**: run the app, go to `/signup`, and register with your email.
   (In Supabase → Authentication you can turn email confirmation on/off.)
5. **Make yourself an admin** — Supabase → SQL Editor, run once:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

### Opening the admin panel & who can enter

- The dashboard lives at **`/admin`**. When you're signed in as an admin, an
  **“Admin Dashboard”** link also appears in the profile menu (top-right).
- **Not everyone can enter — and this is enforced in two layers:**
  1. **UI guard**: `/admin` shows "Access denied" to anyone who isn't a signed-in admin.
  2. **Real security (database RLS)**: even if a curious user opens `/admin` or calls
     the API directly, the `profiles`/`watch_events` queries return **nothing** unless
     their account's `role = 'admin'`. Regular users can only ever read their *own*
     row. So the data is protected at the database, not just hidden in the UI.
- To grant another admin, set their `role` to `admin` with the same SQL as step 5.
  To revoke, set it back to `'user'`.

### What the dashboard shows

Total users, total watch events, active viewers, most-watched titles, a full users
table (email, plan, role, join date), and a live recent-activity feed of who watched
what. Watch events are recorded automatically when a signed-in user opens a trailer.

## Known limitations

- **Auth**: real (Supabase) once configured; falls back to a simulated client-side login if the Supabase env vars are absent. Profile "downloads" and "device list" tabs are still demo UI.
- **Social-scraper OG cards**: dynamic per-movie `<title>`/OG tags are set client-side, so JS-rendering crawlers (Googlebot) see them, but non-JS social scrapers (Facebook/Discord/Twitter) only see the static defaults from `index.html`. For per-movie social cards, add SSR/prerendering or a Vercel OG edge function.
- **Trailers only** — no full-length streaming by design.
