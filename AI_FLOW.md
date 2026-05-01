# Onboardly — AI Flow Guide

## The Two Roles

### Team Lead (TL)
The TL sets up the department once. They upload the team's documentation, build a skill tree, define an intake form, and connect a Google AI API key. After that, the platform runs automatically for every intern who joins.

The TL never writes lessons or quizzes manually. They review code/task submissions, post announcements, and monitor intern progress from the dashboard.

### Intern
The intern joins via an invite link, fills out an intake form answering questions about their experience and availability, then waits for their personalized curriculum to generate. From that point, everything is self-paced — they generate lessons, take quizzes, submit work, and ask the AI tutor — all inside the platform.

---

## How the AI Fits In

There are six distinct AI calls. Each one is triggered at a specific moment in the intern's journey and operates on real data — the department's own documentation, the intern's actual answers, their quiz scores, mood history, and time spent. Nothing is generic.

All calls go through a shared model router (`src/lib/ai/factory.ts`) that reads the department's chosen model from the database, fetches the encrypted API key, and instantiates the Google SDK. Structured responses (quiz, curriculum, week summary, flag triage) are Zod-validated before being stored. Lessons are generated as raw Markdown and stored as-is.

---

## Chunking and Embedding — Core Concepts

Before any AI search or lesson generation can work, two things need to exist in the database: **document chunks** and **skill chunks**. These are created when a TL uploads files and saves skills, and they power every RAG retrieval in the platform.

### What is Chunking?

A document uploaded by a TL (e.g. `git-workflow.md`) can be hundreds of paragraphs long. Sending the full file to an AI model would waste context and bury the relevant parts. Instead, the document is split into small, overlapping pieces called **chunks** — each chunk covers one idea or section.

**How the chunker works** (`src/lib/inngest/functions/document-process.ts`):

```
Input: raw UTF-8 text of the uploaded file

1. Split on markdown structure boundaries using a lookahead regex:
      /(?=\n#{1,3} |\n\n)/
   This means: split before every heading (# ## ###) or blank line,
   keeping the heading attached to the content that follows it.

2. Walk through segments and accumulate into a chunk:
   · Token approximation: Math.ceil(text.length / 4)
     (1 token ≈ 4 characters — fast, no tokenizer needed)
   · When adding a segment would push the chunk over 512 tokens:
       → save the current chunk
       → start the next chunk with the last 200 chars of the previous one
          (50 overlap tokens × 4 chars = 200 chars of shared context)
       → continue accumulating

3. Hard cap: 100 chunks per document
   (NonRetriableError thrown if exceeded — document marked failed)

Output: string[] — each item is one chunk, max ~512 tokens, 50-token overlap
```

The overlap ensures that a sentence split across two chunk boundaries still appears in full in at least one of them, so retrieval doesn't miss it.

### What is Embedding?

Each chunk (and each intern message in the tutor) needs to be converted into a number that a database can search by similarity. That number is a **vector** — an array of 768 floats that encodes the semantic meaning of the text.

**How embedding works** (`src/lib/ai/providers/google.ts`):

```typescript
// Called once per chunk, or once per query at search time
const result = await genai.models.embedContent({
  model: 'gemini-embedding-001',
  contents: text,
  config: { outputDimensionality: 768 },
})
// Returns: number[] — 768 floats representing semantic meaning
```

Two pieces of text with similar meanings produce vectors that are close together in 768-dimensional space. The database measures this closeness using **cosine similarity** via the pgvector `<=>` operator:

```sql
similarity = 1 - (chunk_embedding <=> query_embedding)
-- 1.0 = identical meaning, 0.0 = unrelated
```

---

## Document Processing Pipeline

When a TL uploads a file, it goes through a 5-step Inngest job (`document/process`) before any intern can query it.

```
TL uploads file → stored in Tigris (S3)
    │
    ▼
[Step 1] extract-text  (progress: 10%)
    Fetch file from Tigris blob store → decode to UTF-8 string

    │
    ▼
[Step 2] chunk-text  (progress: 40%)
    Run chunkText() — split on /(?=\n#{1,3} |\n\n)/
    Max 512 tokens per chunk, 50-token (200 char) overlap
    Reject if > 100 chunks (NonRetriableError)

    │
    ▼
[Step 3] embed-chunks  (progress: 75%)
    For each chunk (batched in groups of 50):
      → call gemini-embedding-001 → 768-dim vector
    All 50 in a batch run in parallel via Promise.all()

    │
    ▼
[Step 4] store-chunks  (progress: 90%)
    Bulk insert into document_chunks:
      { id, documentId, departmentId, text, embedding, position, tokenCount }
    pgvector HNSW index on embedding column for fast cosine search

    │
    ▼
[Step 5] mark-ready  (progress: 100%)
    Set document.status = 'ready', store chunkCount, processedAt
```

