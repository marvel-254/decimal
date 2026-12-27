# DECIMAL_IMPLEMENTATION_ROADMAP.md

## Implementation Phase Backlog & Dependencies

**Roadmap Version**: 1.0
**Created**: 2026-12-27
**Current Phase**: Phase 1 Complete - Foundation Laid

---

## 1. Phase Overview

| Phase | Name | Duration | Status | Deliverables |
|-------|------|----------|--------|--------------|
| **1** | Foundation | 1-2 weeks | ✅ **COMPLETE** | FET bridge module, convex schema extension, current state audit, target architecture, database design |
| **2** | Constraint Integration | 2-3 weeks | 🟡 **IN PROGRESS** | Mapped constraints, algorithm connection, CBE weight adjustments |
| **3** | Import/Export | 1 week | 🔵 **PENDING** | .fet XML import/export, data migration from examples |
| **4** | UI Integration | 2-3 weeks | 🔵 **PENDING** | Timetable generation page, constraint management UI |
| **5** | Testing & Refinement | 1-2 weeks | 🔵 **PENDING** | Validated integration, bug fixes, performance optimization |
| **6** | Production Release | 1 week | 🔵 **PENDING** | Deployed web app, documentation, user training |

**Total Estimated**: 7-11 weeks from project start
**Critical Path**: Phase 2 → Phase 3 → Phase 4

---

## 2. Phase 2: Constraint Integration (2-3 weeks)

### 2.1 Key Tasks

| Task | Description | Dependencies | Effort |
|------|-------------|--------------|--------|
| **2.1** Map 37+ critical constraint types | Map FET constraint types to CBE scheduling needs | ✅ Phase 1 complete | 8 hrs |
| **2.2** Implement constraint validation logic | Validate activities against constraints with weights | ✅ 2.1 | 12 hrs |
| **2.3** Connect FET engine algorithm | Bridge convex data → FET binary → results | ✅ 2.1, 2.2 | 16 hrs |
| **2.4** CBE weight adjustments | Apply `getCbeConstraintWeight()` adjustments | ✅ 2.1, codebase_audit.md | 8 hrs |
| **2.5** Senior School pathway priorities | STEM/Arts/Social Sciences weight multipliers | ✅ 2.1, plan.txt | 8 hrs |

### 2.2 Deliverables

- **Constraint mapping table**: 37+ FET types → CBE priority + default weight
- **Validation function**: `validateConstraints(activities, constraints)` → {satisfied, violated, details}
- **Algorithm connector**: convex mutations → FET engine → results
- **CBE weight adjustments**: Context-aware weight percentages
- **Pathway priorities**: STEM/Arts/Social Sciences multipliers documented and tested

### 2.3 Key Files to Modify

- `apps/web/src/lib/fet-bridge.ts` - Add constraint validation, algorithm connection
- `backend/convex/schema.ts` - May need additional constraint-related tables/fields
- `codebase_audit.md` - Update gap status
- `DECIMAL_TARGET_ARCHITECTURE.md` - Reference architecture

### 2.4 Test Scenarios

| Scenario | Activities | Constraints | Expected |
|----------|-----------|-------------|----------|
| **Typical school** | 20 activities, 8 teachers, 6 rooms | 15 constraint types | < 5 min generation, > 90% satisfaction |
| **Senior STEM** | 30 activities, pathway-specific | 20+ with STEM weighting | Pathway lessons protected |
| **Dual-curriculum** | 25 activities, mixed 8-4-4/CBE | All constraint types | Both curricula accommodated |
| **Complex workshop** | 15 activities, shared labs | Room constraints, double-booking prevention | No lab conflicts |

---

## 3. Phase 3: Import/Export (1 week)

### 3.1 Key Tasks

| Task | Description | Dependencies | Effort |
|------|-------------|--------------|--------|
| **3.1** Implement .fet XML import | Parse FET example files → convex tables | ✅ Phase 1 (bridge module) | 12 hrs |
| **3.2** Implement .fet XML export | Generate .fet from convex timetable data | ✅ Phase 2 (constraint integration) | 10 hrs |
| **3.3** Data migration from examples | Import Argentina/Morocco examples | ✅ 3.1, 3.2 | 8 hrs |
| **3.4** CSV import/export (backup) | Alternative format for backup/transfer | ✅ 3.1 | 6 hrs |

### 3.2 Deliverables

