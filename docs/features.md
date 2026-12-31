# Features Document

## Overview
This document outlines the core features of the Decimal project, a Kenyan Competency-Based Education (CBE) school management system.

## Core Features (10 Modules)

### 1. Student Information & NEMIS Compliance
- Learner profiles with statutory identifiers (UPI, LAN) — schema present (`students`)
- Enrolment flow: `/students/new` (create) and `/students/[id]/edit` (update + delete)
- CSV import (register) and CSV export for NEMIS reporting (list page toolbar)
- Lifecycle management (admission to graduation) via status field
- Dual-curriculum support (8-4-4 and CBE) via pathway field

### 2. CBE Curriculum & Pathway Setup
- 2-6-3-3-3 curriculum structure
- Learning areas/strands mapping
- Senior school pathways (STEM, Arts, Social Sciences)
- Dual-curriculum tracking support

### 3. CBE Assessment & Portfolio Engine
- Rubric-based grading (EE/ME/AE/BE)
- Weighted term results calculation
- Digital portfolios per learner
- CBE report card generation
- Continuous strand-based mastery tracking

### 4. Teaching, Lesson Planning & Timetabling
- Schemes of work creation
- Daily lesson plans
- Constraint-based timetabling (FET integration) — `/api/timetable/generate` uses a real deterministic solver + `.fet` XML import/export (`backend/lib/fet-xml.ts`, `backend/lib/fet-solver.ts`); a `fet` CLI (`backend/bin/fet.ts`) can solve/validate/export `.fet` files
- Senior School pathway scheduling
- Resource allocation optimization
- Generated schedules persist as JSON snapshots (`fet_timetables.schedule`, migration 004) for render/export

### 5. Attendance & Campus Security
- Daily attendance registers with date and mark-type (MORNING/LESSON/EVENING) selection, seeded from active learners and overlaid with existing records
- Per-student mark cycle (present/late/absent/excused) saved as batches via `POST /api/attendance`
- Live class register rollup, stats and absence follow-up list
- CSV export of the current register; guardian notification (client-side)
- Gate biometric integration
- SMS/WhatsApp alerts for absences
- Campus security monitoring
- Visitor management system

### 6. Finance & M-Pesa Fee Management
- Flexible fee structures (`fee_structures`, migration 005)
- M-Pesa Daraja API integration — STK push (`/api/finance/stkpush`), callback webhook (`/api/finance/callback`), simulated mode when credentials absent
- Payment tracking and reconciliation (`payment_transactions`, `payment_webhook_events`)
- School accounting reports
- Per-student invoices (`invoices`, migration 005)

### 7. Human Resource & Statutory Payroll
- TSC records management
- TPAD compliance (teacher appraisal)
- Kenyan payroll (PAYE, NSSF, SHIF, Housing Levy)
- Salary slip generation
- Statutory remittance reports

### 8. Parent & Stakeholder Communication
- Parent portal access
- Bulk SMS/WhatsApp gateway
- English/Kiswahili communication
- Attendance and performance reports
- School announcements and notifications

### 9. Operations & Auxiliary Services
- Boarding management
- Transport routing and tracking
- Library inventory system
- Asset tracking
- Maintenance requests

### 10. System Administration, Security & Offline Sync
- RBAC (Role-Based Access Control)
- Offline-first data sync
- Kenya Data Protection Act compliance
- System health monitoring
- Backup and recovery procedures

## Technical Features

### Authentication & Security
- Email/password login with `bcryptjs` hashing and a `decimal_session` cookie ✅
- JWT-based session management — not used (cookie payload is an unsigned base64url JSON blob)
- Role-based access control (RBAC) — page middleware ✅, API route authorization minimal
- Security headers — not configured (see `auth and security.md`)
- Data encryption at rest — Neon-managed; in transit via TLS
- Google OAuth 2.0 — placeholder only, not implemented

### Database & Performance
- Neon Postgres as primary database
- Real-time data synchronization
- Query optimization with indexing
- Connection pooling
- Read-replica setup for scaling

### API & Integrations
- RESTful API design
- M-Pesa Daraja API integration
- FET timetabling engine bridge
- Third-party service connections
- Webhook handlers for events

### User Experience
- Responsive design (mobile-first)
- English/Kiswahili language support
- Accessibility (WCAG 2.1 AA)
- Intuitive navigation and workflows
- Offline data capture and sync

## Upcoming Features
- Mobile application (React Native)
- Advanced analytics and dashboards
- Parent mobile app
- SMS integration (Twilio)
- Calendar and scheduling features
- Reporting exports (PDF, Excel)

## Status vs the Development Plan

The modules above reflect what the schema/UI currently cover. The following are **documented in
`plan.md` but NOT yet built** — do not treat them as present: academic calendar/terms, timetable
conflict validation + substitutions + publishing, exam lifecycle (registration/invigilation/
validated entry/publish/weak-points), fee arrears/installments/waivers/receipts, staff leave + duty
roster, multi-channel notifications with delivery status, audit log + data requests, and the system
admin dashboard. Planned DB migrations: `012` (identity/RBAC/attendance/welfare/non-staff/alerts/AI)
and `013` (calendar + exams), per `plan.md`.