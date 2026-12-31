# API Document

## Overview
This document outlines the HTTP API of the Decimal web app. All endpoints are Next.js App Router route handlers under `apps/web/src/app/api/` and are **unversioned** (no `/api/v1/` prefix). Authentication is a session cookie (`decimal_session`) managed by `POST /api/auth/login`; all routes validate the session and enforce tenancy by `organization_id`.

## Base URL
```
https://decimal-api.vercel.app/api
```
or locally:
```
http://localhost:3000/api
```

## Authentication
- Login is **email/password** (`POST /api/auth/login`) and **register** (`POST /api/auth/register`).
- On success the server sets an `httpOnly` cookie named `decimal_session` containing a base64url-encoded session payload (`userId`, `email`, `role`, `organizationId`, `organizationName`, `exp`).
- The session is a plain signed payload in the cookie (no JWT library); expiry defaults to 7 days (30 with remember-me) and is validated on each request.
- A route guard is also applied to pages by `apps/web/src/middleware.ts` (checks the cookie and role-based path access).

## Auth Endpoints
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/login` | Login with email/password, sets session cookie | Public |
| POST | `/api/auth/register` | Create org + principal account, sets session cookie | Public |
| GET | `/api/auth/me` | Returns the current user from the session cookie | Required |
| POST | `/api/auth/logout` | Logout by clearing the session cookie (`decimal_session`) | Required |

## Database Bootstrap (admin-only)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/db/setup` | Applies migrations and seeds demo data; requires `x-setup-token: SETUP_SECRET` and `SETUP_ENABLED=true` | Secret (not a session cookie) |

This route is fail-closed: it returns `404` unless `SETUP_ENABLED=true`, `401` when the token is missing/incorrect (constant-time compare), and only accepts `POST` (GET returns `405`). It is meant for a one-time post-deploy bootstrap; remove `SETUP_ENABLED` afterwards. See `setup.md`.

## Current Endpoints
### Students
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/students` | List students (filters: `search`, `grade`, `status`, `pathway`, `page`, `limit`) | Required |
| POST | `/api/students` | Create a student. Body: `admissionNumber`, `firstName`, `lastName`, `grade` required; optional `stream`, `status`, `gender`, `guardianName`, `guardianPhone`, `feeBalance`, `pathway`, `attendancePercent`, `upi`, `lan`. Returns `201` with the student. | Required |
| GET | `/api/students/:id` | Get a student by ID | Required |
| PATCH | `/api/students/:id` | Update a student. Same field names as POST; only supplied fields are updated. | Required |
| DELETE | `/api/students/:id` | Delete a student | Required |
| GET | `/api/students/stats` | Student statistics (`totalActive`, `totalInactive`, `totalAlumni`, `avgAttendance`, `outstandingFees`) | Required |

`/students/new` and `/students/[id]/edit` are UI routes backed by these endpoints.

### Staff
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/staff` | List staff |
| POST | `/api/staff` | Create a staff member |
| GET | `/api/staff/:id` | Get a staff member |
| PATCH | `/api/staff/:id` | Update a staff member |
| DELETE | `/api/staff/:id` | Delete a staff member |
| GET | `/api/staff/stats` | Staff statistics |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance` | List attendance records + stats + class register (filter: `date=YYYY-MM-DD`, `mark_type=MORNING/LESSON/EVENING`). Each record includes `id`, `studentId`, `admissionNumber`, `studentName`, `grade`, `class_name`, `date`, `status`, `mark_type`, `attendance_percentage`, `notes`. | Required |
| POST | `/api/attendance` | Save a batch. Body: `{ "date", "entries": [{ "studentId", "status" (PRESENT/ABSENT/LATE/EXCUSED), "markType" }] }`. Idempotent per (org, student, date, mark_type). Returns `{ ok, saved }`. | Required |

Both `date` and `mark_type` are optional on GET; omit them to read all records.

### Academics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/academics` | Get academics data |

### Admissions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admissions` | Get admissions data |

### Communication
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/communication` | Get communication/announcements data |

### Finance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/finance` | Get finance data (transactions, stats, fee structures, invoices) |
| GET | `/api/finance/fee-structures` | List fee structures |
| POST | `/api/finance/fee-structures` | Create a fee structure |
| POST | `/api/finance/stkpush` | Send an M-Pesa STK push; creates an invoice + pending transaction |
| POST | `/api/finance/callback` | M-Pesa Daraja STK callback webhook (reconciles payment) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Dashboard statistics |

### Timetabling (FET bridge)
| Method | Endpoint | Description | Notes |
|--------|----------|-------------|-------|
| POST | `/api/timetable/generate` | Generate a timetable | Accepts `organizationId`, `cbeMode`, `seniorSchoolPath`; returns 400 on missing/invalid UUID org, 404 for unknown org; persists a JSON schedule snapshot (004) |
| GET | `/api/timetable/list` | List generated timetables for an organization | `organizationId` query param |
| GET | `/api/timetable/:timetableId` | Fetch one timetable with its schedule | Requires `?organizationId=` query param |

## Error Handling

### Standard Error Response
```json
{
  "error": "Human-readable message",
  "status": 400
}
```

### Common Status Codes
- `400` - Bad request (validation error)
- `401` - Unauthorized (missing/invalid session)
- `403` - Forbidden (inactive membership or forbidden route)
- `404` - Not found (e.g., unknown organization on timetable generation)
- `409` - Conflict (e.g., school slug already taken on register)
- `500` - Internal server error

## Response Formats

### Single Object
```json
{
  "data": { ... }
}
```

### Collection
```json
{
  "data": [ ... ],
  "total": 100,
  "page": 1,
  "limit": 20
}
```

> Exact shape varies per endpoint; inspect the route handler for the precise response.

## Planned Endpoints (from `docs/plan.md` — NOT yet built)

The following are documented in the expansion/daily-operations plan and are **not yet implemented**.
This table is a forward-looking index; do not assume they exist today.

| Area | Planned endpoints (examples) |
| --- | --- |
| Calendar/terms | `/api/settings/terms`, `/api/calendar` |
| Teacher portal (scoped) | `/api/teacher/timetable`, `/api/teacher/attendance`, `/api/teacher/classes` |
| Exams | `/api/exams/sessions`, `/api/exams/sessions/:id/results`, `/api/exams/weak-points` |
| Fees/arrears | `/api/finance/balances`, `/api/finance/arrears`, `/api/finance/receipts/:id` |
| Leave/duty | `/api/leave`, `/api/duty/roster` |
| Notifications | `/api/notifications` |
| Audit/data requests | `/api/audit`, `/api/data-requests` |
| Admin | `/api/admin/...` |

These will need: migration `012`/`013` (`backend/db/migrations`), `apps/web/src/lib/rbac.ts`
(scope/permission enforcement), and service layers following the existing `*Service.ts` pattern.

## Webhooks
- **M-Pesa Daraja STK callback**: `POST /api/finance/callback` (see `Finance` section). It is idempotent by `CheckoutRequestID`/transaction id and updates the matching invoice + payment transaction. In production, add Daraja security-credential validation / IP allowlisting.

## API Documentation
- No OpenAPI/Swagger spec or Postman collection is generated automatically.
- Endpoint behaviour is documented by the route handlers in `apps/web/src/app/api/**/route.ts`.
