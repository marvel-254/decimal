# Testing Document

## Overview
This document outlines the testing strategy, frameworks, and procedures for the Decimal project.

## Testing Frameworks

### Unit Testing
- **Jest** - JavaScript/TypeScript unit tests
- **SuperTest** - HTTP endpoint testing
- **Zod** - Schema validation tests

### Integration Testing
- **Neon DB Helpers** - Backend API testing
- **React Testing Library** - Component testing
- **Cypress** - End-to-end testing

### Test Configuration
```env
# Test Environment
NODE_ENV=test
DATABASE_URL_TEST=postgresql://neondb_owner:your_password@ep-[region]-pooler.[postgres].neon.tech/neondb?sslmode=direct
STRIPE_API_KEY_TEST=

# Coverage Thresholds
TEST_COVERAGE_MINIMUM=80
INTEGRATION_COVERAGE_MINIMUM=70
```

## Testing Suites

### Unit Tests with Neon DB
```javascript
// Example unit test with Neon DB import
import { describe, test, expect } from '@jest/globals';
import { sql } from '@neondatabase/serverless';

describe('database queries', () => {
  test('connects to Neon database', async () => {
    const result = await sql('SELECT 1');
    expect(result).toEqual([[1]]);
  });
});
```

### Integration Tests
```javascript
// Example integration test
import { describe, test, expect } from '@jest/globals';

describe('API Endpoints', () => {
  test('GET /api/health returns 200', async () => {
    const response = await fetch('/api/health');
    expect(response.status).toBe(200);
  });
});
```

## Test Commands
```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests
npm run test:integration

# Run e2e tests
npm run test:e2e

# Generate coverage report
npm run test:coverage
```

## Code Quality
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript** - Type checking