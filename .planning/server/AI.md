# AI Architecture Reference

## Overview

Multi-provider. Each department chooses its own generation and embedding models. The server resolves the correct SDK and API key at call time — no global AI config.

- Generation: Gemini or Claude (one per department at a time)
- Embedding: `gemini-embedding-001` (Google only for now)
- JSON mode on all structured calls — Zod-validated before storage
- Streaming on tutor only — SSE via TanStack AI adapter
- Retry once on Zod parse failure; throw on second failure

---

## Supported Models

### Generation Models

| Provider    | Model ID            | Notes                              |
| ----------- | ------------------- | ---------------------------------- |
| `google`    | `gemini-2.0-flash`  | **Default** — fast, low latency    |
| `google`    | `gemini-1.5-flash`  | Slightly cheaper                   |
| `google`    | `gemini-1.5-pro`    | Higher capability, slower          |
| `anthropic` | `claude-sonnet-4-6` | Best balance of speed + capability |
| `anthropic` | `claude-opus-4-6`   | Highest capability                 |
| `anthropic` | `claude-haiku-4-5`  | Fastest, lowest cost               |

### Embedding Models

| Provider | Model ID               | Notes                                        |
| -------- | ---------------------- | -------------------------------------------- |
| `google` | `gemini-embedding-001` | **Default** — only supported embedding model |

---

## Model → Provider Map

```ts
// src/lib/ai/model-provider-map.ts

export const MODEL_PROVIDER_MAP: Record<string, 'google' | 'anthropic'> = {
  'gemini-2.0-flash': 'google',
  'gemini-1.5-flash': 'google',
  'gemini-1.5-pro': 'google',
  'claude-sonnet-4-6': 'anthropic',
  'claude-opus-4-6': 'anthropic',
  'claude-haiku-4-5': 'anthropic',
  'gemini-embedding-001': 'google',
}

export const GENERATION_MODEL_ALLOWLIST = new Set([
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'claude-sonnet-4-6',
  'claude-opus-4-6',
  'claude-haiku-4-5',
])

export const EMBEDDING_MODEL_ALLOWLIST = new Set(['gemini-embedding-001'])
```

---

## AI Key Resolution Pattern

Used in **every** Inngest job and server function that calls an AI provider. Never skip this.

```ts
// src/lib/ai/resolve-key.ts
import { db } from '~/db/client'
import { departments, departmentProviderKeys } from '~/db/schema'
import { eq, and } from 'drizzle-orm'
import { MODEL_PROVIDER_MAP } from './model-provider-map'
import { decrypt } from '~/lib/crypto'
import { GoogleGenerativeAI } from '@google/generative-ai'
import Anthropic from '@anthropic-ai/sdk'

export async function resolveGenerationClient(departmentId: string) {
  const dept = await db.query.departments.findFirst({
    where: eq(departments.id, departmentId),
  })
  if (!dept) throw new Error('Department not found')

  const provider = MODEL_PROVIDER_MAP[dept.generationModel]
  if (!provider) throw new Error(`Unknown model: ${dept.generationModel}`)

  const keyRow = await db.query.departmentProviderKeys.findFirst({
    where: and(
      eq(departmentProviderKeys.departmentId, departmentId),
      eq(departmentProviderKeys.provider, provider),
    ),
  })
  if (!keyRow) throw new Error(`No API key configured for provider: ${provider}`)

  const rawKey = decrypt(keyRow.encryptedApiKey)

  if (provider === 'google') {
    const genAI = new GoogleGenerativeAI(rawKey)
    return {
      client: genAI.getGenerativeModel({ model: dept.generationModel }),
      model: dept.generationModel,
      provider,
    }
  } else {
    const anthropic = new Anthropic({ apiKey: rawKey })
    return { client: anthropic, model: dept.generationModel, provider }
  }
}

export async function resolveEmbeddingClient(departmentId: string) {
  // Same pattern — always 'google' for now
  const dept = await db.query.departments.findFirst({
    where: eq(departments.id, departmentId),
  })
  const keyRow = await db.query.departmentProviderKeys.findFirst({
    where: and(
      eq(departmentProviderKeys.departmentId, departmentId),
      eq(departmentProviderKeys.provider, 'google'),
    ),
  })
  const rawKey = decrypt(keyRow!.encryptedApiKey)
  const genAI = new GoogleGenerativeAI(rawKey)
  return {
    client: genAI.getEmbeddingModel({ model: dept!.embeddingModel }),
    model: dept!.embeddingModel,
  }
}
```

### Error Handling on AI Calls

