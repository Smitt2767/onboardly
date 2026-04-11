# Database — Schema, Setup, and Migrations

## Setup Instructions

### 1. Prerequisites

```bash
# Install Drizzle ORM and Neon HTTP driver
pnpm add drizzle-orm @neondatabase/serverless
pnpm add -D drizzle-kit

# Install pgvector type support
pnpm add @electric-sql/pglite   # only needed if running local pg for dev
```

### 2. Environment Variables

Add to `.env`:
```
DATABASE_URL=postgresql://<user>:<password>@<host>/<dbname>?sslmode=require
ENCRYPTION_SECRET=<32-byte random hex — generate with: openssl rand -hex 32>
```

### 3. Enable pgvector on Neon

Run once on your Neon project (via Neon console SQL editor or psql):
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### 4. Drizzle Config

`drizzle.config.ts`:
```ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
```

### 5. DB Client

`src/db/client.ts`:
```ts
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

const sql = neon(process.env.DATABASE_URL!)
export const db = drizzle(sql, { schema })
```

### 6. Run Migrations

```bash
# Generate migration files from schema
pnpm drizzle-kit generate

# Push migration to Neon
pnpm drizzle-kit migrate

# Or push schema directly (dev only — skips migration files)
pnpm drizzle-kit push
```

---

## Full Drizzle Schema

`src/db/schema.ts`:

