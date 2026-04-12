# Onboardly — Complete Project Plan

> AI-powered intern onboarding platform.
> Set up once. Onboard forever.

---

## Tech Stack

| Layer                   | Tool                                      | Why                                                                                                                      |
| ----------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Framework               | TanStack Start                            | Vite-based, deployment-agnostic, native TanStack Query integration                                                       |
| Routing                 | TanStack Router                           | File-based, type-safe, built into Start                                                                                  |
| Server State            | TanStack Query                            | First-class with Start, handles polling, caching, invalidation                                                           |
| AI SDK                  | @google/generative-ai + @anthropic-ai/sdk | Per-provider SDKs — server-side model router resolves the correct SDK per call based on the department's model selection |
| AI Streaming            | TanStack AI + adapter                     | Streaming tutor chat over SSE                                                                                            |
| Auth                    | better-auth                               | Session management, password hashing, Start middleware integration                                                       |
| ORM                     | Drizzle ORM                               | Type-safe, Neon HTTP driver compatible, migrations included                                                              |
| Database                | Neon Postgres                             | Serverless, HTTP connections, DB branching per environment                                                               |
| Vector Search           | pgvector (HNSW)                           | Embeddings in Postgres — no separate vector DB                                                                           |
| Background Jobs         | Inngest                                   | Step-level retries, local dev UI, first-class TanStack Start support                                                     |
| Caching + Rate Limiting | Upstash Redis                             | Fast key-value, TTL support, rate limiting                                                                               |
| File Storage            | Netlify Blobs                             | Document storage — free tier generous                                                                                    |
| Deployment              | Netlify                                   | Static CDN for marketing, SSR via Functions, Inngest compatible                                                          |
| UI                      | Tailwind CSS + shadcn/ui                  | Utility-first, consistent components                                                                                     |
| Animations              | GSAP                                      | Transitions, celebration moments                                                                                         |
| Validation              | Zod                                       | Runtime validation on all AI responses and server function inputs                                                        |

---

## Environment Variables

```
DATABASE_URL=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=
NETLIFY_BLOBS_CONTEXT=     # Auto-injected by Netlify
ENCRYPTION_SECRET=         # 32-byte random key (256-bit) for AES-256-GCM encryption of TL API keys
```

> Model selection is not environment-based. Each department stores its own `generationModel` and `embeddingModel` chosen by the TL. See the `departments` table and Supported Models section.

---

## Database Schema

### `users`

```
id              text  PK
email           text  UNIQUE NOT NULL
name            text  NOT NULL
role            text  NOT NULL       -- 'tl' | 'intern'
timezone        text  DEFAULT 'Asia/Kolkata'
createdAt       timestamp
```

### `sessions` (better-auth managed)

```
id              text  PK
userId          text  FK → users.id
token           text  UNIQUE
expiresAt       timestamp
createdAt       timestamp
```

### `departments`

```
id                  text  PK
name                text  NOT NULL
type                text  NOT NULL       -- 'engineering' | 'design' | 'marketing' | 'sales' | 'hr' | 'finance' | 'product' | 'other'
description         text
tlId                text  FK → users.id
generationModel     text  DEFAULT 'gemini-2.0-flash'   -- chosen generation model (see Supported Models)
embeddingModel      text  DEFAULT 'gemini-embedding-001'  -- chosen embedding model (see Supported Models)
createdAt           timestamp
```

### `department_provider_keys`

One row per AI provider per department. Adding a new provider requires no schema change.

```
id              text  PK
departmentId    text  FK → departments.id
provider        text  NOT NULL   -- 'google' | 'anthropic'
encryptedApiKey text  NOT NULL   -- AES-256-GCM encrypted (base64: IV + ciphertext + authTag)
keyStatus       text  DEFAULT 'pending'   -- 'pending' | 'active' | 'invalid' | 'quota_exceeded'
keyLastVerifiedAt   timestamp
createdAt       timestamp

UNIQUE (departmentId, provider)
```

**API key encryption details:**

- Algorithm: AES-256-GCM with a 96-bit random IV generated per encryption operation
- Storage format: `base64(iv + ciphertext + authTag)` — all three concatenated, then base64 encoded as a single string
- Decryption key: `ENCRYPTION_SECRET` env var (32-byte random, not a human password)
- One row per provider per department — adding a new provider requires no schema change
- The raw key is never returned in any API response — masked (`AIza...****` / `sk-ant-...****`) for display
- The raw key is never logged

---

### `cohorts`

```
id              text  PK
departmentId    text  FK → departments.id
name            text  NOT NULL
startDate       timestamp
status          text  DEFAULT 'active'   -- 'active' | 'archived'
createdAt       timestamp
```

### `department_members`

```
id              text  PK
userId          text  FK → users.id
departmentId    text  FK → departments.id
cohortId        text  FK → cohorts.id
role            text  NOT NULL       -- 'tl' | 'intern'
joinedAt        timestamp
```

### `invite_tokens`

```
id              text  PK
token           text  UNIQUE NOT NULL    -- random 32-byte hex
departmentId    text  FK → departments.id
cohortId        text  FK → cohorts.id
role            text  DEFAULT 'intern'
maxUses         integer  DEFAULT 10
usesCount       integer  DEFAULT 0
expiresAt       timestamp
createdBy       text  FK → users.id
createdAt       timestamp
```

### `documents`

