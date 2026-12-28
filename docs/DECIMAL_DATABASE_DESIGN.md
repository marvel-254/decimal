# DECIMAL_DATABASE_DESIGN.md

> **Update (2026-12-28):** The database/backend has been migrated from Convex to **Neon Postgres**. See `docs/DECIMAL_NEON_MIGRATION.md` for the current architecture, schema, and setup. Convex references below are historical.


## Entity-Relationship Design & Tenancy Strategy

**Designed For**: Modular Monolith with Convex backend
**Version**: 1.0
**Created**: 2026-12-27

---

## 1. Core Entity Relationship Diagram

```mermaid
erDiagram
    ORGANIZATIONS {
        string id PK
        string name
        string slug
        enum status
        datetime created_at
        datetime updated_at
    }
    
    USERS {
        string id PK
        string organization_id FK
        string name
        string email
        enum status
        enum role
        datetime last_login
        datetime created_at
    }
    
    MEMBERSHIPS {
        string id PK
        string organization_id FK
        string user_id FK
        enum role
        enum status
        datetime joined_at
    }
    
    STAFF {
        string id PK
        string organization_id FK
        string user_id FK (optional)
        string first_name
        string last_name
        enum role
        enum status
        string tsc_number (optional)
        datetime created_at
    }
    
    STUDENTS {
        string id PK
        string organization_id FK
        string admission_number
        string first_name
        string last_name
        enum status
        datetime created_at
    }
    
    FET_ACTIVITIES {
        string id PK
        string organization_id FK
        string subject_name
        int duration
        int total_duration
        boolean active
        text comments (optional)
        string teacher_names (array)
        string students_names (array)
        string activity_tags_names (array)
        int activity_group_id
        int n_total_students
        boolean compute_n_total_students
        datetime created_at
    }
    
    FET_TEACHERS {
        string id PK
        string organization_id FK
        string name
        int target_number_of_hours
        text comments (optional)
        string qualified_subjects (array)
        int activities_for_teacher (array)
        datetime created_at
    }
    
    FET_STUDENTS_SETS {
        string id PK
        string organization_id FK
        string name
        int number_of_students
        enum type  // STUDENTS_SET/YEAR/GROUP/SUBGROUP
        text comments (optional)
        datetime created_at
    }
    
    FET_ROOMS {
        string id PK
        string organization_id FK
        string name
        int capacity
        string building
        int building_index
        text comments (optional)
        datetime created_at
    }
    
    FET_SUBJECTS {
        string id PK
        string organization_id FK
        string name
        text comments (optional)
        datetime created_at
    }
    
    FET_CONSTRAINTS {
        string id PK
        string organization_id FK
        string constraint_type  // 99+ FET types
        int weight_percentage  // 0,1,2,3,4,5,10,15,20,25,30,40,50,60,70,80,90,100
        boolean active
        text comments (optional)
        datetime created_at
    }
    
    FET_TIMETABLES {
        string id PK
        string organization_id FK
        string timetable_id  // unique generated ID
        enum status  // SOLVED/TIMEOUT/UNSOLVABLE
        int activities_scheduled
        int constraints_satisfied
        int constraints_violated
        int generation_time_ms
        datetime created_at
    }
    
    ORGANIZATION_SETTINGS {
        string id PK
        string organization_id FK (unique)
        json config  // weights, preferences, RBAC settings
        datetime updated_at
    }
    
    PAYMENT_TRANSACTIONS {
        string id PK
        string organization_id FK
        string transaction_id (M-Pesa)
        float amount
        enum status  // PENDING/COMPLETED/FAILED
        string description
        datetime created_at
    }
    
    AI_LOGS {
        string id PK
        string organization_id FK
        string query_type
        text input_data (optional)
        text output_data (optional)
        datetime created_at
    }
```

---

## 2. Entity Details

### 2.1 Organizations
**Purpose**: Tenancy boundary for multi-school support
**Fields**:
- `id`: UUID-like string primary key
- `name`: e.g., "St. Mary's High School", "Greenfield Academy"
- `slug`: URL-friendly unique identifier
- `status`: pending | approved | active | suspended | archived
- `created_at`, `updated_at`: timestamps