```ts
import {
  pgTable, text, timestamp, integer, boolean, jsonb, numeric, date, unique
} from 'drizzle-orm/pg-core'
import { vector } from 'drizzle-orm/pg-core'  // requires pgvector extension
import { sql } from 'drizzle-orm'

// ─── users ───────────────────────────────────────────────────────────────────
export const users = pgTable('users', {
  id:        text('id').primaryKey(),
  email:     text('email').unique().notNull(),
  name:      text('name').notNull(),
  role:      text('role').notNull(),          // 'tl' | 'intern'
  timezone:  text('timezone').default('Asia/Kolkata'),
  createdAt: timestamp('created_at').defaultNow(),
})

// ─── sessions (better-auth managed) ─────────────────────────────────────────
export const sessions = pgTable('sessions', {
  id:        text('id').primaryKey(),
  userId:    text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  token:     text('token').unique().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
})

// ─── departments ─────────────────────────────────────────────────────────────
export const departments = pgTable('departments', {
  id:               text('id').primaryKey(),
  name:             text('name').notNull(),
  type:             text('type').notNull(),   // 'engineering'|'design'|'marketing'|'sales'|'hr'|'finance'|'product'|'other'
  description:      text('description'),
  tlId:             text('tl_id').references(() => users.id).notNull(),
  generationModel:  text('generation_model').default('gemini-2.0-flash'),
  embeddingModel:   text('embedding_model').default('text-embedding-004'),
  createdAt:        timestamp('created_at').defaultNow(),
})

// ─── department_provider_keys ─────────────────────────────────────────────────
// One row per AI provider per department (google | anthropic)
export const departmentProviderKeys = pgTable('department_provider_keys', {
  id:               text('id').primaryKey(),
  departmentId:     text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  provider:         text('provider').notNull(),          // 'google' | 'anthropic'
  encryptedApiKey:  text('encrypted_api_key').notNull(), // AES-256-GCM: base64(iv + ciphertext + authTag)
  keyStatus:        text('key_status').default('pending'), // 'pending'|'active'|'invalid'|'quota_exceeded'
  keyLastVerifiedAt: timestamp('key_last_verified_at'),
  createdAt:        timestamp('created_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.departmentId, t.provider),
}))

// ─── cohorts ─────────────────────────────────────────────────────────────────
export const cohorts = pgTable('cohorts', {
  id:           text('id').primaryKey(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  name:         text('name').notNull(),
  startDate:    timestamp('start_date'),
  status:       text('status').default('active'),  // 'active' | 'archived'
  createdAt:    timestamp('created_at').defaultNow(),
})

// ─── department_members ───────────────────────────────────────────────────────
export const departmentMembers = pgTable('department_members', {
  id:           text('id').primaryKey(),
  userId:       text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  cohortId:     text('cohort_id').references(() => cohorts.id, { onDelete: 'cascade' }).notNull(),
  role:         text('role').notNull(),   // 'tl' | 'intern'
  joinedAt:     timestamp('joined_at').defaultNow(),
})

// ─── invite_tokens ────────────────────────────────────────────────────────────
export const inviteTokens = pgTable('invite_tokens', {
  id:           text('id').primaryKey(),
  token:        text('token').unique().notNull(),  // random 32-byte hex
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  cohortId:     text('cohort_id').references(() => cohorts.id, { onDelete: 'cascade' }).notNull(),
  role:         text('role').default('intern'),
  maxUses:      integer('max_uses').default(10),
  usesCount:    integer('uses_count').default(0),
  expiresAt:    timestamp('expires_at'),
  createdBy:    text('created_by').references(() => users.id).notNull(),
  createdAt:    timestamp('created_at').defaultNow(),
})

// ─── documents ────────────────────────────────────────────────────────────────
export const documents = pgTable('documents', {
  id:                text('id').primaryKey(),
  departmentId:      text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  name:              text('name').notNull(),
  fileUrl:           text('file_url').notNull(),  // Netlify Blobs URL
  fileHash:          text('file_hash').notNull(), // SHA-256 for dedup
  mimeType:          text('mime_type').notNull(), // 'text/markdown' | 'text/plain'
  status:            text('status').default('pending'),    // 'pending'|'processing'|'ready'|'failed'
  processStep:       text('process_step'),
  processProgress:   integer('process_progress').default(0),
  chunkCount:        integer('chunk_count'),
  version:           integer('version').default(1),
  previousVersionId: text('previous_version_id'), // self-ref, no FK to avoid circular
  processedAt:       timestamp('processed_at'),
  createdAt:         timestamp('created_at').defaultNow(),
})

// ─── document_chunks ─────────────────────────────────────────────────────────
export const documentChunks = pgTable('document_chunks', {
  id:           text('id').primaryKey(),
  documentId:   text('document_id').references(() => documents.id, { onDelete: 'cascade' }).notNull(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  text:         text('text').notNull(),
  embedding:    vector('embedding', { dimensions: 768 }),  // pgvector
  position:     integer('position').notNull(),
  tokenCount:   integer('token_count'),
  createdAt:    timestamp('created_at').defaultNow(),
})
// Indexes created manually in migration SQL:
// CREATE INDEX ON document_chunks USING hnsw (embedding vector_cosine_ops);
// CREATE INDEX ON document_chunks (department_id);

// ─── skill_categories ─────────────────────────────────────────────────────────
export const skillCategories = pgTable('skill_categories', {
  id:           text('id').primaryKey(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  name:         text('name').notNull(),
  colour:       text('colour').notNull(),
  position:     integer('position').notNull(),
  createdAt:    timestamp('created_at').defaultNow(),
})

// ─── skills ───────────────────────────────────────────────────────────────────
export const skills = pgTable('skills', {
  id:             text('id').primaryKey(),
  categoryId:     text('category_id').references(() => skillCategories.id, { onDelete: 'cascade' }).notNull(),
  departmentId:   text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  name:           text('name').notNull(),
  description:    text('description'),
  estimatedHours: numeric('estimated_hours').notNull(),
  completionType: text('completion_type').notNull(),  // 'quiz'|'code'|'written'|'demo'|'self-mark'
  tlNote:         text('tl_note'),
  position:       integer('position').notNull(),
  createdAt:      timestamp('created_at').defaultNow(),
  updatedAt:      timestamp('updated_at').defaultNow(),
})

// ─── skill_chunks ─────────────────────────────────────────────────────────────
export const skillChunks = pgTable('skill_chunks', {
  id:           text('id').primaryKey(),
  skillId:      text('skill_id').references(() => skills.id, { onDelete: 'cascade' }).notNull(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  text:         text('text').notNull(),  // skill name + description + TL note concatenated
  embedding:    vector('embedding', { dimensions: 768 }),
  createdAt:    timestamp('created_at').defaultNow(),
})
// Indexes:
// CREATE INDEX ON skill_chunks USING hnsw (embedding vector_cosine_ops);
// CREATE INDEX ON skill_chunks (skill_id);

// ─── intake_form_schemas ──────────────────────────────────────────────────────
export const intakeFormSchemas = pgTable('intake_form_schemas', {
  id:           text('id').primaryKey(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).unique().notNull(),
  fields:       jsonb('fields').notNull(),  // ordered array of field definitions — see PLAN.md for full structure
  createdAt:    timestamp('created_at').defaultNow(),
  updatedAt:    timestamp('updated_at').defaultNow(),
})

// ─── intern_profiles ─────────────────────────────────────────────────────────
export const internProfiles = pgTable('intern_profiles', {
  id:           text('id').primaryKey(),
  userId:       text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  cohortId:     text('cohort_id').references(() => cohorts.id, { onDelete: 'cascade' }).notNull(),
  schemaId:     text('schema_id').references(() => intakeFormSchemas.id).notNull(),
  answers:      jsonb('answers').notNull(),  // { fieldId: answer } — see PLAN.md for structure
  timezone:     text('timezone').default('Asia/Kolkata'),
  createdAt:    timestamp('created_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.userId, t.cohortId),
}))

// ─── curriculum_jobs ─────────────────────────────────────────────────────────
export const curriculumJobs = pgTable('curriculum_jobs', {
  id:           text('id').primaryKey(),
  internId:     text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  cohortId:     text('cohort_id').references(() => cohorts.id, { onDelete: 'cascade' }).notNull(),
  status:       text('status').default('pending'),  // 'pending'|'processing'|'complete'|'failed'
  step:         text('step'),
  progress:     integer('progress').default(0),
  errorMessage: text('error_message'),
  createdAt:    timestamp('created_at').defaultNow(),
  updatedAt:    timestamp('updated_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.internId, t.cohortId),
}))

// ─── curriculums ──────────────────────────────────────────────────────────────
export const curriculums = pgTable('curriculums', {
  id:                 text('id').primaryKey(),
  internId:           text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  departmentId:       text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  cohortId:           text('cohort_id').references(() => cohorts.id, { onDelete: 'cascade' }).notNull(),
  outline:            jsonb('outline').notNull(),            // full AI plan — see PLAN.md for structure
  skillTreeSnapshot:  jsonb('skill_tree_snapshot').notNull(), // snapshot at generation time
  generatedAt:        timestamp('generated_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.internId, t.cohortId),
}))

// ─── intern_skill_progress ───────────────────────────────────────────────────
export const internSkillProgress = pgTable('intern_skill_progress', {
  id:               text('id').primaryKey(),
  internId:         text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  skillId:          text('skill_id').references(() => skills.id, { onDelete: 'cascade' }).notNull(),
  weekNumber:       integer('week_number').notNull(),
  status:           text('status').default('not_started'),
  // 'not_started'|'lesson_not_generated'|'lesson_generating'|'lesson_ready'
  // |'in_progress'|'pending_review'|'completed'|'stuck'|'overridden'
  lessonStatus:     text('lesson_status').default('not_generated'),
  // 'not_generated'|'generating'|'ready'|'failed'
  lessonProgress:   integer('lesson_progress').default(0),
  quizStatus:       text('quiz_status'),
  // 'not_generated'|'generating'|'ready'|'failed' | null
  quizProgress:     integer('quiz_progress').default(0),
  lessonReadAt:     timestamp('lesson_read_at'),
  startedAt:        timestamp('started_at'),
  completedAt:      timestamp('completed_at'),
  score:            integer('score'),
  isStuck:          boolean('is_stuck').default(false),
  overriddenBy:     text('overridden_by').references(() => users.id),
  overrideReason:   text('override_reason'),
  timeSpentMinutes: integer('time_spent_minutes').default(0),
}, (t) => ({
  uniq: unique().on(t.internId, t.skillId),
}))

// ─── lessons ──────────────────────────────────────────────────────────────────
export const lessons = pgTable('lessons', {
  id:             text('id').primaryKey(),
  skillId:        text('skill_id').references(() => skills.id, { onDelete: 'cascade' }).notNull(),
  internId:       text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  departmentId:   text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  content:        jsonb('content').notNull(),   // full lesson — see PLAN.md for structure
  version:        integer('version').default(1),
  isRegenerate:   boolean('is_regenerate').default(false),
  regenerateNote: text('regenerate_note'),
  archivedAt:     timestamp('archived_at'),    // null = current version
  generatedAt:    timestamp('generated_at').defaultNow(),
})
// Index:
// CREATE INDEX ON lessons (skill_id, intern_id) WHERE archived_at IS NULL;

// ─── quizzes ──────────────────────────────────────────────────────────────────
export const quizzes = pgTable('quizzes', {
  id:             text('id').primaryKey(),
  skillId:        text('skill_id').references(() => skills.id, { onDelete: 'cascade' }).notNull(),
  internId:       text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  departmentId:   text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  questions:      jsonb('questions').notNull(),  // { questions: [...] } — see PLAN.md for structure
  isRetry:        boolean('is_retry').default(false),
  previousQuizId: text('previous_quiz_id'),     // self-ref, no FK
  weakAreas:      text('weak_areas').array(),
  generatedAt:    timestamp('generated_at').defaultNow(),
})

// ─── quiz_attempts ────────────────────────────────────────────────────────────
export const quizAttempts = pgTable('quiz_attempts', {
  id:            text('id').primaryKey(),
  internId:      text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  skillId:       text('skill_id').references(() => skills.id, { onDelete: 'cascade' }).notNull(),
  quizId:        text('quiz_id').references(() => quizzes.id, { onDelete: 'cascade' }).notNull(),
  answers:       integer('answers').array().notNull(),  // selected option indices
  score:         integer('score').notNull(),
  percentage:    integer('percentage').notNull(),
  passed:        boolean('passed').notNull(),
  attemptNumber: integer('attempt_number').notNull(),
  weakAreas:     text('weak_areas').array(),
  completedAt:   timestamp('completed_at').defaultNow(),
})

// ─── task_submissions ─────────────────────────────────────────────────────────
export const taskSubmissions = pgTable('task_submissions', {
  id:             text('id').primaryKey(),
  internId:       text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  skillId:        text('skill_id').references(() => skills.id, { onDelete: 'cascade' }).notNull(),
  submissionType: text('submission_type').notNull(),  // 'code'|'written'|'demo'
  writtenContent: text('written_content').notNull(),
  externalLink:   text('external_link'),              // GitHub/GitLab URL or demo URL
  repoLink:       text('repo_link'),                  // optional second link for demo
  linkType:       text('link_type'),                  // 'github'|'gitlab'|'demo'|null
  attemptNumber:  integer('attempt_number').default(1),
  status:         text('status').default('pending_review'),
  // 'pending_review'|'approved'|'changes_requested'
  tlFeedback:     text('tl_feedback'),
  reviewedBy:     text('reviewed_by').references(() => users.id),
  reviewedAt:     timestamp('reviewed_at'),
  submittedAt:    timestamp('submitted_at').defaultNow(),
})

// ─── intern_scores ────────────────────────────────────────────────────────────
export const internScores = pgTable('intern_scores', {
  id:           text('id').primaryKey(),
  internId:     text('intern_id').references(() => users.id, { onDelete: 'cascade' }).unique().notNull(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  cohortId:     text('cohort_id').references(() => cohorts.id, { onDelete: 'cascade' }).notNull(),
  totalPoints:  integer('total_points').default(0),
  quizPoints:   integer('quiz_points').default(0),
  taskPoints:   integer('task_points').default(0),
  updatedAt:    timestamp('updated_at').defaultNow(),
})

// ─── week_summaries ───────────────────────────────────────────────────────────
export const weekSummaries = pgTable('week_summaries', {
  id:                   text('id').primaryKey(),
  internId:             text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  weekNumber:           integer('week_number').notNull(),
  headline:             text('headline').notNull(),
  summary:              text('summary').notNull(),
  strongestSkill:       text('strongest_skill').notNull(),
  weekAheadPreview:     text('week_ahead_preview').notNull(),
  pointsEarnedThisWeek: integer('points_earned_this_week').default(0),
  generatedAt:          timestamp('generated_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.internId, t.weekNumber),
}))

// ─── daily_check_ins ─────────────────────────────────────────────────────────
export const dailyCheckIns = pgTable('daily_check_ins', {
  id:                text('id').primaryKey(),
  internId:          text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  date:              date('date').notNull(),   // intern's local date (YYYY-MM-DD)
  mood:              text('mood'),             // 'lost'|'getting_there'|'confident'|'flying' | null if skipped
  blocker:           text('blocker'),
  consecutiveSkips:  integer('consecutive_skips').default(0),
  createdAt:         timestamp('created_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.internId, t.date),
}))

// ─── announcements ───────────────────────────────────────────────────────────
export const announcements = pgTable('announcements', {
  id:           text('id').primaryKey(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  cohortId:     text('cohort_id').references(() => cohorts.id, { onDelete: 'cascade' }).notNull(),
  title:        text('title').notNull(),
  message:      text('message').notNull(),
  isPinned:     boolean('is_pinned').default(false),
  createdBy:    text('created_by').references(() => users.id).notNull(),
  createdAt:    timestamp('created_at').defaultNow(),
  updatedAt:    timestamp('updated_at').defaultNow(),
})

// ─── announcement_views ───────────────────────────────────────────────────────
export const announcementViews = pgTable('announcement_views', {
  id:             text('id').primaryKey(),
  announcementId: text('announcement_id').references(() => announcements.id, { onDelete: 'cascade' }).notNull(),
  userId:         text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  viewedAt:       timestamp('viewed_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.announcementId, t.userId),
}))

// ─── notifications ────────────────────────────────────────────────────────────
export const notifications = pgTable('notifications', {
  id:        text('id').primaryKey(),
  userId:    text('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  message:   text('message').notNull(),
  link:      text('link'),
  isRead:    boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
})
// Index:
// CREATE INDEX ON notifications (user_id, is_read);

// ─── skill_flags ──────────────────────────────────────────────────────────────
export const skillFlags = pgTable('skill_flags', {
  id:              text('id').primaryKey(),
  internId:        text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  skillId:         text('skill_id').references(() => skills.id, { onDelete: 'cascade' }).notNull(),
  reason:          text('reason').notNull(),  // 'outdated'|'needs_examples'|'too_advanced'|'other'
  details:         text('details'),
  severity:        text('severity'),          // 'low'|'medium'|'high' — set by AI triage
  suggestedAction: text('suggested_action'),  // set by AI triage
  status:          text('status').default('open'),  // 'open'|'acknowledged'|'resolved'
  createdAt:       timestamp('created_at').defaultNow(),
})

// ─── tl_intern_notes ─────────────────────────────────────────────────────────
export const tlInternNotes = pgTable('tl_intern_notes', {
  id:           text('id').primaryKey(),
  tlId:         text('tl_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  internId:     text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  content:      text('content'),  // markdown, private to TL
  updatedAt:    timestamp('updated_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.tlId, t.internId),
}))

// ─── personal_notes ──────────────────────────────────────────────────────────
export const personalNotes = pgTable('personal_notes', {
  id:        text('id').primaryKey(),
  internId:  text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  skillId:   text('skill_id').references(() => skills.id, { onDelete: 'set null' }),  // nullable
  content:   text('content').notNull(),
  isShared:  boolean('is_shared').default(false),  // if true, visible to TL on Notes tab
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})
// Index:
// CREATE INDEX ON personal_notes (intern_id, skill_id);

// ─── tutor_messages ───────────────────────────────────────────────────────────
export const tutorMessages = pgTable('tutor_messages', {
  id:           text('id').primaryKey(),
  internId:     text('intern_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  departmentId: text('department_id').references(() => departments.id, { onDelete: 'cascade' }).notNull(),
  skillId:      text('skill_id').references(() => skills.id, { onDelete: 'set null' }),  // nullable
  role:         text('role').notNull(),     // 'user' | 'model'  (Gemini uses 'model', not 'assistant')
  content:      text('content').notNull(),
  chunksUsed:   text('chunks_used').array(),
  tokensUsed:   integer('tokens_used'),
  createdAt:    timestamp('created_at').defaultNow(),
})
// Index:
// CREATE INDEX ON tutor_messages (intern_id, created_at DESC);
```

---

## HNSW Index Creation

HNSW indexes on vector columns must be created manually after migration because Drizzle does not generate them. Add a custom SQL migration file or run once:

```sql
-- document_chunks
CREATE INDEX ON document_chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON document_chunks (department_id);

-- skill_chunks
CREATE INDEX ON skill_chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON skill_chunks (skill_id);

-- Other useful indexes
CREATE INDEX ON lessons (skill_id, intern_id) WHERE archived_at IS NULL;
CREATE INDEX ON notifications (user_id, is_read);
CREATE INDEX ON tutor_messages (intern_id, created_at DESC);
CREATE INDEX ON personal_notes (intern_id, skill_id);
```

---

## ID Generation

Use `nanoid` or `crypto.randomUUID()` for all primary keys. Prefer `nanoid(21)` for shorter IDs.

```ts
import { nanoid } from 'nanoid'

const newRecord = {
  id: nanoid(),
  // ...
}
```

---

## Type Exports

```ts
// Drizzle infer types — use these throughout the app
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert

export type Department = typeof departments.$inferSelect
export type Curriculum = typeof curriculums.$inferSelect
export type InternSkillProgress = typeof internSkillProgress.$inferSelect
// ...repeat for every table you query
```
