# Auth and Security Document

## Overview
This document covers authentication and security practices for the Decimal project.

## Authentication

### OAuth Providers
- **Google OAuth 2.0** - Primary authentication method
- **GitHub OAuth** - Developer/partner access
- **Supabase Auth** - Email/password and social login

### Authentication Flow
1. User initiates login via OAuth provider
2. Provider redirects back with authorization code
3. Server exchanges code for tokens
4. JWT issued and stored securely
5. RLS policies enforce access control

### Configuration
```env
# OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# JWT Settings
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# Session Settings
SESSION_MAX_AGE=86400  # 24 hours
REFRESH_TOKEN_EXPIRES_IN=30d
```

### Security Controls
- Rate limiting on auth endpoints
- CSRF protection
- Password policy (min 8 characters, special chars)
- Account lockout after 5 failed attempts
- Session validation on each request

## Authorization

### Role-Based Access Control (RBAC)
- **Admin** - Full system access
- **Teacher** - Classroom and student management
- **Parent** - Own children's data only
- **Student** - Limited profile access

### Resource Access Levels
```typescript
enum AccessLevel {
  NONE = 'none',
  READ = 'read',
  WRITE = 'write',
  DELETE = 'delete',
  ADMIN = 'admin'
}
```

## Data Security

### Encryption
- **At Rest** - Neon Postgres Transparent Data Encryption
- **In Transit** - TLS 1.3 for all connections
- **Sensitive Fields** - AES-256 for PII data

### Compliance
- Kenya Data Protection Act (2020) compliance
- GDPR readiness
- No sensitive data stored in plaintext

## Security Headers
```http
# Recommended Security Headers
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Referrer-Policy: strict-origin-when-cross-origin
```

## Dependencies Security
- Regular `npm audit` runs
- Dependabot automated security updates
- Annual security review process