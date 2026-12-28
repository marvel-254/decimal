# DECIMAL_TARGET_ARCHITECTURE.md

> **Update (2026-12-28):** The database/backend has been migrated from Convex to **Neon Postgres**. See `docs/DECIMAL_NEON_MIGRATION.md` for the current architecture, schema, and setup. Convex references below are historical.


## Modular Monolith Architecture Design

**Architecture Pattern**: Modular Monolith
**Target Platform**: Next.js 14 (App Router) + Convex Backend
**Deployment**: Netlify or Vercel front-end + Convex backend

---

## 1. High-Level Design Principles

### 1.1 Separation of Concerns
- **Domain Modules**: Each of the 10 core modules operates as an independent module
- **Shared Kernel**: Common infrastructure (auth, RBAC, logging, error handling)
- **Database Tenancy**: Each organization has isolated data via organizationId

### 1.2 Module Boundaries

| Module | Primary Responsibility | Key Dependencies |
|--------|----------------------|------------------|
| **Student Info** | Learner profiles, NEMIS compliance | Auth, organizations |
| **CBE Curriculum** | KICD strands, senior school pathways | Curriculum service |
| **Assessment** | Rubric grading, portfolios | Students, subjects, users |
| **Timetabling** | FET-based constraint scheduling | FET engine, convex schema, teachers, rooms |
| **Attendance** | Lesson registers, biometric integration | Students, staff, gates |
| **Finance** | M-Pesa fees, termly structures | Users, organizations, payroll |
| **HR & Payroll** | TSC records, TPAD, statutory deductions | Staff, users, organizations |
| **Communication** | Parent portal, SMS/WhatsApp | Users, students, parents |
| **Operations** | Boarding, transport, inventory (add-ons) | Resources, staff, students |
| **Administration** | RBAC, offline sync, data protection | All modules, system config |

### 1.3 Data Tenancy Model
- **Organization-isolated**: All data scoped by `organizationId`
- **Multi-tenant friendly**: Row-level security (RLS) on all tables
- **Tenancy flow**: 
  1. User authenticates → gets organization context
  2. All queries include `organizationId` filter
  3. Cross-org data access blocked at database level

### 1.4 Integration Pattern
```
[Next.js App Router] ↔ [Convex API] ↔ [FET Engine (CLI/Binary)]
                                   ↔ [External APIs: M-Pesa, KNEC, NEMIS]
```

---

## 2. Domain Boundaries & Bounded Contexts

### 2.1 Student Domain
**Context**: Learner enrollment and NEMIS compliance
**Entities**: 
- LearnerProfile (admissionNumber, UPI, LAN, guardian links)
- EnrollmentHistory (admissions, transfers, promotions)
- MedicalNeeds, SpecialNeeds accommodations
**Value Strands**: 
- Continuous mastery tracking (vs. exam averages)
- Birth certificate numbers, county/sub-county data

### 2.2 Curriculum Domain
**Context**: CBE pathway and strand mapping
**Entities**: 
- LearningArea (KICD-defined subjects)
- Strand (sub-strands within learning areas)
- SeniorSchoolPathway (STEM, Arts, Social Sciences)
- CoreCompetency (Critical Thinking, Digital Literacy, etc.)
**Value Strands**: 
- 2-6-3-3-3 structure navigation
- Dual-curriculum support (8-4-4 + CBE coexistence)

### 2.3 Timetabling Domain
**Context**: Constraint-based schedule generation
**Entities** (from FET integration):
- FetActivity, FetTeacher, FetRoom, FetSubject
- FetConstraint (99+ types with weight percentages)
- FetTimetable (generation results)
**Value Strands**: 
- Senior School pathway lesson prevention
- Shared lab/workshop double-booking prevention
- Constraint satisfaction optimization

### 2.4 Assessment Domain
**Context**: Rubric-based mastery tracking
**Entities**: 
- PerformanceLevel (EE, ME, AE, BE)
- RubricTemplate (KICD-aligned)
- DigitalPortfolio (photos, videos, files as evidence)
- CBEReportCard (strand mastery, competency progress)
**Value Strands**: 
- Weighted term results (SBA/CBA + projects + practicals)
- Evidence-based grading (vs. ranking)

---

## 3. Database Design Approach

### 3.1 Convex Schema Extension (Completed)
**Tables added during this session**:

