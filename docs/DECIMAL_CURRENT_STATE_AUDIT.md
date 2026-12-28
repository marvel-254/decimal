# DECIMAL_CURRENT_STATE_AUDIT.md

> **Update (2026-12-28):** The database/backend has been migrated from Convex to **Neon Postgres**. See `docs/DECIMAL_NEON_MIGRATION.md` for the current architecture, schema, and setup. Convex references below are historical.


## Project Overview
**Decimal** - A Kenyan Competency-Based Education (CBE) school management system designed to replace legacy 8-4-4 systems with modern CBE tracking of continuous strand-based mastery, learner portfolios, and senior school career pathways.

**Current Date**: 2026-12-27
**Project Status**: Foundation Laid - Phase 1 Complete

---

## 1. Codebase Inventory

### Root Directory Structure
```
/home/marvel/Decimal/                          # Project root
├── .agents/                                    # Agent skills configuration
├── .claude/                                    # Claude code configuration
├── apps/                                       # Applications (web + mobile)
│   ├── web/                                    # Next.js web application
│   └── mobile/                                 # React Native mobile application
├── backend/                                    # Convex backend source of truth
│   ├── convex/                                 # Convex schema + functions
│   └── convex.json                             # Convex project configuration
├── docs/                                       # Project documentation
├── assets/                                     # Logos and static assets
├── fet/                                        # FET timetabling engine (1.8MB+ source+translations)
├── .eas/                                       # Expo Application Services
├── .git/                                       # Git version control
├── package.json                                # Dependencies (58 bytes)
└── skills-lock.json                            # Agent skills lockfile
```

### Key Subdirectories

#### `/home/marvel/Decimal/backend/convex/` - Backend Schema
- **schema.ts** - Defines users, organizations, memberships, staff, students, plus FET timetabling tables
- **convex.json** - Convex project configuration
- Single source of truth shared by web and mobile apps

#### `/home/marvel/Decimal/apps/web/` - Web Application
- **Framework**: Next.js project setup
- **Status**: Skeleton only - package.json, convex.json, minimal source
- **Missing**: Pages, components, API routes, lib utilities
- **Created during this session**:
  - `/apps/web/src/lib/fet-bridge.ts` - FET integration bridge module (455 lines)
  - Planning to create `/apps/web/docs/` folder

#### `/home/marvel/Decimal/fet/` - FET Timetabling Engine
- **Full C++ source engine** under GNU AGPLv3
- **Version**: FET-7.14.1 (released 22 December 2026)
- **Size**: ~1.8MB including translations, source code, examples
- **Data Model** (fet_analysis.json): 100+ constraint types, 10 data model classes
- **Key Files**:
  - src/engine/ - C++ source files (activity, teacher, subject, room, building, etc.)
  - examples/ - Example .fet files (Argentina, Morocco)
  - translations/ - 35+ language translations
  - doc/ - Documentation directory

#### `/home/marvel/Decimal/apps/mobile/` - Mobile/React Native
- **Framework**: Expo + React Native
- **Structure**: app/, components/, src/lib/, src/hooks/
- **Status**: Deferred - "Web Only, Mobile/Android Deferred" per HANDOFF.md