The UI polls every 3 seconds and shows a live progress bar per file. The TL sees the step name and percentage in real time.

---

## Skill Embedding Pipeline

When a TL saves the skill tree, each skill triggers its own Inngest job (`skill/embed`). Unlike documents, a skill produces exactly one chunk — there's no splitting needed.

```
TL saves skill tree → one skill/embed event per skill
    │
    ▼
[Step 1] fetch-skill
    Load skill from DB: name, description, tlNote

    │
    ▼
[Step 2] embed-skill
    Concatenate:
      skill.name + "\n\n" + skill.description + "\n\n" + skill.tlNote
    → call gemini-embedding-001 → single 768-dim vector

    │
    ▼
[Step 3] store-chunk
    Delete old skill_chunks for this skillId (handles re-saves)
    Insert new row into skill_chunks:
      { id, skillId, departmentId, text, embedding }

    │
    ▼
[Step 4] mark-ready
    Set embedStatus = 'ready' on the skill
```

The TL note is included in the embedding text intentionally — it captures the TL's intent for the skill (e.g. "branch naming is the first thing I check") which improves retrieval relevance.

---

## How RAG Search Works

Every AI call that needs document context uses the same retrieval function pair from `src/features/learning/dal/rag.ts`.

### Searching skill chunks

```typescript
// Returns top N chunks from skill_chunks for a specific skill
searchSkillChunks(embedding: number[], skillId: string, limit = 3)

// SQL executed:
SELECT text, 1 - (embedding <=> '[...768 floats...]'::vector) AS similarity
FROM skill_chunks
WHERE skill_id = $skillId
ORDER BY embedding <=> '[...]'::vector   -- nearest first
LIMIT $limit
```

No similarity floor — skill chunks are always tightly scoped to one skill, so the top results are always relevant.

### Searching document chunks

```typescript
// Returns top 3 chunks from document_chunks for a department,
// filtered by minimum cosine similarity
searchDocumentChunks(embedding, departmentId, limit = 8, minSimilarity = 0.8)

// SQL executed:
SELECT text, 1 - (embedding <=> '[...]'::vector) AS similarity
FROM document_chunks
WHERE department_id = $departmentId
ORDER BY embedding <=> '[...]'::vector
LIMIT $limit  -- fetch top 8
// Then in JS: filter(r => r.similarity >= minSimilarity).slice(0, 3)
```

The 0.80 floor filters out weakly related chunks. Only the top 3 that pass the threshold are kept.

### Merging and reranking

```typescript
mergeAndRerankChunks(skillResults, docResults, maxTotal = 5)
// Merge both arrays → sort by similarity descending → keep top maxTotal
```

The final set passed to the AI prompt is the highest-scoring chunks across both sources, regardless of where they came from.

---

## AI Call 1 — Curriculum Generator

**When:** Immediately after the intern submits the intake form.

**Trigger:** `submitIntakeForm` server function → Inngest `curriculum/generate-outline`

**What it does:** Builds a personalized week-by-week learning plan from the intern's intake answers and the full department skill tree. The AI compresses skills the intern already knows, expands unfamiliar ones, and defers anything that doesn't fit the available hours.

```
Intern answers (example):
  React experience → intermediate
  Hours per day   → 4
  Knows already   → Git, TypeScript
  Goal            → "Contribute a real feature by week 3"
  Worried about   → "Being too slow compared to others"

Pre-calculated before the AI call:
  totalAvailableHours = hoursPerDay(4) × 5 days × 4 weeks = 80h
  totalSkillHours     = sum of all estimatedHours in skill tree
  pacingRatio         = totalSkillHours / totalAvailableHours

AI output:
  Week 1 — Team Foundations (20h)
    · Git Workflow (compressed — knows Git) → 2h Quiz
    · Codebase Exploration → 3h Written
    · Opening First PR → 4h Code Submission
    Encouragement: "You already know Git — use that confidence to go deeper."

  Deferred: Folder Naming Conventions — reason: time constraints
```

**Inngest steps:**
1. Fetch intern profile + full skill tree
2. Calculate schedule values (`hoursPerDay × 5 × weeks`)
3. Call generation model (JSON mode, Zod-validated)
4. Store in `curriculums`, create all `intern_skill_progress` rows as `not_started`
5. Send in-app notification to intern

---

## AI Call 2 — Lesson Generator

**When:** Intern clicks "Generate Lesson" on a skill.

**Trigger:** `generateLessonFn` server function → Inngest `lesson/generate`

**What it does:** Writes a personalized lesson as raw GitHub-flavored Markdown, grounded in the team's documents via RAG. The output is stored directly and rendered in the app.

### RAG step (how the lesson gets its sources)

