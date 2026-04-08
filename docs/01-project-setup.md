# Omnisattva — Project Setup Documentation
**Phase 1: Environment & Database Setup**
*Completed: April 5, 2026*
*Project: Omnisattva Mental Clarity App by Meraki is Love LLC*

---

## Overview

Omnisattva is a mental clarity and wellness app designed to guide users through daily check-ins, micro-practices (breathwork, grounding, visualization, gratitude, energy work), and journaling. This document covers the initial environment setup, database schema, seed data, and tech stack decisions made during Phase 1.

---

## Tech Stack

### Frontend
| Technology | Version | Role |
|---|---|---|
| React | 19.2 | UI framework |
| TypeScript | 5.9 | Type safety |
| Vite | 8.0 | Build tool / dev server |
| React Router | 7.14 | Client-side routing |
| Axios | 1.14 | HTTP client |
| Capacitor | (configured) | Native mobile (iOS/Android) target |

### Backend
| Technology | Version | Role |
|---|---|---|
| Node.js | 24.x | Runtime |
| Express | 5.2 | HTTP server framework |
| TypeScript | 6.0 | Type safety |
| ts-node + nodemon | latest | Dev server with hot reload |
| pg | 8.20 | PostgreSQL client |
| jsonwebtoken | 9.0 | JWT authentication |
| bcryptjs | 3.0 | Password hashing |
| dotenv | 17.4 | Environment variable management |

### Database
| Technology | Version | Role |
|---|---|---|
| PostgreSQL | 17.9 | Primary relational database |

### Infrastructure
- **OS:** Windows 11 with PostgreSQL 17 installed via winget
- **Dev Ports:** Backend on `5000`, Frontend on `5173`

---

## Environment Configuration

### server/.env
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/omnisattva
JWT_SECRET=<64-byte hex secret>
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### client/.env
```
VITE_API_URL=http://localhost:5000/api
```

Both files were created from their respective `.env.example` templates. The JWT secret was generated using Node.js `crypto.randomBytes(64)`.

---

## Database Schema

The `omnisattva` PostgreSQL database contains 6 tables and 1 custom ENUM type.

### Custom Type
```sql
CREATE TYPE practice_category AS ENUM (
  'breathwork', 'grounding', 'visualization',
  'reflection', 'gratitude', 'energy'
);
```

### Tables

#### `users`
Stores registered user accounts with streak tracking.
- `id` UUID (PK, auto-generated)
- `email` VARCHAR(255), unique
- `password_hash` VARCHAR(255)
- `display_name`, `avatar_url`
- `current_streak`, `longest_streak` — integer counters
- `last_checkin_date` DATE
- Timestamps: `created_at`, `updated_at`

#### `checkins`
Daily clarity check-ins — one per user per day.
- `id` UUID (PK)
- `user_id` UUID (FK → users, CASCADE DELETE)
- `mind_level`, `heart_level`, `energy_level` — INTEGER 1–5 with CHECK constraint
- `checkin_date` DATE — UNIQUE per user
- `created_at`

#### `practices`
The micro-practices content library (seeded with 15 practices).
- `id` UUID (PK)
- `title`, `description`, `text_content` — practice metadata and full script
- `category` — practice_category ENUM
- `duration_seconds` INTEGER
- `audio_url` TEXT (nullable, for future audio feature)
- `icon` VARCHAR(10) — emoji icon
- `sort_order`, `is_active`, `created_at`

#### `practice_completions`
User completion tracking for practices.
- `id` UUID (PK)
- `user_id` UUID (FK → users), `practice_id` UUID (FK → practices)
- `completed_at` TIMESTAMP WITH TIME ZONE

#### `journal_entries`
User journal — one entry per day (can be updated).
- `id` UUID (PK)
- `user_id` UUID (FK → users)
- `content` TEXT
- `entry_date` DATE
- Timestamps: `created_at`, `updated_at`

#### `daily_insights`
Rotating inspirational reflections (seeded with 30).
- `id` UUID (PK)
- `text` TEXT
- `source` VARCHAR(200) — defaults to "Omnisattva Daily Reflection"
- `display_date` DATE (nullable — for date-specific delivery)
- `sort_order`, `is_active`, `created_at`