```
id              text  PK
departmentId    text  FK → departments.id
name            text  NOT NULL
fileUrl         text  NOT NULL           -- Netlify Blobs URL
fileHash        text  NOT NULL           -- SHA-256 for dedup check
mimeType        text  NOT NULL           -- 'text/markdown' | 'text/plain'
status          text  DEFAULT 'pending'  -- 'pending' | 'processing' | 'ready' | 'failed'
processStep     text                     -- current step name for UI polling
processProgress integer  DEFAULT 0       -- 0-100
chunkCount      integer
version         integer  DEFAULT 1
previousVersionId  text  FK → documents.id
processedAt     timestamp
createdAt       timestamp
```

### `document_chunks`

```
id              text  PK
documentId      text  FK → documents.id
departmentId    text  FK → departments.id   -- denormalized for scoped search
text            text  NOT NULL
embedding       vector(768)                 -- pgvector, HNSW indexed
position        integer  NOT NULL
tokenCount      integer
createdAt       timestamp

INDEX hnsw on embedding (vector_cosine_ops)
INDEX btree on departmentId
```

### `skill_categories`

```
id              text  PK
departmentId    text  FK → departments.id
name            text  NOT NULL    -- 'Week 1 — Team Foundations'
colour          text  NOT NULL    -- hex for UI
position        integer  NOT NULL
createdAt       timestamp
```

### `skills`

```
id              text  PK
categoryId      text  FK → skill_categories.id
departmentId    text  FK → departments.id   -- denormalized
name            text  NOT NULL
description     text
estimatedHours  numeric  NOT NULL
completionType  text  NOT NULL   -- 'quiz' | 'code' | 'written' | 'demo' | 'self-mark'
tlNote          text
position        integer  NOT NULL
createdAt       timestamp
updatedAt       timestamp
```

### `skill_chunks`

```
id              text  PK
skillId         text  FK → skills.id
departmentId    text  FK → departments.id
text            text  NOT NULL    -- skill name + description + TL note concatenated
embedding       vector(768)
createdAt       timestamp

INDEX hnsw on embedding (vector_cosine_ops)
INDEX btree on skillId
```

### `intake_form_schemas`

The TL defines the intake form as part of department setup. The schema is stored as a structured definition that drives both the form builder UI and the rendered intern intake form.

```
id              text  PK
departmentId    text  FK → departments.id  UNIQUE
fields          jsonb  NOT NULL   -- ordered array of field definitions
createdAt       timestamp
updatedAt       timestamp
```

Fields JSONB structure — array of field objects:

```
[
  {
    id: string,           -- unique field ID, e.g. 'field_001'
    type: 'text'
          | 'textarea'
          | 'radio'
          | 'checkbox'
          | 'select',
    label: string,        -- question text shown to intern
    placeholder: string,  -- optional, for text/textarea
    required: boolean,
    position: integer,    -- display order

    -- For radio and select only:
    options: [{ label: string, value: string }],

    -- For checkbox only:
    options: [{ label: string, value: string }],
    allowMultiple: boolean,   -- true = multi-select checkboxes

    -- AI hint — TL writes what this field tells the AI about the intern
    -- Used when building the curriculum prompt
    aiHint: string,
    -- Example: "This tells the AI how experienced the intern is with React.
    --           Use this to compress React-heavy skills if 'advanced',
    --           or expand and simplify them if 'none'."

    -- System flag — marks this field as used in scheduling logic
    isSchedulingField: boolean,
    -- If true and type is radio/select, the AI knows to read this
    -- as a structured value (e.g. hoursPerDay)
    schedulingRole: 'hoursPerDay' | 'onboardingWeeks' | null
  }
]
```

**Supported field types:**

| Type       | What it renders               | When to use                          |
| ---------- | ----------------------------- | ------------------------------------ |
| `text`     | Single-line text input        | Short free-text answers              |
| `textarea` | Multi-line text area          | Long explanations, goals, background |
| `radio`    | Radio button group (pick one) | Mutually exclusive options           |
| `checkbox` | Checkbox group                | Multiple selections allowed          |
| `select`   | Dropdown                      | Many options, only one answer        |

**Example schema a TL might create:**

```json
[
  {
    "id": "field_001",
    "type": "radio",
    "label": "What is your experience with React?",
    "required": true,
    "position": 1,
    "options": [
      { "label": "Never used it", "value": "none" },
      { "label": "Tried it briefly", "value": "beginner" },
      { "label": "Used it on projects", "value": "intermediate" },
      { "label": "2+ years experience", "value": "advanced" }
    ],
    "aiHint": "Use this to compress React skills for 'advanced' interns and expand them for 'none'.",
    "isSchedulingField": false,
    "schedulingRole": null
  },
  {
    "id": "field_002",
    "type": "radio",
    "label": "How many hours per day can you dedicate to learning?",
    "required": true,
    "position": 2,
    "options": [
      { "label": "1 hour", "value": "1" },
      { "label": "2 hours", "value": "2" },
      { "label": "3 hours", "value": "3" },
      { "label": "4 hours", "value": "4" },
      { "label": "5 hours", "value": "5" },
      { "label": "6 hours", "value": "6" }
    ],
    "aiHint": "Daily learning hours. Used for schedule calculation.",
    "isSchedulingField": true,
    "schedulingRole": "hoursPerDay"
  },
  {
    "id": "field_003",
    "type": "checkbox",
    "label": "Which tools are you already comfortable with?",
    "required": false,
    "position": 3,
    "options": [
      { "label": "Git", "value": "git" },
      { "label": "TypeScript", "value": "typescript" },
      { "label": "Tailwind CSS", "value": "tailwind" },
      { "label": "SQL / databases", "value": "sql" },
      { "label": "Testing frameworks", "value": "testing" }
    ],
    "allowMultiple": true,
    "aiHint": "Tools the intern already knows. Skip or compress skills covering these.",
    "isSchedulingField": false,
    "schedulingRole": null
  },
  {
    "id": "field_004",
    "type": "textarea",
    "label": "What do you most want to achieve by the end of onboarding?",
    "placeholder": "Be as specific as you like.",
    "required": true,
    "position": 4,
    "aiHint": "The intern's primary goal. Reflect this in encouragement messages.",
    "isSchedulingField": false,
    "schedulingRole": null
  },
  {
    "id": "field_005",
    "type": "textarea",
    "label": "Is there anything you are worried or nervous about?",
    "placeholder": "Optional — this helps the AI be more supportive.",
    "required": false,
    "position": 5,
    "aiHint": "Intern's worries. Acknowledge these in week encouragement messages.",
    "isSchedulingField": false,
    "schedulingRole": null
  }
]
```