```
Query built from: skill.name + " — " + skill.description + " — " + skill.tlNote

Embed query → 768-dim vector

Parallel search:
  searchSkillChunks(embedding, skillId, limit=3)
    → up to 3 skill chunks (no similarity floor)
  searchDocumentChunks(embedding, departmentId, limit=8, minSimilarity=0.8)
    → up to 3 document chunks (floor: 0.80)

mergeAndRerankChunks(skillResults, docResults, maxTotal=5)
  → sorted by similarity, top 5 passed to prompt

Injected into prompt as:
  --- Source 1 (skill, relevance: 0.94) ---
  [chunk text]
  --- Source 2 (document, relevance: 0.91) ---
  [chunk text]
  ...
```

### Lesson structure

The AI outputs raw Markdown following a fixed structure:

```markdown
# Lesson Title (outcome-focused)
## What You'll Learn
## Background
## Core Concepts
### Sub-section...
## Real-World Examples  ← must include ≥2 runnable code examples
## Common Mistakes      ← 3–5 mistakes with "what goes wrong" + "how to fix"
## Hands-On Exercise    ← step-by-step task the intern can do right now
## Key Takeaways
```

Intern context also injected: experience level (from intake form answers), completion type of the skill (shapes the exercise), and optional `regenerateNote` if the intern asked for a revision.

**Inngest steps:**
1. Fetch skill + intern profile + department config + decrypt API keys
2. RAG retrieval (embed query → search both chunk tables → rerank)
3. Call generation model → raw Markdown string
4. Archive previous lesson version if regeneration; insert new
5. Set `lessonStatus = 'ready'`, notify intern

Max 3 regenerations per skill per intern — enforced at the server function level before Inngest is triggered.

---

## AI Call 3 — Quiz Generator

**When:** Intern opens the Quiz tab on a skill for the first time, or retries after failing.

**Trigger:** `generateQuizFn` server function → Inngest `quiz/generate`

**What it does:** Generates exactly 10 multiple-choice questions calibrated to the skill's content. On retry, receives weak areas from the previous attempt and biases at least 3 questions toward those topics.

### RAG step

```
Query: skill.name + " — " + skill.description

Embed → 768-dim vector

Parallel search:
  searchSkillChunks(embedding, skillId, limit=3)
  searchDocumentChunks(embedding, departmentId, limit=5, minSimilarity=0.8)

mergeAndRerankChunks → top 5

Also injected: first 3000 chars of the intern's existing lesson for this skill
(gives the AI the exact content the intern already read)
```

### Output (Zod-validated)

```typescript
z.object({
  questions: z.array(z.object({
    id: z.number(),           // 1–10
    question: z.string(),
    options: z.array(z.string()).length(4),
    correctIndex: z.number().min(0).max(3),
    explanation: z.string(),
    topic: z.string(),        // sub-topic tag, used for weak area tracking on retry
  })).length(10),
})
```

On retry, `weakAreas` (extracted from the `topic` fields the intern got wrong) are injected into the prompt so at least 3 of 10 questions target those areas.

**Inngest steps:**
1. Fetch skill + department config + active lesson content + decrypt keys
2. RAG retrieval (embed query → search both chunk tables → rerank)
3. Call generation model (JSON mode, Zod-validated, must be exactly 10 questions)
4. Store in `quizzes`, set `quizStatus = 'ready'`, notify intern

---

## AI Call 4 — AI Tutor (Streaming)

**When:** Intern sends a message in the tutor chat.

**Trigger:** `POST /api/tutor/send` — no Inngest, direct streaming response

**What it does:** Answers intern questions in real time, grounded in the department's documentation. The response streams word-by-word over SSE — the client renders each token as it arrives.

### RAG step (tutor-specific behaviour)

The tutor embeds the intern's **actual message** (not a pre-built skill query):

```
Embed body.message → 768-dim vector

If skillId present (intern is inside a skill page):
  searchSkillChunks(embedding, skillId, limit=5)   — top 5 skill chunks
  searchDocumentChunks(embedding, departmentId, limit=5, minSimilarity=0.7)
  — lower threshold (0.70 vs 0.80) to allow broader matching in skill context

If no skillId (full-page global tutor):
  searchSkillChunks → [] (skipped)
  searchDocumentChunks(embedding, departmentId, limit=5, minSimilarity=-1)
  — no floor at all: always return closest 5 docs regardless of score

mergeAndRerankChunks → top 5
```

### Streaming

```
Build system prompt:
  · "You are the AI tutor for {deptName}..."
  · RAG chunks injected inline
  · If skillId: strict scope — "ONLY answer questions about {skillName}"
  · If not in docs: respond with fixed fallback string

Build history:
  last 6 messages from body.history

Call genai.models.generateContentStream(...)
  → for await (const chunk of response):
      emit SSE event: { token: "word" }
  → when done: emit { done: true, chunksUsed: [...] }

After stream closes:
  redis.incr(rateLimitKey)          — increment daily counter
  redis.expire(rateLimitKey, 25h)   — TTL slightly over 24h to prevent edge-case resets
```

