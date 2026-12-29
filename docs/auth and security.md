# Auth and Security Document

## Overview
This document covers authentication and security practices for the Decimal project.

## Authentication

### Login Method
Authentication is **email/password** (`POST /api/auth/login`) and **self-registration** (`POST /api/auth/register`). There is no Google OAuth, GitHub OAuth, or Supabase Auth implementation in the codebase yet. The Google sign-in button in the UI (`apps/web/src/components/auth/GoogleSignInButton.tsx`) is a **placeholder** that redirects to `/dashboard` without real authentication.

### Password Hashing
Passwords are hashed with `bcryptjs` (`verifyPassword`/`hashPassword` in `apps/web/src/lib/password.ts`). The register endpoint enforces a minimum password length of 8 characters.

### Session
- On successful login, the server sets an `httpOnly` cookie named `decimal_session`.
- The cookie value is a base64url-encoded JSON payload: `userId`, `email`, `role`, `organizationId`, `organizationName`, `exp` (expiry, 7 days, or 30 days with remember-me).
- Sessions are **not** signed with a JWT library; the payload is validated by decoding and checking `exp`. `SESSION_SECRET` is defined in `.env.example` but the current cookie payload is not HMAC-signed — treat session signing as a security follow-up.
- Logout (`DELETE /api/auth/login`) clears the cookie.

### Flow
1. User submits email/password on login/register.
2. Server validates input and looks up the user and an active membership in an organization.
3. Password is verified against the hash (legacy seeded users fall back to a dev password `password`).
4. A session payload is created and set as the `decimal_session` cookie.
5. The client (`/api/auth/me`) and page middleware read/validate the cookie on subsequent requests.

### Configuration
```env
# .env.example (repo root)
DATABASE_URL=postgresql://<user>:<password>@<endpoint>-pooler.<region>.aws.neon.tech/<database>?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://<user>:<password>@<endpoint>.<region>.aws.neon.tech/<database>?sslmode=require
SESSION_SECRET=replace-with-a-long-random-secret
```

## Authorization

### Role-Based Access Control (RBAC)
Roles come from the `memberships.role` column and the `member_role` enum:
`super_admin`, `principal`, `teacher`, `finance`, `admissions_officer`, `secretary`, `parent`, `timetable_manager`.

Page-level access is enforced by `apps/web/src/middleware.ts` with a `roleRoutes` map:

| Role | Allowed paths |
| --- | --- |
| `super_admin` | `/super-admin` |
| `principal` | `/dashboard`, `/staff`, `/students`, `/academics`, `/finance`, `/attendance`, `/reports`, `/settings`, `/timetable` |
| `teacher` | `/teacher`, `/student` |
| `parent` | `/parent` |
| `timetable_manager` | `/timetable` |
| `finance` | `/finance` |
| `admissions_officer` | `/admissions` |
| `secretary` | `/dashboard`, `/reports` |

API routes additionally validate the session and filter by the session's `organizationId` (with a demo fallback org id). API routes are not restricted by the page middleware's role map.

### Data Tenancy
Every tenant table carries `organization_id`; application queries filter by the session organization. See `database.md` for the full schema.

## Data Security
- **Database**: Neon Postgres. `DATABASE_URL` is the pooled connection; migrations/seed use `DATABASE_URL_UNPOOLED`. `sslmode=require`.
- **In transit**: TLS for Postgres connections (`sslmode=require`).
- **At rest**: Neon-managed disk encryption; application-level encryption of PII is not implemented.

## Middleware
`apps/web/src/middleware.ts`:
- Skips auth for `/login`, `/register`, `/api/auth/login`, `/api/auth/register`, and `/` (landing).
- For API routes, returns `401` when there is no session or the session is expired/invalid.
- For pages, redirects to `/login` (with a `next` param) when unauthenticated and redirects to `/dashboard` when a role lacks path access.
- Exposes `x-user-id`, `x-user-role`, and `x-organization-id` headers on allowed requests.

## Security Headers
The Next.js config (`apps/web/next.config.mjs`) does **not** currently set custom HTTP security headers. Recommended headers to add (e.g., via `next.config.mjs` `headers()`):
```http
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
Referrer-Policy: strict-origin-when-cross-origin
```

## Dependencies Security
- Run `npm audit` regularly.
- Enable Dependabot automated updates for the npm workspaces.