---

### `intern_profiles`

Stores each intern's submitted answers to the dynamic form.

```
id              text  PK
userId          text  FK → users.id
departmentId    text  FK → departments.id
cohortId        text  FK → cohorts.id
schemaId        text  FK → intake_form_schemas.id   -- which form version they answered
answers         jsonb  NOT NULL                      -- key-value map of fieldId → answer
timezone        text  DEFAULT 'Asia/Kolkata'
createdAt       timestamp

UNIQUE (userId, cohortId)
```

Answers JSONB structure — flat key-value map:

```
{
  "field_001": "intermediate",
  "field_002": "4",
  "field_003": ["git", "typescript"],
  "field_004": "I want to be able to contribute real features by week 3.",
  "field_005": "I'm worried I'll be too slow compared to other interns."
}
```

**How the curriculum AI reads this:**

At curriculum generation time, the server function joins `intern_profiles.answers` with `intake_form_schemas.fields` to build a structured, human-readable prompt block:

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

This produces a prompt block like:

```
What is your experience with React?
Answer: intermediate
Context for AI: Use this to compress React skills for 'advanced' interns and expand them for 'none'.

How many hours per day can you dedicate to learning?
Answer: 4
Context for AI: Daily learning hours. Used for schedule calculation.

Which tools are you already comfortable with?
Answer: git, typescript
Context for AI: Tools the intern already knows. Skip or compress skills covering these.

What do you most want to achieve by the end of onboarding?
Answer: I want to be able to contribute real features by week 3.
Context for AI: The intern's primary goal. Reflect this in encouragement messages.
```

**Scheduling fields extraction:**

Fields with `isSchedulingField: true` and a `schedulingRole` are extracted as named values before calling the AI:

```ts
function extractSchedulingValues(answers: Record<string, string>, fields: IntakeField[]) {
  const scheduling: Record<string, number> = {}
  for (const field of fields.filter((f) => f.isSchedulingField)) {
    if (field.schedulingRole && answers[field.id]) {
      scheduling[field.schedulingRole] = parseInt(answers[field.id])
    }
  }
  return scheduling
  // { hoursPerDay: 4, onboardingWeeks: 4 }
}
```

These values drive the schedule pre-calculation (totalAvailableHours = hoursPerDay × 5 × onboardingWeeks) before any AI call is made.

### `curriculum_jobs`

```
id              text  PK
internId        text  FK → users.id
cohortId        text  FK → cohorts.id
status          text  DEFAULT 'pending'   -- 'pending'|'processing'|'complete'|'failed'
step            text                      -- human-readable step name for UI
progress        integer  DEFAULT 0        -- 0-100
errorMessage    text
createdAt       timestamp
updatedAt       timestamp

UNIQUE (internId, cohortId)
```

### `curriculums`

```
id              text  PK
internId        text  FK → users.id
departmentId    text  FK → departments.id
cohortId        text  FK → cohorts.id
outline         jsonb  NOT NULL         -- full AI plan (see structure below)
skillTreeSnapshot  jsonb  NOT NULL      -- snapshot at generation time
generatedAt     timestamp

UNIQUE (internId, cohortId)
```

Outline JSONB structure:

```
{
  totalAvailableHours: number,
  totalSkillHours: number,
  pacingNote: string,
  weeks: [{
    weekNumber: number,
    theme: string,
    weeklyGoal: string,
    totalHoursThisWeek: number,
    encouragement: string,
    skills: [{
      skillId: string,
      skillName: string,
      priority: 'core' | 'supplementary',
      adjustedHours: number,
      completionType: string,
      personalizedNote: string,
      dailyBreakdown: [{
        day: 'Monday'|'Tuesday'|'Wednesday'|'Thursday'|'Friday',
        task: string,
        durationMinutes: number
      }]
    }]
  }],
  deferredSkills: [{ skillName: string, reason: string }]
}
```

### `intern_skill_progress`

```
id              text  PK
internId        text  FK → users.id
skillId         text  FK → skills.id
weekNumber      integer
status          text  DEFAULT 'not_started'
                -- 'not_started'|'lesson_not_generated'|'lesson_generating'
                -- |'lesson_ready'|'in_progress'|'pending_review'
                -- |'completed'|'stuck'|'overridden'
lessonStatus    text  DEFAULT 'not_generated'
                -- 'not_generated'|'generating'|'ready'|'failed'
lessonProgress  integer  DEFAULT 0
quizStatus      text    -- 'not_generated'|'generating'|'ready'|'failed'|null
quizProgress    integer  DEFAULT 0
lessonReadAt    timestamp
startedAt       timestamp
completedAt     timestamp
score           integer
isStuck         boolean  DEFAULT false
overriddenBy    text  FK → users.id
overrideReason  text
timeSpentMinutes  integer  DEFAULT 0

UNIQUE (internId, skillId)
```