- **importFetXml(ctx, xmlString)** Convex action
- **exportFetXml(timetableId)** Convex action/mutation
- **Migrated data**: Argentina example, Morocco example into convex
- **Backup CSV export** functionality

### 3.3 Key Files to Modify

- `apps/web/src/lib/fet-bridge.ts` - Add XML parsing/generation
- `backend/convex/schema.ts` - Ensure all fields match .fet XML schema
- `fetch-examples/` directory: copy example .fet files
- `DECIMAL_DATABASE_DESIGN.md` - Update entity mappings

### 3.3 Test Scenarios

| Scenario | Input | Expected Output |
|----------|-------|-----------------|
| **Import Argentina** | `Horario_ISJ.fet` | All activities/teachers/rooms in convex tables |
| **Import Morocco** | `lycee-Farabi.fet` | Complete data model populated |
| **Export & re-import** | Generated timetable → .fet → convex | Identity preserved, no data loss |
| **Partial import** | Subset of .fet XML | Graceful handling, missing fields default |

---

## 4. Phase 4: UI Integration (2-3 weeks)

### 4.1 Key Tasks

| Task | Description | Dependencies | Effort |
|------|-------------|--------------|--------|
| **4.1** Timetable generation page | Next.js page with form + FET algorithm trigger | ✅ Phase 2 complete | 20 hrs |
| **4.2** Constraint management UI | Drag-and-weight editor for 37+ constraint types | ✅ Phase 2 complete | 16 hrs |
| **4.3** Timetable display | View generated results with violation highlighting | ✅ Phase 2 complete | 12 hrs |
| **4.4** Export functionality | Buttons for .fet XML, CSV, PDF export | ✅ Phase 3 complete | 8 hrs |
| **4.5** Senior School pathway UI | Pathway selector (STEM/Arts/Social) with weight adjustments | ✅ Phase 2 complete | 10 hrs |

### 4.2 Page Design

```
/timetable/
├── [orgId]/           # Organization-scoped timetable page
│   ├── generate/      # Form + generate button
│   ├── results/       # Generated timetable display
│   ├── constraints/   # Constraint weight editor
│   └── export/        # Export format selectors
```

### 4.3 UI Components

| Component | Purpose | State Management |
|-----------|---------|------------------|
| `TimetableGeneratorForm` | Input: activities, teachers, rooms, constraints | React state + Convex mutations |
| `ConstraintWeightEditor` | Adjust 37+ weight percentages | Slider + preset buttons |
| `TimetableDisplay` | View generated schedule with grid | Convex query results |
| `PathwaySelector` | STEM/Arts/Social Sciences selection | Context for weight adjustments |
| `ViolationHighlight` | Visual indication of constraint breaches | Derived from generation results |

### 4.4 Design System Integration

- **Tailwind CSS**: Utility-first styling, consistent with existing project
- **Responsive**: Mobile-first, works on tablet and desktop
- **Accessibility**: WCAG 2.1 AA target, keyboard navigation
- **Loading states**: Skeleton spinners for FET algorithm generation
- **Error boundaries**: Graceful handling of algorithm timeouts/ failures

### 4.5 Key Files to Create/Modify

- `apps/web/src/app/timetable/[orgId]/page.tsx` - Main page
- `apps/web/src/app/timetable/[orgId]/generate/route.tsx` - Generate API route
- `apps/web/src/app/timetable/[orgId]/results/ page.tsx` - Results display
- `apps/web/src/components/timetable/` - UI component library
- `apps/web/src/lib/fet-bridge.ts` - Update with UI-facing functions

---

## 5. Phase 5: Testing & Refinement (1-2 weeks)

### 5.1 Test Types

| Test Type | Scope | Effort |
|-----------|-------|--------|
| **Unit tests** | Constraint mapping, bridge functions, weight calculations | 12 hrs |
| **Integration tests** | Full flow: UI → convex → FET engine → results | 16 hrs |
| **End-to-end tests** | Browser: generate timetable → view → export | 12 hrs |
| **Performance tests** | Generation time measurement, memory usage | 8 hrs |
| **Security tests** | RLS enforcement, data isolation, input sanitization | 8 hrs |

### 5.2 Test Scenarios

| Scenario | Success Criteria |
|----------|------------------|
| **Typical generation** | < 5 min, > 90% constraints satisfied |
| **Complex school** | < 20 min, no critical violations |
| **Pathway preservation** | STEM lessons not double-booked, Arts pathway respected |
| **Weight adjustments** | Changing weights re-generates within 5 min |
| **Import/export** | Round-trip preserves > 95% of data |
| **RLS enforcement** | Users cannot access org data they don't belong to |
| **Input validation** | Malformed .fet XML rejected gracefully |

