# Chinmay Pendke Portfolio

Full-stack portfolio with a public website, a Node.js API, and a private content editor.

## Run locally

Requirements: Node.js 20 or newer. No npm packages are needed.

1. Copy `.env.example` to `.env`.
2. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in `.env`. Use a long unique password and a random session secret.
3. Start the app:

   ```sh
   npm start
   ```

4. Visit `http://localhost:3000` for the portfolio and `http://localhost:3000/admin` for the editor.

The first request for portfolio content creates `data/portfolio.json` from the current portfolio content. The admin editor saves profile, work experience, certifications, and uploaded profile photos. The content file and uploaded photos are ignored by Git.

## Project structure

- `portfolio.html` and `portfolio-content.js`: public portfolio UI and API content rendering
- `admin.html` and `admin.js`: separate private editor
- `server/index.mjs`: HTTP server, static file delivery, and API routes
- `server/auth.mjs`: admin sessions and credential checks
- `server/content-store.mjs`: JSON content persistence and initial content
- `data/portfolio.json`: generated saved content
- `uploads/`: generated profile image uploads

## API

- `GET /api/health`: server status
- `GET /api/portfolio`: public portfolio content
- `GET /api/admin/session`: current admin session status
- `POST /api/admin/login` and `POST /api/admin/logout`: admin authentication
- `PUT /api/admin/portfolio`: save content (admin session required)
- `POST /api/admin/upload`: save a profile photo (admin session required)

This version needs a Node.js host with persistent disk storage for `data/` and `uploads/`. The previous Vercel static configuration and Supabase setup have been removed; those services do not run this file-backed Node server as-is.
