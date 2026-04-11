# Inngest Jobs Reference

## Setup

```ts
// src/lib/inngest/client.ts
import { Inngest } from 'inngest'

export const inngest = new Inngest({ id: 'onboardly' })
```

```ts
// src/lib/inngest/serve.ts  (TanStack Start API route)
import { serve } from 'inngest/tanstack-start'
import { inngest } from './client'
import { documentProcess } from './jobs/document-process'
import { skillEmbed } from './jobs/skill-embed'
import { curriculumGenerateOutline } from './jobs/curriculum-generate-outline'
import { lessonGenerate } from './jobs/lesson-generate'
import { quizGenerate } from './jobs/quiz-generate'
import { weekGenerateSummary } from './jobs/week-generate-summary'
import { skillFlagTriage } from './jobs/skill-flag-triage'

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    documentProcess,
    skillEmbed,
    curriculumGenerateOutline,
    lessonGenerate,
    quizGenerate,
    weekGenerateSummary,
    skillFlagTriage,
  ],
})
```

All jobs use `retries: 3`. Step-level retries — only the failed step reruns, not the whole function. Every step updates `status`, `step`, and `progress` in the DB so the UI polling always shows meaningful state.

---

## Job 1 — `document/process`

**Trigger:** After `uploadDocumentFn` — event `document/process`

**Payload:** `{ documentId: string, departmentId: string }`

```ts
export const documentProcess = inngest.createFunction(
  { id: 'document-process', retries: 3 },
  { event: 'document/process' },
  async ({ event, step }) => {
    const { documentId, departmentId } = event.data

    // Step 1 — Extract text
    const { text } = await step.run('extract-text', async () => {
      const doc = await db.query.documents.findFirst({ where: eq(documents.id, documentId) })
      const buffer = await fetchFromNetlifyBlobs(doc!.fileUrl)
      const text = buffer.toString('utf-8')
      await db
        .update(documents)
        .set({ status: 'processing', processStep: 'Extracting text', processProgress: 10 })
        .where(eq(documents.id, documentId))
      return { text }
    })

    // Step 2 — Chunk text
    const { chunks } = await step.run('chunk-text', async () => {
      const chunks = semanticChunk(text, { maxTokens: 512, overlap: 50 })
      // Split on \n\n, \n# , \n## , \n###
      await db
        .update(documents)
        .set({ processStep: 'Chunking', processProgress: 40 })
        .where(eq(documents.id, documentId))
      return { chunks }
    })

    // Step 3 — Embed chunks
    const { embeddedChunks } = await step.run('embed-chunks', async () => {
      const { client } = await resolveEmbeddingClient(departmentId)
      const batches = chunk(chunks, 50) // process 50 at a time
      const embeddedChunks = []
      for (const batch of batches) {
        const result = await client.batchEmbedContents({
          requests: batch.map((t) => ({ content: { parts: [{ text: t }] } })),
        })
        embeddedChunks.push(
          ...result.embeddings.map((e, i) => ({ text: batch[i], embedding: e.values })),
        )
      }
      await db
        .update(documents)
        .set({ processStep: 'Generating embeddings', processProgress: 75 })
        .where(eq(documents.id, documentId))
      return { embeddedChunks }
    })

    // Step 4 — Store chunks
    await step.run('store-chunks', async () => {
      await db.insert(documentChunks).values(
        embeddedChunks.map((c, i) => ({
          id: nanoid(),
          documentId,
          departmentId,
          text: c.text,
          embedding: c.embedding,
          position: i,
        })),
      )
      await db
        .update(documents)
        .set({ processStep: 'Storing chunks', processProgress: 90 })
        .where(eq(documents.id, documentId))
    })

    // Step 5 — Mark ready
    await step.run('mark-ready', async () => {
      await db
        .update(documents)
        .set({
          status: 'ready',
          chunkCount: embeddedChunks.length,
          processedAt: new Date(),
          processStep: 'Complete',
          processProgress: 100,
        })
        .where(eq(documents.id, documentId))
    })
  },
)
```

---

## Job 2 — `skill/embed`

