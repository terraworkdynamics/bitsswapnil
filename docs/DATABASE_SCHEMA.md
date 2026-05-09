# MongoDB Schema Reference

Source of truth: `server/src/models/*.js`. Mongoose definitions populate `createdAt` and `updatedAt` automatically via the `timestamps: true` option unless stated otherwise.

| Setting | Value |
|---------|-------|
| Default DB name | `smart_interview_prep` (when the URI ends in that path) |
| URI variable | `MONGODB_URI` |
| Connection driver | `mongoose ^9` (`strictQuery: true`) |

> Looking for the Postgres counterpart consumed by the React client? See [`SUPABASE_SCHEMA.md`](./SUPABASE_SCHEMA.md).

---

## Entity overview

```mermaid
erDiagram
  USER ||--o{ MOCK_INTERVIEW : "owns"
  USER ||--o{ APTITUDE_TEST : "takes"
  USER ||--o{ INTERVIEW_EXPERIENCE : "publishes"
  USER ||--o{ SCORE : "earns"
  USER ||--o{ PROGRESS_TRACKING : "tracks"
  MOCK_INTERVIEW ||--o| SCORE : "produces"
  APTITUDE_TEST ||--o| SCORE : "produces"
```

---

## 1. `users`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | `String` | yes | trimmed |
| `email` | `String` | yes | unique, lowercase, indexed |
| `password` | `String` | yes | bcrypt hashed (`select: false`) |
| `role` | `String` | yes | `student` \| `admin`; default `student` |
| `skills` | `String[]` | no | trimmed entries |
| `weakAreas` | `String[]` | no | trimmed entries |
| `resumeUrl` | `String` | no | external URL |
| `avatar` | `String` | no | external URL |
| `createdAt` / `updatedAt` | `Date` | auto | timestamps |

**Hooks**

- `pre('save')` hashes `password` with a 10-round bcrypt salt when the field changes.
- `methods.matchPassword(plain)` compares against the stored hash.

**Indexes**

- `{ email: 1 }` (unique)

---

## 2. `mockinterviews`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `user` | `ObjectId → User` | yes | owner |
| `difficulty` | `String` | yes | `Beginner` \| `Intermediate` \| `Advanced` |
| `roleFocus` | `String` | no | default `Software Engineer` |
| `questions[]` | embedded | — | `{ text, category, suggestedSeconds }` |
| `answers[]` | embedded | — | `{ prompt, answer, score }` |
| `totalScore` | `Number` | no | populated on `finish` |
| `maxScore` | `Number` | no | default `100` |
| `timerSeconds` | `Number` | no | default `900` (lane budget) |
| `remainingSeconds` | `Number` | no | optional checkpoint |
| `status` | `String` | yes | `in_progress` \| `completed` \| `aborted`; default `in_progress` |
| `aiNotes` | `String` | no | rationale stub from `aiService` |
| `createdAt` / `updatedAt` | `Date` | auto | timestamps |

**Sub-schemas**

```text
question = { text, category = "Technical", suggestedSeconds = 120 }
answer   = { prompt, answer = "", score = null }
```

---

## 3. `aptitudetests`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `user` | `ObjectId → User` | yes | owner |
| `category` | `String` | yes | `Quantitative` \| `Logical Reasoning` \| `Verbal` |
| `questions[]` | embedded | — | `{ id, text, options[], correctIndex }` — `correctIndex` **never returned to clients on `start`** |
| `responses[]` | embedded | — | `{ questionId, selectedIndex }` |
| `score` | `Number` | no | percentage 0..100 (set on submit) |
| `totalQuestions` | `Number` | no | sample size at start |
| `durationSeconds` | `Number` | no | default `600` |
| `timeUsedSeconds` | `Number` | no | optional |
| `status` | `String` | yes | `in_progress` \| `completed`; default `in_progress` |
| `createdAt` / `updatedAt` | `Date` | auto | timestamps |

---

## 4. `interviewexperiences`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `user` | `ObjectId → User` | yes | author |
| `company` | `String` | yes | trimmed |
| `role` | `String` | no | trimmed |
| `difficulty` | `String` | no | `Easy` \| `Medium` \| `Hard`; default `Medium` |
| `rounds` | `String[]` | no | trimmed entries |
| `tips` | `String` | no | free text |
| `story` | `String` | no | up to 8 000 chars |
| `moderated` | `Boolean` | no | reserved for future workflows |
| `flagged` | `Boolean` | no | admin moderation toggle |
| `createdAt` / `updatedAt` | `Date` | auto | timestamps |

---

## 5. `scores`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `user` | `ObjectId → User` | yes | owner |
| `type` | `String` | yes | `mock_interview` \| `aptitude` \| `overall` |
| `category` | `String` | no | e.g. `Intermediate`, `Quantitative` |
| `value` | `Number` | yes | the score itself |
| `max` | `Number` | no | default `100` |
| `meta` | `Mixed` | no | references such as `{ mockInterviewId, aptitudeTestId }` |
| `createdAt` / `updatedAt` | `Date` | auto | timestamps |

`Score` is an analytics-friendly time-series collection. The dashboard reads the most recent 12 rows for trend rendering.

---

## 6. `progresstrackings`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `user` | `ObjectId → User` | yes | owner |
| `topic` | `String` | yes | trimmed |
| `progressPercent` | `Number` | no | clamped 0..100; default `0` |
| `streak` | `Number` | no | day-streak heuristic; default `0` |
| `lastActivity` | `Date` | no | default `Date.now` |
| `createdAt` / `updatedAt` | `Date` | auto | timestamps |

**Indexes**

- `{ user: 1, topic: 1 }` — **unique compound** (enables clean upsert by topic).

---

## Recommended production indexes

The shipping schema is correct for development scale. Before going live, add:

```js
db.scores.createIndex({ user: 1, createdAt: -1 });
db.mockinterviews.createIndex({ user: 1, createdAt: -1 });
db.aptitudetests.createIndex({ user: 1, createdAt: -1 });
db.interviewexperiences.createIndex({ flagged: 1, moderated: 1, createdAt: -1 });
db.interviewexperiences.createIndex({ story: 'text', tips: 'text' }); // optional search
```

Consider TTL indexes on any future ephemeral collections (e.g. preview logs).

---

## Privacy & integrity notes

- `aptitudetests.questions[].correctIndex` is stripped from the `start` response. Tampering is mitigated server-side at submit time.
- Passwords are hashed; `select: false` ensures they aren't accidentally surfaced via `.find`.
- The `interviewexperiences` collection has both `flagged` and `moderated` toggles; the public list filters on both being `false`.
