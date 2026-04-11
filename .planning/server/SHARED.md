# Shared Systems Reference

## Auth + Session (better-auth)

### Setup

```bash
pnpm add better-auth
```

```ts
// src/lib/auth.ts
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '~/db/client'
import * as schema from '~/db/schema'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.users,
      session: schema.sessions,
    },
  }),
  emailAndPassword: { enabled: true },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // Refresh session if older than 1 day
  },
})
```

### Session in Server Functions

```ts
import { auth } from '~/lib/auth'
import { getWebRequest } from '@tanstack/start/server'

// Inside any server function handler:
const req = getWebRequest()
const session = await auth.api.getSession({ headers: req.headers })
if (!session) throw new Error('Unauthorized')
const { user } = session
```

### Route Guards

Middleware or loader-level checks for role:

- TL trying any `/learn/*` route → redirect to `/dashboard`
- Intern trying any `/dashboard/*` route → redirect to `/learn`
- Unauthenticated user trying any protected route → redirect to `/auth/signin`

```ts
// In route loaders (TanStack Router beforeLoad):
export const Route = createFileRoute('/dashboard')({
  beforeLoad: async ({ context }) => {
    if (!context.session) throw redirect({ to: '/auth/signin' })
    if (context.session.user.role !== 'tl') throw redirect({ to: '/learn' })
  },
})
```

### Session Expiry

better-auth handles expiry. When a session expires mid-use, the next protected server function call returns `Unauthorized`. The frontend detects this (401 response) and shows the **Session Expired modal** — user clicks "Sign In Again" → `/auth/signin`.

---

## RAG Architecture

### Document Knowledge Base Search

Used in: lesson generation, AI tutor.

```ts
// src/lib/rag/search-documents.ts
import { db } from '~/db/client'
import { documentChunks } from '~/db/schema'
import { sql, eq, and } from 'drizzle-orm'

export async function searchDocumentChunks(
  queryEmbedding: number[],
  departmentId: string,
  topK = 8,
  minSimilarity = 0.8,
): Promise<{ text: string; similarity: number }[]> {
  const results = await db
    .select({
      text: documentChunks.text,
      similarity: sql<number>`1 - (${documentChunks.embedding} <=> ${JSON.stringify(queryEmbedding)}::vector)`,
    })
    .from(documentChunks)
    .where(eq(documentChunks.departmentId, departmentId))
    .orderBy(sql`${documentChunks.embedding} <=> ${JSON.stringify(queryEmbedding)}::vector`)
    .limit(topK)

  return results.filter((r) => r.similarity >= minSimilarity)
}
```

### Skill-Specific Search (Quiz Generation)

```ts
// src/lib/rag/search-skills.ts
export async function searchSkillChunks(
  queryEmbedding: number[],
  skillId: string,
  topK = 3,
): Promise<{ text: string; similarity: number }[]> {
  return db
    .select({
      text: skillChunks.text,
      similarity: sql<number>`1 - (${skillChunks.embedding} <=> ${JSON.stringify(queryEmbedding)}::vector)`,
    })
    .from(skillChunks)
    .where(eq(skillChunks.skillId, skillId))
    .orderBy(sql`${skillChunks.embedding} <=> ${JSON.stringify(queryEmbedding)}::vector`)
    .limit(topK)
}
```

### Lesson Generation (Combined Search)

Merge and re-rank both skill_chunks (top 3) and document_chunks (top 3), keep top 5 after re-ranking by similarity:

```ts
export async function searchForLesson(
  queryEmbedding: number[],
  skillId: string,
  departmentId: string,
) {
  const [skillResults, docResults] = await Promise.all([
    searchSkillChunks(queryEmbedding, skillId, 3),
    searchDocumentChunks(queryEmbedding, departmentId, 3, 0.75),
  ])
  const combined = [...skillResults, ...docResults]
  return combined.sort((a, b) => b.similarity - a.similarity).slice(0, 5)
}
```

### Embedding a Query

```ts
export async function embedQuery(text: string, departmentId: string): Promise<number[]> {
  const { client } = await resolveEmbeddingClient(departmentId)
  const result = await client.embedContent(text)
  return result.embedding.values
}
```

---

## Scoring

Scores computed **server-side only**. Never on the client. Never trust scores sent from the client.

| Completion type                | Points                      |
| ------------------------------ | --------------------------- |
| Quiz passed                    | `percentage` (80% = 80 pts) |
| Code / Written / Demo approved | 100 pts flat                |
| Self-mark                      | 50 pts flat                 |

All score writes happen **in the same DB transaction** as the progress update:

```ts
// Example: quiz passed
await db.transaction(async (tx) => {
  await tx.insert(quizAttempts).values({ ... })
  await tx.update(internSkillProgress).set({ status: 'completed', score: percentage }).where(...)
  await tx.update(internScores).set({
    totalPoints: sql`total_points + ${percentage}`,
    quizPoints: sql`quiz_points + ${percentage}`,
    updatedAt: new Date(),
  }).where(eq(internScores.internId, internId))
})
```

`intern_scores` keeps running totals (total, quiz, task separately) to avoid expensive aggregation on TL dashboard load.

---

## Notification System

In-app only (V1). All notifications go through a single utility:

```ts
// src/lib/notifications.ts
import { db } from '~/db/client'
import { notifications } from '~/db/schema'
import { nanoid } from 'nanoid'

export async function createNotification({
  userId,
  message,
  link,
}: {
  userId: string
  message: string
  link?: string
}) {
  await db.insert(notifications).values({ id: nanoid(), userId, message, link })
}

// Bulk — for announcements and cohort-wide events
export async function createNotificationsBulk(
  entries: { userId: string; message: string; link?: string }[],
) {
  await db.insert(notifications).values(entries.map((e) => ({ id: nanoid(), ...e })))
}
```

Bell icon polls unread count every 30 seconds via `getNotificationsCountFn`. Clicking a notification marks it read and navigates to `link`.

---

## Polling Pattern

Every Inngest job writes `step` and `progress` (0–100) to DB at each step. Client polls with TanStack Query:

```ts
// Stops when job is complete or failed
useQuery({
  queryKey: ['curriculum-job', internId, cohortId],
  queryFn: () => getCurriculumJobStatusFn({ data: { internId, cohortId } }),
  refetchInterval: (query) => (query.state.data?.status === 'processing' ? 4000 : false),
})
```

When `status === 'failed'`: show retry button. When `status === 'complete'`: invalidate relevant queries and navigate.

---

## Redis Usage (Upstash)

```ts
// src/lib/redis.ts
import { Redis } from '@upstash/redis'

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})
```

| Key pattern                         | Purpose                     | TTL |
| ----------------------------------- | --------------------------- | --- |
| `tutor:rate:{internId}:{localDate}` | Daily tutor message count   | 24h |
| `dashboard:tl:{departmentId}`       | TL dashboard response cache | 60s |
| `scores:{cohortId}`                 | Cohort leaderboard cache    | 30s |

### Tutor Rate Limiting

```ts
// Called at the start of the AI tutor server function
export async function checkTutorRateLimit(internId: string, timezone: string): Promise<boolean> {
  const localDate = new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date())
  const key = `tutor:rate:${internId}:${localDate}`
  const count = await redis.incr(key)
  if (count === 1) await redis.expire(key, 86400) // set TTL on first message of the day
  return count <= 50
}
```

---

## File Storage (Netlify Blobs)

```ts
// src/lib/storage.ts
import { getStore } from '@netlify/blobs'

export function getDocumentStore() {
  return getStore('documents')
}

// Upload
export async function uploadDocument(
  departmentId: string,
  fileHash: string,
  fileName: string,
  buffer: Buffer,
) {
  const store = getDocumentStore()
  const key = `departments/${departmentId}/${fileHash}/${fileName}`
  await store.set(key, buffer, { contentType: 'text/plain' })
  return key
}

// Fetch (used by Inngest job to read file for chunking)
export async function fetchDocument(key: string): Promise<Buffer> {
  const store = getDocumentStore()
  const blob = await store.get(key, { type: 'arrayBuffer' })
  return Buffer.from(blob!)
}

// Delete
export async function deleteDocument(key: string) {
  const store = getDocumentStore()
  await store.delete(key)
}
```

Storage path format: `departments/{departmentId}/{fileHash}/{fileName}`. Hash in path prevents overwrite collisions on re-uploads.

---

## Security Checklist

| Concern           | Implementation                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| API keys          | AES-256-GCM encrypted in `department_provider_keys` — raw key never returned or logged              |
| All AI calls      | Inside server functions only — never from the browser                                               |
| RAG scoping       | Every vector search filters by `departmentId` — interns cannot retrieve another department's chunks |
| Invite tokens     | Random 32-byte hex (`crypto.randomBytes(32).toString('hex')`) — not guessable                       |
| Input validation  | Zod on all server function inputs before any DB operation                                           |
| External links    | GitHub/GitLab URL prefix check before storing (`task_submissions`)                                  |
| Model strings     | Validated against server-side allowlist before storing in `departments`                             |
| Score calculation | Server-side only — never trust values from client                                                   |
| Role enforcement  | `user.role` checked in every TL-only and intern-only server function                                |

---

## Completion Detection (Week Summary Trigger)

Both `submitQuizFn` and `approveSubmissionFn` check whether all **core** skills in a week are complete after their respective updates. If yes, trigger `week/generate-summary`.

```ts
async function checkWeekCompletion(
  internId: string,
  weekNumber: number,
  departmentId: string,
  cohortId: string,
) {
  const curriculum = await db.query.curriculums.findFirst({
    where: and(eq(curriculums.internId, internId), eq(curriculums.cohortId, cohortId)),
  })
  const week = curriculum!.outline.weeks.find((w) => w.weekNumber === weekNumber)
  const coreSkillIds = week!.skills.filter((s) => s.priority === 'core').map((s) => s.skillId)

  const progressRows = await db.query.internSkillProgress.findMany({
    where: and(
      eq(internSkillProgress.internId, internId),
      inArray(internSkillProgress.skillId, coreSkillIds),
    ),
  })

  const allComplete = progressRows.every((r) => ['completed', 'overridden'].includes(r.status))

  if (allComplete) {
    await inngest.send({
      name: 'week/generate-summary',
      data: { internId, weekNumber, departmentId, cohortId },
    })
  }
}
```

---

## Environment Variables — Full List

```bash
# Database
DATABASE_URL=postgresql://...

# AI key encryption (32-byte hex — generate: openssl rand -hex 32)
ENCRYPTION_SECRET=

# Inngest
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=

# Upstash Redis
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Netlify Blobs — auto-injected by Netlify in production
# For local dev, set manually:
NETLIFY_BLOBS_CONTEXT=
```

> No AI provider keys in environment. Each department stores its own encrypted keys in `department_provider_keys`.