### `lessons`

```
id              text  PK
skillId         text  FK → skills.id
internId        text  FK → users.id
departmentId    text  FK → departments.id
content         jsonb  NOT NULL    -- full lesson (see structure below)
version         integer  DEFAULT 1
isRegenerate    boolean  DEFAULT false
regenerateNote  text
archivedAt      timestamp          -- null = current, non-null = archived old version
generatedAt     timestamp

INDEX btree on (skillId, internId) WHERE archivedAt IS NULL
```

Lesson content JSONB structure:

```
{
  lessonTitle: string,
  estimatedReadingMinutes: number,
  sections: [{
    heading: string,
    content: string,
    type: 'explanation'|'example'|'exercise'|'warning'|'takeaway'
  }],
  keyTakeaways: string[],
  furtherReading: [{
    title: string,
    sourceDocument: string,
    relevantSection: string
  }]
}
```

### `quizzes`

```
id              text  PK
skillId         text  FK → skills.id
internId        text  FK → users.id      -- per-intern, never shared
departmentId    text  FK → departments.id
questions       jsonb  NOT NULL          -- 5 questions (see structure below)
isRetry         boolean  DEFAULT false
previousQuizId  text  FK → quizzes.id
weakAreas       text[]
generatedAt     timestamp
```

Quiz questions JSONB structure:

```
{
  questions: [{
    question: string,
    options: [string, string, string, string],
    correctIndex: number,   -- 0-3
    explanation: string
  }]
}
```

### `quiz_attempts`

```
id              text  PK
internId        text  FK → users.id
skillId         text  FK → skills.id
quizId          text  FK → quizzes.id
answers         integer[]   -- selected option indices
score           integer  NOT NULL   -- correct count out of 5
percentage      integer  NOT NULL   -- 0-100
passed          boolean  NOT NULL   -- >= 70%
attemptNumber   integer  NOT NULL
weakAreas       text[]
completedAt     timestamp
```

### `task_submissions`

```
id              text  PK
internId        text  FK → users.id
skillId         text  FK → skills.id
submissionType  text  NOT NULL    -- 'code'|'written'|'demo'
writtenContent  text  NOT NULL
externalLink    text              -- GitHub/GitLab PR or demo URL
repoLink        text              -- optional additional repo for demo submissions
linkType        text              -- 'github'|'gitlab'|'demo'|null
attemptNumber   integer  DEFAULT 1
status          text  DEFAULT 'pending_review'
                -- 'pending_review'|'approved'|'changes_requested'
tlFeedback      text
reviewedBy      text  FK → users.id
reviewedAt      timestamp
submittedAt     timestamp
```

### `intern_scores`

```
id              text  PK
internId        text  FK → users.id  UNIQUE
departmentId    text  FK → departments.id
cohortId        text  FK → cohorts.id
totalPoints     integer  DEFAULT 0
quizPoints      integer  DEFAULT 0
taskPoints      integer  DEFAULT 0
updatedAt       timestamp
```

### `week_summaries`

```
id              text  PK
internId        text  FK → users.id
weekNumber      integer
headline        text
summary         text
strongestSkill  text
weekAheadPreview  text
pointsEarnedThisWeek  integer
generatedAt     timestamp

UNIQUE (internId, weekNumber)
```

### `daily_check_ins`

```
id              text  PK
internId        text  FK → users.id
date            date  NOT NULL        -- intern's local date
mood            text  NOT NULL        -- 'lost'|'getting_there'|'confident'|'flying'
blocker         text
consecutiveSkips  integer  DEFAULT 0
createdAt       timestamp

UNIQUE (internId, date)
```

### `announcements`

```
id              text  PK
departmentId    text  FK → departments.id
cohortId        text  FK → cohorts.id
title           text  NOT NULL
message         text  NOT NULL
isPinned        boolean  DEFAULT false
createdBy       text  FK → users.id
createdAt       timestamp
updatedAt       timestamp
```

### `announcement_views`

```
id              text  PK
announcementId  text  FK → announcements.id
userId          text  FK → users.id
viewedAt        timestamp

UNIQUE (announcementId, userId)
```

### `notifications`

```
id              text  PK
userId          text  FK → users.id
message         text  NOT NULL
link            text
isRead          boolean  DEFAULT false
createdAt       timestamp

INDEX btree on (userId, isRead)
```

### `skill_flags`

```
id              text  PK
internId        text  FK → users.id
skillId         text  FK → skills.id
reason          text  NOT NULL   -- 'outdated'|'needs_examples'|'too_advanced'|'other'
details         text
severity        text             -- 'low'|'medium'|'high' — set by AI triage
suggestedAction text             -- set by AI triage
status          text  DEFAULT 'open'   -- 'open'|'acknowledged'|'resolved'
createdAt       timestamp
```

### `tl_intern_notes`

```
id              text  PK
tlId            text  FK → users.id
internId        text  FK → users.id
departmentId    text  FK → departments.id
content         text    -- markdown, private to TL
updatedAt       timestamp

UNIQUE (tlId, internId)
```

### `personal_notes`

