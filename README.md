# Decimal

Kenyan CBE school management system — Next.js web app, Expo mobile app, and a shared Neon Postgres backend with the FET timetabling bridge.

## Structure

- `apps/web` — Next.js 15 App Router UI and API routes (`/api/timetable/generate`, `/api/timetable/list`)
- `apps/mobile` — Expo mobile app
- `backend` — Neon Postgres schema/migrations, seed data, and shared timetable/FET bridge
- `docs` — product, design, and architecture documentation

## Prerequisites

- Node.js 20+
- A Neon account/project (or an existing Postgres `DATABASE_URL`)

## Setup

```bash
# from repo root
neon link --project-id <neon-project-id>   # or: neon link (interactive)
neon env pull --file .env.local
neon env pull --file apps/web/.env.local --env DATABASE_URL
neon env pull --file backend/.env.local --env DATABASE_URL,DATABASE_URL_UNPOOLED

cd backend && npm install && npm run db:migrate && npm run db:seed
cd ../apps/web && npm install && npm run dev
```

> `DATABASE_URL` is the pooled Neon connection string used by the app/API routes.
> `DATABASE_URL_UNPOOLED` is the direct connection string used by migrations and seed scripts.
> Copy `.env.example` if you are supplying connection strings manually.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev:web` | Start the Next.js app |
| `npm run db:migrate` | Apply SQL migrations from `backend/db/migrations` |
| `npm run db:seed` | Seed a demo organization and FET sample data |
| `npm run typecheck` | Typecheck web and backend |

## Timetable API

```bash
# list generated timetables
curl "http://localhost:3000/api/timetable/list?organizationId=<uuid>"

# generate a timetable
curl -X POST http://localhost:3000/api/timetable/generate \
  -H 'Content-Type: application/json' \
  -d '{"organizationId":"<uuid>","cbeMode":true,"seniorSchoolPath":"stem"}'
```

The demo seed creates organization UUID `00000000-0000-4000-8000-000000000001`.

See `docs/setup.md` (Database Setup) and `docs/database.md` for the Neon database details.
