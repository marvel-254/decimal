# Decimal — Neon Database & API Implementation

**Status**: Auth + API layer wired to Neon Postgres. Mock data replaced with real API calls for Dashboard, Students, Staff, Attendance, Finance, Academics, Admissions and Communication.

## What was implemented

### 1. Database client (Neon Postgres)
- `apps/web/src/lib/db.ts` — pooled HTTP SQL client (`@neondatabase/serverless` `neon()`) for Next.js API routes.
- `apps/web/src/lib/password.ts` — scrypt password hashing (Node crypto).
- `apps/web/src/lib/session.ts` — session cookie parsing and the seeded demo organization id.
- `backend/db/migrations/002_auth_and_entities.sql` — adds `users.password_hash`, `staff_subjects`, and enriches `students`/`staff` with CBE, NEMIS, guardian and finance columns.
- `backend/db/migrations/003_school_modules.sql` — adds `attendance_records`, `learning_areas`, `assessments`, `announcements`, `admission_applications`, `classes`, `departments`, and enriches `payment_transactions` with `student_id`/`method`/`reference`. Creates the `attendance_status`, `announcement_status` and `admission_status` enums.
- `backend/db/seed.ts` — seeds demo principal, staff, student, timetable/constraint data, plus sample attendance, assessments, announcements, admissions, classes, departments and payment transactions.

### 2. Email/password authentication
- `POST /api/auth/login` — verifies email + scrypt password, sets an HttpOnly `decimal_session` cookie.
- `POST /api/auth/register` — creates an organization, principal user, membership, staff record and session.
- `POST /api/auth/logout` — clears the session.
- `GET /api/auth/me` — returns the current user (used by the `useAuth` hook).
- `apps/web/src/middleware.ts` — page-level protection + role-based redirect (API routes return 401).
- `apps/web/src/hooks/useAuth.tsx` — client auth context (login/register/logout).
- `apps/web/src/components/auth/LoginForm.tsx` — real email/password form.
- `apps/web/src/app/(app)/layout.tsx` — wraps the authenticated shell with `AuthProvider` + `RequireAuth`.
- `apps/web/src/components/auth/RequireAuth.tsx` — client-side redirect guard.

### 3. API routes (real DB reads/writes)
- `GET /api/students`, `POST /api/students`, `GET/PATCH/DELETE /api/students/[id]`, `GET /api/students/stats`
- `GET /api/staff`, `POST /api/staff`, `GET/PATCH/DELETE /api/staff/[id]`, `GET /api/staff/stats`
- `GET /api/dashboard/stats`
- `GET /api/attendance`, `POST /api/attendance` (batch save) — attendance records, per-class registers and daily stats.
- `GET /api/finance` — payment transactions + collection stats.
- `GET /api/academics` — learning areas + assessment records.
- `GET /api/admissions` — admission applications.
- `GET /api/communication` — announcements.
- All routes scope data by `organization_id` from the session cookie (seeded demo org otherwise).

### 4. Replacing mock data
- `app/(app)/dashboard/page.tsx` — fetches `/api/dashboard/stats`, renders real counts/attention items.
- `components/students/StudentsClient.tsx` — filters via `/api/students` + `/api/students/stats`, pagination.
- `components/teacher/TeacherClient.tsx` — loads staff via `/api/staff` + `/api/staff/stats`.
- `components/staff/StaffClient.tsx` — loads staff via `/api/staff` (filtered list + counts from real data).
- `components/attendance/AttendanceClient.tsx` — loads `/api/attendance` (records, class registers, stats) and `/api/students` for the register grid.
- `components/finance/FinanceClient.tsx` — loads `/api/finance` (transactions + collection stats).
- `components/academics/AcademicsClient.tsx` — loads `/api/academics` (learning areas + assessments).
- `components/admissions/AdmissionsClient.tsx` — loads `/api/admissions`.
- `components/communication/CommunicationClient.tsx` — loads `/api/communication`.
- `app/login/page.tsx` — uses `LoginForm` with the real auth API.
- `components/auth/RegisterForm.tsx` — posts to `/api/auth/register`.

### 5b. Seed data for new modules
- Demo attendance for 3 students, 2 learning areas, 1 assessment, 2 announcements, 2 admission applications, 2 classes, 2 departments, and 2 payment transactions. Ensures the dashboard, attendance, finance, academics, admissions and communication screens render real seeded rows.

### 5. FET engine
- `backend/lib/fet-bridge.ts` — `generateTimetable` now runs a real greedy scheduler (teacher qualification, room/student availability, 45-minute periods, single day) and returns `SOLVED`/`UNSOLVABLE` with per-activity details.
- `backend/db/timetable.ts` — loads real Postgres FET data and calls the bridge, then persists `fet_timetables`.

## Demo credentials (after seeding)

- Email: `principal@stmarys.demo`
- Password: `password`

Seed: `cd backend && npm run db:seed`

## Environment

```
DATABASE_URL=...-pooler...?sslmode=require
DATABASE_URL_UNPOOLED=...neon.tech...?sslmode=require
SESSION_SECRET=<random 32+ chars>
```

## Verification

- `apps/web`: `npm run typecheck` and `npm run build` pass.
- `backend/db/migrations/003_school_modules.sql` and `backend/db/seed.ts` pass TypeScript.
- API smoke: `GET /api/students`, `/api/attendance`, `/api/finance`, `/api/academics`, `/api/admissions`, `/api/communication` return structured JSON (500 only when Neon is unreachable from the runtime; 400 for invalid input).
- `apps/web` build lists the new routes (`/api/attendance`, `/api/finance`, `/api/academics`, `/api/admissions`, `/api/communication`).