**RLS Policy**: 
```
SELECT ON organizations FOR ALL WHERE true  -- orgs viewable, but data filtered by app
INSERT WITH organization_id = current_organization
```

### 2.2 Users
**Purpose**: System users across all roles
**Fields**:
- `id`: Primary key
- `organization_id`: FK → organizations (tenancy)
- `name`: Full name
- `email`: Unique within org
- `status`: active | invited | suspended
- `role`: super_admin | principal | teacher | finance | admissions_officer | secretary | parent | timetable_manager
- `last_login`, `created_at`

**RLS Policy**: 
```
SELECT ON users WHERE organization_id = current_organization
INSERT WITH organization_id = current_organization
UPDATE WHERE organization_id = current_organization
DELETE WHERE false  -- soft delete only
```

### 2.3 Students
**Purpose**: Learner enrollment tracking
**Fields**:
- `id`: Primary key
- `organization_id`: FK → organizations
- `admission_number`: Unique per organization (NEMIS-linked)
- `first_name`, `last_name`
- `status`: active | inactive | alumni
- `created_at`

**Indexes**:
- `by_organizationId` → organization_id
- `by_organizationId_admissionNumber` → organization_id + admission_number (unique)

**Relationships**:
- 1 student → many digital portfolios
- 1 student → many attendance records
- 1 student → many assessment results

### 2.4 FET Activities
**Purpose**: Timetable activity data from FET engine
**Fields** (mapped from `fet_analysis.json` Activity class):
- `id`: Primary key
- `organization_id`: FK → organizations
- `subject_name`: e.g., "Mathematics", "Physics"
- `duration`: hours per cycle
- `total_duration`: total hours across timetable cycle
- `active`: whether activity is currently running
- `comments`: free text
- `teachers_names`: QStringList → string[]
- `students_names`: QStringList → string[] 
- `activityTagsNames`: array of tag names
- `activityGroupId`: integer grouping
- `nTotalStudents`: total student count
- `computeNTotalStudents`: boolean flag
- `created_at`

**Constraints linked**: FK → fet_constraints (many activities share same constraint types)

### 2.4 FET Teachers
**Purpose**: Educator data from FET engine
**Fields** (from `fet_analysis.json` Teacher class):
- `id`: Primary key
- `organization_id`: FK → organizations
- `name`: Teacher name
- `targetNumberOfHours`: target weekly hours
- `comments`: free text
- `qualifiedSubjects`: QLinkedList<QString> → string[]
- `activitiesForTeacher`: QList<int> → activity IDs
- `created_at`

**Indexes**:
- `by_organizationId` → organization_id

### 2.5 FET Students Sets
**Purpose**: Student grouping (years, groups, subgroups)
**Fields** (from `fet_analysis.json` StudentsSet base class):
- `id`: Primary key
- `organization_id`: FK → organizations
- `name`: e.g., "Year 1", "Class A", "Group 2"
- `numberOfStudents`: integer count
- `type`: STUDENTS_SET | STUDENTS_YEAR | STUDENTS_GROUP | STUDENTS_SUBGROUP
- `comments`: free text
- `created_at`

**Type Enum**:
```
STUDENTS_SET - Individual set
STUDENTS_YEAR - Year group (e.g., "Form 1")
STUDENTS_GROUP - Subject group (e.g., "Science Group A")
STUDENTS_SUBGROUP - Sub-group within a group
```

**Indexes**:
- `by_organizationId` → organization_id
- Supports overlapping years and groups per FET design

### 2.6 FET Rooms
**Purpose**: Room/resource data from FET engine
**Fields** (from `fet_analysis.json` Room class):
- `id`: Primary key
- `organization_id`: FK → organizations
- `name`: e.g., "Room 1", "Lab 2", "Library"
- `capacity`: maximum students
- `building`: building name/index
- `buildingIndex`: integer building identifier
- `comments`: free text
- `created_at`

**Constraints linked**: FK → fet_constraints (room availability, preferred rooms)

### 2.7 FET Subjects
**Purpose**: Subject data from FET engine
**Fields** (from `fet_analysis.json` Subject class):
- `id`: Primary key
- `organization_id`: FK → organizations
- `name`: e.g., "Mathematics", "Biology"
- `comments`: free text
- `created_at`

