# PrepAura — AI-Powered Smart Interview Preparation Platform

A full-stack reference application that helps students **prepare for interviews**, run **AI-scaffolded mock sessions**, practice **aptitude lanes** with timers, **track progress**, **share interview stories**, and gives admins a **moderation cockpit** with usage analytics.

---

## Tech stack

| Layer       | Technology |
|-------------|-----------|
| Frontend    | React 19 (Vite), Tailwind CSS v4, Framer Motion, React Router v7, Recharts |
| Backend (A) | Node.js, Express 5, JWT auth, bcryptjs, express-validator, MVC layout |
| Backend (B) | Supabase (Postgres + Auth) — used directly by the client |
| Database    | MongoDB + Mongoose **or** Supabase Postgres |
| AI          | Pluggable `aiService` (deterministic fallback or OpenAI when `OPENAI_API_KEY` is set) |

> **Two interchangeable backends ship in this repo.** The React client talks to **Supabase** by default (`client/src/services/db.js`). The Express API in `server/` is a drop-in alternative for teams that prefer self-hosted Node + MongoDB. Pick one and ignore the other.

---

## Features

- **Authentication** — JWT (Express path) or Supabase Auth (Supabase path) with role-based access (`student` · `admin`)
- **Mock interviews** — tiered difficulty (Beginner · Intermediate · Advanced), timer per session, AI-generated question bank, heuristic answer scoring, persisted score history
- **Aptitude labs** — Quantitative · Logical Reasoning · Verbal lanes, hidden answer keys server-side, post-submit breakdown
- **Progress tracking** — per-topic percent + streak with upsert semantics; aggregated dashboard payload
- **Interview experiences** — community board with admin flag/remove moderation
- **AI module** — weak-area insights, topic recommendations, question previews; usage log
- **Profile** — skills, weak areas, resume URL, avatar
- **Admin cockpit** — counts, user management, experience moderation, AI usage feed
- **Animated UI** — glassmorphism, kinetic transitions, radial dashboard charts

---

## Quick start

### 1 — Clone & install

```bash
git clone <your-fork-url> prepaura
cd prepaura
```

### 2 — Choose your backend

#### Option A · Supabase (default — used by `client/`)

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the schema documented in [`docs/SUPABASE_SCHEMA.md`](./docs/SUPABASE_SCHEMA.md).
3. Configure the client:

   ```bash
   cd client
   cp .env.example .env.local
   # set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
   npm install
   npm run dev
   ```

The app runs at `http://localhost:5173`.

#### Option B · Express + MongoDB

1. Run a local MongoDB instance or create a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.
2. Configure & seed the API:

   ```bash
   cd server
   cp .env.example .env
   # edit .env — set MONGODB_URI and a strong JWT_SECRET (>=16 chars)
   npm install
   npm run seed   # creates demo accounts + sample data
   npm run dev    # starts API on http://localhost:5000
   ```

3. Point the client at the API by replacing `services/db.js` with an Axios layer that targets `http://localhost:5000/api` (see [`docs/API.md`](./docs/API.md) for endpoint contracts).

### Seed accounts (Express path)

| Role    | Email             | Password      |
|---------|-------------------|---------------|
| Admin   | `admin@prep.io`   | `Admin123!`   |
| Student | `student@prep.io` | `Student123!` |

> **Rotate these credentials before any non-local deployment.**

---

## Optional · OpenAI integration

Both backends ship with an AI service that falls back to deterministic question banks when no key is present.

```bash
# Express backend
cd server && npm install openai
# add to server/.env
# OPENAI_API_KEY=sk-...
# OPENAI_MODEL=gpt-4o-mini
```

For the Supabase path, the client-side `utils/aiService.js` exports the same contract — point it at OpenAI by replacing the dummy generators.

---

## Documentation

| File | Purpose |
|------|---------|
| [docs/SETUP.md](./docs/SETUP.md) | Step-by-step install & environment guide |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System diagrams, request lifecycle, AI swap surface |
| [docs/API.md](./docs/API.md) | REST endpoint reference for the Express backend |
| [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) | MongoDB collections & shapes |
| [docs/SUPABASE_SCHEMA.md](./docs/SUPABASE_SCHEMA.md) | Postgres tables consumed by the client |
| [docs/FOLDER_STRUCTURE.md](./docs/FOLDER_STRUCTURE.md) | Annotated repository tree |

---

## Scripts

### Server (`server/`)

| Script | Action |
|--------|--------|
| `npm run dev` | Watch mode (`node --watch`) |
| `npm start` | Production entry |
| `npm run seed` | Create demo accounts and starter content |

### Client (`client/`)

| Script | Action |
|--------|--------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production bundle |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint |

---

## Production hardening checklist

- HTTPS everywhere; HSTS at the edge.
- Strong, rotated `JWT_SECRET` stored in a real secrets manager.
- Rate limit `/auth/login` and `/auth/register` (e.g. `express-rate-limit`).
- Tighten Helmet CSP and `CORS` origins (`CLIENT_URL` only).
- Move JWT storage from `localStorage` → HTTP-only `Secure` cookies + CSRF tokens for the Express path.
- Enable Supabase Row Level Security on every table for the Supabase path.
- Scan resume uploads if `resumeUrl` becomes a binary upload field.
- Add structured logging (pino/winston) and a metrics endpoint.

---

## License

MIT — see individual `package.json` files. Built as an academic / portfolio-grade, AI-ready, premium-UI starter for interview-prep products.