### Performance Indexes
```sql
CREATE INDEX idx_checkins_user_date      ON checkins(user_id, checkin_date DESC);
CREATE INDEX idx_journal_user_date       ON journal_entries(user_id, entry_date DESC);
CREATE INDEX idx_completions_user        ON practice_completions(user_id, completed_at DESC);
CREATE INDEX idx_insights_date           ON daily_insights(display_date);
CREATE INDEX idx_practices_category      ON practices(category, is_active);
```

---

## Seed Data Summary

### 15 Micro-Practices (6 categories)

| # | Title | Category | Duration |
|---|---|---|---|
| 1 | Ocean Breath | breathwork | 3 min |
| 2 | Box Breathing | breathwork | 2 min |
| 3 | Sunrise Breath | breathwork | 2.5 min |
| 4 | Root & Rise | grounding | 2 min |
| 5 | Five Senses Reset | grounding | 2 min |
| 6 | Stone in the Stream | grounding | 3 min |
| 7 | Inner Light | visualization | 3 min |
| 8 | The Sacred Room | visualization | 3 min |
| 9 | Future Self | visualization | 3 min |
| 10 | Morning Intention | gratitude | 2 min |
| 11 | Gratitude Flow | gratitude | 2 min |
| 12 | Evening Release | gratitude | 2.5 min |
| 13 | Energy Scan | energy | 3 min |
| 14 | Hand Warmth | energy | 2 min |
| 15 | Aura Cleanse | energy | 2.5 min |

Each practice includes a full guided script in `text_content` (100–300 words), an emoji icon, and sort order.

### 30 Daily Insights
Rotating inspirational reflections authored for the Omnisattva brand voice. Examples:
- *"Clarity is not the absence of noise — it is the stillness you carry through it."*
- *"You are not behind. You are exactly where your soul needs you to be."*
- *"Your breath is the bridge between who you are and who you are becoming."*

All 30 are assigned sequential `sort_order` values (1–30) with no fixed `display_date`, allowing the app to cycle or randomize them.

---

## API Routes

The server exposes the following route groups:

| Route | Auth | Description |
|---|---|---|
| `GET /api/health` | Public | Health check |
| `POST /api/auth/register` | Public | User registration |
| `POST /api/auth/login` | Public | JWT login |
| `GET/POST /api/checkins` | JWT required | Daily clarity check-ins |
| `GET /api/practices` | JWT required | Fetch micro-practices library |
| `GET/POST /api/journal` | JWT required | Journal entries |
| `GET /api/insights` | JWT required | Daily insights |

Authentication uses JWT Bearer tokens via the `authMiddleware` applied to all protected routes.

---

## Verification

After setup, the following was confirmed working:

- `npm install` — 0 vulnerabilities in both `/client` and `/server`
- Database created: `omnisattva` on `localhost:5432`
- Schema applied: 6 tables + 5 indexes created
- Seed data loaded: 15 practices + 30 insights (INSERT 0 15, INSERT 0 30)
- Backend health check: `GET http://localhost:5000/api/health` → `{"status":"ok","app":"Omnisattva API","version":"1.0.0"}`
- Frontend dev server: `http://localhost:5173` → React app served via Vite

---

## Key Design Decisions

1. **PostgreSQL over SQLite** — The app uses UUIDs as primary keys, ENUMs for categories, and will eventually need concurrent user access. PostgreSQL provides the type system and scalability for this.

2. **JWT authentication** — Stateless auth fits the intended mobile-first deployment via Capacitor. No server-side sessions to manage.

3. **Separate client/server structure** — The frontend and backend are decoupled, enabling independent deployment (e.g., Vercel for client, Railway/Render for server) and future native mobile builds via Capacitor.

4. **Express 5** — Used the latest major version for improved async error handling (no need for `try/catch` around every async route handler).

5. **UUID primary keys** — All tables use `gen_random_uuid()` for PKs to avoid sequential ID enumeration and support future distributed/sharded deployments.

6. **Seed data as SQL** — Practices and insights are seeded via raw `.sql` files rather than a migration tool, keeping the setup simple and the content readable and editable without a build step.
