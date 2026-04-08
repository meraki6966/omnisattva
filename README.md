# 🌿 Omnisattva — Clarity from the inside out

**A mental clarity and spiritual wellness app by Meraki is Love**

Omnisattva helps users find daily clarity through guided check-ins, micro-practices (breathwork, grounding, visualization, gratitude, energy work), journaling, and soulful daily reflections.

---

## Tech Stack

- **Frontend:** React + TypeScript (Vite)
- **Backend:** Express + TypeScript
- **Database:** PostgreSQL
- **Mobile:** Capacitor (iOS + Android)
- **Deployment:** Railway (backend) + Vercel or Capacitor native builds

---

## Quick Start

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Set up the database
Create a PostgreSQL database called `omnisattva`, then:
```bash
cp server/.env.example server/.env
# Edit server/.env with your database URL and JWT secret
```

Initialize the schema and seed data:
```bash
npm run db:reset
```

### 3. Run development servers

**Terminal 1 — Backend:**
```bash
npm run dev:server
```

**Terminal 2 — Frontend:**
```bash
npm run dev:client
```

The app will be available at `http://localhost:5173`

---

## Project Structure

```
omnisattva/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── BottomNav.tsx
│   │   │   ├── CheckInCard.tsx
│   │   │   ├── DailyInsight.tsx
│   │   │   ├── JournalInput.tsx
│   │   │   └── SuggestedPractice.tsx
│   │   ├── hooks/
│   │   │   └── useAuth.tsx     # Auth context + provider
│   │   ├── pages/
│   │   │   ├── AuthPage.tsx
│   │   │   ├── HomePage.tsx
│   │   │   ├── JournalPage.tsx
│   │   │   ├── PracticeDetailPage.tsx
│   │   │   ├── PracticesPage.tsx
│   │   │   └── ProfilePage.tsx
│   │   ├── styles/
│   │   │   └── global.css      # Omnisattva design tokens
│   │   ├── utils/
│   │   │   └── api.ts          # Axios config
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── capacitor.config.ts
│   └── index.html
├── server/                    # Express backend
│   └── src/
│       ├── middleware/
│       │   └── auth.ts         # JWT authentication
│       ├── models/
│       │   ├── schema.sql      # Database schema
│       │   └── seed.sql        # 15 practices + 30 daily insights
│       ├── routes/
│       │   ├── auth.ts         # Register, login, profile, delete
│       │   ├── checkins.ts     # Daily clarity check-ins + streaks
│       │   ├── insights.ts     # Rotating daily reflections
│       │   ├── journal.ts      # Journal CRUD
│       │   └── practices.ts    # Practice library + suggestions
│       ├── utils/
│       │   └── db.ts           # PostgreSQL connection
│       └── index.ts            # Server entry point
└── package.json               # Root scripts
```

---

## MVP Features

- ✅ User auth (email/password)
- ✅ Daily Clarity Check-In (Mind / Heart / Energy)
- ✅ Streak tracking
- ✅ 15 guided micro-practices with text content
- ✅ Smart practice suggestions based on check-in
- ✅ Clarity Journal with history
- ✅ 30 rotating daily reflections
- ✅ Delete account (Apple requirement)
- ✅ Earth tones + ocean blue design system
- ✅ Capacitor-ready for iOS + Android

## Phase 2 (Planned)

- Audio recordings for each practice
- Ei-Core AI journal reflection
- Push notifications (daily reminders)
- Google OAuth
- In-App Purchases (premium tier)
- Check-in history visualization

---

## Deployment

### Backend (Railway)
```bash
cd server
npm run build
# Deploy dist/ to Railway with DATABASE_URL and JWT_SECRET env vars
```

### Mobile (Capacitor)
```bash
cd client
npm run build
npx cap add ios
npx cap add android
npx cap sync
npx cap open ios    # Opens in Xcode
npx cap open android # Opens in Android Studio
```

---

## Brand

- **App Name:** Omnisattva
- **Tagline:** Clarity from the inside out
- **Parent Brand:** Meraki is Love LLC
- **Palette:** Sage (#8B9E7C) · Ocean (#6B8EAE) · Cream (#F5F0E8) · Warm Brown (#8B6F4E) · Gold (#C4A96A)
- **Typography:** Cormorant Garamond (display) + DM Sans (body)

---

*Built with soul by Meraki is Love*
