# Developer Jobs Dashboard

Collects Full Stack, Frontend and Backend developer jobs from several public job sources and shows them on a dashboard with full details and a direct Apply link. Built for two users with no authentication.

## How it fits together

- `backend/` is a Node.js service. On a schedule (default every 6 hours) and on demand, it fetches jobs from each enabled source. Each source maps its raw data into a common shape, then the normalizer cleans it, converts HTML descriptions to plain text, strips tracking parameters from links, and keeps only matching roles that have a valid apply URL. Records are upserted into Neon PostgreSQL keyed by source and external id. Stale jobs are purged after each full sync. An Express API exposes the stored jobs.
- `frontend/` is a Next.js app. Its server components call the backend API directly, so the backend URL and admin key never reach the browser. Filters are plain GET form fields stored in the URL.
- A failing source never blocks the others. Its failure is logged and shown in the sync report.

## API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | /api/health | none | Liveness and job count |
| GET | /api/jobs | none | Paginated jobs. Filters: q, role, source, location, remote, days, page, limit |
| GET | /api/jobs/:id | none | One job |
| GET | /api/facets | none | Source and role counts |
| POST | /api/sync | x-api-key | Start a background sync (409 if one is running) |
| GET | /api/sync | x-api-key | Sync status and last report |

## Local development

1. Backend: copy `.env.example` to `.env`, set `DATABASE_URL` (Neon PostgreSQL) and `API_ADMIN_KEY`, run `npm install` and `npm run dev` inside `backend/`.
2. Frontend: copy `.env.example` to `.env.local`, set `API_URL` and the same `API_ADMIN_KEY`, run `npm install` and `npm run dev` inside `frontend/`.
3. Open http://localhost:3000.

## Sources

remoteok, remotive, arbeitnow and weworkremotely need no configuration. greenhouse and lever activate when `GREENHOUSE_BOARDS` or `LEVER_BOARDS` list company board tokens. Use `npm run probe -- <source>` in `backend/` to check a source against the live service. Restrict active sources with `ENABLED_SOURCES`.

To add a source, create `backend/src/sources/<name>.js` exporting `{ name, isConfigured, fetchJobs }` and register it in `sources/index.js`.

## Production

- Backend: `NODE_ENV=production npm start` in `backend/`. It binds to 127.0.0.1 by default. Keep it private and reachable only by the frontend. Set `TRUST_PROXY=1` if it sits behind a reverse proxy. Connects to Neon PostgreSQL via `DATABASE_URL`.
- Frontend: `npm run build && npm start` in `frontend/`.
- A process manager such as pm2 can supervise both.
