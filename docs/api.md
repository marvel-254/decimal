# API Document

## Overview
This document outlines the RESTful API design and endpoints for the Decimal project.

## Base URL
```
https://decimal-api.vercel.app/api
```
or locally:
```
http://localhost:3000/api
```

## Authentication
All API endpoints require authentication unless marked as public.

### OAuth 2.0
- `GET /api/auth/google` - Initiate Google login
- `GET /api/auth/google/callback` - OAuth callback handler
- `POST /api/auth/login` - Email/password login
- `POST /api/auth/logout` - Revoke session

### JWT Bearer Token
```
Authorization: Bearer <jwt_token>
```

### Public Endpoints (no auth required)
- `GET /api/health` - Health check
- `GET /api/` - API root/documentation
- `GET /api/status` - System status

## API Versioning
```
v1 (current version)
/api/v1/...
```

## Endpoints Reference

### Students
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/students` | List all students | ✅ |
| GET | `/api/v1/students/:id` | Get student by ID | ✅ |
| POST | `/api/v1/students` | Create new student | ✅ |
| PUT | `/api/v1/students/:id` | Update student | ✅ |
| DELETE | `/api/v1/students/:id` | Delete student | ✅ |

### Classes/Grades
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/classes` | List all classes | ✅ |
| GET | `/api/v1/classes/:id` | Get class details | ✅ |
| POST | `/api/v1/classes` | Create new class | ✅ |
| PUT | `/api/v1/classes/:id` | Update class | ✅ |

### Assessments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/assessments` | List assessments | ✅ |
| POST | `/api/v1/assessments` | Create assessment | ✅ |
| GET | `/api/v1/assessments/:id` | Get assessment | ✅ |
| PUT | `/api/v1/assessments/:id` | Update assessment | ✅ |
| DELETE | `/api/v1/assessments/:id` | Delete assessment | ✅ |

### Attendance
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/attendance` | List attendance records | ✅ |
| POST | `/api/v1/attendance` | Record attendance | ✅ |
| GET | `/api/v1/attendance/student/:id` | Get student attendance | ✅ |

### Finance
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/fees` | List fees | ✅ |
| POST | `/api/v1/fees` | Create fee record | ✅ |
| GET | `/api/v1/fees/student/:id` | Get student fees | ✅ |
| POST | `/api/v1/payments` | Process M-Pesa payment | ✅ |

### Parents
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/parents` | List parents | ✅ |
| GET | `/api/v1/parents/:id` | Get parent details | ✅ |
| GET | `/api/v1/parents/:id/students` | Get parent's children | ✅ |

### Reports
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/reports/cbe` | CBE report card | ✅ |
| GET | `/api/v1/reports/attendance` | Attendance report | ✅ |
| GET | `/api/v1/reports/finance` | Financial report | ✅ |

## Error Handling

### Standard Error Response
```json
{
  "error": "Error type",
  "message": "Human-readable message",
  "code": "ERROR_CODE",
  "path": "endpoint.path",
  "timestamp": "2026-12-29T08:19:50+03:00"
}
```

### Common Error Codes
- `400` - Bad request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not found
- `422` - Validation error
- `429` - Too many requests (rate limit)
- `500` - Internal server error
- `503` - Service unavailable

### Rate Limiting
- 100 requests per minute per IP
- 1000 requests per hour per authenticated user
- Headers included: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## Response Formats

### Success Response
```json
{
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100
  },
  "timestamp": "2026-12-29T08:19:50+03:00"
}
```

### Collection Response
```json
{
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  },
  "timestamp": "2026-12-29T08:19:50+03:00"
}
```

## Webhook Endpoints

### M-Pesa Payment Webhook
```
POST /api/webhooks/mpesa
```
- Content-Type: application/json
- Verification: Signature header validation
- Events: payment_success, payment_failed, STK_push_callback

### FET Timetabling Webhook
```
POST /api/webhooks/fet
```
- Triggered by bridge module
- Payload: timetable generation status, constraint satisfaction

### Attendance Webhook
```
POST /api/webhooks/attendance
```
- Triggered by attendance marking
- Payload: student ID, class, status, timestamp

## API Documentation
- **Swagger/OpenAPI**: `/api/docs`
- **Postman Collection**: Available upon request
- **Interactive**: `/api/debug` (development mode only)