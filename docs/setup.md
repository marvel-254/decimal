# Setup Document

## Overview
This document covers the setup requirements, installation, and configuration for the Decimal project, a Kenyan CBE school management system monorepo (Next.js web app, Expo mobile app, and a shared Neon Postgres backend).

## Prerequisites

### System Requirements
- **Node.js**: v20 or higher (repo uses Node 20+ features)
- **npm**: v9 or higher (npm workspaces)
- **Git**: Latest version
- **PostgreSQL**: 14 or higher (Neon Cloud recommended, Lakebase Postgres)
- **Modern Browser**: Chrome, Firefox, Safari, or Edge

### Accounts
- **Neon** account/project (for the database). See `database.md` for details.

## Installation

### Clone Repository
```bash
git clone https://github.com/marvel/Decimal.git
cd Decimal
```

### Install Dependencies
```bash
# Install all workspace dependencies (web, mobile, backend)
npm install
```

### Environment Configuration
```bash
# Link to your Neon project and pull env files
neon link --project-id <neon-project-id>   # or: neon link (interactive)
neon env pull --file .env.local
neon env pull --file apps/web/.env.local --env DATABASE_URL
neon env pull --file backend/.env.local --env DATABASE_URL,DATABASE_URL_UNPOOLED
```

Required environment variables (see `.env.example` at repo root):

| Variable | Used by | Description |
| --- | --- | --- |
| `DATABASE_URL` | Web API + backend scripts | Pooled Neon connection string |
| `DATABASE_URL_UNPOOLED` | Migrations / seed scripts | Direct (non-pooled) connection string |
| `SESSION_SECRET` | Web auth | Secret used to sign the session cookie |
| `SETUP_SECRET` | DB bootstrap route | Token for `POST /api/db/setup` (`x-setup-token` header) |
| `SETUP_ENABLED` | DB bootstrap route | `true` to enable the setup route (off by default) |

```bash
# Or copy the example file and fill in real values manually
cp .env.example .env.local
```

### Database Setup (Neon)
```bash
cd backend
npm install
npm run db:migrate   # apply SQL migrations from backend/db/migrations
npm run db:seed      # demo org + sample FET data + sample timetable
```

Alternatively the deployed app exposes a guarded bootstrap route: `POST /api/db/setup` with the `x-setup-token` header equal to `SETUP_SECRET`, enabled only when `SETUP_ENABLED=true`. It applies migrations and the demo seed, and is idempotent (safe to run repeatedly).

The seed creates demo organization `00000000-0000-4000-8000-000000000001` (slug `st-marys-demo`) with a demo principal (`principal@stmarys.demo` / `password`).

### Development Server
```bash
# From repo root
npm run dev:web         # start the Next.js app on http://localhost:3000
npm run dev:mobile      # start the Expo mobile app
```

- Web: http://localhost:3000
- API: http://localhost:3000/api

## Configuration Files

### Root Configuration
- `package.json` — npm workspaces and root scripts
- `skills-lock.json` — Agent skills configuration
- `.env.local` — Local environment variables
- `.env.example` — Example environment variables

### Web Application Configuration
- `apps/web/package.json` — Web app dependencies and scripts
- `apps/web/next.config.mjs` — Next.js configuration
- `apps/web/.env.local` — Web-specific environment variables
- `apps/web/src/middleware.ts` — Auth/RBAC middleware

### Backend Configuration
- `backend/package.json` — Backend scripts and dependencies
- `backend/.env.local` — Backend env (DATABASE_URL, DATABASE_URL_UNPOOLED)
- `backend/db/migrations/` — SQL migrations (`001`–`011`; see `database.md` for the full list and the duplicate-prefix ordering note)
- `backend/db/seed.ts` — Demo seed data

## Available Scripts

```json
{
  "dev:web": "npm --prefix apps/web run dev",
  "dev:mobile": "npm --prefix apps/mobile run start",
  "db:migrate": "npm --prefix backend run db:migrate",
  "db:seed": "npm --prefix backend run db:seed",
  "typecheck": "npm --prefix apps/web run typecheck && npm --prefix backend run typecheck",
  "backend:typecheck": "npm --prefix backend run typecheck"
}
```

## Deployment

### Production Build
```bash
npm run typecheck
npm --prefix apps/web run build
npm --prefix apps/web run start
```

### Vercel Deployment

The repository is connected to the Vercel project **`decimal-app`** in team `twistedoliver211fs-1271`. Production branch is `main`:

- Pushes to `main` deploy to production at **https://decimal.omixsystems.store** through Vercel's GitHub integration and the `Vercel Deploy` GitHub Actions workflow (`.github/workflows/deploy.yml`).
- Pull requests receive Vercel preview deployments.
- Build settings are defined in the root `vercel.json` and mirrored in the project settings (`cd apps/web && next build`, output `apps/web/.next`).
- Required GitHub Actions repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID` (`team_vSHcFyVQTq35KgHPpZOst5P5`), and `VERCEL_PROJECT_ID` (`prj_P8CsCfQGusOc1WHgfPufcrxTF4eI`).

The web app also needs these environment variables set in the Vercel project dashboard (production and preview environments):

- `DATABASE_URL` (pooled Neon connection string)
- `DATABASE_URL_UNPOOLED` (direct Neon connection string, used by migrations)
- `SESSION_SECRET` (session cookie signing secret)
- `SETUP_SECRET` + `SETUP_ENABLED=true` only for the one-time bootstrap (remove `SETUP_ENABLED` after the database is initialized)

To deploy manually with the Vercel CLI:
```bash
npm i -g vercel
vercel              # preview
vercel --prod       # production
```

### Neon Database in Production
```bash
# Create a Neon project at neon.tech
# Set DATABASE_URL (pooled) and DATABASE_URL_UNPOOLED (direct) in your host's env
# Run migrations from CI (db-migrate job on main) or a runner
npm run db:migrate
```

CI runs `db:migrate`/`db:seed` against a dedicated preview Neon branch on pushes to `main` using the `NEON_DB_URL_POOLED`/`NEON_DB_URL_UNPOOLED` secrets. Point CI at a branch database (not production) and apply migrations in a controlled order (see backend `runMigrations`, which is idempotent and tracks applied files in `_decimal_migrations`).
