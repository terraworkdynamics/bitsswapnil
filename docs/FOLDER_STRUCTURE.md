# Repository Layout

Top-level tree (generated artifacts like `node_modules/` and `dist/` are intentionally omitted).

```
BITS-SWAPNIL/
├── client/                        # React 19 + Vite SPA
│   ├── public/                    # Static assets (favicon.svg, icons.svg)
│   ├── src/
│   │   ├── components/            # Shared UI primitives
│   │   │   ├── layout/            # DashboardShell · PublicNavbar
│   │   │   ├── AnimatedCounter.jsx
│   │   │   ├── FloatingParticles.jsx
│   │   │   ├── GlassCard.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── NeonButton.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Session + profile fan-out
│   │   ├── pages/                 # Route-level views
│   │   │   ├── Admin.jsx
│   │   │   ├── Aptitude.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Experiences.jsx
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── MockInterview.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Progress.jsx
│   │   │   └── Signup.jsx
│   │   ├── services/
│   │   │   └── db.js              # Supabase data layer (swap for Axios on Express path)
│   │   ├── utils/
│   │   │   ├── aiService.js       # Client-side AI helpers (mirror of server)
│   │   │   ├── aptitudeQuestions.js
│   │   │   └── supabase.js        # @supabase/supabase-js client
│   │   ├── App.jsx                # Router + Toaster
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Tailwind v4 + theme tokens
│   ├── .env.example
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                        # Express 5 API (alternative backend)
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js              # Mongoose connector
│   │   ├── controllers/           # Route handlers per domain
│   │   │   ├── adminController.js
│   │   │   ├── aiController.js
│   │   │   ├── aptitudeController.js
│   │   │   ├── authController.js
│   │   │   ├── experienceController.js
│   │   │   ├── interviewController.js
│   │   │   ├── progressController.js
│   │   │   └── userController.js
│   │   ├── data/
│   │   │   └── aptitudeQuestions.js  # Curated MCQ bank
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT protect()
│   │   │   ├── errorHandler.js    # notFound + errorHandler
│   │   │   └── role.js            # authorize(...roles)
│   │   ├── models/                # Mongoose schemas
│   │   │   ├── AptitudeTest.js
│   │   │   ├── InterviewExperience.js
│   │   │   ├── MockInterview.js
│   │   │   ├── ProgressTracking.js
│   │   │   ├── Score.js
│   │   │   └── User.js
│   │   ├── routes/                # Express Routers (mounted under /api)
│   │   │   ├── adminRoutes.js
│   │   │   ├── aiRoutes.js
│   │   │   ├── aptitudeRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── experienceRoutes.js
│   │   │   ├── interviewRoutes.js
│   │   │   ├── progressRoutes.js
│   │   │   └── userRoutes.js
│   │   ├── scripts/
│   │   │   └── seed.js            # Demo accounts + starter content
│   │   ├── services/
│   │   │   └── aiService.js       # OpenAI-pluggable generator + scorer
│   │   ├── utils/
│   │   │   └── generateToken.js   # JWT signing helper
│   │   ├── app.js                 # Express app composition
│   │   └── index.js               # Process entry — connectDB + listen
│   ├── .env                       # Local secrets (git-ignored)
│   ├── .env.example
│   └── package.json
│
├── docs/                          # Project documentation
│   ├── API.md                     # Express REST reference
│   ├── ARCHITECTURE.md            # Diagrams + design notes
│   ├── DATABASE_SCHEMA.md         # MongoDB collections
│   ├── FOLDER_STRUCTURE.md        # ← this file
│   ├── SETUP.md                   # Install & environment guide
│   └── SUPABASE_SCHEMA.md         # Postgres tables for the client path
│
├── .gitignore
└── README.md
```

---

## Conventions

- **Component files** are PascalCase (`GlassCard.jsx`); hooks and utilities are camelCase (`aiService.js`).
- **Pages** map 1:1 to routes declared in `client/src/App.jsx`.
- **Server controllers** export named functions consumed by `routes/*.js` — no `default` exports for handlers.
- **Models** export `mongoose.model(...)` as the default export for clean named imports.
- **Environment files** never contain real secrets in version control — only `.env.example` is committed.

---

## Where to add new things

| Need | File / folder |
|------|---------------|
| New REST route (Express) | `server/src/routes/*.js` + matching `controllers/` + `models/` |
| New Supabase query | extend `client/src/services/db.js` |
| New page route | add `client/src/pages/Foo.jsx` and register in `App.jsx` |
| New shared component | `client/src/components/` (PascalCase) |
| New AI behavior | `server/src/services/aiService.js` and/or `client/src/utils/aiService.js` |
| New aptitude bank entries | `server/src/data/aptitudeQuestions.js` and `client/src/utils/aptitudeQuestions.js` |
| New documentation | `docs/<TOPIC>.md` and link from `README.md` |