```ts
try {
  const result = await client.generateContent(prompt)
} catch (err: any) {
  if (err.status === 429) {
    await db
      .update(departmentProviderKeys)
      .set({ keyStatus: 'quota_exceeded' })
      .where(
        and(
          eq(departmentProviderKeys.departmentId, departmentId),
          eq(departmentProviderKeys.provider, provider),
        ),
      )
    throw err
  }
  if (err.status === 401 || err.status === 403) {
    await db
      .update(departmentProviderKeys)
      .set({ keyStatus: 'invalid' })
      .where(
        and(
          eq(departmentProviderKeys.departmentId, departmentId),
          eq(departmentProviderKeys.provider, provider),
        ),
      )
    throw err
  }
  throw err
}
```

---

## AES-256-GCM Encryption Utility

```ts
// src/lib/crypto.ts
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

const ALGO = 'aes-256-gcm'
const KEY = Buffer.from(process.env.ENCRYPTION_SECRET!, 'hex')

export function encrypt(plaintext: string): string {
  const iv = randomBytes(12) // 96-bit IV
  const cipher = createCipheriv(ALGO, KEY, iv)
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()
  return Buffer.concat([iv, ciphertext, authTag]).toString('base64')
}

export function decrypt(stored: string): string {
  const buf = Buffer.from(stored, 'base64')
  const iv = buf.subarray(0, 12)
  const authTag = buf.subarray(buf.length - 16)
  const ciphertext = buf.subarray(12, buf.length - 16)
  const decipher = createDecipheriv(ALGO, KEY, iv)
  decipher.setAuthTag(authTag)
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
}
```

---

## AI Call 1 — Curriculum Outline Generator

**Triggered by:** Inngest `curriculum/generate-outline`

**Input:**

- Full intern profile (all intake form answers joined with field definitions)
- Complete skill tree with TL notes
- Pre-calculated: `totalAvailableHours`, `totalSkillHours`, `pacingRatio`, `hoursPerWeek`

**System prompt directives:**

- Personalise based on experience level and stated worries
- Never exceed `hoursPerDay × 5` per week
- Working days Monday–Friday only. Never schedule weekends.
- Compress skills the intern likely knows. Expand unfamiliar ones.
- Defer skills that don't fit — provide a reason per deferred skill
- Never invent skills not in the provided tree
- Reference the intern's specific worry in the encouragement message
- Return ONLY valid JSON

**Zod schema:**

```ts
z.object({
  totalAvailableHours: z.number(),
  totalSkillHours: z.number(),
  pacingNote: z.string(),
  weeks: z.array(
    z.object({
      weekNumber: z.number(),
      theme: z.string(),
      weeklyGoal: z.string(),
      totalHoursThisWeek: z.number(),
      encouragement: z.string(),
      skills: z.array(
        z.object({
          skillId: z.string(),
          skillName: z.string(),
          priority: z.enum(['core', 'supplementary']),
          adjustedHours: z.number(),
          completionType: z.string(),
          personalizedNote: z.string(),
          dailyBreakdown: z.array(
            z.object({
              day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
              task: z.string(),
              durationMinutes: z.number().max(360),
            }),
          ),
        }),
      ),
    }),
  ),
  deferredSkills: z.array(
    z.object({
      skillName: z.string(),
      reason: z.string(),
    }),
  ),
})
```

---

## AI Call 2 — Lesson Generator

**Triggered by:** Inngest `lesson/generate`

**Input:**

- Skill info + TL note
- Intern profile
- Top 5 RAG chunks (skill_chunks top 3 + document_chunks top 3, re-ranked)
- Intern context: today's mood, recent quiz scores, completed skills count
- Optional `regenerateNote` (if this is a regeneration)

**System prompt directives:**

- Write at intern's experience level — never above or below
- Source strictly from provided documentation
- Never invent company-specific information
- Include at least one exercise with actionable steps
- If `regenerateNote` provided: adjust lesson to address the note specifically
- Return ONLY valid JSON

**Zod schema:**

```ts
z.object({
  lessonTitle: z.string(),
  estimatedReadingMinutes: z.number(),
  sections: z
    .array(
      z.object({
        heading: z.string(),
        content: z.string(),
        type: z.enum(['explanation', 'example', 'exercise', 'warning', 'takeaway']),
      }),
    )
    .min(3),
  keyTakeaways: z.array(z.string()).min(3).max(8),
  furtherReading: z.array(
    z.object({
      title: z.string(),
      sourceDocument: z.string(),
      relevantSection: z.string(),
    }),
  ),
})
```

---

## AI Call 3 — Quiz Generator

