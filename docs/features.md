# Features Document

## Overview
This document outlines the core features of the Decimal project, a Kenyan Competency-Based Education (CBE) school management system.

## Core Features (10 Modules)

### 1. Student Information & NEMIS Compliance
- Learner profiles with statutory identifiers (UPI, LAN)
- Lifecycle management (admission to graduation)
- NEMIS compliance reporting
- Dual-curriculum support (8-4-4 and CBE)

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
- Constraint-based timetabling (FET integration)
- Senior School pathway scheduling
- Resource allocation optimization

### 5. Attendance & Campus Security
- Daily attendance registers
- Gate biometric integration
- SMS/Wh alerts for absences
- Campus security monitoring
- Visitor management system

### 6. Finance & M-Pesa Fee Management
- Flexible fee structures
- M-Pesa Daraja API integration
- Payment tracking and reconciliation
- School accounting reports
- M-Pesa STK push notifications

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
- Google OAuth 2.0 integration
- JWT-based session management
- Role-based access control (RBAC)
- Security headers (CSP, HSTS, etc.)
- Data encryption at rest and in transit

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