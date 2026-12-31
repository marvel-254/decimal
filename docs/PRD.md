# PRD Document

## Product Requirements Document: Decimal

### Document Information
- **Document ID**: PRD-DECIMAL-2026-12-29
- **Version**: 1.0
- **Date**: 2026-12-29
- **Author**: Project Team
- **Status**: Draft - Under Review

### 1. Product Overview

> This PRD is the original product requirements document (2026-12-29). A later **expansion plan and
> detailed daily-operations plan** — covering teacher/non-staff role scoping, student welfare,
> school-wide alerts, optional CCTV/network integration, exams, fees/arrears, leave/duty, notifications,
> audit, and an admin dashboard — lives in **`plan.md`** and extends beyond this document's scope.

#### 1.1 Problem Statement
Kenyan schools currently use legacy 8-4-4 system management tools that lack:
- Competency-Based Education (CBE) tracking capabilities
- Real-time mastery assessment
- NEMIS compliance reporting
- Digital portfolio management
- Parent-student-teacher communication tools

#### 1.2 Solution Overview
Decimal is a modern CBE school management system designed to replace legacy systems with features including:
- Continuous strand-based mastery tracking
- Learner portfolio management
- Senior school career pathway planning
- NEMIS compliance reporting
- Integrated M-Pesa fee management
- Kenyan statutory payroll compliance

#### 1.3 Target Audience
- **Primary**: Kenyan secondary school administrators
- **Secondary**: Teachers, parents, students
- **Regulatory**: Kenya Ministry of Education (NEMIS)

### 2. Goals & Success Metrics

#### 2.1 Primary Goals
1. Replace 8-4-4 legacy systems with CBE tracking
2. Enable NEMIS compliance reporting for all enrolled students
3. Provide real-time mastery dashboards for teachers
4. Facilitate parent-stakeholder communication
5. Integrate M-Pesa for fee collection

#### 2.2 Success Metrics
- **Adoption Rate**: 80%+ of target schools within 6 months
- **Data Accuracy**: 95%+ NEMIS report accuracy
- **User Satisfaction**: >80% positive feedback from stakeholders
- **System Uptime**: 99.9% availability
- **Fee Collection**: 90%+ M-Pesa payment success rate

### 3. User Stories & Requirements

#### 3.1 Student Information Module
| Requirement | Priority | Description |
|-------------|----------|-------------|
| US-001 | High | Store learner profiles with UPI and LAN identifiers |
| US-002 | High | Support dual-curriculum (8-4-4 and CBE) tracking |
| US-003 | High | NEMIS compliance reporting export |
| US-004 | Medium | Lifecycle management (admission to graduation) |
| US-005 | Medium | Search and filter students by various criteria |

#### 3.2 CBE Assessment Module
| Requirement | Priority | Description |
|-------------|----------|-------------|
| US-011 | High | Rubric-based grading (EE/ME/AE/BE) |
| US-012 | High | Weighted term results calculation |
| US-013 | High | Digital portfolios per learner |
| US-014 | High | CBE report card generation |
| US-015 | Medium | Continuous strand-based mastery tracking |
| US-016 | Medium | Assessment history and trends |

#### 3.3 Curriculum & Pathways
| Requirement | Priority | Description |
|-------------|----------|-------------|
| US-021 | High | 2-6-3-3-3 curriculum structure support |
| US-022 | High | Learning areas/strands mapping |
| US-023 | High | Senior school pathways (STEM, Arts, Social Sciences) |
| US-024 | Medium | Dual-curriculum support |
| US-025 | Medium | Career guidance and pathway recommendations |

#### 3.4 Attendance & Security
| Requirement | Priority | Description |
|-------------|----------|-------------|
| US-031 | High | Daily attendance registers |
| US-032 | High | Gate/biometric integration |
| US-033 | High | SMS/WhatsApp alerts for absences |
| US-034 | Medium | Campus security monitoring |
| US-035 | Medium | Visitor management system |

