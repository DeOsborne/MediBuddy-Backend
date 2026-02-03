# MediBuddy

A mobile-first PWA for medication reminders, symptom logging, and consultation summaries.

## Project Structure

```markdown
MediBuddy/
├── docker-compose.yml          # Local dev: Express + Mongo + Redis
├── frontend/                   # React + JavaScript PWA
├── backend/                    # Node.js + Express API
├── openapi/                    # Shared API contract
└── .github/workflows/          # CI/CD pipelines
```

## Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- npm or yarn

### Local Development

1. **Start infrastructure** (MongoDB + Redis):

   ```bash
   docker-compose up -d mongo redis
   ```

2. **Backend**:

   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```

3. **Frontend**:

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

4. **Full stack** (recommended):

   ```bash
   docker-compose up --build
   ```

### Storybook

```bash
cd frontend
npm run storybook
```

### Testing

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
cd frontend && npx playwright test
```

## Environment Variables

See `.env.example` files in `frontend/` and `backend/` directories.

## Phase-1 MVP Features

- ✅ Medication reminders (push + SMS fallback)
- ✅ One-tap symptom logging (severity + optional note/voice)
- ✅ Consultation summaries (PDF export/share)
- ✅ Caregiver management
- ✅ Offline-first sync
- ✅ Consent/privacy flows

## Out of Scope

- ❌ Medical diagnosis
- ❌ Provider integrations
- ❌ Device integrations
- ❌ Payments

## License

Proprietary - All rights reserved