```
id              text  PK
internId        text  FK → users.id
skillId         text  FK → skills.id   -- nullable — null for general notes not linked to a skill
content         text  NOT NULL          -- markdown, auto-saved
isShared        boolean  DEFAULT false  -- if true, visible to TL on intern's profile Notes tab
createdAt       timestamp
updatedAt       timestamp

INDEX btree on (internId, skillId)
```

### `tutor_messages`

```
id              text  PK
internId        text  FK → users.id
departmentId    text  FK → departments.id
skillId         text  FK → skills.id   -- nullable — null when sent from full-page tutor (/learn/tutor), not bound to a specific skill
role            text  NOT NULL   -- 'user'|'model'  (Gemini uses 'model' not 'assistant')
content         text  NOT NULL
chunksUsed      text[]
tokensUsed      integer
createdAt       timestamp

INDEX btree on (internId, createdAt DESC)
```

---

## AI Architecture

Multi-provider. Generation and embedding models are chosen per department by the TL. The server-side model router reads the selected model, maps it to its provider via `MODEL_PROVIDER_MAP`, fetches the matching API key from `department_provider_keys`, and instantiates the correct SDK — all transparently before every AI call.
JSON mode on all structured calls (`responseMimeType: 'application/json'` for Gemini; structured output for Claude).
Streaming mode on tutor only.
All responses Zod-validated before storing. Retry once on parse failure, throw on second.

---

### Supported Models

The platform maintains an explicit server-side allowlist. These are the only values accepted by `saveDeptProviderKeyFn` and `saveDeptAiModelsFn`. New models can be added to the allowlist in future — the columns are free text validated at the server function boundary; no schema changes needed.

**Generation models** (stored in `departments.generationModel`):

| Provider  | Model ID            | Display name      | Notes                                         |
| --------- | ------------------- | ----------------- | --------------------------------------------- |
| Google    | `gemini-2.0-flash`  | Gemini 2.0 Flash  | **Default** — fast, low latency, good quality |
| Google    | `gemini-1.5-flash`  | Gemini 1.5 Flash  | Older fast model, slightly cheaper            |
| Google    | `gemini-1.5-pro`    | Gemini 1.5 Pro    | Higher capability, slower, higher quota cost  |
| Anthropic | `claude-sonnet-4-6` | Claude Sonnet 4.6 | Top balance of speed and capability           |
| Anthropic | `claude-opus-4-6`   | Claude Opus 4.6   | Highest capability, higher quota cost         |
| Anthropic | `claude-haiku-4-5`  | Claude Haiku 4.5  | Fastest, lowest cost                          |

**Embedding models** (stored in `departments.embeddingModel`):

| Provider | Model ID               | Display name       | Notes                                  |
| -------- | ---------------------- | ------------------ | -------------------------------------- |
| Google   | `gemini-embedding-001` | Text Embedding 004 | **Default** — stable, widely supported |

> Both lists are intentionally short. Add to the allowlist as new models prove stable.

---

### Model-to-Provider Routing

The platform maintains a server-side `MODEL_PROVIDER_MAP` that maps every supported model ID to its provider. This is used at every AI call site to determine which SDK to instantiate and which `department_provider_keys` row to fetch.

```typescript
const MODEL_PROVIDER_MAP: Record<string, 'google' | 'anthropic'> = {
  // Google generation models
  'gemini-2.0-flash': 'google',
  'gemini-1.5-flash': 'google',
  'gemini-1.5-pro': 'google',
  // Anthropic generation models
  'claude-sonnet-4-6': 'anthropic',
  'claude-opus-4-6': 'anthropic',
  'claude-haiku-4-5': 'anthropic',
  // Embedding models
  'gemini-embedding-001': 'google',
}
```

The **required providers** for a department is the union of the providers mapped from its `generationModel` and `embeddingModel`. For example: Gemini 2.0 Flash + Text Embedding 004 → requires only `google`. Claude Sonnet + Text Embedding 004 → requires both `anthropic` and `google`. The `department_provider_keys` table must have an `active` row for every required provider before AI calls can succeed.

---

### AI Call 1 — Curriculum Outline Generator

**Triggered by:** Inngest `curriculum/generate-outline`

**Input:**

- Full intern profile (all 4 intake form steps)
- Complete skill tree with TL notes
- Pre-calculated: totalAvailableHours, totalSkillHours, pacingRatio, hoursPerWeek

**System prompt directives:**

- Personalise based on experience level and stated worries
- Never exceed hoursPerDay × 5 per week
- Working days Monday–Friday only. Never schedule weekends.
- Compress skills the intern likely knows. Expand unfamiliar ones.
- Defer skills that don't fit — provide a reason per deferred skill
- Never invent skills not in the provided tree
- Reference the intern's specific worry in the encouragement message
- Return ONLY valid JSON matching the schema

**Zod output schema:**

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

### AI Call 2 — Lesson Generator

**Triggered by:** Inngest `lesson/generate`

**Input:**

- Skill info + TL note
- Intern profile
- Top 5 RAG chunks (skill_chunks top 3 + document_chunks top 3, re-ranked)
- Intern context: today's mood, recent quiz scores, completed skills so far
- Optional regenerateNote (if this is a regeneration)

**System prompt directives:**

- Write at intern's experience level — never above or below
- Source strictly from the provided documentation context
- Never invent company-specific information
- Include at least one exercise with actionable steps
- Section types must be from the allowed set
- If regenerateNote provided: adjust lesson to address the note specifically
- Return ONLY valid JSON

