# Plan Document

## Overview
This document outlines the implementation roadmap and project plan for the Decimal project.

## Project Phases

### Phase 1: Foundation (Mostly complete)
- Project scaffolding and setup ✅
- Database schema design (Neon Postgres) ✅ (see `database.md`)
- Core authentication (email/password with cookie sessions) ✅ (Google OAuth is NOT implemented — see `auth and security.md`)
- Basic CRUD operations ✅
- Security hardening — partial (see `auth and security.md`: no security headers, sessions unsigned, no RLS)
- Electron/legacy planning

### Phase 2: Core CBE Modules (Partial - schema and read endpoints exist, business logic largely TODO)
- Student information module ✅ (partially)
- CBE assessment and portfolio engine
- Curriculum and pathway setup
- Timetabling and lesson planning integration
- Attendance and campus security

### Phase 3: Auxiliary Services (Planned)
- Finance and M-Pesa integration
- Human resource and payroll management
- Parent and stakeholder communication
- Operations and auxiliary services

### Phase 4: Enhancements & Mobile (Future)
- React Native mobile application
- Advanced analytics and dashboards
- Parent mobile app
- SMS integration (Twilio)
- Offline-first capabilities expansion

## Module Priority Order

### High Priority (Must Have)
1. Student Information & NEMIS Compliance
2. CBE Assessment & Portfolio Engine
3. Authentication & Security
4. Core Database & API Structure

### Medium Priority (Should Have)
5. CBE Curriculum & Pathway Setup
6. Attendance & Campus Security
7. Finance & M-Pesa Fee Management

### Lower Priority (Nice to Have)
8. Human Resource & Statutory Payroll
9. Parent & Stakeholder Communication
10. Operations & Auxiliary Services

## Key Milestones

### Milestone 1: MVP Core (Target: Q1 2027)
- Student profiles and NEMIS compliance
- Authentication and RBAC
- Basic assessment recording
- Database schema stability

### Milestone 2: CBE Core Features (Target: Q2 2027)
- Rubric-based grading engine
- Digital portfolios
- Curriculum pathway tracking
- Constraint-based timetabling

### Milestone 3: Integration Complete (Target: Q3 2027)
- M-Pesa payment integration
- HR and payroll module
- Parent communication portal
- Full system testing

### Milestone 4: Mobile & Enhancements (Target: Q4 2027)
- React Native mobile app
- Advanced analytics
- SMS notifications
- Offline capabilities

## Dependencies

### Internal Dependencies
- Database schema must be finalized before API development
- Authentication system must be operational for all modules
- Core assessment engine requires curriculum setup
- Timetabling integration depends on FET engine bridge

### External Dependencies
- M-Pesa API sandbox access required for finance module
- FET timetabling engine (AGPLv3) integration
- NEMLS compliance verification
- Kenya Data Protection Act compliance

## Resource Allocation

### Team Structure
- **Lead Developer** - Architecture, DB design, core APIs
- **Backend Developers** - Module development, integrations
- **Frontend Developers** - UI/UX, responsive design
- **QA Engineer** - Testing, quality assurance
- **DevOps** - Deployment, infrastructure, monitoring

### Time Estimates
- Module 1 (Student Info): 4 weeks
- Module 2 (Assessment): 6 weeks
- Module 3 (Curriculum): 5 weeks
- Module 4 (Timetabling): 8 weeks (FET integration)
- Module 5 (Attendance): 3 weeks
- Module 6 (Finance): 5 weeks (M-Pesa integration)
- Module 7 (HR): 4 weeks
- Module 8 (Parent Comm): 3 weeks
- Module 9-10 (Ops): 3 weeks
- Phase 4 (Mobile): 6 weeks

## Success Criteria

### Technical Metrics
- 95%+ test coverage for core modules
- API response time < 200ms
- 99.9% uptime SLA
- Data integrity - no lost records

### Business Metrics
- NEMIS compliance reporting accurate
- Fee collection tracking accurate
- Attendance tracking in real-time
- Parent satisfaction > 80%

### Quality Gates
- Code review completed for all PRs
- Security audit passed
- Performance benchmark met
- Documentation up to date

---

# Expansion Plan: Teachers, Non-Staff, Welfare, Alerts, Surveillance & Exams

> This section captures a follow-on expansion discussed with the product owner. It builds on the
> existing monorepo (Next.js `apps/web`, Expo `apps/mobile`, Neon Postgres `backend`) and the
> migrations `001`–`011`.

## Decisions locked in

1. **One school**, and a teacher can belong to **several departments** → many-to-many via a new
   `staff_assignments` table with a "primary" assignment per staff member.
2. **Headteachers/principal get a whole-school overview** (they manage everything), while department
   heads get their own department view. Separation is via data **scope**, not separate systems; all
   share the same organization.
3. **AI: rule-based calculations now**, with a **pluggable AI adapter** so an LLM/provider can be
   swapped in later.
4. **Teacher attendance**: self check-in **and** office/duty clearance. Also **student attendance,
   student checkouts, and a student-welfare portal** explaining *why* a student is absent and
   *when* they are expected back.
