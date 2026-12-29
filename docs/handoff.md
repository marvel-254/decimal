# Handoff: E2E Verification & Post-Deploy Progress Tracker

Date: 2026-12-29 · Lane: `verify-handoff` (E2E test live system → fix bugs → handoff → final deploy)

> Tracker for the live-system verification pass on the Decimal web app. See also
> `api.md`, `auth and security.md`, `database.md`, `testing.md`, `setup.md`.

## Status Summary

| Item | Status | Notes |
| --- | --- | --- |
| Build & typecheck (web + backend) | ✅ | `tsc --noEmit` passes both packages. `next build` passed earlier; a WIP lint-only failure appeared from other lanes' uncommitted changes (see below). |
| Production DB migrations | ✅ | OLD Neon project `plain-smoke-64991510` (ep-withered-darkness…, used by live build) had only `001`; `002`/`003`/`004` applied idempotently via in-repo runner; demo seed present. |
| Live deploy reachability | ✅ | Public alias `https://decimal-sooty.vercel.app` returns 200; pages render. `decimal.vercel.app` (other account) returns empty body — not ours. |
| Auth (login + session) | ✅ | `principal@stmarys.demo` / `password` → 200 "Login successful"; session cookie is HMAC-signed (see `auth and security.md`). |
| API E2E (read paths) | ✅ | `/api/auth/me`, `/api/students`, `/api/staff`, `/api/attendance`, `/api/academics`, `/api/finance`, `/api/admissions`, `/api/communication`, `/api/timetable/list?organizationId=…`, `/api/timetable/generate` (POST), `/api/dashboard/stats` all 200. |
| API E2E (write paths) | ✅ | Student create (201) + delete (200) verified. |
| App pages | ✅ | dashboard, students, staff, attendance, academics, finance, timetable, reports, settings, admissions, communication, parent, teacher — all 200. |
| Bugs found & fixed | ✅ | See "Bugs fixed this pass". |
| Final deploy after these fixes | ⬜ | Not done by this lane; coordinator is handling the move to the NEW Neon project. Note: commit `fb4839f` (backend exports map for `@decimal/backend` subpaths) was pushed by another lane and is required for the Vercel build — verify it is in the deploy.

## Bugs found & fixed this pass

All fixes are committed in `f17f365` (unpushed to origin/main).

1. **`GET /api/dashboard/stats` returned 500** (`SQLSTATE 22P02 enum_in`).
   Root cause: `fet_timetables.status` is the `timetable_status` enum
   (`SOLVED`/`TIMEOUT`/`UNSOLVABLE`), but the route filtered with
   `status = 'draft'` and `status = 'published'`, which are not enum members.
   The failing query killed `Promise.all`, so the whole endpoint returned 500.
   Fix: count total timetables only; report `draft: 0` / `published: 0`
   (the frontend reads those fields and treats 0 as "none").
2. **`PATCH /api/students/:id` returned 500.** The handler built the dynamic
   `SET` clause inside the neon tagged-template (`db\`… SET ${updates.join(", ")} …\``),
   which binds the SET fragment as a *single parameter* instead of SQL text.
   Fix: use `db.query(sqlText, values)` — the pattern already established for
   the list routes in `a7b9321`.
3. **`PATCH /api/staff/:id` returned 500.** Same tagged-template `SET` bug,
   plus an empty-`SET` crash when only `qualifiedSubjects` was supplied.
   Fix: `db.query(sqlText, values)`, skip the UPDATE when there are no scalar
   fields, and normalize the row/array result shape.
4. **`middleware.ts`: teacher role allowed a nonexistent `/student` route.**
   The page is `/teacher` only; navigating to `/student` 404'd. Removed
   `/student` from the teacher allow-list so stray access redirects to the
   dashboard instead.

### Verified non-bugs (expected behaviour)
- `GET /api/timetable` → 404 and `GET /api/timetable/generate` → 405: correct
  (route is `/api/timetable/list`, generate is POST-only).
- `POST /api/timetable/generate` → `status: "UNSOLVABLE"`, 1 constraint
  violated: the FET solver bridge is still the placeholder (see
  `features.md` / `database.md`); demo constraint data is not solvable by it.
- `decimal.vercel.app` → empty body: belongs to a different Vercel account;
  the real production aliases are `decimal-sooty.vercel.app`,
  `decimal-twistedoliver211fs-1271.vercel.app`,
  `decimal-git-main-twistedoliver211fs-1271.vercel.app`.

## Important context for the next session

- **Two Neon projects exist.** Local `.env.local` points at the NEW project
  `holy-pond-18472500` (ep-lucky-field-bga33yno…). The **live build** currently
  points at the OLD project `plain-smoke-64991510`
  (ep-withered-darkness-bg9mjkj4…). The plan: the final deploy moves the app to
  the NEW project (which already has all migrations + seed).
- Sandbox egress to direct Neon host is flaky (IPv6 ENETUNREACH / IPv4 timeouts).
  Workarounds that succeeded: `NODE_OPTIONS=--dns-result-order=ipv4first` for
  `pg`, or the HTTP `neon()` driver on the pooled `DATABASE_URL` (retry loop).
- Do **not** run migrations against both DBs blindly; only the database the
  deployed build reads (currently the OLD project) needs `002–004` applied,
  which is already done. The NEW project already has them.
- Live-app env (`vercel env pull --environment=production`) is in
  `.env.vercel` (gitignored? confirm) — used only for verification, never
  commit it.

## Deploy checklist (next session / coordinator)

- [ ] Confirm `fb4839f` (backend `exports` map for `@decimal/backend/db/migrate` etc.) is in the build — it was added by another lane after my first commit and is needed for `/api/db/setup` to resolve.
- [ ] Ensure `SETUP_SECRET`/`SETUP_ENABLED` are NOT set in production Vercel env
      (route `/api/db/setup` is fail-closed; leave `SETUP_ENABLED` unset).
- [ ] Final deploy to the **new** Neon project; verify `DATABASE_URL`/
      `DATABASE_URL_UNPOOLED` point at `holy-pond-18472500`.
- [ ] Post-deploy smoke: `/api/auth/login` (demo), `/api/dashboard/stats`,
      `/api/students`, a PATCH on a student, and page `/dashboard` — expect 200.
- [ ] Watch the transient lint failure from other lanes’ WIP files before
      shipping (unused imports in `StudentsClient.tsx`, `TeacherClient.tsx`,
      `TimetableWorkspace.tsx`, `attendanceService.ts`). It will clear once
      those lanes commit.

## Suggested skills for the next agent
- `/Development` – build/verify the web app and workflows.
- `/annualreports` not needed; this is a deploy/verification pass.
- `/agents` handoff (`.agents/skills/handoff`) for handoff doc conventions.
