# Integrations Document

## Overview
This document covers the integrations for the Decimal project, including third-party services, APIs, and internal system connections.

## Current Integrations (Implemented)

### Database
- **Neon Postgres** (Lakebase Postgres) — primary database. See `database.md`.

### Authentication
- Email/password login (`bcryptjs` password hashing) and self-registration (see `auth and security.md`).
- There is **no** Google OAuth, GitHub OAuth, Apple Sign In, or Supabase Auth implementation yet. The Google sign-in UI button is a placeholder.

### Timetabling
- **FET engine bridge** — `backend/lib/fet-bridge.ts`, re-exported from `apps/web/src/lib/fet.ts`, used by `POST /api/timetable/generate`. The bridge now has a real `.fet` XML import/export (`backend/lib/fet-xml.ts`) and a deterministic constraint-aware solver (`backend/lib/fet-solver.ts`), so it returns real schedules offline without a compiled FET binary. A `fet` CLI (`backend/bin/fet.ts`) can solve/validate/export `.fet` files.

### Payments
- **M-Pesa Daraja API** — `backend/lib/mpesa.ts` (STK push + callback), used by `/api/finance/stkpush` and `/api/finance/callback`. Runs in simulation mode when `MPESA_CONSUMER_KEY` etc. are absent, so the UI and invoice flow work without keys. Configure via `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`, `MPESA_SHORTCODE`, `MPESA_ENV`, `MPESA_CALLBACK_BASE_URL`.

## Planned / Not Yet Implemented

The following are listed in `features.md` as features but are **not** currently wired up:
- **Payments**: Stripe — not integrated (M-Pesa Daraja IS integrated for STK push/callback; see above).
- **Communication**: Twilio SMS, SendGrid email, WhatsApp — not integrated.
- **Storage**: AWS S3 — not used (no storage uploads wired).
- **CDN**: Cloudflare — not configured.

## Configuration

### Environment Variables (see `.env.example`)
```env
DATABASE_URL=postgresql://<user>:<password>@<endpoint>-pooler.<region>.aws.neon.tech/<database>?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://<user>:<password>@<endpoint>.<region>.aws.neon.tech/<database>?sslmode=require
SESSION_SECRET=replace-with-a-long-random-secret
```

No `STRIPE_SECRET_KEY`, `SENDGRID_*`, `TWILIO_*`, or AWS credentials are defined or used in the codebase. See `setup.md` for where these files live.

## Internal System Integrations

### Agent Skill Orchestration
- Skills are defined under `.agents/skills/`. Currently only the `handoff` skill is present (see `agents.md` and `skills-lock.json`).

### Data Flow
- API route handlers read/write Neon Postgres via `@neondatabase/serverless` (`neon()`), either from the web app (`apps/web/src/lib/db.ts`) or backend (`backend/db/db.ts`).
- `apps/web/src/lib/fet.ts` re-exports the FET bridge.

## Usage Examples

### Connecting to the Database (backend)
```typescript
import { getSql } from "@/db/db";

const sql = getSql();
const rows = await sql`SELECT id, name FROM organizations LIMIT 10`;
```

### Using the FET bridge (web)
```typescript
import { generateTimetable } from "@/lib/fet";
// POST /api/timetable/generate wires up the bridge and persists results in fet_timetables
```