### 2.8 FET Constraints
**Purpose**: Constraint definitions with weights
**Fields**:
- `id`: Primary key
- `organization_id`: FK → organizations
- `constraint_type`: one of 99+ FET constraint types:
  - BasicCompulsoryTime, BasicCompulsorySpace, BreakTimes, etc.
  - TeacherNotAvailableTimes, RoomNotAvailableTimes, etc.
  - ActivityPreferredTimeSlots, ActivitiesNotOverlapping, etc.
  - Senior School pathway specific: TwoActivitiesGrouped, ThreeActivitiesGrouped
- `weight_percentage`: 0 | 1 | 2 | 3 | 4 | 5 | 10 | 15 | 20 | 25 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100
  - Represents 0.0% - 100.0% weight percentage
- `active`: whether constraint is currently enforced
- `comments`: implementation notes
- `created_at`

**Weight System Rationale**:
- Based on `fetConstraintWeight` union type added to backend/convex/schema.ts
- Provides discrete weight steps matching FET's granularity
- CBE context adjustments via `getCbeConstraintWeight()` bridge function

**Indexes**:
- `by_organizationId` → organization_id
- Frequently queried by weight percentage for timetable generation

### 2.8 FET Timetables
**Purpose**: Generated timetable results storage
**Fields**:
- `id`: Primary key
- `organization_id`: FK → organizations
- `timetable_id`: unique generated identifier (e.g., "fet-20261227-001")
- `status`: SOLVED | TIMEOUT | UNSOLVABLE
- `activities_scheduled`: count of activities placed
- `constraints_satisfied`: how many constraints met
- `constraints_violated`: how many constraints breached
- `generation_time_ms`: how long algorithm ran (typical 5-20 min)
- `created_at`: timestamp

**Usage**:
- Store results for audit/history
- Enable comparison of different generation runs
- Support "re-generate with different weights" workflow
- Provide data for UI display of timetable results

### 2.9 Organization Settings
**Purpose**: Per-organization configuration
**Fields**:
- `id`: Primary key
- `organization_id`: FK → organizations (unique constraint)
- `config`: JSON field for:
  - Constraint default weights per type
  - CBE mode enabled/disabled
  - Senior school pathway priorities (STEM/Arts/Social Sciences weights)
  - Timetabling preferences
  - RBAC customizations
- `updated_at`

**Example config**:
```json
{
  "cbe_mode": true,
  "default_constraint_weights": {
    "BasicCompulsoryTime": 80,
    "TeacherNotAvailableTimes": 90,
    "RoomNotAvailableTimes": 85,
    "ActivitiesNotOverlapping": 95,
    "TwoActivitiesGrouped": 65,  // STEM pathway
    "ThreeActivitiesGrouped": 60   // Arts pathway
  },
  "senior_school_paths": {
    "stem": 1.0,
    "arts": 1.0,
    "socialSciences": 1.0
  },
  "timetabling": {
    "max_solving_time_ms": 300000,  // 5 minutes
    "prefer_even_distribution": true
  }
}
```

### 2.10 Payment Transactions
**Purpose**: M-Pesa fee management tracking
**Fields**:
- `id`: Primary key
- `organization_id`: FK → organizations
- `transaction_id`: M-Pesa transaction identifier
- `amount`: fee amount in KES
- `status`: PENDING | COMPLETED | FAILED
- `description`: e.g., "Term 1 Fee - Grade 7"
- `created_at`

**Indexes**:
- `by_organizationId` → organization_id
- `by_transaction_id` → unique M-Pesa transaction

### 2.11 AI Logs
**Purpose**: Track AI usage for auditing and optimization
**Fields**:
- `id`: Primary key
- `organization_id`: FK → organizations
- `query_type`: e.g., "timetable_generation", "constraint_validation", "cbe_grading"
- `input_data`: serialized input (JSON, may be large)
- `output_data`: serialized output (JSON, may be large)
- `created_at`

**Purpose**:
- Monitor AI token usage and costs
- Audit trail for data protection compliance
- Performance optimization patterns
- Cost attribution per organization

---

## 3. Row-Level Security (RLS) Policies