**Trigger:** Per skill when TL saves skill tree — event `skill/embed`

**Payload:** `{ skillId: string, departmentId: string }`

```ts
export const skillEmbed = inngest.createFunction(
  { id: 'skill-embed', retries: 3 },
  { event: 'skill/embed' },
  async ({ event, step }) => {
    const { skillId, departmentId } = event.data

    await step.run('embed-skill', async () => {
      const skill = await db.query.skills.findFirst({ where: eq(skills.id, skillId) })
      const text = [skill!.name, skill!.description, skill!.tlNote].filter(Boolean).join('\n\n')

      const { client } = await resolveEmbeddingClient(departmentId)
      const result = await client.embedContent(text)

      // Delete old skill_chunks for this skill before inserting new
      await db.delete(skillChunks).where(eq(skillChunks.skillId, skillId))
      await db.insert(skillChunks).values({
        id: nanoid(),
        skillId,
        departmentId,
        text,
        embedding: result.embedding.values,
      })
    })
  },
)
```

---

## Job 3 — `curriculum/generate-outline`

**Trigger:** After intern submits intake form — event `curriculum/generate-outline`

**Payload:** `{ internId: string, cohortId: string, departmentId: string }`

```ts
export const curriculumGenerateOutline = inngest.createFunction(
  { id: 'curriculum-generate-outline', retries: 3 },
  { event: 'curriculum/generate-outline' },
  async ({ event, step }) => {
    const { internId, cohortId, departmentId } = event.data

    await updateJob(internId, cohortId, { status: 'processing' })

    // Step 1 — Fetch data
    const { profile, fields, skillTree } = await step.run('fetch-data', async () => {
      const profile = await db.query.internProfiles.findFirst({
        where: and(eq(internProfiles.userId, internId), eq(internProfiles.cohortId, cohortId)),
      })
      const schema = await db.query.intakeFormSchemas.findFirst({
        where: eq(intakeFormSchemas.departmentId, departmentId),
      })
      const skillTree = await fetchFullSkillTree(departmentId)
      await updateJob(internId, cohortId, { step: 'Gathering your profile', progress: 10 })
      return { profile, fields: schema!.fields, skillTree }
    })

    // Step 2 — Calculate schedule
    const { scheduling, totalAvailableHours, totalSkillHours } = await step.run(
      'calculate-schedule',
      async () => {
        const scheduling = extractSchedulingValues(profile!.answers as any, fields as any)
        const totalAvailableHours =
          (scheduling.hoursPerDay ?? 4) * 5 * (scheduling.onboardingWeeks ?? 4)
        const totalSkillHours = skillTree.reduce((sum, s) => sum + Number(s.estimatedHours), 0)
        await updateJob(internId, cohortId, { step: 'Calculating your schedule', progress: 25 })
        return { scheduling, totalAvailableHours, totalSkillHours }
      },
    )

    // Step 3 — Call AI
    const { outline } = await step.run('call-ai', async () => {
      const { client } = await resolveGenerationClient(departmentId)
      const profileBlock = buildProfilePromptBlock(profile!.answers as any, fields as any)
      // Build full prompt, call with JSON mode, Zod validate
      const raw = await callWithJsonMode(
        client,
        buildCurriculumPrompt({ profileBlock, skillTree, totalAvailableHours, totalSkillHours }),
      )
      const outline = CurriculumOutlineSchema.parse(raw)
      await updateJob(internId, cohortId, { step: 'Building your learning path', progress: 60 })
      return { outline }
    })

    // Step 4 — Store outline + init progress rows
    await step.run('store-outline', async () => {
      await db.insert(curriculums).values({
        id: nanoid(),
        internId,
        departmentId,
        cohortId,
        outline,
        skillTreeSnapshot: skillTree,
      })
      // Initialize intern_skill_progress rows for every skill in the outline
      const allSkills = outline.weeks.flatMap((w) => w.skills)
      await db.insert(internSkillProgress).values(
        allSkills.map((s) => ({
          id: nanoid(),
          internId,
          skillId: s.skillId,
          weekNumber: outline.weeks.find((w) => w.skills.includes(s))!.weekNumber,
          status: 'not_started',
        })),
      )
      await updateJob(internId, cohortId, { step: 'Saving your curriculum', progress: 90 })
    })

    // Step 5 — Notify
    await step.run('notify', async () => {
      await createNotification({
        userId: internId,
        message: 'Your personalised learning path is ready 🎉',
        link: '/learn',
      })
      await updateJob(internId, cohortId, { status: 'complete', step: 'Done', progress: 100 })
    })
  },
)
```

