# Testing Document

## Overview
This document outlines the testing strategy and practices for the Decimal project.

## Testing Status

As of this writing there is **no test framework or test suite configured** in the repository. There are no Jest/Vitest config files, no test scripts in `package.json`, no Cypress/E2E setup, and no test database configuration. The examples below describe the intended approach; they are not yet wired up.

## Intended Frameworks

### Unit Testing
- **Jest** (or Vitest) — JavaScript/TypeScript unit tests
- **React Testing Library** — component tests for the Next.js app and Expo app

### Integration Testing
- **Neon test database** — separate `DATABASE_URL` for integration tests (see below)
- **Supertest / fetch** — HTTP endpoint tests against route handlers

### End-to-End
- **Playwright** or **Cypress** — browser E2E tests for the web app

## Test Configuration (To Add)

```env
# Test Environment
NODE_ENV=test
DATABASE_URL_TEST=postgresql://<user>:<password>@<endpoint>-pooler.<region>.aws.neon.tech/<database>?sslmode=require
```

Use a dedicated Neon branch/database for tests so production data is never touched. Apply migrations and seed before running integration tests.

## Test Commands (To Add)

Suggested additions to `apps/web/package.json` and `backend/package.json`:

```bash
# Run all unit tests
npm run test

# Run tests with coverage
npm run test:coverage

# Run integration tests against the test database
npm run test:integration
```

(No such scripts exist yet — these would be new.)

## Example Unit Test (Neon connection)

```javascript
// Example only — not yet configured
import { describe, test, expect } from '@jest/globals';
import { sql } from '@neondatabase/serverless';

describe('database queries', () => {
  test('connects to Neon database', async () => {
    const result = await sql('SELECT 1');
    expect(result).toEqual([[1]]);
  });
});
```

## Example API Integration Test

```javascript
// Example only — not yet configured
import { describe, test, expect } from '@jest/globals';

describe('API Endpoints', () => {
  test('GET /api/health returns 200', async () => {
    const response = await fetch('http://localhost:3000/api/health');
    expect(response.status).toBe(200);
  });
});
```

> Note: There is currently no `/api/health` route; this example is illustrative.

## Continuous Integration

GitHub Actions (`.github/workflows/ci.yml`) runs on pull requests and pushes to `main`:

- **Checks** (matrix) — ESLint + `tsc --noEmit` for the web and mobile apps, and backend typecheck.
- **Build** — `next build` for the web app.
- **Tests** — currently disabled (`if: false`); re-enable once a runner and scripts exist (see below).
- **Migrate & seed (Neon)** — on pushes to `main`, applies migrations and seeds a dedicated Neon preview branch using the `NEON_DB_URL_POOLED`/`NEON_DB_URL_UNPOOLED` secrets.

Lint uses a flat-config setup (`apps/web/eslint.config.mjs` with `typescript-eslint` + React Hooks/Refresh, and `apps/mobile/eslint.config.js` with `eslint-config-expo`). The web app's script is `eslint .` (not the legacy prompting `next lint`), and the mobile script is `eslint .` (not `expo lint`). CI fails on lint **errors**; pre-existing warning-only findings (e.g. unused vars, explicit `any`) are non-blocking until a wider cleanup pass.

## Code Quality
- **TypeScript** — `tsc --noEmit` via `npm run typecheck` (web + backend + mobile), run on every PR by CI
- **ESLint** — `eslint .` with flat configs in `apps/web` and `apps/mobile`, run on every PR by CI
- **Prettier** — configured (if applied in this workspace)

## Manual QA / Smoke Tests
The timetable API smoke tests described in `database.md` (missing org → 400, invalid UUID → 400, demo org → 200 + row persisted, unknown UUID → 404, list returns generated record) are a good manual/regression checklist.

## Notes
- No coverage thresholds are enforced yet.
- CI (GitHub Actions) runs lint + `npm run typecheck` + `next build` on every PR; tests are wired but disabled until a runner + scripts exist.
