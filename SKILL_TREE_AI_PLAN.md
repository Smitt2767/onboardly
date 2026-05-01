# AI Skill Tree Generator — Implementation Plan

## What We're Building

An AI-powered skill tree generator panel above `BuildSkillTreeForm`. The TL writes a prompt, clicks **Generate**, and Inngest runs the AI call in the background. The result is stored in Redis with a 1-hour TTL. Frontend polls for job status; when complete, the result is read from Redis and used to pre-populate the form. TL reviews/edits, then clicks **Save and Continue** to persist.

---

## User Flow

```
[Prompt Panel]
  textarea: "We're a 2-week Frontend team…"
  [Clear] [Generate]          ← first time, no result yet
         ↓ polling every 4s
  "AI is building your skill tree…" (progress bar + step text)
         ↓ status = complete
  [Clear] [Regenerate]        ← result read from Redis, loaded into form
  ─────────────────────────────────────────────────────────────────
[Existing BuildSkillTreeForm]  ← auto-populated, TL edits freely
  [Fill test data] [Save and Continue →]
```

- **Clear**: resets prompt, clears `jobId`, wipes categories from the form
- **Generate** (first use): triggers Inngest job; poll starts; on complete → fetch from Redis → populate form
- **Regenerate**: same flow, overwrites previous Redis result
- **Expired result**: job in DB shows `complete` but Redis key has expired → frontend shows "Result expired — click Regenerate to try again"
- No auto-save — categories are only persisted when TL clicks "Save and Continue"

---

## Architecture

```
TL clicks Generate
       ↓
triggerSkillTreeGenerationFn
  · INSERT skill_tree_generation_jobs (status=pending, prompt stored)
  · inngest.send('skill-tree/generate', { jobId, departmentId })
  · return { jobId }
       ↓ (Inngest)
skillTreeGenerate Inngest function
  step 1 — fetch-department
    · load department (generationModel) + provider key
    · updateJob(jobId, { status:'processing', step:'Loading config', progress:10 })
  step 2 — call-ai
    · build system + user prompts
    · aiProvider.generate(prompt, SkillTreeOutputSchema)
    · updateJob(jobId, { step:'AI is generating your skill tree…', progress:60 })
  step 3 — store-result
    · redis.set(CacheKeys.skillTreeGeneration.byDepartmentId(departmentId), result, { ex: 3600 })
    · updateJob(jobId, { status:'complete', step:'Done', progress:100 })
       ↓ (frontend polling)
getSkillTreeGenerationJobFn (polls every 4s)
  · fetch job by jobId
  · if status='complete': also redis.get(CacheKeys.skillTreeGeneration.byDepartmentId(departmentId))
  · return { job: { status, step, progress, prompt }, result | null }
       ↓ (when result present)
Frontend maps result → LocalCategory[] → setCategories()
```

---

## Data Flow Diagram

```
DB (PostgreSQL)                       Redis (Upstash, TTL: 1h)
─────────────────────                 ─────────────────────────────
skill_tree_generation_jobs            skill-tree-generation:{deptId}
  id                                    { categories: [...] }
  departmentId
  status: pending|processing|
          complete|failed
  step (text)
  progress (0–100)
  prompt (text — stored for UI)
  errorMessage
  createdAt / updatedAt
```

DB tracks job lifecycle. Redis holds the ephemeral result. No `result` column in DB.

---

## Redis Key & TTL

Add to `src/cache/keys.ts`:
```typescript
skillTreeGeneration: {
  byDepartmentId: (departmentId: string) =>
    generateCacheKey('skill-tree-generation', departmentId),
},
```

TTL: **1 hour** (`CACHE_TIMES.oneHour = 3600`).

Write via `redis.set(key, JSON.stringify(result), { ex: 3600 })` directly (not through `Cache.setTagged` — this result is not tag-invalidated, just expires naturally).

Read via `redis.get<GeneratedSkillTree>(key)` in the job status server function.

---

## AI Output Schema

```typescript
const SkillTreeOutputSchema = z.object({
  categories: z.array(z.object({
    name: z.string(),
    colour: z.string(),   // one of the 6 hex values from CATEGORY_COLOURS
    skills: z.array(z.object({
      name: z.string(),
      description: z.string(),
      estimatedHours: z.number(),
      completionType: z.enum(['quiz', 'code', 'written', 'self_mark']),
    })),
  })),
})

export type GeneratedSkillTree = z.infer<typeof SkillTreeOutputSchema>
```

---

## Prompt Guide Tooltip

Shown via an info icon (`Info` from lucide-react) next to the panel label:

```
How to write a great prompt

• Team: What department or team is this for?
  e.g. "Frontend Engineering team"

• Duration: How many weeks is the internship?
  e.g. "2 weeks"

• Stack / topics: What should interns learn?
  e.g. "HTML, CSS, JavaScript, React, Git"

• Intern level: What's their starting point?
  e.g. "no prior web experience" or "knows basic Python"

• Assessment style: How do you prefer to evaluate?
  e.g. "mostly quizzes and hands-on code tasks"

• Team context (optional): Anything specific to your workflow?
  e.g. "we use GitHub PR-based code review"

Example prompt:
"We're a 2-week Frontend Engineering internship.
Interns learn HTML, CSS, JS, and React from scratch.
They have basic programming knowledge but no web
experience. We prefer code submissions and quizzes.
We use GitHub for all code review."
```

---

## Files to Create / Modify

### Phase 1 — Database

**Modify** `src/db/schema/curriculum.ts`
- Add `skillTreeGenerationJobs` table:

```typescript
export const skillTreeGenerationJobs = pgTable('skill_tree_generation_jobs', {
  id,
  departmentId: uuid().notNull().references(() => departments.id, { onDelete: 'cascade' }),
  status: jobStatusEnum().notNull().default('pending'),
  step: text(),
  progress: integer().notNull().default(0),
  prompt: text().notNull(),
  errorMessage: text(),
  ...timestamps,
})
```

No unique constraint — allow multiple jobs per department (we query latest by `createdAt desc`).

**Create** `src/features/setup/dal/skill-tree-jobs.ts`
```typescript
insertSkillTreeGenerationJob({ departmentId, prompt })                  → { id }
getSkillTreeGenerationJobById(jobId)                                    → job | undefined
getLatestSkillTreeGenerationJob(departmentId)                           → job | undefined
updateSkillTreeGenerationJob(id, { status, step, progress, errorMessage })
```

**Add** to `src/cache/keys.ts`:
```typescript
skillTreeGeneration: {
  byDepartmentId: (departmentId: string) =>
    generateCacheKey('skill-tree-generation', departmentId),
},
```

**Run migration**: `pnpm drizzle-kit generate && pnpm drizzle-kit migrate`

---

### Phase 2 — Inngest Function

**Create** `src/lib/inngest/functions/skill-tree-generate.ts`

```
event: 'skill-tree/generate'
event.data: { jobId: string, departmentId: string }
```

Steps:
1. `fetch-department` (progress 10%): load department `generationModel`, fetch + decrypt provider key, mark job `processing`
2. `call-ai` (progress 60%): build prompts, call `aiProvider.generate()` with `SkillTreeOutputSchema`, update step to "AI is generating your skill tree…"
3. `store-result` (progress 100%): `redis.set(CacheKeys.skillTreeGeneration.byDepartmentId(departmentId), JSON.stringify(result), { ex: CACHE_TIMES.oneHour })`, mark job `complete`

Failure handler `skillTreeGenerateFailure`:
- Listens to `inngest/function.failed`
- Filters on `fnId.includes('skill-tree-generate')`
- Calls `updateSkillTreeGenerationJob(jobId, { status:'failed', errorMessage: event.data.error.message })`

System prompt for AI:
```
You are an expert internship curriculum designer.
Generate a structured skill tree based on the team lead's description.

Rules:
- Group skills into logical categories (by technology, theme, or phase)
- Each category must have 3–8 skills
- Skills should progress from beginner to advanced within each category
- estimatedHours per skill: between 1 and 8
- completionType: use 'quiz' for conceptual knowledge, 'code' for practical builds,
  'written' for reflective or design tasks, 'self_mark' for setup or configuration steps
- Colours: assign one distinct colour per category, chosen from ONLY these values:
  #6366f1  #8b5cf6  #10b981  #f59e0b  #ef4444  #3b82f6
- Do not repeat colours across categories
```

**Modify** `src/lib/inngest/functions/index.ts`
- Add `skillTreeGenerate` and `skillTreeGenerateFailure` to the `functions` export array

---

### Phase 3 — Server Functions

**Create** `src/features/skills/functions/trigger-skill-tree-generation.ts`
- Middleware: `rateLimitMiddleware('triggerSkillTreeGeneration')`, `requireRoleMiddleware('admin', 'team_lead')`, `requireDepartmentMiddleware()`
- Input schema: `z.object({ prompt: z.string().min(10).max(2000) })`
- Handler:
  1. `insertSkillTreeGenerationJob({ departmentId, prompt })` → `job`
  2. `inngest.send({ name: 'skill-tree/generate', data: { jobId: job.id, departmentId } })`
  3. `return ok({ jobId: job.id })`

**Create** `src/features/skills/functions/get-skill-tree-generation-job.ts`
- Middleware: `requireRoleMiddleware('admin', 'team_lead')`, `requireDepartmentMiddleware()`
- Input schema: `z.object({ jobId: z.string().uuid() })`
- Handler:
  1. `getSkillTreeGenerationJobById(jobId)` — verify it belongs to `context.departmentId`
  2. If `status === 'complete'`:
     - `const result = await redis.get<GeneratedSkillTree>(CacheKeys.skillTreeGeneration.byDepartmentId(departmentId))`
     - return `ok({ job, result })` (`result` may be `null` if expired)
  3. Otherwise return `ok({ job, result: null })`

