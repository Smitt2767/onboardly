# Onboardly — Server Reference

This folder is the complete backend reference for building Onboardly's server layer before touching any frontend code.

---

## Documents

| File                                       | What it covers                                                             |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| [DATABASE.md](DATABASE.md)                 | Full Drizzle schema, migration setup, env config, and pgvector setup       |
| [SERVER_FUNCTIONS.md](SERVER_FUNCTIONS.md) | Every `createServerFn` — inputs, outputs, auth checks, side effects        |
| [AI.md](AI.md)                             | Multi-provider AI router, model allowlist, all 6 AI calls with Zod schemas |
| [INNGEST.md](INNGEST.md)                   | All background jobs, step breakdown, retry strategy, progress tracking     |
| [SHARED.md](SHARED.md)                     | Auth/session, RAG, scoring, notifications, Redis, file storage, security   |

---

## Build Order

Follow this order when building the BE. Each step is a prerequisite for the next.

```
1. Environment setup (DATABASE.md → Setup Instructions)
2. Drizzle schema + migrate (DATABASE.md → Full Schema)
3. Auth layer — better-auth config (SHARED.md → Auth + Session)
4. Utility layer — AI key resolver, AES encrypt/decrypt (SHARED.md, AI.md)
5. Inngest client + job registration (INNGEST.md)
6. Server functions — setup flow first (SERVER_FUNCTIONS.md → Setup Flow)
7. Server functions — intern flow (SERVER_FUNCTIONS.md → Intern Flow)
8. Server functions — TL review flow (SERVER_FUNCTIONS.md → TL Review Flow)
9. Polling queries (SERVER_FUNCTIONS.md → Polling Queries)
10. AI tutor streaming endpoint (AI.md → AI Call 4)
```

---

## Key Architectural Decisions

- **TanStack Server Functions** (`createServerFn`) — all server logic lives here, no separate API layer
- **Inngest for all async work** — document processing, curriculum generation, lesson/quiz generation, week summaries
- **Per-department AI keys** — never global env keys; encrypted AES-256-GCM in `department_provider_keys`
- **Drizzle ORM + Neon HTTP** — no connection pool needed, fully serverless-compatible
- **pgvector HNSW** — vector search stays in Postgres, no separate vector DB
- **Scores computed server-side only** — client never calculates or sends scores
- **All AI responses Zod-validated** — retry once on parse failure, throw on second

---

## Tech Stack Quick Reference

| Concern                 | Tool                                                |
| ----------------------- | --------------------------------------------------- |
| Framework               | TanStack Start                                      |
| ORM                     | Drizzle ORM                                         |
| Database                | Neon Postgres (serverless HTTP driver)              |
| Auth                    | better-auth                                         |
| Background jobs         | Inngest                                             |
| Vector search           | pgvector (HNSW index)                               |
| Caching + rate limiting | Upstash Redis                                       |
| File storage            | Netlify Blobs                                       |
| AI generation           | @google/generative-ai + @anthropic-ai/sdk           |
| AI streaming            | TanStack AI + SSE adapter                           |
| Validation              | Zod (all server function inputs + all AI responses) |