#### 3.5 Finance & Payments
| Requirement | Priority | Description |
|-------------|----------|-------------|
| US-041 | High | M-Pesa Daraja API integration |
| US-042 | High | Flexible fee structures |
| US-043 | High | Payment tracking and reconciliation |
| US-044 | Medium | M-Pesa STK push notifications |
| US-045 | Medium | Financial reports and analytics |

#### 3.6 Human Resources
| Requirement | Priority | Description |
|-------------|----------|-------------|
| US-051 | High | TSC records management |
| US-052 | High | TPAD compliance (teacher appraisal) |
| US-053 | High | Kenyan payroll (PAYE, NSSF, SHIF, Housing Levy) |
| US-054 | Medium | Salary slip generation |
| US-055 | Medium | Statutory remittance reports |

#### 3.7 Parent & Communication
| Requirement | Priority | Description |
|-------------|----------|-------------|
| US-061 | High | Parent portal access |
| US-062 | High | Bulk SMS/WhatsApp gateway |
| US-063 | High | English/Kiswahili language support |
| US-064 | Medium | Attendance and performance reports to parents |
| US-065 | Medium | School announcements and notifications |

#### 3.8 System Administration
| Requirement | Priority | Description |
|-------------|----------|-------------|
| US-071 | High | RBAC (Role-Based Access Control) |
| US-072 | High | Offline-first data sync |
| US-073 | High | Kenya Data Protection Act compliance |
| US-074 | Medium | System health monitoring |
| US-075 | Medium | Backup and recovery procedures |

### 4. Functional Requirements

#### 4.1 Authentication & Authorization
- FR-001: Google OAuth 2.0 integration — **NOTE: currently a placeholder UI button only; email/password
  is the implemented method** (see `auth and security.md`).
- FR-002: Session management — **implemented as an HMAC-SHA256 signed cookie (`decimal_session`), not JWT.**
  The JWT phrasing here is legacy; treat the signed-cookie approach as the source of truth.
- FR-003: Role-based access control (Admin, Teacher, Parent, Student)
- FR-004: Session validation on each request
- FR-005: Rate limiting on auth endpoints

#### 4.2 Database & Data Management
- FR-010: Neon Postgres as primary database
- FR-011: Real-time data synchronization
- FR-012: Query optimization with indexing
- FR-013: Connection pooling
- FR-014: Read-replica setup for scaling
- FR-015: Data encryption at rest (TDE)
- FR-016: TLS 1.3 for all connections

#### 4.3 API & Integrations
- FR-020: RESTful API design with versioning
- FR-021: M-Pesa Daraja API integration
- FR-022: FET timetabling engine bridge (AGPLv3)
- FR-023: Third-party service connections (Twilio, etc.)
- FR-024: Webhook handlers for events
- FR-025: OpenAPI/Swagger documentation

#### 4.4 User Experience
- FR-030: Responsive design (mobile-first)
- FR-031: English/Kiswahili language support
- FR-032: Accessibility (WCAG 2.1 AA)
- FR-033: Intuitive navigation and workflows
- FR-034: Offline data capture and sync
- FR-035: Keyboard navigation support

#### 4.5 Reporting & Analytics
- FR-040: CBE report card generation
- FR-041: Attendance analytics and trends
- FR-042: Financial reporting and reconciliation
- FR-043: Student performance dashboards
- FR-044: NEMIS compliance reports
- FR-045: Custom report builder

### 5. Non-Functional Requirements

#### 5.1 Performance
- NF-001: API response time < 200ms (95% of requests)
- NF-002: Page load time < 3 seconds
- NF-003: Database query time < 100ms
- NF-004: Support 1000+ concurrent users
- NF-005: Database backup within 5 minutes

#### 5.2 Security
- NF-010: GDPR and Kenya Data Protection Act compliance
- NF-011: No sensitive data in plaintext
- NF-012: Regular security audits (quarterly)
- NF-013: Dependency vulnerability scanning
- NF-014: Secure coding practices (OWASP Top 10)
- NF-015: Authentication tokens rotate every 7 days