#### `/home/marvel/Decimal/.agents/skills/` - Agent Skills
- **handoff/SKILL.md** - Handoff document generation skill
- **handoff/agents/openai.yaml** - OpenAI configuration
- **skills/** - Agent skill definitions

---

## 2. Feature Inventory

### Core Features (from plan.txt - 10 Modules)
1. **Student Information & NEMIS Compliance**
   - Learner profiles, statutory identifiers (UPI, LAN), lifecycle management

2. **CBE Curriculum & Pathway Setup**
   - 2-6-3-3-3 structure, learning areas/strands, senior school pathways (STEM, Arts, Social Sciences), dual-curriculum support

3. **CBE Assessment & Portfolio Engine**
   - Rubric-based grading (EE/ME/AE/BE), weighted term results, digital portfolios, CBE report cards

4. **Teaching, Lesson Planning & Timetabling**
   - Schemes of work, lesson plans, **constraint-based timetabling** (FET integration target)

5. **Attendance & Campus Security**
   - Daily registers, gate/biometric integration, SMS alerts

6. **Finance & M-Pesa Fee Management**
   - Flexible fee structures, M-Pesa Daraja integration, school accounting

7. **Human Resource & Statutory Payroll**
   - TSC records, TPAD compliance, Kenyan payroll (PAYE, NSSF, SHIF, Housing Levy)

8. **Parent & Stakeholder Communication**
   - Parent portal, bulk SMS/WhatsApp gateway, English/Kiswahili

9. **Operations & Auxiliary Services**
   - Boarding, transport, library/inventory (add-on modules)

10. **System Administration, Security & Offline Sync**
    - RBAC, offline-first sync, Kenya Data Protection Act compliance

### FET Integration Features
- Constraint-based timetabling engine integration
- 99+ constraint types from FET mapped to CBE context
- Senior School pathway scheduling (STEM, Arts, Social Sciences)
- .fet XML import/export capabilities
- Constraint weight management (0-100% percentile system)

---

## 3. Technical Stack

| Layer | Technology | Status |
|-------|-----------|--------|
| **Backend** | Convex (Firebase-like serverless) | ✅ Schema defined, FET tables added |
| **Web Frontend** | Next.js 16.x + React | 🟡 Skeleton only |
| **Mobile** | React Native + Expo | 🔵 Deferred |
| **Timetabling** | FET (C++/Qt, AGPLv3) | 🟡 Bridge module created |
| **Data Validation** | Zod/convex values | ✅ fetConstraintWeight union type |
| **Styling** | Tailwind CSS (implied) | ⚪ Not yet implemented |
| **Payments** | M-Pesa Daraja API | ⚪ Not yet integrated |
| **Authentication** | Google OAuth + Supabase RLS | ✅ Verified in security report |

---

## 4. Security Status

**Assessment**: Phikila Security Assessment Report (Sept 4-5, 2026)
- **Overall Risk**: MEDIUM-LOW
- **Findings**: 1 Critical CRLF Header Injection (verified), 10/10 security controls confirmed
- **Status**: Good practices - RLS on all 22 tables, security headers, CAPTCHA, private buckets
- **Action**: CRLF sanitization needed on query parameters

---

## 5. Integration Gaps (from codebase_audit.md)

### Critical Gaps
1. **FET Data Model Integration** - `fet_analysis.json` not connected to convex schema
2. **Timetabling Engine Integration** - 100+ FET constraints not mapped to Decimal needs
3. **Constraint Mapping** - 37+ constraint types unmapped to CBE scheduling
4. **Data Flow** - No bridge between FET engine and Decimal database

### Recently Addressed (Session Work)
- ✅ Created `fet-bridge.ts` with full FET data model mapping
- ✅ Extended convex schema with 6 FET integration tables
- ✅ Added `fetConstraintWeight` union type (0-100 percentile)
- ✅ Mapped constraint priorities for CBE context

---

## 6. File Summary

| File/Path | Size | Modified | Description |
|-----------|------|----------|-------------|
| `backend/convex/schema.ts` | 156 lines | Today | Extended with FET tables |
| `apps/web/src/lib/fet-bridge.ts` | 455 lines | Today | FET bridge module |
| `fet_analysis.json` | 99KB | - | FET data model analysis |
| `fet/` | ~1.8MB | - | Full FET engine |
| `codebase_audit.md` | 122 lines | Today | This document |
| `DECIMAL_SECURITY_REPORT.md` | 27KB | Sept 2026 | Security assessment |
| `plan.txt` | 4944 chars | - | 10-module CBE plan |
| `HANDOFF.md` | 2KB | - | First changes report |

---

## 7. Next Immediate Actions

1. **Create docs folder** with 5 planned documents
2. **Create DECIMAL_TARGET_ARCHITECTURE.md** - modular monolith design
3. **Create DECIMAL_DATABASE_DESIGN.md** - entities, relationships, tenancy
4. **Create DECIMAL_IMPLEMENTATION_ROADMAP.md** - phase backlog with dependencies
5. **Create DECIMAL_UI_UX_SYSTEM.md** - design system and screen inventory
6. **Begin Phase 2**: Constraint integration and UI development
7. **Implement FET timetable generation API** in apps/web
8. **Build constraint management UI** components

---

## 8. Agent Reference Points

**For new agents continuing work:**
- Start here: `codebase_audit.md`
- FET bridge module: `apps/web/src/lib/fet-bridge.ts`
- Convex schema: `backend/convex/schema.ts`
- 10-module plan: `plan.txt`
- Security context: `DECIMAL_SECURITY_REPORT.md`
- Handoff status: `HANDOFF.md`

**Documentation to create first:**
1. `DECIMAL_CURRENT_STATE_AUDIT.md` ✅ (in progress)
2. `DECIMAL_TARGET_ARCHITECTURE.md`
3. `DECIMAL_DATABASE_DESIGN.md`
4. `DECIMAL_IMPLEMENTATION_ROADMAP.md`
5. `DECIMAL_UI_UX_SYSTEM.md`

**Output directory**: `/home/marvel/Decimal/docs/` (created today)