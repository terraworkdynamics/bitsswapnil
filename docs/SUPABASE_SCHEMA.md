# Supabase / Postgres Schema Reference

Schema consumed by `client/src/services/db.js`. Apply this DDL in the **Supabase SQL editor** before running the React client against a fresh project.

| Setting | Value |
|---------|-------|
| Driver | `@supabase/supabase-js` |
| Auth | Supabase Auth (GoTrue) — users live in `auth.users` |
| Conventions | snake_case columns, `timestamptz` timestamps, UUID primary keys |

> Looking for the MongoDB counterpart used by the Express backend? See [`DATABASE_SCHEMA.md`](./DATABASE_SCHEMA.md).

---

## Tables overview

| Table | Purpose |
|-------|---------|
| `profiles` | App-level user profile mirroring `auth.users` |
| `mock_interviews` | AI-scaffolded interview sessions |
| `aptitude_tests` | Timed MCQ practice sessions |
| `progress_tracking` | Per-topic progress + streak |
| `interview_experiences` | Community story board |
| `scores` | Time-series score events |
| `ai_usage_log` | Audit trail of AI module calls |

---

## DDL

```sql
-- 0. extensions
create extension if not exists "pgcrypto";

-- 1. profiles
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text unique,
  name          text,
  role          text not null default 'student' check (role in ('student','admin')),
  skills        text[] not null default '{}',
  weak_areas    text[] not null default '{}',
  resume_url    text default '',
  avatar        text default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2. mock_interviews
create table if not exists public.mock_interviews (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles(id) on delete cascade,
  difficulty        text not null check (difficulty in ('Beginner','Intermediate','Advanced')),
  role_focus        text not null default 'Software Engineer',
  questions         jsonb not null default '[]'::jsonb,
  answers           jsonb not null default '[]'::jsonb,
  total_score       integer,
  max_score         integer default 100,
  timer_seconds     integer not null default 900,
  remaining_seconds integer,
  status            text not null default 'in_progress' check (status in ('in_progress','completed','aborted')),
  ai_notes          text default '',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists mock_interviews_user_idx on public.mock_interviews(user_id, created_at desc);

-- 3. aptitude_tests
create table if not exists public.aptitude_tests (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles(id) on delete cascade,
  category           text not null check (category in ('Quantitative','Logical Reasoning','Verbal')),
  questions          jsonb not null default '[]'::jsonb,
  responses          jsonb not null default '[]'::jsonb,
  score              integer not null default 0,
  total_questions    integer not null default 0,
  duration_seconds   integer not null default 600,
  time_used_seconds  integer,
  status             text not null default 'in_progress' check (status in ('in_progress','completed')),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists aptitude_tests_user_idx on public.aptitude_tests(user_id, created_at desc);

-- 4. progress_tracking
create table if not exists public.progress_tracking (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles(id) on delete cascade,
  topic             text not null,
  progress_percent  integer not null default 0 check (progress_percent between 0 and 100),
  streak            integer not null default 0,
  last_activity     timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (user_id, topic)
);

-- 5. interview_experiences
create table if not exists public.interview_experiences (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  company     text not null,
  role        text default '',
  difficulty  text not null default 'Medium' check (difficulty in ('Easy','Medium','Hard')),
  rounds      text[] not null default '{}',
  tips        text default '',
  story       text default '',
  moderated   boolean not null default false,
  flagged     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists interview_experiences_visibility_idx
  on public.interview_experiences(flagged, moderated, created_at desc);

-- 6. scores
create table if not exists public.scores (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  type        text not null check (type in ('mock_interview','aptitude','overall')),
  category    text default '',
  value       integer not null,
  max         integer not null default 100,
  meta        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists scores_user_idx on public.scores(user_id, created_at desc);

-- 7. ai_usage_log
create table if not exists public.ai_usage_log (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles(id) on delete set null,
  action      text not null,
  provider    text default 'heuristic',
  created_at  timestamptz not null default now()
);
create index if not exists ai_usage_log_recent_idx on public.ai_usage_log(created_at desc);
```

---

## Profile sync trigger

Supabase Auth places identities in `auth.users`. Mirror them into `profiles` so application code can join cleanly:

```sql
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

A simple `updated_at` touch trigger:

```sql
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- attach to every table that has updated_at
do $$
declare t text;
begin
  for t in select unnest(array[
    'profiles','mock_interviews','aptitude_tests',
    'progress_tracking','interview_experiences'
  ]) loop
    execute format(
      'drop trigger if exists trg_touch_%1$s on public.%1$s;
       create trigger trg_touch_%1$s before update on public.%1$s
       for each row execute function public.touch_updated_at();',
      t
    );
  end loop;
end$$;
```

---

## Row Level Security policy starter

Enable RLS on every table and start with these baseline policies. Tighten as needed.

```sql
alter table public.profiles               enable row level security;
alter table public.mock_interviews        enable row level security;
alter table public.aptitude_tests         enable row level security;
alter table public.progress_tracking      enable row level security;
alter table public.interview_experiences  enable row level security;
alter table public.scores                 enable row level security;
alter table public.ai_usage_log           enable row level security;

-- Profiles: a user can read/update only their own profile
create policy "profiles read self"
  on public.profiles for select using (auth.uid() = id);
create policy "profiles update self"
  on public.profiles for update using (auth.uid() = id);

-- Owned-row pattern (apply to mock_interviews, aptitude_tests,
-- progress_tracking, scores, ai_usage_log)
create policy "owner read"
  on public.mock_interviews for select using (auth.uid() = user_id);
create policy "owner write"
  on public.mock_interviews for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Interview experiences: public read of clean rows, owner-only write
create policy "experiences public read"
  on public.interview_experiences for select using (flagged = false and moderated = false);
create policy "experiences owner write"
  on public.interview_experiences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Admin escape hatch (run with service-role key only — never from the client)
-- e.g. moderation Edge Functions or admin dashboards.
```

---

## Column ↔ field mapping (snake_case → camelCase)

The client's `db.js` translates between SQL columns and the camelCase used by the React tree. Quick reference:

| Postgres column | Client field |
|-----------------|--------------|
| `weak_areas` | `weakAreas` |
| `resume_url` | `resumeUrl` |
| `role_focus` | `roleFocus` |
| `total_score` | `totalScore` |
| `max_score` | `maxScore` |
| `timer_seconds` | `timerSeconds` |
| `remaining_seconds` | `remainingSeconds` |
| `total_questions` | `totalQuestions` |
| `duration_seconds` | `durationSeconds` |
| `time_used_seconds` | `timeUsedSeconds` |
| `progress_percent` | `progressPercent` |
| `last_activity` | `lastActivity` |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` |

---

## Operational notes

- The client treats `profiles.role` as the source of truth — keep it in sync via the trigger above.
- `aptitude_tests.questions[].correctIndex` lives in the JSONB blob. Never select that column from a public RLS context; the client `startAptitudeTest` strips it before returning the test to the UI, but for hardened deployments add a database-side view that omits the field.
- `ai_usage_log` is append-only; no `updated_at` is exposed because rows are immutable.
- Periodically run `vacuum analyze` and inspect `pg_stat_user_tables` for hot indexes once usage scales.
