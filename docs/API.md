# API Reference — PrepAura (Express backend)

This document describes the REST surface exposed by `server/`. Every route is mounted under the `/api` prefix.

| Item | Value |
|------|-------|
| Base URL (dev) | `http://localhost:5000` |
| Path prefix | `/api` |
| Auth scheme | `Authorization: Bearer <JWT>` |
| Content-Type | `application/json` |
| Error envelope | `{ "success": false, "message": "..." }` |
| Success envelope | `{ "success": true, ...payload }` |

> **Tip:** every example below assumes the prefix; e.g. `POST /auth/login` means `POST http://localhost:5000/api/auth/login`.

---

## Conventions

- All bodies are JSON. The request limit is **2 MB**.
- Validation failures return `400` with a flattened message (`express-validator`).
- Authentication failures return `401`; role failures return `403`.
- Resource not found returns `404`. Server errors return `500` with no stack in production.
- Timestamps are ISO-8601 strings produced by Mongoose.

---

## 1. Health

### `GET /health`

Liveness check. Useful for uptime probes.

```json
{ "ok": true, "service": "smart-interview-prep-api" }
```

---

## 2. Authentication

All authentication endpoints live under `/auth`.

### `POST /auth/register`

Creates a **student** account. Admins are seeded only.

**Body**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | yes | non-empty |
| `email` | string | yes | valid email; unique |
| `password` | string | yes | minimum 6 characters |

**201 Response**

```json
{
  "success": true,
  "token": "<jwt>",
  "user": { "_id": "...", "name": "...", "email": "...", "role": "student" }
}
```

### `POST /auth/login`

**Body** — `{ "email": "...", "password": "..." }`

**200 Response** — same shape as `/register`.

### `GET /auth/me` *(protected)*

Returns the currently authenticated user (no password).

```json
{ "success": true, "user": { "_id": "...", "name": "...", "role": "..." } }
```

---

## 3. Users

### `PATCH /users/profile` *(protected)*

Partially update the current user.

**Body** — any subset of:

| Field | Type | Notes |
|-------|------|-------|
| `name` | string | trimmed |
| `skills` | string[] | replaces array |
| `weakAreas` | string[] | replaces array |
| `resumeUrl` | string | URL placeholder |
| `avatar` | string | URL |

---

## 4. Mock interviews

Every route is `protected`.

### `POST /interviews/start`

Creates an in-progress interview, generates AI questions, and returns the document.

**Body**

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| `difficulty` | `Beginner` \| `Intermediate` \| `Advanced` | `Intermediate` | drives timer + question difficulty |
| `roleFocus` | string | `Software Engineer` | injected into AI prompt |

The timer budget is `720 / 900 / 1200` seconds for `Beginner / Intermediate / Advanced`.

### `GET /interviews/mine`

Returns the caller's interviews sorted by `createdAt` DESC.

### `GET /interviews/:id`

Single interview owned by the caller.

### `PATCH /interviews/:id/answer`

Persist an answer for question `index`. The server scores the answer with a heuristic and stores it.

**Body**

| Field | Type | Notes |
|-------|------|-------|
| `index` | number | 0-based index of the question |
| `answer` | string | candidate response |
| `remainingSeconds` | number? | optional countdown checkpoint |

### `POST /interviews/:id/finish`

Computes `totalScore` (mean of per-answer heuristics), marks the session `completed`, and writes a `Score` row of type `mock_interview`.

---

## 5. Aptitude tests

Every route is `protected`.

### `POST /aptitude/start`

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| `category` | `Quantitative` \| `Logical Reasoning` \| `Verbal` | — | required |
| `questionCount` | number | `5` | sample size |
| `durationSeconds` | number | `600` | session timer |

The response **never** exposes `correctIndex` to the client.

### `GET /aptitude/mine`

Caller's tests, newest first.

### `POST /aptitude/:id/submit`

