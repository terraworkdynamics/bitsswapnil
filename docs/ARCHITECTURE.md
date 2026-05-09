# Architecture — PrepAura

PrepAura is a small-but-realistic SaaS reference. The codebase ships with **two interchangeable backends**:

- **Backend A** — Node.js / Express 5 + MongoDB / Mongoose (`server/`).
- **Backend B** — Supabase (Postgres + Auth) consumed directly by the React client (`client/src/services/db.js`).

The frontend is identical for both paths thanks to a thin `db.js` abstraction.

---

## 1. System context (Supabase path — default)

```mermaid
flowchart LR
  subgraph Client["React SPA (Vite)"]
    UI["Pages + Components"]
    CTX["AuthContext"]
    DB["services/db.js"]
    AI["utils/aiService.js"]
  end
  subgraph Supabase["Supabase Project"]
    AUTH["Auth (GoTrue)"]
    PG[("Postgres tables")]
    RLS["Row Level Security"]
  end
  Client -->|"@supabase/supabase-js"| AUTH
  Client -->|"REST/GraphQL via SDK"| PG
  PG --> RLS
  AI -.->|"optional OpenAI"| OAI["External LLM"]
```

## 2. System context (Express path)

```mermaid
flowchart LR
  subgraph Client["React SPA (Vite)"]
    UI["Pages + Components"]
    CTX["AuthContext"]
    AX["Axios layer"]
  end
  subgraph Server["Express API"]
    RT["Routes"]
    MW["Middleware: protect · authorize · errorHandler"]
    CTRL["Controllers"]
    MDL["Mongoose models"]
    AISVC["services/aiService.js"]
  end
  subgraph Mongo["MongoDB"]
    COL[("Collections")]
  end
  Client -->|"REST / JSON over HTTPS"| Server
  Server --> Mongo
  AISVC -.->|"optional OpenAI SDK"| OAI["External LLM"]
```

---

## 3. Authenticated request lifecycle (Express path)

```mermaid
sequenceDiagram
  participant B as Browser
  participant API as Express App
  participant M as protect()
  participant C as Controller
  participant DB as MongoDB
  B->>API: HTTP request + Authorization: Bearer <JWT>
  API->>M: verify token
  M->>DB: User.findById(decoded.id)
  DB-->>M: user document
  M-->>API: req.user populated
  API->>C: dispatch route handler
  C->>DB: query / mutate
  DB-->>C: documents
  C-->>B: JSON envelope { success, ... }
```

Errors short-circuit through the central `errorHandler` which returns a uniform `{ success: false, message }` body.

---

## 4. AI service layering

The AI module is intentionally pluggable — the route surface never changes when you swap providers.

```text
controllers/aiController.js          ← orchestrates request/response
controllers/interviewController.js   ← consumes the same generators
            │
            ▼
services/aiService.js                ← single seam for swap-in providers
            │
            ├── default: deterministic banks (no network)
            └── if OPENAI_API_KEY: chat.completions with JSON mode
```

The same contract is mirrored on the client side at `client/src/utils/aiService.js` so the Supabase path enjoys identical behavior.

---

## 5. Frontend architecture

- **Routing:** `BrowserRouter` with route guards (`ProtectedRoute` admin/student variants).
- **State:** `AuthContext` exposes `{ user, session, isAdmin, login, register, logout, refreshProfile, updateProfilePatch }`.
- **Data fetching:**
  - Supabase path → `services/db.js` (single thin abstraction over `@supabase/supabase-js`).
  - Express path → an Axios instance hitting `/api/*` (drop-in replacement for `db.js`).
- **Visual system:** Tailwind v4 `@theme`, glass utility classes, Framer Motion transitions, Recharts for analytics.

---

## 6. Security model (current vs. recommended)

| Concern | Current (demo) | Recommended (production) |
|---------|----------------|--------------------------|
| Password storage | bcrypt 10 rounds (Express) / Supabase managed | OK; rotate cost factor over time |
| JWT storage | `localStorage` | HTTP-only `Secure` cookies + CSRF tokens |
| Transport | `cors` open in dev | TLS only; CORS pinned to `CLIENT_URL` |
| Headers | Helmet defaults | Custom CSP, HSTS preload |
| Rate limiting | none | `express-rate-limit` on `/auth/*` |
| Multi-admin protection | "cannot delete self / cannot delete admin" | + audit log + 2-person rule |
| Postgres (Supabase) | no RLS by default in this repo | enable RLS on every table; service-role only on server |
| Resume uploads | URL placeholder | virus scan + signed URLs if binary uploads land |

---

## 7. Deployment topology

```mermaid
flowchart TB
  subgraph Edge
    CDN["CDN / Static host (Vercel, Netlify, S3)"]
  end
  subgraph App
    API["Express container (Render, Fly, ECS)"]
  end
  subgraph Data
    M[("MongoDB Atlas")]
    S[("Supabase Project")]
  end
  Browser-->CDN
  CDN-->|/api/*|API
  API-->M
  Browser-.->|alt path|S
```

Pick **one** data layer per environment and feature-flag the other away to avoid drift. Both are exercised in CI by running their respective integration suites in parallel.

---

## 8. Observability hooks (suggested)

- Request logging: replace `morgan` with `pino-http` for JSON logs.
- Metrics: Prometheus client around the route layer (route, status, latency histograms).
- Tracing: OpenTelemetry SDK in `app.js`; export to OTLP.
- AI usage: persist `aiUsageLog` to `Score`/`ai_usage_log` so admins can audit beyond a single process lifetime.

---

## 9. Known design choices

- **Heuristic answer scoring** — keeps the demo offline-friendly. Swap `services/aiService.scoreAnswer` for an LLM call when you have a budget.
- **Two-stack repo** — students can study REST/JWT/Mongo and BaaS/RLS/Postgres side-by-side without repo gymnastics.
- **Stateful AI usage log** — kept in process memory by default. Persistence is straightforward (`Score`-style append) and intentionally left as an exercise to keep the demo snappy.