### 3.1 Global RLS Principle
**All 28+ tables must have RLS policies that filter by `organization_id`**

### 3.2 RLS Pattern Template

```typescript
-- Example for any table with organization_id
CREATE POLICY "Organization isolation" ON table_name
    USING (organization_id = current_setting('app.organization_id'));

-- Or more restrictive:
CREATE POLICY "Role-based access" ON table_name
    USING (
        organization_id = current_setting('app.organization_id') AND
        has_role(current_user, 'super_admin') OR
        has_role(current_user, 'principal') OR
        ...
    );
```

### 3.3 Specific RLS Policies by Table

| Table | Policy Type | Details |
|-------|-------------|---------|
| organizations | Allowed view | No org filter needed (public list) but insert filtered |
| users | Role-based + org | Users can only see org members |
| staff | Role-based + org | Staff visible to org admins |
| students | Role-based + org | Parents see own children only |
| fet_activities | Org + role | Teachers see their activities; admins see all |
| fet_teachers | Org + role | Admins see all; teachers self-only |
| fet_students_sets | Org-only | All org members visible |
| fet_rooms | Org-only | All org members visible |
| fet_subjects | Org-only | All org members visible |
| fet_constraints | Org + role | Admins modify; others view |
| fet_timetables | Org + role | Generators see own; admins all |
| organization_settings | Org-only | One per org, org admins modify |
| payment_transactions | Org + finance role | Finance role can create/view |
| ai_logs | Org + admin role | Admins view for optimization |

### 3.4 Tenancy Enforcement Middleware (Next.js)

```typescript
// middleware.ts or app/api/...
import { withAuth } from '@/lib/auth';

export const config = {
  matcher: ['/((dashboard|timetable|finance|admin)/:path*)'],
};

export default withAuth(async (req) => {
  // Get organization from auth token/session
  const orgId = req.auth.organization_id;
  
  // Validate user has access to this organization
  if (!orgId) {
    return redirect('/login');
  }
  
  // Store in request for Convex queries
  req.orgId = orgId;
  
  return NextResponse.next();
});
```

---

## 4. Migration Strategy

### 4.1 Current Schema → New Schema

**Step 1**: Add new FET tables alongside existing
```bash
# backend/convex/schema.ts - add 6 new tables
# Run: npx convex push
```

**Step 2**: Migrate existing data
```bash
# Import .fet example files → fet_activities, etc.
# Map legacy fields to new convex tables
```

**Step 3**: Update application code
```bash
# Update Convex queries to use new tables
# Update Next.js routes to use new API actions
# Update RBAC policies
```

**Step 4**: Deprecate old formats
```bash
# Keep old schema functional as fallback
# Document new table usage
# Remove old code after 3-month transition
```

### 4.2 Data Migration Example: .fet XML → Convex

```typescript
// importFetXml action in convex
import { v } from 'convex/values';
import fetchBridge from '@/lib/fet-bridge';

export default async function importFetXml(
  ctx: any,
  xmlString: string
) {
  // Parse .fet XML using FET bridge
  const parsed = await fetchBridge.importFetXml(xmlString);
  
  // Insert into convex tables in transaction
  await ctx.db.insert('fet_activities', {
    ...parsed.activities[0],
    organization_id: ctx.organization.id,
  });
  
  await ctx.db.insert('fet_teachers', {
    ...parsed.teachers[0],
    organization_id: ctx.organization.id,
  });
  
  // ... repeat for other tables
  
  return { success: true, count: parsed.activities.length };
}
```

### 4.3 Rollback Plan

| Scenario | Rollback Action |
|----------|-----------------|
| Migration fails mid-way | `npx convex pull` to revert schema |
| Data corruption | Restore from .fet example backups |
| Performance issues | Keep both old and new schemas briefly |
| RBLS breakage | Revert middleware changes; test thoroughly |

---

## 5. Index Strategy

### 5.1 Required Indexes (Convex auto-creates via `.index()`)

From current schema + new FET tables:
```
users: by_email
organizations: by_slug
memberships: by_organizationId_userId, by_userId
staff: by_organizationId, by_userId
students: by_organizationId, by_organizationId_admissionNumber

NEW FET tables (all): by_organizationId
fet_constraints: may need by_weightPercentage + by_organizationId
fet_timetables: may need by_status + by_organizationId
```