### 5.3 Bug Fix Priorities

| Priority | Description | Fix Target |
|----------|-------------|------------|
| **P0** | Algorithm crash on invalid input | Bridge module, input validation |
| **P0** | RLS bypass enabling cross-org access | Middleware, RLS policies |
| **P1** | Generation timeout (> 30 min) | Algorithm timeout config, resource limits |
| **P1** | Weight percentages not affecting results | Constraint validation logic |
| **P2** | Export missing some data fields | XML generation completeness |
| **P2** | UI lag during constraint editing | React state optimization |

### 5.4 Refinement Tasks

- Optimize FET algorithm invocation (worker threads, caching)
- Add generation history comparison UI
- Implement constraint weight presets (CBE default, strict, lenient)
- Add bulk import/export for multiple organizations
- Create admin dashboard for generation metrics

---

## 6. Phase 6: Production Release (1 week)

### 6.1 Release Checklist

- [ ] All phases complete and tested
- [ ] Security audit (post-integration)
- [ ] Performance benchmarks met
- [ ] Documentation complete (all 5 docs in /docs/)
- [ ] User training materials prepared
- [ ] Backup and rollback procedure documented
- [ ] Monitoring/dashboard setup
- [ ] Feature flags for gradual rollout

### 6.2 Deployment Steps

1. **Branch**: `main` → create release branch `release/v1.0-fet-integration`
2. **Run tests**: Full test suite (unit + integration + E2E)
3. **Convex push**: `npx convex push` to apply schema changes
4. **Build**: `npm run build` Next.js production build
5. **Deploy**: Netlify/Vercel deployment
6. **Convex deploy**: `npx convex deploy` backend updates
7. **Feature flag**: Enable FET integration flag gradually
8. **Monitor**: First week post-deployment observation

### 6.3 Rollback Plan

| Issue | Rollback Action |
|-------|-----------------|
| Critical bug post-deploy | `git revert` to previous release tag |
| Schema migration failure | `npx convex pull` → redeploy previous schema |
| Algorithm integration crash | Disable FET feature flag; revert to manual scheduling |
| Data corruption | Restore from .fet example backups + CSV exports |
| Performance issues | Tune algorithm parameters; increase resource limits |

### 6.4 Post-Release Monitoring

- **Generation time**: Track average/m max solving times
- **Constraint satisfaction**: % of constraints met per generation
- **Error rates**: Algorithm failures, input validation errors
- **User adoption**: Number of timetables generated per week
- **Support tickets**: FET-related issues, UI feedback

---

## 7. Dependencies & Blockers

### 7.1 Internal Dependencies

| Dependency | Blocked By | Blocked For |
|------------|------------|-------------|
| FET bridge module | ✅ Complete | Phase 2 all tasks |
| Convex schema extension | ✅ Complete | Phase 2.3 (algorithm connector) |
| Constraint mapping | ✅ Started | Phase 2.1, 2.4, 2.5 |
| FET engine binary | Need to test on GNU/Linux | Phase 2.3, 4.1 |
| Next.js app structure | ✅ Skeleton exists | 4.1-4.5 (UI pages) |

### 7.2 External Dependencies

| Dependency | Source | Contingency |
|------------|--------|-------------|
| FET-7.14.1 binary | https://lalescu.ro/liviu/fet/download/bin/ | Pre-compiled; Docker if compile fails |
| M-Pesa Daraja API | Safaricom developer portal | Sandbox mode; adapter pattern |
| KNEC NEMIS API | Ministry of Education portal | Mock data for development |
| Google OAuth | Google Identity Services | Standard OAuth flow |
| Tailwind CSS | npm package | Version lock; custom config |

### 7.3 Known Blockers

| Blocker | Impact | Mitigation |
|---------|--------|------------|
| FET engine not compiled on this machine | High | Use pre-compiled binary; compile in Docker |
| Convex schema migration risks | Medium | Backup existing data; test migration on staging |
| Timezone differences for CBE constraints | Low | Normalize to East Africa Time (EAT, UTC+3) |
| 35+ language localization | Low | Deferred to post-v1.0; English-first release |

---

