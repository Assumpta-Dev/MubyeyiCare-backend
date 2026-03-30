# MubyeyiCare Backend API

Smart Maternal & Child Health Assistant — Node.js + TypeScript + Prisma

---

## Project Structure

```
mubyeyicare-backend/
├── prisma/
│   ├── schema.prisma          # Full database schema (20+ models)
│   └── seed.ts                # Database seed data (admin, tips, workers)
│
├── src/
│   ├── config/
│   │   ├── env.ts             # Zod-validated environment variables
│   │   ├── logger.ts          # Winston logger
│   │   └── prisma.ts          # Prisma client singleton
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── mother.controller.ts
│   │   ├── child.controller.ts
│   │   ├── health.controller.ts
│   │   ├── payment.controller.ts
│   │   ├── insight.controller.ts
│   │   └── chat.controller.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts        # JWT, bcrypt, OTP, refresh tokens
│   │   ├── mother.service.ts      # Profile, pregnancy, ANC, mood
│   │   ├── child.service.ts       # Child, growth, feeding, activity, cry
│   │   ├── health.service.ts      # Symptoms, rule engine, mental health, tips
│   │   ├── payment.service.ts     # Carrier billing (MTN/Airtel), subscriptions
│   │   ├── insight.service.ts     # B2G aggregated district reports
│   │   └── chat.service.ts        # Premium specialist chat sessions
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.ts     # JWT Bearer token verification
│   │   ├── authorize.middleware.ts # Role-based access control
│   │   ├── validate.middleware.ts  # Zod request body validation
│   │   ├── error.middleware.ts     # Global error + Prisma error handling
│   │   ├── rate-limit.middleware.ts # Global / auth / payment rate limits
│   │   └── request-logger.middleware.ts
│   │
│   ├── routes/
│   │   ├── index.ts               # Mounts all routers under /api/v1
│   │   ├── auth.routes.ts
│   │   ├── mother.routes.ts
│   │   ├── child.routes.ts
│   │   ├── health.routes.ts
│   │   ├── payment.routes.ts
│   │   ├── insight.routes.ts
│   │   └── chat.routes.ts
│   │
│   ├── validators/                # Zod schemas per domain
│   │   ├── auth.validator.ts
│   │   ├── mother.validator.ts
│   │   ├── child.validator.ts
│   │   ├── health.validator.ts
│   │   ├── payment.validator.ts
│   │   └── insight.validator.ts
│   │
│   ├── types/                     # All TypeScript DTOs and interfaces
│   │   ├── index.ts
│   │   ├── auth.types.ts
│   │   ├── mother.types.ts
│   │   ├── child.types.ts
│   │   ├── health.types.ts
│   │   ├── payment.types.ts
│   │   ├── insight.types.ts
│   │   └── common.types.ts
│   │
│   ├── utils/
│   │   ├── errors.ts              # AppError, NotFoundError, etc.
│   │   ├── jwt.helper.ts          # Generate / verify access & refresh tokens
│   │   ├── mno-api.helper.ts      # Mock MTN/Airtel carrier billing API
│   │   ├── rule-engine.ts         # Symptom → alert level logic
│   │   ├── age.helper.ts          # Child age group + pregnancy stage helpers
│   │   └── response.helper.ts     # Standardised ApiResponse builder
│   │
│   ├── jobs/
│   │   ├── scheduler.ts           # node-cron job registration
│   │   ├── anc-reminder.job.ts    # Daily: remind mothers to complete ANC visits
│   │   └── insight-aggregation.job.ts  # Weekly: auto-generate district reports
│   │
│   ├── app.ts                     # Express app setup
│   └── server.ts                  # Entry point, DB connect, graceful shutdown
│
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/v1/auth/register` | Public | Register with phone + password |
| POST | `/api/v1/auth/verify-otp` | Public | Verify phone with OTP |
| POST | `/api/v1/auth/login` | Public | Login, receive JWT tokens |
| POST | `/api/v1/auth/refresh` | Public | Refresh access token |
| POST | `/api/v1/auth/logout` | Public | Invalidate refresh token |
| POST | `/api/v1/mothers` | MOTHER | Create mother profile |
| GET | `/api/v1/mothers` | MOTHER | Get own profile |
| PATCH | `/api/v1/mothers` | MOTHER | Update profile |
| POST | `/api/v1/mothers/pregnancies` | MOTHER | Start new pregnancy record |
| POST | `/api/v1/mothers/anc-visits` | MOTHER | Log an ANC visit |
| POST | `/api/v1/mothers/mood` | MOTHER | Log mood (Happy/Sad/Stressed…) |
| POST | `/api/v1/children` | MOTHER | Add a child |
| POST | `/api/v1/children/growth` | MOTHER | Record growth (weight/height) |
| POST | `/api/v1/children/feeding` | MOTHER | Log feeding session |
| POST | `/api/v1/children/cry-analysis` | MOTHER | Submit cry pattern |
| POST | `/api/v1/health/symptoms` | MOTHER | Log symptoms → rule engine fires |
| GET | `/api/v1/health/alerts` | MOTHER | Get active health alerts |
| POST | `/api/v1/health/mental-health` | MOTHER | Trigger mental health session |
| GET | `/api/v1/health/nutrition-tips` | MOTHER | Stage/age-based nutrition tips |
| GET | `/api/v1/health/tips` | MOTHER | Free weekly tips |
| POST | `/api/v1/payments/initiate` | MOTHER | Initiate carrier billing |
| POST | `/api/v1/payments/callback` | Public (MNO) | MTN/Airtel webhook |
| GET | `/api/v1/payments/subscription` | MOTHER | Check feature unlock status |
| GET | `/api/v1/chat/specialists` | MOTHER | List available nurses/specialists |
| POST | `/api/v1/chat/sessions` | MOTHER (Premium) | Start specialist chat |
| POST | `/api/v1/chat/sessions/:id/messages` | MOTHER/HW | Send message |
| GET | `/api/v1/insights/dashboard` | ADMIN/NGO | Public health dashboard stats |
| GET | `/api/v1/insights/reports` | ADMIN/NGO | District trend reports |
| POST | `/api/v1/insights/reports` | ADMIN | Generate new insight report |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL and secrets

# 3. Run Prisma migrations
npm run db:migrate

# 4. Generate Prisma client
npm run db:generate

# 5. Seed the database
npm run db:seed

# 6. Start development server
npm run dev
```

---

## Revenue Architecture (Tri-Tier)

| Tier | Model | Implementation |
|------|-------|----------------|
| B2C | Freemium + Carrier Billing | `payment.service.ts` → MTN/Airtel MoMo API |
| B2G/B2B | Public Health Dashboard | `insight.service.ts` → `InsightReport` table |
| B2B | RSSB Prevention Fee | `anc-reminder.job.ts` tracks ANC completion |

---

## Background Jobs

| Job | Schedule | Purpose |
|-----|----------|---------|
| `anc-reminder.job` | Daily at 8:00 AM | Reminds mothers with < 4 ANC visits |
| `insight-aggregation.job` | Every Monday 6:00 AM | Auto-generates district health reports |