**Triggered by:** Inngest `quiz/generate`

**Input:**

- Skill info
- Intern experience level
- Top 3 RAG chunks from `skill_chunks` for this specific skill
- `previousQuestionIds[]` — if retry, must not repeat these
- `weakAreas[]` — if retry, bias questions toward these areas

**System prompt directives:**

- All questions must be answerable from the provided documentation only
- Calibrate difficulty to the intern's experience level
- Never repeat questions from `previousQuestionIds`
- If `weakAreas` provided: at least 3 of 5 questions should test those areas
- Exactly 5 questions — no more, no fewer
- Return ONLY valid JSON

**Zod schema:**

```ts
z.object({
  questions: z
    .array(
      z.object({
        question: z.string(),
        options: z.tuple([z.string(), z.string(), z.string(), z.string()]),
        correctIndex: z.number().min(0).max(3),
        explanation: z.string(),
      }),
    )
    .length(5),
})
```

---

## AI Call 4 — AI Tutor (Streaming)

**Triggered by:** Direct server function — synchronous streaming response

**Input:**

- Last 6 messages history (`role: 'user' | 'model'` — Gemini uses `'model'` not `'assistant'`)
- Current intern message
- Top 3 re-ranked RAG chunks from `document_chunks` (department-scoped)
- Intern profile context: name, current skill, experience level

**System prompt directives:**

- Answer strictly from the provided documentation context
- If answer not in docs: say exactly "I don't have that in the provided documentation — ask your Team Lead directly."
- Never invent company-specific processes, tools, or conventions
- Be concise, practical, encouraging
- End every response with: "📄 Source: [document name]"

**Output:** `ReadableStream` → SSE. Client renders word by word via TanStack AI adapter.

**Rate limit:** 50 messages per intern per day. Redis key: `tutor:rate:{internId}:{localDate}` (intern's timezone for local date). Return 429 error message (not thrown) when exceeded.

**After streaming completes:** Insert two `tutor_messages` rows: one `role: 'user'`, one `role: 'model'` with `chunksUsed` and `tokensUsed`.

---

## AI Call 5 — Week Completion Summary

**Triggered by:** Inngest `week/generate-summary`

**Input:**

- Intern profile
- Week number and theme
- All skill results this week: scores, time spent, submission outcomes
- Mood history this week (array of daily moods)
- Schedule adherence: completed early / on time / late

**System prompt directives:**

- Write based on the actual data provided — never generic
- Reference specific skills and scores by name
- Acknowledge what went well and what took longer than expected honestly
- One concrete sentence previewing next week
- Tone: warm, honest, forward-looking

**Zod schema:**

```ts
z.object({
  headline: z.string(),
  summary: z.string(),
  strongestSkill: z.string(),
  weekAheadPreview: z.string(),
})
```

---

## AI Call 6 — Skill Flag Triage

**Triggered by:** Inngest `skill/flag-triage`

**Input:**

- Flag reason and details
- Skill name and description
- Top 3 relevant chunks from `document_chunks`

**System prompt directives:**

- Assess urgency based on reason and detail
- Suggest a concrete action the TL can take
- Determine if the issue can be addressed without TL intervention

**Zod schema:**

```ts
z.object({
  severity: z.enum(['low', 'medium', 'high']),
  tlSummary: z.string(),
  suggestedAction: z.string(),
  autoResolvable: z.boolean(),
})
```

---

## Profile Prompt Block Builder

Used in curriculum and lesson generation to turn intern form answers into a structured prompt block.

```ts
function buildProfilePromptBlock(
  answers: Record<string, string | string[]>,
  fields: IntakeField[],
): string {
  return fields
    .map((field) => {
      const answer = answers[field.id]
      if (!answer) return null
      const formattedAnswer = Array.isArray(answer) ? answer.join(', ') : answer
      return `${field.label}\nAnswer: ${formattedAnswer}\nContext for AI: ${field.aiHint}`
    })
    .filter(Boolean)
    .join('\n\n')
}
```

## Scheduling Values Extractor

```ts
function extractSchedulingValues(
  answers: Record<string, string>,
  fields: IntakeField[],
): Record<string, number> {
  const scheduling: Record<string, number> = {}
  for (const field of fields.filter((f) => f.isSchedulingField)) {
    if (field.schedulingRole && answers[field.id]) {
      scheduling[field.schedulingRole] = parseInt(answers[field.id])
    }
  }
  return scheduling
  // Example: { hoursPerDay: 4, onboardingWeeks: 4 }
}
```

`totalAvailableHours = hoursPerDay × 5 × onboardingWeeks`
