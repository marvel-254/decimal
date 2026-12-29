# Debugging Document

## Overview
This document covers debugging strategies, tools, and procedures for the Decimal project.

## Debugging Methodologies

### Logging Strategies
- **Structured logging** — include request IDs, user IDs, and operation context.
- **Log levels** — `error`, `warn`, `info`, `debug`, `trace`.
- Current route handlers log with `console.error` (e.g. `"Login error:"`, `"GET /api/attendance failed:"`); there is no structured logger or centralized error service wired in yet.

## Common Debugging Scenarios

### Backend / API Debugging
```bash
# Start the web dev server
npm run dev:web

# View the Next.js server logs (terminal running `next dev`)
# For production builds, deploy with Vercel and use `vercel logs <deployment>`

# Connect to Neon and inspect data
psql "$DATABASE_URL_UNPOOLED"

# Check migration status
cd backend && npm run db:migrate
```

> Note: There is no `npx neon db logs` / `npx neon query` CLI equivalent in use. Use the Neon dashboard/CLI for connection and log queries, or query directly with `psql`.

### Database Debugging
```bash
# Apply the latest migrations
cd backend && npm run db:migrate

# Inspect schema and tables
psql "$DATABASE_URL_UNPOOLED" -c "\dt"

# Explain a query (via psql)
psql "$DATABASE_URL_UNPOOLED" -c "EXPLAIN ANALYZE SELECT ..."
```

### Frontend Debugging
```bash
# Source maps / build debugging
npm --prefix apps/web run build
```
- Use Chrome DevTools: Network tab for API calls, Console for JS errors, Performance for rendering.
- Remote debugging: attach the browser/Node inspector (`next` supports `--inspect` via the dev server when needed).

### Mobile Debugging
```bash
# Start Expo dev server
npm run dev:mobile

# Open the in-app debugger or press `j` to open JS inspector
```

## Error Tracking
- No Sentry or external error-tracking service is currently integrated.
- Use stack traces from the browser Console and Next.js server logs.
- Recommended follow-up: add Sentry (or similar) for both web and mobile.

## Debugging Tools

### CLI Tools
```bash
# System resources
top
htop
vmstat

# Network debugging
ss
tcpdump

# Database tooling
psql
npx postgres --version   # if a local postgres client is installed
```

### Integrated Debugging
- **VS Code Debugger** — breakpoints, watch expressions
- **Chrome DevTools** — live editing, network inspection
- **Expo dev tools** — mobile debugging

## Database Debugging
```bash
# View Neon connection status / environment
neon status

# Apply and verify migrations
cd backend && npm run db:migrate && npm run db:seed
```

## Debugging Workflow
1. Reproduce the issue locally with `npm run dev:web`.
2. Check the browser Network tab and the Next.js server terminal for errors.
3. Inspect the relevant route handler (`apps/web/src/app/api/**/route.ts`).
4. Query the database with `DATABASE_URL_UNPOOLED` to verify data.
5. Fix and verify; add a regression test if a test suite exists.
