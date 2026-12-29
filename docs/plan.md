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