```typescript
// FET Integration Tables (6 new)
fet_activities: defineTable({...})       // Maps FET Activity class
fet_teachers: defineTable({...})          // Maps FET Teacher class  
fet_students_sets: defineTable({...})     // Maps FET StudentsSet
fet_rooms: defineTable({...})             // Maps FET Room class
fet_subjects: defineTable({...})          // Maps FET Subject class
fet_constraints: defineTable({...})       // Stores constraint definitions
fet_timetables: defineTable({...})        // Stores generation results

// Existing tables (enhanced)
users, organizations, memberships, staff, students
```

**Weight System**: `fetConstraintWeight` union type
- Values: 0, 1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100
- Represents constraint priority percentages (0.0% - 100.0%)

### 3.2 Entity Relationship Diagram (Conceptual)

```
organization (1) --- (N) users
organization (1) --- (N) memberships
organization (1) --- (N) staff
organization (1) --- (N) students
organization (1) --- (N) fet_activities
organization (1) --- (N) fet_teachers
organization (1) --- (N) fet_students_sets
organization (1) --- (N) fet_rooms
organization (1) --- (N) fet_subjects
organization (1) --- (N) fet_constraints
organization (1) --- (N) fet_timetables

staff (1) --- (N) fet_teachers  --(same data, different view)
students (1) --- (N) fet_students_sets --(same data, different view)
teachers n--m activities n--m subjects
rooms n--m activities
```

### 3.3 Migration Strategy
- **Phase 1**: Add new FET tables alongside existing schema
- **Phase 2**: Migrate data from legacy formats (.fet XML) to convex tables
- **Phase 3**: Deprecate old formats once migration complete
- **Rollback**: All new tables optional; existing schema remains functional

---

## 4. API Architecture

### 4.1 Convex Actions & Mutations

**Key Actions (read-only)**:
- `fet.generateTimetable(activityIds, teacherIds, roomIds, constraints)`
- `fet.validateConstraints(activities, constraints)`
- `fet.importFetXml(xmlString)`
- `fet.exportFetXml(timetableId)`

**Key Mutations (write)**:
- `fet.saveTimetableResult(timetableData)`
- `fet.updateConstraintWeight(constraintType, weightPercentage)`
- `organization.updateSettings(settings)`

**Query Patterns**:
- `getOrganizationTimetable(orgId, timetableId)`
- `listActivitiesByOrganization(orgId, filters)`
- `getTeacherSchedule(orgId, teacherId, dateRange)`
- `listRoomsByCapacity(orgId, minCapacity)`

### 4.2 Next.js Route Groups

```
/(app)/              # Public pages (login, onboarding)
/(auth)/            # Authentication flows
/((dashboard))/#    # Dashboard route group (private)
/super-admin/       # Director-level access
/principal/         # Principal-level access  
/teacher/           # Teacher-level access
/parent/            # Parent-level access
/finance/           # Finance module
/timetable/         # Timetable generation interface
```

### 4.3 External Integration Endpoints

| Integration | Purpose | Method | Authentication |
|-------------|---------|--------|----------------|
| M-Pesa Daraja | Fee STK Push, C2B reconciliation | POST webhook | OAuth 2.0 tokens |
| KNEC NEMIS | Learner assessment numbers, capitation | GET REST API | API keys |
| FET Engine | Timetable generation | POST CLI/binary | Internal |
| Google OAuth | User authentication | GET redirect | Google Identity |

---

## 5. Tenancy & RBAC Design

### 5.1 Role-Based Access Control

| Role | Permissions | Module Access |
|------|-------------|---------------|
| super_admin | All permissions | All modules |
| principal | Manage staff, view analytics | All except HR finance details |
| teacher | View classes, submit attendance, grades | Student info, attendance, some timetabling |
| finance | View fees, process M-Pesa | Finance module only |
| admissions_officer | Manage enrollments, UPI/LAN | Student info |
| secretary | Administrative support | All modules (limited) |
| parent | View child progress, fees, assignments | Communication, finance (view only) |
| student | View own schedule, grades | Timetable (own), assessment (own) |
| timetable_manager | Generate, view timetables | Timetabling module only |

### 5.2 Organization Tenancy Enforcement
- **Middleware**: All API routes verify `organizationId` from auth context
- **Database**: RLS policies on all 28+ tables filter by `organizationId`
- **UI**: Navigation hidden for inaccessible roles/organizations

### 5.3 Offline-First Strategy
- **Local caching**: TanStack Query or React Query for web
- **Local storage**: Critical data (user prefs, offline work queue)
- **Sync mechanism**: Convex real-time subscriptions + background sync
- **Conflict resolution**: Last-write-wins for non-critical data, manual review for conflicts