**Zod output schema:**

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

### AI Call 3 — Quiz Generator

**Triggered by:** Inngest `quiz/generate`

**Input:**

- Skill info
- Intern experience level (relevant fields from profile)
- Top 3 RAG chunks from skill_chunks for this specific skill
- previousQuestionIds[] — if retry, must not repeat these
- weakAreas[] — if retry, bias questions toward these areas

**System prompt directives:**

- All questions must be answerable only from the provided documentation
- Calibrate difficulty to the intern's experience level
- Never repeat questions from previousQuestionIds
- If weakAreas provided: at least 3 of 5 questions should test those areas
- Exactly 5 questions — no more, no fewer
- Return ONLY valid JSON

**Zod output schema:**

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

### AI Call 4 — AI Tutor (Streaming)

**Triggered by:** Direct server function — synchronous streaming

**Input:**

- Last 6 messages history (role: 'user' | 'model' — Gemini uses 'model' not 'assistant')
- Current intern message
- Top 3 re-ranked RAG chunks from document_chunks (department-scoped)
- Intern profile (name, current skill, experience level)

**System prompt directives:**

- Answer strictly from the provided documentation context
- If answer not in docs say exactly: "I don't have that in the provided documentation — ask your Team Lead directly."
- Never invent company-specific processes, tools, or conventions
- Be concise, practical, encouraging
- End every response with: "📄 Source: [document name]"

**Output:** ReadableStream → SSE. Client renders word by word.

**Rate limit:** 50 messages per intern per day. Redis key: `tutor:rate:{internId}:{localDate}` using intern's timezone.

---

### AI Call 5 — Week Completion Summary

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

**Zod output schema:**

```ts
z.object({
  headline: z.string(),
  summary: z.string(),
  strongestSkill: z.string(),
  weekAheadPreview: z.string(),
})
```

---

### AI Call 6 — Skill Flag Triage

**Triggered by:** Inngest `skill/flag-triage`

**Input:**

- Flag reason and intern details text
- Skill name and description
- Top 3 relevant chunks from document_chunks

**System prompt directives:**

- Assess how urgent this flag is based on the reason and detail
- Suggest a concrete action the TL can take
- Determine if the issue can be addressed without TL intervention

**Zod output schema:**

```ts
z.object({
  severity: z.enum(['low', 'medium', 'high']),
  tlSummary: z.string(),
  suggestedAction: z.string(),
  autoResolvable: z.boolean(),
})
```

---

## Inngest Jobs

All functions use `retries: 3`. Step-level retries — only the failed step reruns, not the whole function. Every step updates `status`, `step`, and `progress` in DB so UI polling always shows meaningful state.

---

### `document/process`

**Trigger:** After file upload server function
**Steps:**

1. `extract-text` — decode file buffer to UTF-8 string, update DB progress 10%
2. `chunk-text` — semantic chunking: 512 tokens max, 50 token overlap, split on `\n\n`, `\n# `, `\n## `, `\n### `, progress 40%
3. `embed-chunks` — batch embed using the department's `embeddingModel` (resolved via AI Key Resolution pattern) in groups of 50, progress 75%
4. `store-chunks` — bulk insert to document_chunks with embeddings, progress 90%
5. `mark-ready` — update document status = 'ready', chunkCount, processedAt, progress 100%

---

### `skill/embed`

**Trigger:** Per skill when TL saves skill tree
**Steps:**

1. `embed-skill` — embed concatenation of skill name + description + TL note, insert to skill_chunks

---

### `curriculum/generate-outline`

**Trigger:** After intern submits intake form
**Steps:**

1. `fetch-data` — load intern profile + full skill tree, update job progress 10%
2. `calculate-schedule` — compute totalAvailableHours (hoursPerDay × 5 × weeks), totalSkillHours, pacingRatio, progress 25%
3. `call-gemini` — build system + user prompts, call Gemini JSON mode, progress 60%
4. `store-outline` — Zod validate, insert curriculum, initialize all skill progress rows as 'not_started', progress 90%
5. `notify` — create in-app notification for intern, set job status = 'complete', progress 100%

---

### `lesson/generate`

**Trigger:** Intern clicks "Generate Lesson" button
**Steps:**

1. `rag-retrieval` — embed skill topic, HNSW search skill_chunks (top 3) + document_chunks (top 3), re-rank, keep top 5, progress 20%
2. `build-context` — fetch today's check-in, recent quiz scores, completed skills count, progress 40%
3. `call-gemini` — build prompt with all context + optional regenerateNote, Gemini JSON mode, progress 70%
4. `store-lesson` — Zod validate. If isRegenerate: set archivedAt on previous version. Insert new version. progress 90%
5. `update-progress` — set lessonStatus = 'ready' on intern_skill_progress, progress 100%

**Pre-check:** Server function checks regeneration count before triggering. Max 3 regenerations per skill per intern. Rejected at server function level if exceeded.

---

### `quiz/generate`

**Trigger:** Intern clicks "Generate My Quiz" button
**Steps:**

1. `rag-retrieval` — HNSW search over skill_chunks for this skillId, top 3, progress 30%
2. `call-gemini` — build prompt with intern level + previousQuestionIds + weakAreas, Gemini JSON mode, progress 75%
3. `store-quiz` — Zod validate (length exactly 5), insert to quizzes, set quizStatus = 'ready', progress 100%

---

### `week/generate-summary`

**Trigger:** Server function detects all core skills in a week are completed/approved
**Steps:**