#### 5.3 Reliability
- NF-020: 99.9% uptime SLA
- NF-021: Automated failover for database
- NF-022: Graceful degradation on service issues
- NF-023: Comprehensive logging and monitoring
- NF-024: Disaster recovery plan tested quarterly

#### 5.4 Scalability
- NF-030: Horizontal scaling support
- NF-031: Multi-tenant architecture support
- NF-032: Support 50+ concurrent schools
- NF-033: Database sharding strategy for growth
- NF-034: CDN for static assets

#### 5.5 Compliance
- NF-040: Kenya Data Protection Act (2020) compliance
- NF-041: NEMIS reporting standards adherence
- NF-042: GDPR readiness
- NF-043: Kenyan statutory compliance (Payroll, Education)
- NF-044: Audit trail for all data modifications

### 6. Dependencies

#### 6.1 External Dependencies
- M-Pesa Daraja API (for payment integration)
- FET timetabling engine (AGPLv3, for constraint-based timetabling)
- NEMLS data standards (for compliance reporting)
- Kenya Communications Authority (for SMS permissions)
- Google OAuth 2.0 (for authentication)

#### 6.2 Internal Dependencies
- Database schema must be finalized before API development
- Authentication system must be operational for all modules
- Core assessment engine requires curriculum setup
- Timetabling integration depends on FET engine bridge
- Parent communication requires SMS gateway setup

#### 6.3 Technical Dependencies
- Node.js v20+ runtime
- Neon Postgres database
- Vercel for frontend hosting
- npm packages: Next.js 15 (web), Expo (mobile), `@neondatabase/serverless`, `pg` (backend/migrations),
  `bcryptjs`, and the FET solver/XML helpers in `backend/lib`

### 7. Out of Scope (Initial Release)
- Mobile application (React Native) - Phase 2
- Advanced AI-powered analytics - Phase 3
- Integration with external LMS systems - Phase 3
- Custom branding for individual schools - Phase 2
- Multi-entity/multi-school dashboard - Phase 3
- Offline mobile app support - Phase 2
- Paper-based report generation - Phase 2

### 8. Acceptance Criteria

#### 8.1 MVP Acceptance (product targets — not all verified implemented)

> Note: These are acceptance targets for the MVP. Several depend on work still in progress or not yet started (e.g. Google OAuth is a placeholder, M-Pesa is not wired up, app-level encryption at rest is not implemented). Treat ✅/⬜ as the desired end state; current implementation status is in `features.md` and `auth and security.md`.

1. ⬜ Student profiles can be created with UPI/LAN identifiers (schema present; UI status to verify)
2. ⬜ Google OAuth login works for all user roles (currently a placeholder button)
3. ⬜ Assessment records can be created with rubric grading
4. ⬜ NEMIS compliance report can be generated
5. ⬜ M-Pesa payment integration in sandbox mode
6. ◐ RBAC prevents unauthorized access (page middleware ✅, API authorization minimal)
7. ⬜ System responds within 200ms for core operations
8. ⬜ Data encryption at rest is enabled (Neon-managed)

#### 8.2 Phase 2 Acceptance (future)
1. ⬜ React Native mobile application launched
2. ⬜ Parent portal with real-time updates
3. ⬜ SMS notifications functional
4. ⬜ HR and payroll module operational
5. ⬜ Advanced reporting dashboards

#### 8.3 Phase 3 Acceptance (future)
1. ⬜ AI-powered mastery predictions
2. ⬜ Integration with external LMS systems
3. ⬜ Advanced analytics and forecasting
4. ⬜ Multi-school administration dashboard

### 9. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-29 | Project Team | Initial draft |
| 1.1 | 2026-12-31 | Project Team | Clarified FR-001/FR-002 (OAuth placeholder; HMAC-signed cookie, not JWT); corrected dependency packages to match the Next.js/Expo/Neon stack; noted that the expansion and daily-operations plans live in `plan.md` |
| 1.2 | TBD | - | Review amendments |
| 2.0 | TBD | - | Post-MVP features |