# Setup Document

## Overview
This document covers the setup requirements, installation, and configuration for the Decimal project.

## Prerequisites

### System Requirements
- **Node.js**: v18 or higher
- **npm**: v9 or higher
- **Git**: Latest version
- **PostgreSQL**: 14 or higher (Neon Cloud recommended)
- **Modern Browser**: Chrome, Firefox, Safari, or Edge

### Development Tools
- **VS Code** - Recommended editor with extensions
- **Git** - Version control
- **Docker** - Optional for containerized development

## Installation

### Clone Repository
```bash
git clone https://github.com/marvel/Decimal.git
cd Decimal
```

### Install Dependencies
```bash
# Install root dependencies
npm install

# Install web app dependencies
cd apps/web
npm install
```

### Environment Configuration
```bash
# Copy example environment files
cp .env.example .env.local

# Edit .env.local with your configuration
# See .env.example for required variables
```

### Database Setup (Neon)
```bash
# Neon Database connection string
DATABASE_URL=postgresql://neondb_owner:your_password@ep-[region]-pooler.[postgres].neon.tech/neondb?sslmode=direct

# Apply database schema
npx neon db push

# Verify connection
npx neon db status
```

### Development Server
```bash
# Start development environment
npm run dev

# Access the application
# Web: http://localhost:3000
# API: http://localhost:3000/api
```

## Configuration Files

### Root Configuration
- `package.json` - Root dependencies and scripts
- `skills-lock.json` - Agent skills configuration
- `.env.local` - Local environment variables
- `.env.example` - Example environment variables

### Web Application Configuration
- `apps/web/package.json` - Web app dependencies
- `apps/web/next.config.js` - Next.js configuration
- `apps/web/.env.local` - Web-specific environment variables

### Database Configuration
- NeonDB connection string in `.env.local`
- Prisma schema (if using): `prisma/schema.prisma`
- SQL migrations in `drizzle/` or `prisma/migrations/`

## Available Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "test": "jest",
  "test:unit": "jest --testPathPattern=unit",
  "test:integration": "jest --testPathPattern=integration",
  "test:e2e": "cypress run",
  "lint": "eslint .",
  "lint:fix": "eslint . --fix",
  "format": "prettier --write .",
  "db:push": "npx neon db push",
  "db:status": "npx neon db status"
}
```

## Deployment

### Production Build
```bash
npm run build
npm run start
```

### Vercel Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
vercel --prod
```

### Docker Deployment
```bash
# Build Docker image
docker build -t decimal .

# Run container
docker run -p 3000:3000 decimal
```

### Neon Database Setup
```bash
# Create Neon project at neon.tech
# Update DATABASE_URL in .env.local
# Run migrations
npx neon db push
```