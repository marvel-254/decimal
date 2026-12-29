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
- `backend/db/migrations/` — SQL migrations (001, 002, 003)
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
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
vercel --prod

# Set DATABASE_URL and SESSION_SECRET in the Vercel project env
```

### Neon Database in Production
```bash
# Create a Neon project at neon.tech
# Set DATABASE_URL (pooled) and DATABASE_URL_UNPOOLED (direct) in your host's env
# Run migrations from CI or a runner
npm run db:migrate
```
