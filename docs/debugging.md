# Debugging Document

## Overview
This document covers debugging strategies, tools, and procedures for the Decimal project.

## Debugging Methodologies

### Logging Strategies
- **Structured Logging** - JSON format for all logs
- **Context-Aware Logging** - Include request IDs, user IDs, operation context
- **Log Levels** - error, warn, info, debug, trace

### Common Debugging Scenarios

#### Backend Debugging
```bash
# Run backend with debug mode
npm run dev -- --debug

# View Neon database logs
npx neon db logs

# Debug database queries
npx neon query --explain

# Check function logs
vercel logs
```

#### Frontend Debugging
```bash
# Source map debugging
npm run build -- --source-map

# Chrome DevTools
# - Network tab for API calls
# - Console for JavaScript errors
# - Performance tab for rendering

# Remote debugging
npm run debug -- --port=9229
```

### Error Tracking
- **Sentry** - Error monitoring and tracking
- **Stack traces** - Full error context
- **Error boundaries** - Graceful error handling

### Debugging Tools

#### CLI Tools
```bash
# Check system resources
top
htop
vmstat
iotop

# Network debugging
netstat
ss
tcpdump

# Database debugging
npx neon status
npx postgres --version
```

#### Integrated Debugging
- **VS Code Debugger** - Breakpoints, watch expressions
- **Chrome DevTools** - Live editing, network inspection
- **Sentry Dashboard** - Error monitoring, performance tracking
- **Vercel Analytics** - Frontend performance monitoring