---

## Job 4 — `lesson/generate`

**Trigger:** Intern clicks "Generate Lesson" — event `lesson/generate`

**Payload:** `{ skillId: string, internId: string, departmentId: string, regenerateNote?: string, isRegenerate?: boolean }`

**Steps:**

1. `rag-retrieval` — embed skill topic, HNSW search `skill_chunks` (top 3) + `document_chunks` (top 3), re-rank, keep top 5. Set `lessonProgress: 20`.
2. `build-context` — fetch today's check-in, recent quiz scores, completed skills count. Set `lessonProgress: 40`.
3. `call-ai` — build full prompt with all context + optional `regenerateNote`, Gemini JSON mode, Zod validate. Set `lessonProgress: 70`.
4. `store-lesson` — if `isRegenerate`: set `archivedAt = now` on previous version. Insert new lesson. Set `lessonProgress: 90`.
5. `update-progress` — set `lessonStatus = 'ready'` on `intern_skill_progress`. Set `lessonProgress: 100`.

---

## Job 5 — `quiz/generate`

**Trigger:** Intern clicks "Generate My Quiz" — event `quiz/generate`

**Payload:** `{ skillId: string, internId: string, departmentId: string, isRetry?: boolean, previousQuizId?: string, weakAreas?: string[] }`

**Steps:**

1. `rag-retrieval` — HNSW search over `skill_chunks` filtered by `skillId`, top 3. Set `quizProgress: 30`.
2. `call-ai` — build prompt with intern experience level + `previousQuestionIds` + `weakAreas`, JSON mode, Zod validate (length exactly 5). Set `quizProgress: 75`.
3. `store-quiz` — insert to `quizzes`, set `quizStatus = 'ready'`, `quizProgress: 100`.

---

## Job 6 — `week/generate-summary`

**Trigger:** Server function detects all core skills in a week are completed/approved — event `week/generate-summary`

**Payload:** `{ internId: string, weekNumber: number, departmentId: string, cohortId: string }`

**Steps:**

1. `fetch-week-data` — load all skill results, time spent per skill, mood history for the week, schedule adherence.
2. `call-ai` — build prompt with actual performance data, Gemini JSON mode, Zod validate.
3. `store-summary` — insert to `week_summaries`. Create in-app notification for intern: "Week {n} summary is ready 🎉".

---

## Job 7 — `skill/flag-triage`

**Trigger:** Intern submits a skill flag — event `skill/flag-triage`

**Payload:** `{ flagId: string, skillId: string, departmentId: string, internId: string }`

**Steps:**

1. `rag-context` — fetch top 3 relevant chunks for the flagged skill from `document_chunks`.
2. `call-ai` — assess severity + generate suggested action, Gemini JSON mode, Zod validate.
3. `store-triage` — update `skill_flags` with `severity`, `suggestedAction`. Create TL notification: "Skill flag on '{skill name}' — {severity} severity."

---

## Progress Update Utility

```ts
// src/lib/inngest/update-job.ts
async function updateJob(
  internId: string,
  cohortId: string,
  updates: Partial<{ status: string; step: string; progress: number; errorMessage: string }>,
) {
  await db
    .update(curriculumJobs)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(curriculumJobs.internId, internId), eq(curriculumJobs.cohortId, cohortId)))
}
```

---

## Local Dev

Inngest ships with a local dev server UI. Run alongside your TanStack Start dev server:

```bash
npx inngest-cli@latest dev
```

Opens at `http://localhost:8288` — shows all triggered events, step execution, retry state, and logs per function run.

Set in `.env.local`:

```
INNGEST_DEV=1
```
