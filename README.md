# Chinmay Pendke Portfolio

Portfolio website with a private content editor. Locally it uses the Node.js server and files in `data/` and `uploads/`. On Vercel, API functions use Supabase so edits persist across deployments.

## Run locally

Requirements: Node.js 20 or newer. No npm packages are needed.

1. Copy `.env.example` to `.env` and set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.
2. Run `npm start`.
3. Open `http://localhost:3000` or `http://localhost:3000/admin`.

## Deploy on Vercel

1. Create a Supabase project and run [`supabase-schema.sql`](supabase-schema.sql) in its SQL Editor.
2. In Vercel, open the portfolio project’s **Settings → Environment Variables** and add these for Production (and Preview if needed):
   - `SUPABASE_URL`: Supabase project URL.
   - `SUPABASE_SERVICE_ROLE_KEY`: Supabase service-role key. Keep this server-side; never put it in browser code or Git.
   - `ADMIN_ID`: the admin ID used to sign in.
   - `ADMIN_PASSWORD`: a strong private password.
   - `SESSION_SECRET`: a unique random secret of at least 32 characters.
3. Redeploy the latest commit. The portfolio is at `/`; the admin editor is at `/admin`.

The first portfolio API request seeds the Supabase row with the current default portfolio content. Later editor saves update that row. The profile photo bucket is public for image display, while uploads are restricted to an authenticated admin session.

## API routes

- `GET /api/portfolio`: public portfolio data.
- `GET /api/admin/session`: admin session status.
- `POST /api/admin/login` and `POST /api/admin/logout`: admin authentication.
- `PUT /api/admin/portfolio`: save content (session required).
- `POST /api/admin/upload`: upload a profile photo (session required).