1. `fetch-week-data` — load all skill results, time spent per skill, mood history, schedule adherence data for this week
2. `call-gemini` — build prompt with actual performance data, Gemini JSON mode
3. `store-summary` — Zod validate, insert to week_summaries, create in-app notification for intern

---

### `skill/flag-triage`

**Trigger:** Intern submits a skill flag
**Steps:**

1. `rag-context` — fetch top 3 relevant chunks for the flagged skill
2. `call-gemini` — assess severity + generate suggested action, Gemini JSON mode
3. `store-triage` — update skill_flags with severity and suggestedAction, create TL notification

---

## Routes

### Public (no auth required)

```
/                          Marketing homepage — static, Netlify CDN
/auth/signup               TL sign up
/auth/signin               Sign in (TL or Intern)
/join/$token               Intern invite landing + sign up
/invalid-invite            Token expired / invalid / at capacity
```

### TL Routes (role: tl)

```
/setup                     Setup flow shell
/setup/department          Step 1 — Create department
/setup/ai                  Step 2 — AI info (read-only)
/setup/knowledge           Step 3 — Upload knowledge base
/setup/skills              Step 4 — Build skill tree
/setup/intake              Step 5 — Build intern intake form
/setup/invite              Step 6 — Generate invite link

/dashboard                 TL main dashboard
/dashboard/knowledge       Knowledge base management
/dashboard/skills          Skill tree editor
/dashboard/intake          Intake form editor (post-setup editable)
/dashboard/interns         Cohort overview list
/dashboard/interns/$id     Individual intern profile (5 tabs)
/dashboard/reviews         Reviews inbox
/dashboard/announcements   Announcements
/dashboard/settings        Settings (4 tabs)
```

### Intern Routes (role: intern)

```
/onboarding                Intake form (4 steps)
/onboarding/pending        Curriculum generation waiting screen

/learn                     Intern dashboard
/learn/path                Full learning path overview
/learn/skills/$id          Skill detail page (5 tabs)
/learn/tutor               Full-page AI tutor
/learn/notes               All personal notes
/learn/announcements       Announcements
/learn/week-complete/$n    Week completion celebration
/learn/settings            Intern account settings (name, password)
```

### Server Functions (createServerFn)

```
uploadDocumentFn               Upload + hash check + trigger document/process
saveIntakeFormSchemaFn          Save TL's dynamic form definition (fields array)
submitIntakeFormFn              Intern submits answers → insert intern_profiles
getIntakeFormSchemaFn           Fetch form definition to render intern intake form
saveSkillTreeFn                Save categories + skills + trigger skill/embed per skill
generateCurriculumFn           Save internProfile + trigger curriculum/generate-outline
generateLessonFn               Regen check + trigger lesson/generate
generateQuizFn                 Trigger quiz/generate
submitQuizFn                   Score calculation server-side + update progress + if all core skills in week complete → trigger week/generate-summary
submitTaskFn                   Validate link + insert submission + notify TL
approveSubmissionFn            Update submission status + update progress + notify intern + if all core skills in week complete → trigger week/generate-summary
requestChangesFn               Update submission + write TL feedback + notify intern
submitDailyCheckInFn           Insert check-in. Done path: insert row with mood selected + reset consecutiveSkips to 0. Skip path: insert row with mood=null + increment consecutiveSkips. Absence (no login) does not increment consecutiveSkips — only an explicit Skip click does.
markLessonReadFn               Set lessonReadAt + update skill status to 'in_progress'
markSelfCompleteFn             Mark self-mark skill complete + award points
postAnnouncementFn             Insert announcement + bulk notify cohort members
flagSkillFn                    Insert flag + trigger skill/flag-triage
overrideSkillCompleteFn        TL manually marks skill complete with required reason
saveTLNotesFn                  Upsert private TL notes
markNotificationReadFn         Mark one notification or all as read
generateInviteLinkFn           Create invite token
regenerateInviteLinkFn         Invalidate old token + create new
archiveCohortFn                Archive cohort + create new one
deleteDepartmentFn             Full cascade delete with department name confirmation
saveDeptProviderKeyFn          Accepts: { provider, apiKey }. Validates provider against the allowlist ('google' | 'anthropic'). Encrypt key with AES-256-GCM → make a cheap test call to confirm the key works (Google: embed empty string; Anthropic: short completions call) → on success: upsert into department_provider_keys with keyStatus='active' + keyLastVerifiedAt=now. On failure: return error (nothing saved)
getDeptProviderKeysStatusFn    Return status of all configured providers for the department. Per provider: keyStatus + masked key (first 8 chars + '****') + keyLastVerifiedAt. Also returns current generationModel + embeddingModel + requiredProviders (derived from current model selections via MODEL_PROVIDER_MAP). Never returns raw keys
saveDeptAiModelsFn             Update generationModel and/or embeddingModel for a department. Validates both values against the server-side allowlist before storing. Does not re-verify any provider key — model changes take effect on next AI call. Returns updated requiredProviders list so the UI can flag any missing provider keys immediately
```

### Polling Queries (TanStack Query refetchInterval)

```
getDocumentStatusFn            Poll document processing — 3s while status = 'processing'
getCurriculumJobStatusFn       Poll curriculum generation — 4s while status = 'processing'
getLessonStatusFn              Poll lesson generation — 3s while lessonStatus = 'generating'
getQuizStatusFn                Poll quiz generation — 3s while quizStatus = 'generating'
getTLDashboardFn               Refresh TL dashboard — 30s always
getNotificationsCountFn        Poll unread count — 30s always
```

