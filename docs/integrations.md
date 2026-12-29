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
- **FET engine bridge** — `backend/lib/fet-bridge.ts`, re-exported from `apps/web/src/lib/fet.ts`, used by `POST /api/timetable/generate`. (The actual FET binary integration is still a placeholder that returns `UNSOLVABLE` with zero scheduled activities.)

## Planned / Not Yet Implemented

The following are listed in `features.md` as features but are **not** currently wired up:
- **Payments**: M-Pesa Daraja API, Stripe — not integrated (`/api/finance` is a read-only stub; no webhooks exist).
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