5. **Printable receipts / leave-out (exit) cards** generated in-system and printable from the
   teacher/office view.
6. **Non-staff** (support staff, cleaners, security, contractors, guests): salary management,
   attendance, leave, and printable documents — plus a **school-wide alert system** for incidents
   such as fire/emergencies reaching all departments.
7. **Optional CCTV/network integration**: surveillance and network management hooks (pluggable, not
   mandatory).
8. **Exams**: reduce paperwork — secure exam creation/registration/invigilation/results, identify
   weak points at class / student / department level, and communicate with parents.

## Current state (what exists today)

- **Monorepo**: `apps/web` (Next.js 15 App Router + API routes), `apps/mobile` (Expo), `backend`
  (Neon migrations + shared libs, e.g. `db/payroll.ts`).
- **Auth**: email/password → HMAC-signed cookie session (`apps/web/src/lib/session.ts`). Login loads
  a single `memberships.role`; roles are an enum
  (`super_admin, principal, teacher, finance, admissions_officer, secretary, parent, timetable_manager`).
  There is **no department/role dimension, no staff mapping, and no permission scoping** beyond that
  one role.
- **Data gaps for this ask**: `staff` has `role` but **no department, class, or teacher-of-record
  link**; `classes` and `departments` exist but aren't linked to staff; `attendance_records` is
  **student-only** (no staff attendance); there is **no teacher dashboard route or assignment
  table**; `/teacher` is a static demo page (`components/teacher/TeacherClient.tsx` with fake data).
- **Useful existing pieces**: `staff_subjects`, `classes.head_teacher_id`, `departments`,
  `schemes_of_work.teacher_id`, `tpad_appraisals`, `security_incidents`, `visitors`, `analytics_alerts`,
  `analytics_snapshots`, `ai_logs`, `announcements.audience`, and a printable-HTML export in
  `components/timetable/TimetableWorkspace.tsx`.
- **Gaps**: no print helper, no alert dispatch, no CCTV/network tables, no exam registry/invigilation
  tables, and no non-staff entity.

## 1. Identity, roles & scope (foundation — do this first)

**Data** (new idempotent migration `012`):
- `staff_departments` (staff_id, department_id, is_primary) — replaces the assumption of one department.
- `staff_assignments` (staff_id, class_id?, subject?, assignment_type:
  `class_teacher | subject_teacher | teacher_on_duty | head_teacher | department_head`, term/year,
  is_primary).
- `permissions` / `role_permissions` (role → scoped actions), or a `staff_scope` jsonb per membership.
  Keep `memberships.role` as the coarse gate; add fine permissions.
- Non-staff: add `staff.staff_type` (`TEACHER | SUPPORT | CONTRACTOR | GUEST`) or a separate
  `non_staff` table so salary/attendance/leave share one model.

**Behavior**:
- Teacher portal resolves content from their `staff_assignments`/departments (class teacher vs maths
  dept vs on-duty), not a single role.
- Headteacher/principal: cross-department read/aggregate; department head: own department; teachers:
  own classes/subjects only.
- Extend the session payload (`lib/session.ts`) with `staffId, departmentIds[], classIds[],
  permissions[]`, and add `requirePermission(req, "attendance:mark")` helpers in a new
  `apps/web/src/lib/rbac.ts`. Every API route enforces scope.

**Deliverables**: migration, `lib/rbac.ts`, login/session update, scoped query helper, demo seed for
one org.

## 2. Teacher portal (integrated, role-aware)

- One `/teacher` shell; nav driven by `staff_assignments` (currently
  `components/layout/AppShell.tsx` has a hardcoded `teacherPortal`).
- Dashboard cards: today's timetable, lessons to mark, attendance to submit, duty roster, pending
  TPAD (`tpad_appraisals` exists).
- Scoped endpoints: `/api/teacher/timetable`, `/api/teacher/attendance`, `/api/teacher/classes`.
- Replace fake data in `TeacherClient.tsx` with real service calls.

## 3. Attendance (staff + students) & welfare

- `staff_attendance` (self check-in, office/duty clearance, shift, location/device, note).
- Extend student attendance with **checkout/leave-out** state: `student_checkouts` (student, class,
  date, reason code, expected_return, approved_by, receipt/leave-card id). Teachers see *why* a
  student is absent and *when back*.
- Reuse `analytics_snapshots`/`analytics_alerts` for rollups (attendance rate → alerts).
- Printable **receipts** and **leave-out/exit cards** (HTML/print stylesheet; reuse the
  printable-HTML pattern from `TimetableWorkspace.tsx`).

## 4. Non-staff (support staff & contractors)

- `non_staff` table (or `staff` + `staff_type`), with employment category, contract, and payroll
  fields.
- **Salary management** (basic + statutory: reuse the Kenyan PAYE/NSSF/SHIH/housing-levy logic in
  `backend/db/payroll.ts` / `payrollService.ts`), attendance, leave, and printable
  payslips/leave letters.
- Same permission scoping as staff.

## 5. School-wide alert/incident system

- `alerts` / `incident_reports` (type: fire, emergency, lockdown, maintenance, announcement;
  severity; audience = `ALL` or department; channels: in-app, SMS via Twilio `lib/twilio.ts`, push).
