# Codebase Audit and Gap Analysis - Decimal Project

## Current Project Status

The Decimal project is a Kenyan Competency-Based Education (CBE) school management system with 10 core modules. The codebase is structured as follows:

### Directory Structure
- `/home/marvel/Decimal/` - Root project directory
- `/home/marvel/Decimal/fet/` - FET timetabling engine (source, translations, docs)
- `/home/marvel/Decimal/apps/mobile/` - Mobile/React Native application
- `/home/marvel/Decimal/backend/convex/` - Convex backend schema (single source of truth)
- `/home/marvel/Decimal/apps/web/` - Empty Next.js web application (framework setup only)

### Key Files and Their Status
1. **`backend/convex/schema.ts`** - Defines auth, organizations, memberships, staff, students. NO FET integration.
2. **`fet_analysis.json`** - Complete FET data model with 100+ constraint types, activity/student/teacher/room fields
3. **`fet/`** - Full FET engine (~1.8MB including translations, source code, examples)
4. **`HANDOFF.md`** - Documents first changes (pitch folder deletion) and FET integration status
5. **`plan.txt`** - 10-module CBE school management plan

## Critical Gaps Identified

### Gap 1: FET Data Model Integration (HIGH Priority)
**Status**: Not integrated
- `fet_analysis.json` contains comprehensive data model but is not connected to convex schema
- Missing: `fet_activities`, `fet_teachers`, `fet_subjects`, `fet_rooms`, `fet_constraints` tables
- HANDOFF.md mentions `apps/web/src/lib/fet-bridge.ts` was created but not found in current structure

### Gap 2: Timetabling Engine Integration (HIGH Priority)
**Status**: Not implemented
- FET constraint logic (100+ constraint types) not mapped to Decimal's scheduling needs
- No import/export of `.fet` XML between FET engine and Decimal platform
- Constraint types like `BasicCompulsoryTime`, `RoomNotAvailableTimes`, `TeacherNotAvailableTimes` untouched

### Gap 3: Web Application Skeleton (MEDIUM Priority)
**Status**: Partially set up
- `apps/web/` has package.json, convex.json, but minimal source code
- Missing: pages, components, API routes for timetable functionality
- HANDOFF.md states "Web Only, Mobile/Android Deferred"

### Gap 4: FET Constraint Mapping (HIGH Priority)
**Status**: Not mapped
- 37+ constraint types from FET need mapping to Decimal's scheduling requirements
- Need to connect FET's constraint system to CBE curriculum timetabling
- Senior School pathways (STEM, Social Sciences, Arts) need constraint support

### Gap 5: Data Flow Between FET and Decimal (MEDIUM Priority)
**Status**: No established flow
- No bridge connecting FET engine output to Decimal's student/teacher/timetable tables
- No XML import/export functionality between the two systems
- No API endpoints for FET timetable generation and results

## Integration Roadmap

### Phase 1: Foundation (1-2 weeks)
1. Create `fet-bridge.ts` module to connect FET data model to convex schema
2. Add FET-related tables to convex schema:
   - `fet_activities`
   - `fet_teachers`
   - `fet_subjects`
   - `fet_rooms`
   - `fet_constraints`
   - `fet_timetables`
3. Map `fet_analysis.json` fields to convex table definitions

### Phase 2: Constraint Integration (2-3 weeks)
1. Map 37+ FET constraint types to Decimal scheduling needs
2. Implement constraint validation logic
3. Connect FET engine's algorithm to Decimal's timetable generation
4. Support Senior School pathway constraints (STEM, Arts, Social Sciences)

### Phase 3: Import/Export (1 week)
1. Implement `.fet` XML import from FET examples
2. Implement HTML/XML/CSV export of generated timetables
3. Create bridge between FET examples and Decimal's database

### Phase 4: UI Integration (2-3 weeks)
1. Create timetable generation page in apps/web
2. Add constraint management UI
3. Display generated timetables with violation highlighting
4. Add export functionality

### Phase 5: Testing and Refinement (1-2 weeks)
1. Test with FET example files (Argentina, Morocco)
2. Validate constraint satisfaction
3. Refine weights and priorities for CBE context
4. Document integration points

## Estimated Timeline

| Phase | Duration | Key Deliverables |
|-------|----------|------------------|
| Foundation | 1-2 weeks | FET bridge module, convex schema extensions |
| Constraint Integration | 2-3 weeks | Mapped constraints, algorithm integration |
| Import/Export | 1 week | XML/CSV import/export capabilities |
| UI Integration | 2-3 weeks | Timetable generation page, constraint UI |
| Testing | 1-2 weeks | Validated integration, bug fixes |
| **Total** | **7-11 weeks** | **Full FET-Decimal integration** |

## Recommended Starting Point

**Begin with Phase 1: Foundation** - specifically:

1. **Create `fet-bridge.ts`** in `apps/web/src/lib/` connecting:
   - `fet_activities` table ↔ FET `Activity` class fields
   - `fet_teachers` table ↔ FET `Teacher` class fields  
   - `fet_subjects` table ↔ FET `Subject` class fields
   - `fet_rooms` table ↔ FET `Room` class fields
   - `fet_constraints` table ↔ FET constraint types

2. **Extend convex schema** with FET tables based on `fet_analysis.json`

3. **Map essential constraint types** for initial CBE timetabling:
   - `BasicCompulsoryTime`
   - `BasicCompulsorySpace`
   - `TeacherNotAvailableTimes`
   - `RoomNotAvailableTimes`
   - `ActivityPreferredTimeSlots`

This will establish the data flow and allow immediate testing with FET's engine on real Decimal scheduling scenarios.

**Priority**: Start immediately with the bridge module and convex schema extension - this is the critical path item blocking all subsequent integration.