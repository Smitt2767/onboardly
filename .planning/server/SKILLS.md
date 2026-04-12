# Skill Tree — Server Plan

## Context

TL Setup Step 4 requires building a skill tree: ordered categories (e.g. "Week 1 — Team Foundations") each containing skills (name, description, estimated hours, completion type, optional TL note). When the TL saves the skill tree, the server replaces all existing categories/skills for the department, then fires a `skill/embed` Inngest event per skill. Each job embeds the skill text into `skill_chunks` for later RAG use in lesson and quiz generation.

---

## Files to Create / Modify

### New files

| File                                               | Purpose                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------------- |
| `src/features/skills/dal/skills.server.ts`         | DB access: get tree, insert/delete categories and skills, get single skill |
| `src/features/skills/schema/save-skill-tree.ts`    | Zod schema for `saveSkillTreeFn` input                                     |
| `src/features/skills/functions/save-skill-tree.ts` | Replace-all save + trigger `skill/embed` per skill                         |
| `src/features/skills/functions/get-skill-tree.ts`  | Fetch categories + skills for TL's department (cached)                     |
| `src/lib/inngest/functions/skill-embed.ts`         | Inngest `skill/embed` job (3 steps)                                        |

### Modified files

| File                                 | Change                                             |
| ------------------------------------ | -------------------------------------------------- |
| `src/lib/inngest/functions/index.ts` | Add `skillEmbed` to exported functions array       |
| `src/lib/redis/rate-limit.server.ts` | Add rate limiters: `saveSkillTree`, `getSkillTree` |

---

## DAL — `skills.server.ts`

```ts
getSkillTree(db, departmentId)
  → Promise<Array<{
      id, name, colour, position,
      skills: Array<{ id, name, description, estimatedHours, completionType, tlNote, position }>
    }>>

insertSkillCategory(db, { departmentId, name, colour, position })
  → skillCategory row

insertSkill(db, { categoryId, departmentId, name, description, estimatedHours, completionType, tlNote, position })
  → skill row

deleteSkillCategoriesForDepartment(db, departmentId)
  → void  (cascade deletes skills + skill_chunks)

getSkillById(db, skillId)
  → skill row | undefined
```

---

## Zod Schema — `save-skill-tree.ts`

```ts
const skillSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  estimatedHours: z.number().positive().max(100),
  completionType: z.enum(COMPLETION_TYPES),
  tlNote: z.string().max(2000).optional(),
  position: z.number().int().nonnegative(),
})

const categorySchema = z.object({
  name: z.string().min(1).max(100),
  colour: z.string().max(20),
  position: z.number().int().nonnegative(),
  skills: z.array(skillSchema),
})

export const saveSkillTreeSchema = z.object({
  categories: z.array(categorySchema).min(1),
})
```

---

## Server Functions

### `saveSkillTreeFn`

```
POST /skill-tree/save
Auth: required (TL)
Middleware: requireDepartmentMiddleware → provides departmentId
Rate limit: 10/min
```

**Logic:**

1. Validate input against `saveSkillTreeSchema`
2. In a DB transaction:
   - `deleteSkillCategoriesForDepartment(db, departmentId)` — cascade removes skills + skill_chunks
   - For each category in order: `insertSkillCategory(...)`
   - For each skill in that category: `insertSkill(...)`
3. After transaction: for each inserted skill, `inngest.send({ name: 'skill/embed', data: { skillId, departmentId } })`
4. Invalidate `getSkillTree` cache for this department
5. Return `{ categoryCount: number, skillCount: number }`

**Why replace-all:** The skill tree editor works with local state. TL builds the whole tree client-side and saves it in one shot. Diffing is unnecessary complexity for V1.

---

### `getSkillTreeFn`

```
GET /skill-tree
Auth: required
Middleware: requireDepartmentMiddleware
Rate limit: 30/min
Cache: 60s TTL, cache key: `skill-tree:{departmentId}`
```

**Logic:**

1. Return `getSkillTree(db, departmentId)`

Output shape:

```ts
{
  data: Array<{
    id: string
    name: string
    colour: string
    position: number
    skills: Array<{
      id: string
      name: string
      description: string | null
      estimatedHours: string // numeric from DB
      completionType: CompletionType
      tlNote: string | null
      position: number
    }>
  }>
}
```

---

## Inngest Job — `skill/embed`

**Event:** `skill/embed`

**Payload:** `{ skillId: string, departmentId: string }`

**Steps:**

### Step 1 — `fetch-skill`

```ts
const skill = await getSkillById(db, skillId)
if (!skill) throw new NonRetriableError(`Skill ${skillId} not found`)
return { skill }
```

### Step 2 — `embed-skill`

```ts
// Build text to embed
const text = [skill.name, skill.description, skill.tlNote].filter(Boolean).join('\n\n')

// Resolve embedding client (same pattern as document/process)
const { client, model } = await resolveEmbeddingClient(departmentId)

// Embed
const embedding = await client.embedContent(text)
return { text, embedding: embedding.values }
```

Uses `resolveEmbeddingClient(departmentId)` — resolves `departments.embeddingModel` → provider → decrypts key → instantiates Google/Anthropic SDK. Same as in `document/process`.

On `429`: update `keyStatus = 'quota_exceeded'` + throw.
On `401/403`: update `keyStatus = 'invalid'` + throw.

### Step 3 — `store-chunk`

```ts
// Delete any existing chunk for this skill (idempotent re-runs)
await db.delete(skillChunks).where(eq(skillChunks.skillId, skillId))

// Insert fresh chunk
await db.insert(skillChunks).values({
  id: generateId(),
  skillId,
  departmentId,
  text,
  embedding,
  createdAt: new Date(),
  updatedAt: new Date(),
})
```

**No progress tracking** — skill embed has no UI status bar. Job is fire-and-forget from the TL's perspective. TL doesn't wait for embeddings; they happen silently after save.

---

## Cache Invalidation

After `saveSkillTreeFn` completes, invalidate:

- `skill-tree:{departmentId}` — so `getSkillTreeFn` returns fresh data immediately

Follow the same pattern as `get-active-cohort.ts` → `invalidateCache(CACHE_KEYS.skillTree(departmentId))`.

Add `skillTree: (departmentId: string) => \`skill-tree:${departmentId}\``to`src/cache/keys.ts`.

---

## Error Cases

| Scenario                       | Behaviour                                                                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Empty categories array         | Zod rejects — `min(1)`                                                                                                               |
| Category with no skills        | Allowed — TL might be mid-edit                                                                                                       |
| Skill embed key missing        | Inngest step throws, retries 3× then marks failed silently (no TL notification for V1)                                               |
| Skill embed key quota exceeded | keyStatus updated → `quota_exceeded`, throw, retries exhaust silently                                                                |
| Save while embed still running | OK — delete-then-insert in transaction; in-flight Inngest job for the old skill will `NonRetriableError` at step 1 (skill not found) |

---

## Test (index.tsx additions)

Add two dev-only sections:

**SkillTreeSave** — button that saves a hardcoded 2-category / 3-skill tree via `saveSkillTreeFn` and shows the returned `{ categoryCount, skillCount }`.

**SkillTreeView** — calls `getSkillTreeFn` on mount and renders the nested result as a `<pre>` block.