---

### Phase 4 — React Query Hook

**Create** `src/features/skills/hooks/use-skill-tree-generation-job.ts`

```typescript
export function useSkillTreeGenerationJob(jobId: string | null) {
  return useQuery({
    queryKey: ['skill-tree-generation-job', jobId],
    queryFn: () => getSkillTreeGenerationJobFn({ data: { jobId: jobId! } }),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const status = query.state.data?.data.job?.status
      if (status === 'complete' || status === 'failed') return false
      return 4000
    },
  })
}
```

---

### Phase 5 — UI

**Create** `src/features/setup/components/skill-tree-generation-panel.tsx`

Props:
```typescript
type Props = {
  onGenerated: (categories: LocalCategory[]) => void
  onClear: () => void
}
```

State:
- `prompt: string`
- `jobId: string | null`
- `hasResult: boolean` — true once a complete result has been loaded into the form

Logic:
- `handleGenerate()`: call `triggerSkillTreeGenerationFn({ data: { prompt } })` → set `jobId`
- `handleClear()`: reset all state; call `onClear()`
- Poll via `useSkillTreeGenerationJob(jobId)`
- `useEffect` on query data: when `status === 'complete' && result`:
  - call `onGenerated(mapResultToLocalCategories(result))`
  - set `hasResult(true)`
- Expired case: `status === 'complete' && result === null` → show "Result expired — click Regenerate"
- Failed case: show `job.errorMessage` with a retry suggestion

UI:
```
┌──────────────────────────────────────────────────────────────┐
│ AI GENERATE                                           [ⓘ]   │
│ Describe your team and what interns should learn             │
│                                                              │
│ ┌──────────────────────────────────────────────────────┐    │
│ │ textarea (4 rows, placeholder: "We're a 2-week...")  │    │
│ └──────────────────────────────────────────────────────┘    │
│                                                              │
│ [Clear]    [Generate →]  OR  [Regenerate →]                  │
│                                                              │
│ ── while pending/processing ──────────────────────────────  │
│ [████████░░░░░░░░░░]  60%  "AI is generating your skill…"   │
│                                                              │
│ ── on failed ─────────────────────────────────────────────  │
│ ⚠ Generation failed: {errorMessage}                         │
│                                                              │
│ ── on complete + null result ─────────────────────────────  │
│ ⚠ Result expired — click Regenerate to try again            │
└──────────────────────────────────────────────────────────────┘
```

**Modify** `src/features/setup/components/build-skill-tree-form.tsx`
- Add `SkillTreeGenerationPanel` above the info card
- Pass `onGenerated` and `onClear`:

```typescript
function mapResultToLocalCategories(result: GeneratedSkillTree): LocalCategory[] {
  return result.categories.map((cat) => ({
    _id: crypto.randomUUID(),
    name: cat.name,
    colour: cat.colour,
    skills: cat.skills.map((s) => ({
      _id: crypto.randomUUID(),
      name: s.name,
      description: s.description,
      estimatedHours: s.estimatedHours,
      completionType: s.completionType as CompletionType,
      tlNote: '',
    })),
  }))
}
```

Wire up:
```tsx
<SkillTreeGenerationPanel
  onGenerated={(cats) => { setCategories(cats); setSubmitErrors([]) }}
  onClear={() => setCategories([])}
/>
```

---

## Implementation Order

1. **DB schema** — add `skillTreeGenerationJobs` to `src/db/schema/curriculum.ts`
2. **Cache key** — add `skillTreeGeneration` to `src/cache/keys.ts`
3. **DAL** — create `src/features/setup/dal/skill-tree-jobs.ts`
4. **Migration** — `pnpm drizzle-kit generate && pnpm drizzle-kit migrate`
5. **Inngest function** — `src/lib/inngest/functions/skill-tree-generate.ts`
6. **Register** — add to `src/lib/inngest/functions/index.ts`
7. **Server functions** — `trigger-skill-tree-generation.ts` + `get-skill-tree-generation-job.ts`
8. **Hook** — `use-skill-tree-generation-job.ts`
9. **UI panel** — `src/features/setup/components/skill-tree-generation-panel.tsx`
10. **Wire up** — modify `build-skill-tree-form.tsx`

---

## Key Constraints

| Constraint | Detail |
|---|---|
| Result storage | Redis only — no `result` column in DB |
| Redis TTL | 1 hour (`CACHE_TIMES.oneHour = 3600s`) |
| Redis key | `skill-tree-generation:{departmentId}` via `CacheKeys.skillTreeGeneration.byDepartmentId` |
| Redis client | `redis` from `src/lib/redis/client.ts` (Upstash) |
| Polling interval | 4000ms — stops on `complete` or `failed` |
| Regenerate | New job row in DB; overwrites same Redis key |
| Expiry UX | `complete` + `null` result → "Result expired, Regenerate" |
| Auto-save | None — TL must click "Save and Continue" |
| Prompt stored | Yes, in DB job row (for display in textarea after page refresh) |