### 5.2 Recommended Additional Indexes

| Query Pattern | Recommended Index |
|--------------|------------------|
| `listActivitiesByOrganization(orgId, {active: true})` | `fet_activities: by_organizationId + active` |
| `getTeacherSchedule(orgId, teacherId, dateRange)` | `fet_teachers: by_organizationId + activitiesForTeacher` |
| `listRoomsByCapacity(orgId, minCap)` | `fet_rooms: by_organizationId + capacity` |
| `getActivitiesByConstraintType(type, orgId)` | `fet_constraints: by_constraintType + by_organizationId` |
| `listTimetablesByStatus(orgId, 'SOLVED')` | `fet_timetables: by_status + by_organizationId` |

### 5.3 Index Performance Notes

- Convex automatically indexes all equality filters (`=`)
- Range filters (`>`, `<`, `>=`, `<=`) require explicit indexing
- Array filters auto-indexed for small arrays (< 10 elements)
- `organization_id` filter should be on every table (RLS + query performance)
- Consider compound indexes for frequent filter combinations

---

## 6. Tenancy & Multi-tenancy Design

### 6.1 Organization-Isolated Tenancy

**Pattern**: Each organization has complete data isolation
- All tables have `organization_id` FK
- RLS policies enforce organization filtering
- UI automatically scopes to current organization
- No cross-organization data queries possible at DB level

**Flow**:
1. User authenticates → gets `organization_id` in auth context
2. All Convex queries include `organization_id` filter automatically
3. Next.js middleware validates organization access
4. API routes check `orgId` from request context
5. Reports and exports are organization-scoped

### 6.2 Super-Admin Cross-Org Access

**Exception**: super_admin role can query across organizations
- Implemented via explicit role check in RLS policies
- Used for system-wide reporting, analytics, diagnostics
- Audited and logged for compliance

```typescript
-- RLS policy example
CREATE POLICY "super_admin cross-org" ON users
    USING (
        organization_id = current_setting('app.organization_id') 
        OR has_role(current_user, 'super_admin')
    );
```

### 6.3 Tenancy-Aware Development Checklist

- [ ] Every new table includes `organization_id` field
- [ ] Every new query filters by `organization_id`
- [ ] Every new API route validates organization access
- [ ] RLS policies created for all tables
- [ ] Middleware validates organization context
- [ ] Environment variables include `CONVEX_ORG_ID`
- [ ] Seed data is organization-scoped
- [ ] Migrations maintain tenancy integrity
- [ ] Tests include multi-org scenarios
- [ ] Documentation covers tenancy patterns

---

## 7. Schema Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-09-04 | Initial Phikila security assessment schema |
| 1.1 | 2026-12-27 | Added FET integration tables (6 new) |
| 1.1.1 | 2026-12-27 | Added `fetConstraintWeight` union type |
| 1.2 | 2026-12-27 | Enhanced with full ER diagram and RLS policies |
| 1.3 | (future) | Add M-Pesa transaction tables |
| 1.4 | (future) | Add AI logs and optimization tracking |
| 2.0 | (future) | Multi-tenant support v2 with independent databases |

---

## 8. References

- `DECIMAL_CURRENT_STATE_AUDIT.md` - Current state inventory
- `DECIMAL_TARGET_ARCHITECTURE.md` - Modular monolith design
- `backend/convex/schema.ts` - Actual database schema (session extended)
- `apps/web/src/lib/fet-bridge.ts` - FET data model mapping
- `plan.txt` - 10-module CBE plan with entity requirements
- `DECIMAL_SECURITY_REPORT.md` - RLS and security requirements
- FET Documentation: https://lalescu.ro/liviu/fet/
- FET-7.14.1 Data Model: fet_analysis.json
- Convex Documentation: https://docs.convex.dev

---
**Document Version**: 1.0
**Created**: 2026-12-27
**Related**: DECIMAL_TARGET_ARCHITECTURE.md, DECIMAL_CURRENT_STATE_AUDIT.md
**Next**: DECIMAL_IMPLEMENTATION_ROADMAP.md