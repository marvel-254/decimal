# Decimal

[![CI](https://github.com/marvel-254/decimal/actions/workflows/ci.yml/badge.svg)](https://github.com/marvel-254/decimal/actions/workflows/ci.yml)
[![Vercel Deploy](https://github.com/marvel-254/decimal/actions/workflows/deploy.yml/badge.svg)](https://github.com/marvel-254/decimal/actions/workflows/deploy.yml)
[![Website](https://img.shields.io/badge/website-decimal.omixsystems.store-4f46e5)](https://decimal.omixsystems.store)
[![Documentation](https://img.shields.io/badge/docs-decimal.omixsystems.store%2Fdocs-0ea5e9)](https://decimal.omixsystems.store/docs)

[Decimal](https://decimal.omixsystems.store) is a Kenyan CBE school management platform for admissions, students, academics, attendance, finance, M-Pesa fees, HR and payroll, communication, security, operations, and constraint-based timetabling.

The platform is a monorepo containing the Next.js web application, Expo mobile application, Neon Postgres backend, and FET timetabling bridge.

Note that this repository contains the full platform. For user-facing documentation and walkthroughs, see [decimal.omixsystems.store/docs](https://decimal.omixsystems.store/docs) and [How it works](https://decimal.omixsystems.store/how-it-works).

Product and engineering documentation lives in [`docs/`](docs/), including the [PRD](docs/PRD.md), [Feature overview](docs/features.md), [API reference](docs/api.md), and [Database guide](docs/database.md).

***

**NOTICE: Decimal is under active development.** Some modules have complete UI and API workflows, while others are still being expanded. Check [`docs/plan.md`](docs/plan.md) for the current roadmap and follow issue reports for progress. The project is built and maintained in [Kericho, Kenya](https://decimal.omixsystems.store/contact).

***

## Contents
- [Decimal App and Services](#decimal-app-and-services)
- [Installation](#installation)
- [Production Deployment](#production-deployment)
- [Important Links](#important-links)
- [Debugging](#debugging)
- [For Maintainers and Contributors](#for-maintainers-and-contributors)
- [Forking](#forking)
- [Built by OmixSystems](#built-by-omixsystems)

## Decimal App and Services

The Decimal monorepo contains the following components.

- **Web app** — Next.js 15 App Router application, API routes, school portals, and marketing/docs pages in [`apps/web`](apps/web).
- **Mobile app** — Expo and React Native mobile application in [`apps/mobile`](apps/mobile).
- **Backend** — Neon Postgres schema, migrations, seed data, and shared domain services in [`backend`](backend).
- **FET bridge** — FET timetabling XML import/export, solver integration, and timetable generation under `backend` and [`fet/`](fet).
- **Documentation** — product, setup, API, security, database, and maintenance docs in [`docs/`](docs).

### Included modules

- Student information and NEMIS-compliant records
- Admissions and registration
- CBE curriculum, pathways, assessments, and portfolios
- Teaching, lesson planning, and timetabling
- Attendance and campus security
- Finance, invoicing, and M-Pesa fee payments
- HR, payroll, and statutory remittances
- Parent and stakeholder communication
- Boarding, transport, library, assets, and maintenance
- System administration, security, offline sync, and analytics

See [`docs/features.md`](docs/features.md) for the complete feature overview.

## Installation

Latest application version is `0.4.0` for the mobile app and `0.1.0` for the web and backend packages.

Decimal requires **Node.js 20 or higher**, **npm 9 or higher**, and a **Neon Postgres database** (or a compatible PostgreSQL 14+ database). Mobile development requires Expo-compatible Android/iOS tooling or Expo Go.

### Clone the repository

```bash
git clone https://github.com/marvel-254/decimal.git
cd decimal
```

### Install workspace dependencies

```bash
# Installs web, mobile, backend, and root workspace dependencies
npm install
```

### Environment configuration

Link a Neon project and pull the required environment files, or copy `.env.example` and fill in real values manually:

```bash
neon link --project-id <neon-project-id>   # or: neon link (interactive)
neon env pull --file .env.local
neon env pull --file apps/web/.env.local --env DATABASE_URL
neon env pull --file backend/.env.local --env DATABASE_URL,DATABASE_URL_UNPOOLED

# Alternative: manual setup
cp .env.example .env.local
```

Required variables are documented in [`.env.example`](.env.example):

| Variable | Used by | Description |
| --- | --- | --- |
| `DATABASE_URL` | Web API and backend services | Pooled Neon connection string |
| `DATABASE_URL_UNPOOLED` | Migrations and seed scripts | Direct, non-pooled Neon connection string |
| `SESSION_SECRET` | Web authentication | Secret used to sign the `decimal_session` cookie |
| `MPESA_*` | Finance / M-Pesa integration | Daraja STK push credentials; leave unset for simulation mode |
| `SETUP_SECRET` / `SETUP_ENABLED` | Database bootstrap route | Guarded one-time setup route; keep disabled in production |

See [`docs/setup.md`](docs/setup.md) and [`docs/database.md`](docs/database.md) for detailed configuration.

### Database setup

```bash
# From the repository root
npm run db:migrate   # applies SQL migrations from backend/db/migrations
npm run db:seed      # seeds demo organization and sample FET timetable data
```

The migration runner records applied files in `_decimal_migrations` and is safe to re-run. The demo seed creates organization `00000000-0000-4000-8000-000000000001` (slug `st-marys-demo`) with a demo principal account.

### Running locally

```bash
# Start the Next.js web app on http://localhost:3000
npm run dev:web

# Start the Expo mobile app
npm run dev:mobile
```

The web app is available at `http://localhost:3000`, and API routes under `http://localhost:3000/api`.

### Useful commands

| Command | Description |
| --- | --- |
| `npm run dev:web` | Start the Next.js app |
| `npm run dev:mobile` | Start the Expo mobile app |
| `npm run db:migrate` | Apply backend SQL migrations |
| `npm run db:seed` | Seed demo organization and sample data |
| `npm run typecheck` | Typecheck web and backend packages |
| `npm run backend:typecheck` | Typecheck backend only |
| `npm --prefix apps/mobile run typecheck` | Typecheck mobile app |
| `npm --prefix apps/web run lint` | Lint web app |
| `npm --prefix apps/mobile run lint` | Lint mobile app |
| `npm --prefix backend test` | Run backend tests |
| `npm --prefix apps/web run build` | Build the production web app |

## Production Deployment

The production web application is deployed to **https://decimal.omixsystems.store** through Vercel. Pushes to `main` trigger the [`Vercel Deploy`](.github/workflows/deploy.yml) workflow, while pull requests receive preview deployments. Build settings are defined in [`vercel.json`](vercel.json).

To build and run the web app manually:

```bash
npm run typecheck
npm --prefix apps/web run build
npm --prefix apps/web run start
```

Production deployment requires:

- Vercel project configuration from `vercel.json`
- `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and `SESSION_SECRET` configured in Vercel
- GitHub Actions secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID`
- Migrations applied to the target Neon database
- CI migration secrets `NEON_DB_URL_POOLED` and `NEON_DB_URL_UNPOOLED` pointing to a dedicated preview branch, not production

See [`docs/setup.md`](docs/setup.md#deployment) for the full deployment checklist.

## Important Links

### Documentation

- [Setup Guide](docs/setup.md)
- [Database Guide](docs/database.md)
- [API Reference](docs/api.md)
- [Auth & Security](docs/auth%20and%20security.md)
- [Feature Overview](docs/features.md)
- [Integrations](docs/integrations.md)
- [Debugging](docs/debugging.md)
- [Testing](docs/testing.md)
- [Product Requirements](docs/PRD.md)
- [Roadmap & Expansion Plan](docs/plan.md)
- [Public Documentation](https://decimal.omixsystems.store/docs)

### Project Links

- [Website](https://decimal.omixsystems.store)
- [GitHub Repository](https://github.com/marvel-254/decimal)
- [Issue Tracker](https://github.com/marvel-254/decimal/issues)
- [Contact & Support](https://decimal.omixsystems.store/contact)
- [About Decimal](https://decimal.omixsystems.store/about)
- [Privacy Policy](https://decimal.omixsystems.store/privacy)
- [Terms of Use](https://decimal.omixsystems.store/terms)
- [How It Works](https://decimal.omixsystems.store/how-it-works)

### Community & Support

- [WhatsApp](https://wa.me/254768213649)
- [Facebook](https://www.facebook.com/profile.php?id=100094450200931)
- [Instagram](https://www.instagram.com/marvelmiscellany254/)
- [TikTok](https://www.tiktok.com/@marvelmiscellany123)
- [YouTube](https://www.youtube.com/@OMIXDIGITAL)
- [LinkedIn](https://www.linkedin.com/in/gideon-langat-5b32b3301)
- [OmixSystems](https://omixsystems.store)

### Timetable API examples

```bash
# List generated timetables
curl "http://localhost:3000/api/timetable/list?organizationId=<uuid>"

# Generate a timetable
curl -X POST http://localhost:3000/api/timetable/generate \
  -H 'Content-Type: application/json' \
  -d '{"organizationId":"<uuid>","cbeMode":true,"seniorSchoolPath":"stem"}'
```

## Debugging

### Web and API

Start the development server with `npm run dev:web` and inspect the Next.js server logs in the terminal. For production issues, inspect Vercel deployment logs and browser network/console output.

```bash
# Production build check
npm --prefix apps/web run build

# Verify web and backend types
npm run typecheck
```

### Database

```bash
# Apply pending migrations and show migration failures
npm run db:migrate

# Re-seed demo data when needed
npm run db:seed

# Inspect the database directly
psql "$DATABASE_URL_UNPOOLED"
```

Migration failures are printed by `backend/db/migrate.ts` with the failing migration name. Applied migrations are tracked in `_decimal_migrations`.

### Mobile

```bash
npm run dev:mobile
```

Open the Expo developer menu or press `j` in the Expo terminal to launch the JavaScript inspector. See [`docs/debugging.md`](docs/debugging.md) for mobile, database, and frontend debugging workflows.

### CI checks

The [`CI`](.github/workflows/ci.yml) workflow runs:

- Web typecheck and lint
- Backend typecheck
- Mobile typecheck and lint
- Production web build
- Database migration and seed against a preview Neon branch on pushes to `main`

The automated test job is currently disabled in CI until the test configuration is finalized; run backend tests locally with `npm --prefix backend test`. Cached or partially failed database jobs should be checked against the failing migration output before re-running.

## For Maintainers and Contributors

The web app imports shared services from [`backend`](backend) through its workspace exports. Keep domain logic in the appropriate backend module (`backend/db/*`) and expose it through `backend/package.json` exports when needed by the web app or mobile app. The API routes in `apps/web/src/app/api` should validate sessions and scope every query by `organization_id`.

### Repository conventions

- **Web** — Next.js App Router, React 18, Tailwind CSS, TypeScript. Marketing/docs pages live under `apps/web/src/app`, authenticated pages under `apps/web/src/app/(app)`, and shared UI under `apps/web/src/components`.
- **Backend** — SQL migrations are immutable once applied; add new numbered migration files instead of editing old ones. Seed and migration scripts live in `backend/db/`.
- **Mobile** — Expo Router application in `apps/mobile` using React Navigation and Expo Secure Store.
- **Documentation** — Update the relevant file in `docs/` when changing behaviour, schema, API routes, or deployment setup.
- **Routing and auth** — Public routes and role-based access rules are defined in `apps/web/src/middleware.ts`. Update tests and docs when adding public or protected routes.

### Before opening a pull request

```bash
npm run typecheck
npm --prefix apps/web run lint
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile run lint
npm --prefix backend test
npm --prefix apps/web run build
```

- Keep changes scoped and update documentation for user-visible changes.
- Add or update database migrations for schema changes, and verify them against a clean PostgreSQL/Neon database.
- Use [Conventional Commits](https://www.conventionalcommits.org) style messages, for example `fix(backend): repair migration syntax` or `docs: update setup guide`.
- Do not commit `.env.local`, credentials, or generated `.next` output.
- Never point CI database migrations at production data; use the dedicated preview branch.

### Branch and deployment flow

- `main` is the production branch.
- Pull requests run CI, CodeQL, and Vercel preview deployments.
- Pushes to `main` run CI, CodeQL, the production Vercel deployment, and the preview-branch database migration job.

## Forking

If you fork or self-host Decimal:

- Update branding, canonical URLs, contact details, WhatsApp links, and social links in [`apps/web/src/lib/site.ts`](apps/web/src/lib/site.ts), [`apps/web/src/lib/seo.ts`](apps/web/src/lib/seo.ts), and the assets in `apps/web/public/`.
- Point the web app and backend at your own Neon/PostgreSQL database by replacing `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
- Set a unique `SESSION_SECRET` and deploy your own Vercel project or Node.js server.
- Remove or replace the existing Vercel project IDs, GitHub Actions secrets, and preview-branch database configuration.
- Re-run `npm run db:migrate` and `npm run db:seed` against the new database.

## Built by OmixSystems

Decimal is designed, built, and maintained by [OmixSystems](https://omixsystems.store) in Kericho, Kenya.

- Website: [decimal.omixsystems.store](https://decimal.omixsystems.store)
- Builder: [omixsystems.store](https://omixsystems.store)
- Contact: [WhatsApp +254 768 213 649](https://wa.me/254768213649)
- Socials: [Facebook](https://www.facebook.com/profile.php?id=100094450200931) · [Instagram](https://www.instagram.com/marvelmiscellany254/) · [TikTok](https://www.tiktok.com/@marvelmiscellany123) · [YouTube](https://www.youtube.com/@OMIXDIGITAL) · [LinkedIn](https://www.linkedin.com/in/gideon-langat-5b32b3301)
