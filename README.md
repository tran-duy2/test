# UniIdeas (COMP1640)

Full-stack idea management system:
- `frontend`: React + TypeScript + Vite
- `backend`: Node.js + Express + MongoDB

## 1) Clone project

```bash
git clone https://github.com/trongnghia9/COMP_1640
cd COMP_1640
```

## 2) Run in local host mode (without Docker)

### 2.1 Prerequisites
- Node.js 20+ (recommended: latest LTS)
- npm 10+
- MongoDB running locally (or reachable by URI)

### 2.2 Setup environment files

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env`:
- `PORT`: backend port (default `3000`)
- `MONGODB_URI`: local Mongo URI (example: `mongodb://127.0.0.1:27017/comp1640`)
- `CORS_ORIGIN`: allowed frontend origins (comma-separated)
- `JWT_SECRET`: strong random secret
- `JWT_EXPIRES_IN`: token TTL (example: `1h`)
- `SEED_PASSWORD`: shared password used by seed scripts
- `SEED_ADMIN_EMAIL` (optional)
- `SEED_ADMIN_DISPLAY_NAME` (optional)

Update `frontend/.env`:
- `VITE_API_URL`: backend URL (example: `http://localhost:3000`)
- `VITE_DEV_PROXY_TARGET`: backend URL for Vite proxy (example: `http://localhost:3000`)
- `FRONTEND_PORT`: frontend dev port (default `5173`)
- `VITE_APP_TITLE`: app title shown in UI

### 2.3 Install and run

Terminal 1:
```bash
cd backend
npm install
npm run dev
```

Terminal 2:
```bash
cd frontend
npm install
npm run dev
```

Default URLs:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000`

## 3) Run in Docker mode

### 3.1 Choose compose file

- `compose.example.yml`: standard ports (`frontend:5173`, `backend:3000`, `mongo:27017`)
- `compose.yml`: alternative ports (`frontend:5175`, `backend:3002`, `mongo:27019`)

### 3.2 Setup env files

Docker backend container connects to Mongo service `mongo`, so keep:
- `backend/.env` -> `MONGODB_URI=mongodb://mongo:27017/comp1640`

Create envs if missing:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

For `compose.example.yml`, set frontend backend URL to:
- `VITE_API_URL=http://localhost:3000`
- `VITE_DEV_PROXY_TARGET=http://localhost:3000`

For `compose.yml`, set:
- `VITE_API_URL=http://localhost:3002`
- `VITE_DEV_PROXY_TARGET=http://localhost:3002`

### 3.3 Start stack

Using standard ports:
```bash
docker compose -f compose.example.yml up -d
```

Or using alternative ports:
```bash
docker compose -f compose.yml up -d
```

Stop stack:
```bash
docker compose -f compose.example.yml down
# or
docker compose -f compose.yml down
```

## 4) Seed data

### 4.1 Why seed scripts exist

Seed scripts provide consistent development data so everyone can run and test the same scenarios quickly:
- users/roles/accounts
- departments
- academic years
- categories
- terms consent
- sample ideas/comments/votes/views/reports/notifications

### 4.2 One master seed script (recommended)

From `backend` folder:
```bash
npm run seed:all
```

This now runs a single orchestrator script: `backend/scripts/seed-all.js`.

### 4.3 Optional seed modes (same master script)

```bash
# Only base role accounts
npm run seed:all -- accounts

# Foundation data (accounts + departments + years + categories + config)
npm run seed:all -- foundation

# Full dataset (foundation + sample business data)
npm run seed:all -- full
```

You can also use env:
```bash
SEED_MODE=foundation npm run seed:all
```

### 4.4 Notes
- Seed is idempotent for core entities (upsert-based).
- Keep `SEED_PASSWORD` set before running seed.
- Existing individual seed scripts are still available, but `seed:all` is the main entry point.

### 4.5 Seeded user accounts

After running `npm run seed:all` (or `accounts`/`foundation` modes), these default accounts are created/upserted:

| Role | Email (default) | Display Name |
|---|---|---|
| ADMIN | `admin@uni.edu` (or `SEED_ADMIN_EMAIL`) | `System Admin` (or `SEED_ADMIN_DISPLAY_NAME`) |
| QA_MANAGER | `qa.manager@uni.edu` | `QA Manager` |
| QA_COORDINATOR | `qa.coordinator.it@uni.edu` | `QA Coordinator IT` |
| STAFF | `staff.it@uni.edu` | `Academic Staff IT` |

Password for all seeded accounts:
- Uses `SEED_PASSWORD` from `backend/.env`.
- If missing, legacy fallback may still apply in code, but recommended setup is to always define `SEED_PASSWORD` explicitly.

## 5) Useful commands

### Backend
```bash
cd backend
npm run dev
npm run seed:all
npm test
```

### Frontend
```bash
cd frontend
npm run dev
npm run build
```