## 8. Risk Mitigation Summary

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| FET engine integration failures | Medium | High | Pre-compiled binaries; Docker container; gradual feature flag rollout |
| Constraint weight miscalibration | Medium | Medium | CBE context adjustments documented; test with example data; admin override UI |
| RLS/data isolation bypass | Low | Critical | Code review of all RLS policies; security testing; audit logs |
| Timeline overrun | High | Medium | Phase gating; weekly sprint reviews; contingency buffers |
| UI/UX not meeting CBE requirements | Medium | Medium | Early stakeholder feedback; iterative design; CBE expert review |
| M-Pesa integration delays | Low | High | Parallel development; sandbox testing; fallback to manual payment tracking |
| Senior School pathway edge cases | Medium | Medium | Comprehensive test suite with all 3 pathway combinations; CBE expert validation |

---

## 9. Milestone Timeline

```
Week 1-2: Phase 1 Complete ✅
  - Current state audit ✅
  - Target architecture ✅
  - Database design ✅
  - FET bridge module ✅
  - All 5 documentation files ✅

Week 3-5: Phase 2 - Constraint Integration 🟡
  - Constraint mapping (37+ types) 
  - Validation logic implementation
  - FET engine algorithm connection
  - CBE weight adjustments
  - Senior school pathway priorities

Week 6: Phase 3 - Import/Export 🔵
  - .fet XML import
  - .fet XML export
  - Example data migration

Week 7-9: Phase 4 - UI Integration 🔵
  - Timetable generation page
  - Constraint weight editor UI
  - Timetable display with violations
  - Export functionality
  - Senior School pathway UI

Week 10-11: Phase 5 - Testing & Refinement 🔵
  - Unit + integration + E2E tests
  - Performance optimization
  - Bug fixes and refinements

Week 12: Phase 6 - Production Release 🔵
  - Full test suite pass
  - Deployment to production
  - Monitoring setup
  - User training

Week 13+: Ongoing improvement
  - Feature enhancements
  - Additional language localization
  - Advanced AI/ML features
```

---

## 9. Success Criteria Checklist

### Technical Milestones

- [ ] FET timetable generation under 5 minutes for typical schools (20 activities)
- [ ] 95%+ constraint satisfaction rate on typical inputs
- [ ] 100% of RLS policies enforced across all 28+ tables
- [ ] API response times < 200ms for 95% of queries
- [ ] TypeScript type coverage > 90%
- [ ] Zero critical security vulnerabilities (post-integration audit)

### Business Milestones

- [ ] Timetable generation reduced from hours (manual) → minutes (FET automated)
- [ ] Dual-curriculum (8-4-4 + CBE) supported in same database
- [ ] Parent portal live with real-time competency reports
- [ ] M-Pesa integration with < 2% failed transactions
- [ ] Senior School pathways (STEM/Arts/Social) respected in scheduling
- [ ] CBE rubric-based grading integrated with timetabling

### Quality Milestones

- [ ] WCAG 2.1 AA compliance for core UI pages
- [ ] Mobile-responsive design (tablet + desktop)
- [ ] Documentation complete (all 5 docs in /docs/ folder)
- [ ] User acceptance testing sign-off
- [ ] Support handoff complete (documentation + training)
- [ ] Monitoring and alerting operational

---

## 10. References & Related Documents

- `DECIMAL_CURRENT_STATE_AUDIT.md` - Current state and inventory
- `DECIMAL_TARGET_ARCHITECTURE.md` - Modular monolith design
- `DECIMAL_DATABASE_DESIGN.md` - Entity-relationship and tenancy
- `codebase_audit.md` - Gap analysis and priorities
- `DECIMAL_SECURITY_REPORT.md` - Security assessment and RLS
- `HANDOFF.md` - Project hand-off status
- `plan.txt` - 10-module CBE plan with all module requirements
- `fet_analysis.json` - FET data model (99+ constraint types)
- `apps/web/src/lib/fet-bridge.ts` - FET integration bridge module
- FET Documentation: https://lalescu.ro/liviu/fet/
- FET-7.14.1 Release: https://lalescu.ro/liviu/fet/news.html
- Convex Documentation: https://docs.convex.dev
- Next.js Docs: https://nextjs.org/docs
- Tailwind CSS Docs: https://tailwindcss.com/docs

---
**Roadmap Version**: 1.0
**Created**: 2026-12-27
**Current Phase**: Phase 1 Complete (Foundation Laid)
**Next Document**: DECIMAL_UI_UX_SYSTEM.md
**Estimated Completion**: 12-13 weeks from 2026-12-27