- Delivery to all departments; acknowledgement tracking; teacher/duty roster notified first.
  Reuse `announcements` for broadcast, but add real dispatch + status.
- Emergency flow: one action → alert all → log → acknowledgements → incident record
  (`security_incidents` exists).

## 6. CCTV & network management (optional/pluggable)

- `devices` / `cameras` / `network_devices` tables plus integration adapters (ONVIF for cameras,
  SNMP/APIs for network) behind an `integrations` module.
- Health/status dashboard, event logs (motion/denied access), correlation with attendance/incidents.
  Keep **optional**: if no credentials, the UI shows "not connected".
- Do not hardcode vendors; adapter pattern.

## 7. Exams (paperwork reduction & weak-point insight)

- `exam_sessions`, `exam_registrations` (students), `exam_papers`/`questions` (optional item bank),
  `invigilation_assignments` (teacher↔exam↔room), `exam_results` (reuse/extend
  `cbe_term_results`/`assessments`).
- Secure flow: create → register (bulk CSV/manual) → print slip/leave-out integration →
  invigilation roster → mark/enter results → publish to students/parents.
- Analytics: class, student, and department weak-point reports (rule-based now, pluggable AI later);
  parent communication via `parent_contacts`.
- Tie into `cbe_rubrics`/strand mastery where applicable.

## 8. AI / insights (rule-based now, pluggable later)

- `ai_jobs` + `ai_insights` tables (org-scoped), reuse `ai_logs`.
- Rule engine: attendance anomalies, workload balance (timetable hours vs targets), assessment gaps,
  exam weak points, leave patterns. Deterministic SQL/Node.
- Pluggable interface `InsightProvider` with a `RuleBasedProvider` now and an `LlmProvider` stub
  later; cached, rate-limited, audit-logged.
- Surface insights on teacher, department, and headteacher dashboards + `analytics_alerts`.

## 9. System admin dashboard

- `/super-admin` (exists) extended: org/user/membership management, integration status
  (CCTV/network/SMS/payroll), AI job health, audit log, feature flags, alert broadcast targeting.
- Platform-level, separate from school data, with its own permission.

## 10. Frontend / integration

- New screens under `apps/web/src/app/(app)/`: `teacher`, `welfare`, `non-staff`, `alerts`, `exams`,
  `admin` (or extend existing `office`, `staff`, `reports`).
- Shared components: `PrintButton`/print stylesheet, `StatCard`, alert banner, check-in/out widget.
- Mobile: reuse services; role-based nav.
- Follow existing patterns: `services/*Service.ts` + `app/api/*/route.ts` + `lib/db.ts`.

## 11. Security & correctness

- Tenant scoping on every new table/query (`organization_id`), RLS/row checks where feasible,
  permission tests, rate limiting (`lib/rateLimit.ts` exists).
- Audit trail for check-ins, clearances, alerts, exam results, and salary changes.
- Print outputs: no sensitive data leakage (guard receipt/leave-card fields by role).

## Phased delivery (each phase shippable/tested)

| Phase | Scope | Key files |
|---|---|---|
| **1. Foundation** | migration `012` (dept assignments, staff_assignments, staff_attendance, student_checkouts, non_staff, alerts, ai_jobs/insights, devices), `lib/rbac.ts`, session/login update, seed | `backend/db/migrations/012_*.sql`, `apps/web/src/lib/rbac.ts`, `lib/session.ts` |
| **2. Teacher portal + attendance** | scoped teacher APIs, real data in `TeacherClient.tsx`, staff/student attendance, checkouts, print receipts/leave cards | `services/teacherService.ts` (extend), new `welfareService.ts`, components |
| **3. Non-staff + salary + leave** | non-staff module, payroll reuse, attendance/leave, printable payslips | `services/payrollService.ts` extend, new `nonStaffService.ts` |
| **4. Alerts + welfare portal** | alert dispatch (in-app/SMS), acknowledgements, student-welfare portal (absence reasons, return dates, leave cards), teacher visibility | new `alertsService.ts`, `welfare` route/components, `lib/twilio.ts` |
| **5. Exams** | exam sessions/registration/invigilation/results, weak-point reports, parent comms | `examsService.ts`, extend `cbe-assessment.ts` |
| **6. CCTV/network (optional)** | devices tables, adapters, health dashboard | `integrations/` module |
| **7. Admin dashboard + AI** | `/super-admin` extension, rule-based insights, `InsightProvider` interface, jobs/cron | `analytics.ts` extend, new `ai/` module |
| **8. Mobile + hardening** | mobile parity, tests, RLS/scope tests, audit | `apps/mobile`, tests |

## Open questions to confirm before implementation

1. **Non-staff scope**: employed support staff only, or also contractors/guests (temporary)? Assumed:
   one `non_staff` type covering both.
2. **Alert channels**: in-app + SMS (Twilio) now, push later? Assumed yes.
3. **Print**: browser print-to-PDF acceptable, or need a server-side PDF service? Assumed browser print.
4. **Exam result publication**: auto-publish vs teacher/office approval? Assumed approval gate.
