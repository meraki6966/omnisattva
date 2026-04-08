# 10 — Railway Deployment

**Project:** Omnisattva Backend API  
**Platform:** Railway (railway.app)  
**Stack:** Node.js 18+ / Express / TypeScript / PostgreSQL

---

## What Was Configured

| File | Change |
|------|--------|
| `server/package.json` | Added `"engines": { "node": ">=18" }` |
| `server/Procfile` | `web: node dist/index.js` |
| `server/.railwayignore` | Excludes `node_modules`, `src`, `.env*` |
| `server/tsconfig.json` | Already outputs to `dist/` ✓ |
| `server/src/index.ts` | Already reads `process.env.PORT` ✓ |

---

## Step-by-Step Deployment

### 1. Push to GitHub

```bash
# In omnira/ (you just did this)
git remote add origin https://github.com/YOUR_USERNAME/omnisattva.git
git push -u origin main
```

### 2. Create a Railway Project

1. Go to **[railway.app](https://railway.app)** → **New Project**
2. Select **"Empty Project"**

### 3. Add PostgreSQL Database

1. In your project dashboard → **"+ New"** → **"Database"** → **"PostgreSQL"**
2. Railway provisions the DB and sets `DATABASE_URL` automatically — no manual copying needed for internal services

### 4. Add the Backend Service

1. **"+ New"** → **"GitHub Repo"**
2. Authorize Railway to access your GitHub account
3. Select the `omnisattva` repository
4. Railway will detect the repo — **do not deploy yet**, set config first

### 5. Configure the Service

In the service settings → **"Settings"** tab:

| Setting | Value |
|---------|-------|
| **Root Directory** | `/server` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |
| **Watch Paths** | `/server` |

### 6. Set Environment Variables

Go to the service → **"Variables"** tab → add each:

| Variable | Value |
|----------|-------|
| `NODE_ENV` | `production` |
| `JWT_SECRET` | *(generate a new one — see below)* |
| `CLIENT_URL` | `https://your-client-domain.com` *(update after frontend deploy)* |
| `DATABASE_URL` | Click **"+ Reference"** → select your PostgreSQL service → `DATABASE_URL` |

**To generate a secure JWT_SECRET**, run this in your terminal:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> **Note:** Do NOT use the JWT secret in this doc file — generate a fresh one just for yourself.

### 7. Deploy

Click **"Deploy"** (or push a new commit). Railway will:
1. Run `npm install && npm run build` (compiles TypeScript → `dist/`)
2. Start with `npm start` → `node dist/index.js`
3. Assign a public URL: `https://<service-name>.up.railway.app`

Watch the **"Deploy Logs"** tab for any errors.

---

## 8. Initialize the Database Schema

Once the PostgreSQL service is running:

### Option A — Railway CLI (recommended)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Run schema against Railway PostgreSQL
railway run --service your-db-service psql $DATABASE_URL -f server/src/models/schema.sql
railway run --service your-db-service psql $DATABASE_URL -f server/src/models/seed.sql
```

### Option B — Via npm scripts (from local machine)

```bash
# Copy your Railway DATABASE_URL from the Variables tab, then:
cd server
DATABASE_URL="postgresql://..." npm run db:init
DATABASE_URL="postgresql://..." npm run db:seed
```

### Option C — Railway PostgreSQL Connect Tab

1. In the PostgreSQL service → **"Connect"** tab → copy the **Public URL**
2. Open TablePlus / psql / DBeaver with that URL
3. Run `server/src/models/schema.sql` then `server/src/models/seed.sql`

---

## 9. Get Your Production API URL

After deployment completes:

1. Go to your backend service → **"Settings"** → **"Networking"**
2. Click **"Generate Domain"** if not already set
3. Your API base URL will be: `https://<service-name>.up.railway.app`
4. Test it: `curl https://<service-name>.up.railway.app/api/health`

---

## 10. Update the Client

Once you have your production API URL:

```bash
# In client/.env (for Vercel/Netlify deploy) or your hosting provider's env vars:
VITE_API_URL=https://<service-name>.up.railway.app/api
```

Then go back to Railway → backend service → **Variables** → update:
```
CLIENT_URL=https://your-deployed-client-url.vercel.app
```

---

## Environment Variables Reference

```env
# Required in Railway
DATABASE_URL=          # Auto-set by Railway PostgreSQL reference
JWT_SECRET=            # 64-char hex string (generate fresh)
NODE_ENV=production
CLIENT_URL=            # Your frontend URL (for CORS)

# Optional
PORT=                  # Railway sets this automatically — do NOT override
```

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Build fails: `tsc not found` | Check `typescript` is in `dependencies`, not just `devDependencies` — or Railway purges devDeps |
| `Cannot find module 'dist/index.js'` | Build step didn't run — check build command in Settings |
| CORS errors from client | `CLIENT_URL` env var is wrong or missing |
| DB connection refused | `DATABASE_URL` not set, or DB service not started |
| 503 on health check | Check deploy logs — usually a missing env var crash on startup |

> If Railway purges devDependencies before build: move `typescript` from devDependencies to dependencies, or add `NPM_CONFIG_PRODUCTION=false` as a Railway env var.

---

## Portfolio Notes

- **Zero-downtime deploys** — Railway redeploys on every push to `main`
- **Managed PostgreSQL** — automatic backups, connection pooling
- **Internal networking** — `DATABASE_URL` is resolved internally, no public DB exposure
- **Auto-HTTPS** — Railway provisions TLS automatically