---

## Shared Systems

### Polling Pattern

Every Inngest job writes `step` (human-readable name) and `progress` (0–100) to DB at each step transition. Client uses TanStack Query `refetchInterval` to poll. When status becomes 'complete' → refetchInterval returns false (stops). When status becomes 'failed' → stops + retry button shown.

```ts
refetchInterval: (query) => (query.state.data?.status === 'processing' ? 3000 : false)
```

### AI Key Resolution

Every Inngest job and server function that calls an AI provider must resolve the correct key before making any call. The pattern is the same everywhere:

1. Fetch `generationModel` and `embeddingModel` from the `departments` row for the relevant `departmentId`
2. Map each selected model to its provider using `MODEL_PROVIDER_MAP`
3. For each required provider: fetch the matching row from `department_provider_keys` where `departmentId = X AND provider = Y`
4. Decrypt `encryptedApiKey` using `ENCRYPTION_SECRET` (AES-256-GCM — IV extracted from the stored blob)
5. Instantiate the correct SDK for the call:
   - Google: `new GoogleGenerativeAI(decryptedKey)` → `.getGenerativeModel({ model })` or `.getEmbeddingModel({ model })`
   - Anthropic: `new Anthropic({ apiKey: decryptedKey })` → `.messages.create({ model, ... })`
6. On `429` (quota exceeded): update `keyStatus = 'quota_exceeded'` on that provider's `department_provider_keys` row + throw
7. On `401`/`403` (invalid key): update `keyStatus = 'invalid'` on that provider's row + throw

Each provider's `keyStatus` is surfaced independently on the TL's AI Configuration settings tab — only the affected provider is impacted, others continue working. Interns see a neutral "AI features temporarily unavailable for your department" banner — never a raw error.

### Scoring

Scores calculated server-side only. Never on client.

| Completion type                       | Points awarded                  |
| ------------------------------------- | ------------------------------- |
| Quiz passed                           | percentage score (80% = 80 pts) |
| Task / Code / Written / Demo approved | 100 pts flat                    |
| Self-mark                             | 50 pts flat                     |

All score writes happen in the same DB transaction as the progress update. `intern_scores` keeps running totals (total, quiz, task separately) to avoid expensive aggregation on TL dashboard.

### Notification System

In-app only (V1). All notifications via `createNotification({ userId, message, link })` server utility. Bulk notifications (announcements, cohort-wide events) use a single batch insert. Bell icon polls unread count every 30 seconds. Clicking marks as read and navigates to the link.

### Auth + Session

better-auth handles all auth. Sessions injected into server functions via middleware as `context.session`. Every protected server function checks session first. Role stored in `users.role`. Route guards redirect on role mismatch — TL trying `/learn/*` goes to `/dashboard`, intern trying `/dashboard/*` goes to `/learn`.

### File Storage

Documents stored in Netlify Blobs at path: `departments/{departmentId}/{fileHash}/{fileName}`. Hash in path prevents overwrite collisions. Raw URL stored in `documents.fileUrl` and fetched by the Inngest job.

### RAG Architecture

**Document knowledge base search:**

1. Embed query using the department's `embeddingModel` (resolved from `departments` row via AI Key Resolution pattern)
2. HNSW cosine similarity search on `document_chunks` filtered by `departmentId`
3. Fetch top 8 results
4. Re-rank: drop anything below 0.80 cosine similarity
5. Keep top 3 for context

**Skill-specific search (quiz generation):**

1. Same process on `skill_chunks` filtered by `skillId`
2. Fetch top 3 — tighter scope, higher precision

**Lesson generation (combined):**

- skill_chunks top 3 + document_chunks top 3 = up to 5 after re-rank
- Gives lessons access to both focused skill content and broader team docs

### Security

- API keys stored encrypted in `department_provider_keys` (AES-256-GCM per key) — raw keys never returned in API responses, never logged
- All AI calls inside server functions — never from browser
- `departmentId` scoping enforced in every RAG query — interns cannot retrieve another department's chunks
- Invite tokens: random 32-byte hex — not guessable or predictable
- All server function inputs Zod-validated before any DB operation
- GitHub/GitLab links validated by URL prefix check before storing
- Model values validated against a server-side allowlist before storing — TLs cannot inject arbitrary model strings

### Redis Usage

| Key                                 | Purpose                              | TTL |
| ----------------------------------- | ------------------------------------ | --- |
| `tutor:rate:{internId}:{localDate}` | Daily tutor message count per intern | 24h |
| `dashboard:tl:{departmentId}`       | TL dashboard cache                   | 60s |
| `scores:{cohortId}`                 | Cohort leaderboard cache             | 30s |

---

## Completion Type Summary

| Type                | Intern submits                                     | TL reviews                                                    | Auto-score                |
| ------------------- | -------------------------------------------------- | ------------------------------------------------------------- | ------------------------- |
| Quiz                | 5 MCQ answers                                      | None — auto-graded                                            | Yes — percentage = points |
| Code Submission     | Written text + GitHub/GitLab URL                   | Clicks link, reviews externally, approves or requests changes | No — 100pts on approval   |
| Written Explanation | Written text only                                  | Reads submission, approves or requests changes                | No — 100pts on approval   |
| Working Demo        | Written text + deployed URL (+ optional repo link) | Opens URL/recording, approves or requests changes             | No — 100pts on approval   |
| Self-mark           | Clicks "Mark as Complete"                          | None                                                          | Yes — 50pts flat          |