---

## 6. Development Workflow

### 6.1 Branch Strategy
```
main (production)
    ├── feature/fet-integration     # FET bridge + convex tables ✅
    ├── feature/timetable-ui        # Timetable generation UI (pending)
    ├── feature/attendance          # Attendance module (pending)
    ├── feature/finance-mpesa       # M-Pesa integration (pending)
    └── bugfix/                      # Hotfixes
```

### 6.2 Pull Request Template
- **What**: Description of changes
- **Why**: Business value or problem solved
- **How**: Technical implementation summary
- **FET-related**: Constraint mapping, bridge changes, XML import/export
- **Testing**: Manual test scenarios, edge cases

### 6.3 Code Standards
- **TypeScript**: Strict mode, all new code
- **Convex**: Type-safe queries/mutations
- **Next.js**: App Router, server components where possible
- **Tailwind CSS**: Design system utility-first
- **Commit messages**: Conventional commits format

---

## 7. Deployment Architecture

### 7.1 Production Stack
```
Frontend:        Next.js 14 (App Router) → Netlify/Vercel
Backend:         Convex (managed, real-time database)
Timetabling:     FET engine binary (GNU/Linux 64-bit executable)
API Gateway:     Convex built-in routes + custom middleware
Authentication:  Google OAuth + Convex auth helpers
Payments:        M-Pesa Daraja → SafariCom (Kenya)
Monitoring:      Convex dashboards + custom metrics
```

### 7.2 Environment Variables
```
NEXT_PUBLIC_CONVEX_URL=https://<project>.convex.dev
CONVEX_DEPLOY_KEY=sk_...
GOOGLE_OAUTH_CLIENT_ID=...
GOOGLE_OAUTH_CLIENT_SECRET=...
MPESA_CONSUMER_KEY=...
MPESA_CONSUMER_SECRET=...
FETCH_BINARY_PATH=/opt/fet/FET-7.14.1-bin.tar.xz
```

### 7.3 Scaling Considerations
- **Convex**: Automatic scaling, real-time subscriptions
- **Next.js**: Edge functions for static/caching, ISR for dynamic pages
- **FET Engine**: Single-process, CPU-bound; consider worker threads for concurrent generation
- **M-Pesa**: Rate-limited; implement queue with retry logic

---

## 8. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| FET engine compilation issues | Medium | High | Pre-compiled binaries; Docker containerized build |
| Constraint weight miscalibration | Medium | Medium | CBE context adjustments; default weight table |
| Cross-org data leakage | Low | Critical | RLS enforcement; middleware validation |
| M-Pesa API changes | Low | High | Adapter pattern; versioned integration |
| Offline sync conflicts | Medium | Medium | Optimistic UI + manual review for critical data |
| Senior school pathway edge cases | Medium | Medium | Comprehensive test suite with example data |

---

## 9. Success Metrics

**Technical Targets**:
- ✅ FET timetable generation under 5 minutes for typical schools
- ✅ 95%+ constraint satisfaction rate on typical inputs
- ✅ 100% of RLS policies enforced across all tables
- ✅ API response times < 200ms for 95% of queries

**Business Targets**:
- ✅ Reduce timetable generation from hours → minutes (FET benefit)
- ✅ Enable dual-curriculum (8-4-4 + CBE) in same database
- ✅ Parent portal live with real-time competency reports
- ✅ M-Pesa integration with < 2% failed transactions

**Quality Targets**:
- ✅ TypeScript type coverage > 90%
- ✅ 80%+ test coverage on critical flows (timetabling, auth, finance)
- ✅ Zero critical security vulnerabilities (post-audit)
- ✅ WCAG 2.1 AA compliance for UI

---

## 10. References & Related Documents

- `DECIMAL_CURRENT_STATE_AUDIT.md` - Current state inventory
- `codebase_audit.md` - Gap analysis
- `backend/convex/schema.ts` - Database schema (extended session work)
- `apps/web/src/lib/fet-bridge.ts` - FET integration bridge (session work)
- `plan.txt` - 10-module CBE plan
- `DECIMAL_SECURITY_REPORT.md` - Security assessment
- `HANDOFF.md` - Project hand-off status
- FET Documentation: https://lalescu.ro/liviu/fet/
- FET-7.14.1 Release Notes: news.html on FET server

---
**Document Version**: 1.0
**Created**: 2026-12-27
**Architecture Pattern**: Modular Monolith with Convex backend
**Next**: DECIMAL_DATABASE_DESIGN.md