| Field | Type | Notes |
|-------|------|-------|
| `responses` | `{ questionId, selectedIndex }[]` | tally inputs |
| `timeUsedSeconds` | number? | optional |

Returns the saved test, a per-question `breakdown`, and a `correctCount`. Also writes a `Score` row of type `aptitude`.

---

## 6. Progress tracking

Every route is `protected`.

### `GET /progress`

Returns all `ProgressTracking` rows for the caller, newest first.

### `POST /progress`

Upsert by `(user, topic)`.

| Field | Type | Notes |
|-------|------|-------|
| `topic` | string | required |
| `progressPercent` | number | clamped 0..100 |
| `streak` | number? | optional |

### `GET /progress/dashboard`

Aggregated payload used by the dashboard:

```json
{
  "completedMocks": 4,
  "completedAptitude": 6,
  "latestMockScore": 78,
  "latestAptitudeScore": 82,
  "averageMockScore": 74,
  "averageAptitudeScore": 79,
  "scores": [/* last 12 Score rows */],
  "progress": [/* all ProgressTracking rows */]
}
```

---

## 7. Interview experiences

### `GET /experiences` *(public)*

Returns non-flagged, non-moderated stories with limited author fields (`name`, `avatar`).

### `POST /experiences` *(protected)*

| Field | Type | Notes |
|-------|------|-------|
| `company` | string | required |
| `role` | string | optional |
| `difficulty` | `Easy` \| `Medium` \| `Hard` | default `Medium` |
| `rounds` | string[] | e.g. `["OA", "Technical", "HR"]` |
| `tips` | string | optional |
| `story` | string | up to 8 000 chars |

### `DELETE /experiences/:id` *(protected)*

Author-only delete. Returns `404` if the document is not owned by the caller.

---

## 8. AI

Every route is `protected`. Each call writes to an in-memory `aiUsageLog` for admin inspection.

### `GET /ai/insights`

Combines progress, recent scores, and skills to surface weak areas.

```json
{
  "success": true,
  "provider": "dummy" | "openai-capable",
  "weakAreas": ["System design basics", "Behavioral depth"],
  "tips": "Focus 20 minutes daily on one weak topic..."
}
```

### `POST /ai/recommend-topics`

Body: `{ "weakAreas": ["System design basics", ...] }` → returns `{ recommendations: string[] }`.

### `POST /ai/preview-questions`

Body: `{ "difficulty"?, "roleFocus"? }` — returns AI-generated questions without persisting an interview session.

```json
{
  "success": true,
  "provider": "dummy" | "openai",
  "questions": [{ "text": "...", "category": "...", "suggestedSeconds": 120 }],
  "rationale": "..."
}
```

---

## 9. Admin (`role: admin`)

Every route requires both `protect` and `authorize('admin')`.

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/admin/stats` | Aggregate counts (`users`, `admins`, `experiences`, `mocks`, `aptitude`, `scores`) |
| `GET` | `/admin/users` | All users (passwords stripped) |
| `DELETE` | `/admin/users/:id` | Remove a student (cannot self-delete or remove other admins) |
| `GET` | `/admin/experiences` | All stories including flagged + moderated |
| `DELETE` | `/admin/experiences/:id` | Remove a story |
| `PATCH` | `/admin/experiences/:id/flag` | Toggle the `flagged` boolean |
| `GET` | `/admin/ai/log` | Last 100 entries from the in-memory AI usage feed (newest first) |

---

## 10. Errors

All errors share the same envelope:

```json
{ "success": false, "message": "Human-readable error" }
```

| Status | Meaning |
|--------|---------|
| `400` | Validation failure or bad input |
| `401` | Missing / invalid JWT |
| `403` | Authenticated but insufficient role |
| `404` | Resource not found or not owned by caller |
| `500` | Unhandled server error (stack omitted in production) |

---

## 11. Versioning

This API is currently unversioned (`/api/...`). When breaking changes are introduced, add a `/api/v2` mount alongside the existing routes rather than mutating in place.