**Rate limit:** 50 messages per intern per day. Redis key: `tutor:rate:{internId}:{YYYY-MM-DD}` using the intern's stored timezone. Counter is incremented only after a successful stream — failed requests don't count.

---

## AI Call 5 — Week Summary Generator

**When:** All core skills in a week are marked completed or approved.

**Trigger:** `submitQuizFn` or `approveSubmissionFn` detect week completion → Inngest `week/generate-summary`

**What it does:** Writes a personalized end-of-week summary referencing the intern's actual scores, mood history, and time spent. No RAG — pure structured generation from performance data.

```
Input data (example — Week 1):
  Skills completed: 3/3 core
  Quiz score: 87% on Git Workflow
  Time spent: 11.5h (within 20h budget)
  Mood history: 😊 😊 🚀
  Task approval: PR approved by Rahul

AI output (Zod-validated):
  headline:        "Week 1 done — and you set the pace."
  summary:         "You came in knowing Git and TypeScript, and it showed.
                    Your PR was clean on the first try, 87% on the quiz..."
  strongestSkill:  "Opening Your First Pull Request"
  weekAheadPreview: "Week 2 is React — you've used it before. This week
                     we push past familiar patterns into component design at scale."
```

---

## AI Call 6 — Skill Flag Triage

**When:** An intern submits a flag on a skill (e.g. "too advanced", "outdated").

**Trigger:** `flagSkillFn` server function → Inngest `skill/flag-triage`

**What it does:** Assesses the severity of the flag using both the intern's explanation and the skill's document context, then suggests a concrete action for the TL.

```
RAG: searchDocumentChunks for the flagged skill → top 3 chunks

Input to AI:
  Skill: TypeScript Generics
  Flag reason: too_advanced
  Intern note: "I've never used TypeScript before. The lesson assumes interfaces."
  + 3 RAG chunks from the knowledge base

Output (Zod-validated):
  severity:        "high"
  tlSummary:       "Intern has no prior TypeScript experience. Lesson jumps to generics."
  suggestedAction: "Regenerate lesson with a note to start from basic types."
  autoResolvable:  true
```

TL receives an in-app notification with the severity badge and suggested action.

---

## Full Data Flow — From Upload to Intern Query

```
TL uploads git-workflow.md
    │
    ▼ Inngest: document/process
    Extract text → chunk (512 tok, 50 overlap) → embed in batches of 50
    → store in document_chunks (768-dim vectors, HNSW indexed)

TL saves skill "Git Workflow & Branch Strategy"
    │
    ▼ Inngest: skill/embed
    Concatenate name + description + tlNote → embed as single vector
    → store in skill_chunks

Intern generates lesson for "Git Workflow & Branch Strategy"
    │
    ▼ Inngest: lesson/generate
    Embed skill query → search skill_chunks (top 3) + document_chunks (top 3, ≥0.80)
    → rerank → top 5 chunks → inject into prompt → Gemini generates Markdown
    → store in lessons

Intern opens Quiz tab
    │
    ▼ Inngest: quiz/generate
    Embed skill query → search skill_chunks (top 3) + document_chunks (top 3, ≥0.80)
    → rerank → top 5 chunks + lesson content → Gemini generates 10 MCQs (Zod-validated)
    → store in quizzes

Intern asks tutor: "What does HEAD mean in Git?"
    │
    ▼ POST /api/tutor/send (streaming)
    Embed message → search skill_chunks (top 5) + document_chunks (top 5, ≥0.70)
    → rerank → top 5 chunks → Gemini streams answer token by token over SSE
```

---

## API Key Security

TLs supply their own Google AI API key. It is never stored in plaintext.

```
TL pastes key
    │
    ▼ Test call: genai.models.generateContent({ model, contents: 'hi' })
    ├─ Fails → return error, nothing saved
    └─ Passes
         │
         ▼ Encrypt: AES-256-GCM
           · 96-bit random IV generated per encryption
           · Storage format: base64(iv + ciphertext + authTag)
           · Decryption key: ENCRYPTION_SECRET env var (64-char hex / 32 bytes)
         │
         ▼ Store in department_provider_keys (keyStatus = 'active')

At every AI call:
  decrypt(encryptedApiKey) → raw key → instantiate SDK → make call

On 429 (quota exceeded) → keyStatus = 'quota_exceeded', TL notified
On 401/403 (invalid)    → keyStatus = 'invalid', TL notified
Interns see: "AI features temporarily unavailable" — never a raw error
```
