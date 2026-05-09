# Setup Guide

Step-by-step instructions to run PrepAura locally on either supported backend.

| Requirement | Version |
|-------------|---------|
| Node.js | 20 LTS or newer |
| npm | 10+ (ships with Node 20) |
| MongoDB *(Express path)* | 6+ local **or** Atlas |
| Supabase project *(Supabase path)* | any free tier |
| Git | latest |

---

## 1. Clone the repository

```bash
git clone <your-fork-url> prepaura
cd prepaura
```

## 2. Pick one backend

PrepAura ships with two interchangeable data paths. Pick **A** *or* **B** for any given environment — running both at once is supported but not recommended outside experimentation.

---

## Path A — Supabase (default; client uses this out of the box)

### A.1 Create a Supabase project

1. Sign up at [supabase.com](https://supabase.com) and create a new project.
2. From **Project Settings → API**, copy:
   - **URL** → `VITE_SUPABASE_URL`
   - **`anon` public key** → `VITE_SUPABASE_PUBLISHABLE_KEY`

### A.2 Apply the schema

Open the SQL editor and run the DDL documented in [`SUPABASE_SCHEMA.md`](./SUPABASE_SCHEMA.md). Verify the tables in the dashboard:

```
profiles · mock_interviews · aptitude_tests · progress_tracking
interview_experiences · scores · ai_usage_log
```

> Enable **Row Level Security** on every table for production. Policy templates are listed in `SUPABASE_SCHEMA.md`.

### A.3 Run the client

```bash
cd client
cp .env.example .env.local
# edit .env.local with the values from A.1
npm install
npm run dev
```

The app is served at `http://localhost:5173`. Auth, profile, mocks, aptitude, progress, experiences, and admin pages all hit Supabase directly.

---

## Path B — Express + MongoDB

### B.1 Provision MongoDB

- **Local:** install MongoDB Community Server, ensure `mongod` is running on `27017`.
- **Atlas:** create a free cluster, allow your IP, copy the connection string.

### B.2 Configure & seed the API

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

| Variable | Example | Required | Notes |
|----------|---------|----------|-------|
| `PORT` | `5000` | no | API port |
| `NODE_ENV` | `development` | no | toggles morgan format & error stack |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/smart_interview_prep` | **yes** | full URI |
| `JWT_SECRET` | a long random string | **yes** | minimum 16 chars in production |
| `JWT_EXPIRES_IN` | `7d` | no | jsonwebtoken `expiresIn` |
| `CLIENT_URL` | `http://localhost:5173` | no | CORS allow-list |
| `OPENAI_API_KEY` | *(empty)* | no | enables real AI generation |
| `OPENAI_MODEL` | `gpt-4o-mini` | no | optional override |

Install, seed, and start:

```bash
npm install
npm run seed   # creates admin@prep.io / Admin123! and student@prep.io / Student123!
npm run dev    # node --watch on http://localhost:5000
```

Verify the API:

```bash
curl http://localhost:5000/api/health
# { "ok": true, "service": "smart-interview-prep-api" }
```

### B.3 Point the client at Express

The shipped client uses Supabase. To target Express instead, replace `client/src/services/db.js` with an Axios layer that mirrors the same exports. A minimal sketch:

```js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('prepaura_jwt')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const fetchProfile = () => api.get('/auth/me').then((r) => r.data.user)
// ...etc, mirroring db.js function names
```

Update `client/.env.local`:

```
VITE_API_URL=http://localhost:5000/api
```

If you want Vite to proxy `/api` to Express during development, add to `vite.config.js`:

```js
server: { proxy: { '/api': 'http://localhost:5000' } }
```

---

## 3. Optional · OpenAI integration

Both paths support real LLM generation transparently.

```bash
cd server
npm install openai
# server/.env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

Restart the API. `services/aiService.js` will attempt OpenAI first and fall back to deterministic banks on any error.

For the Supabase path, mirror the same logic in `client/src/utils/aiService.js`.

---

## 4. Common scripts

### `client/`

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Production bundle in `dist/` |
| `npm run preview` | Serve the production bundle |
| `npm run lint` | ESLint over `src/` |

### `server/`

| Command | Purpose |
|---------|---------|
| `npm run dev` | API in watch mode |
| `npm start` | Production entry |
| `npm run seed` | Idempotent seed (skips if accounts already exist) |

---

## 5. Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `[supabase] Missing VITE_SUPABASE_URL...` warning in browser | `.env.local` not loaded | Confirm file lives at `client/.env.local`; restart Vite |
| `JWT_SECRET missing or weak` warning at API boot | Default secret used | Set a long random string in `server/.env` |
| `Mongo connection failed` | URI / network / TLS | Check `MONGODB_URI`, IP allow-list (Atlas), or local `mongod` |
| `Forbidden — insufficient role` | Logged in as student hitting `/admin/*` | Sign in as the seeded admin |
| Aptitude submit returns `0` | Missing `responses[].questionId` | Match the IDs returned by `/aptitude/start` |
| Tailwind classes missing | v4 plugin not picked up | Ensure `@tailwindcss/vite` is in `vite.config.js` and `index.css` imports it |

---

## 6. Tear down

```bash
# stop processes
ctrl+c in each terminal

# wipe local Mongo data (destructive!)
mongosh --eval 'use smart_interview_prep; db.dropDatabase()'

# wipe Supabase data
# Supabase Dashboard → Table Editor → truncate the tables
```

You're ready to ship.
