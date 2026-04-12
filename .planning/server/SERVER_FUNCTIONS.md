# Server Functions Reference

All server logic lives in `createServerFn` calls. No separate API routes. Every function:

- Validates the caller's session first (throw `Unauthorized` if no session)
- Validates input with Zod before any DB operation
- Returns typed data — never raw DB rows with sensitive fields

---

## Auth Guard Pattern

Every protected server function starts with:

```ts
import { auth } from '~/lib/auth'
import { getWebRequest } from '@tanstack/start/server'

export const myFn = createServerFn()
  .validator(z.object({ ... }))
  .handler(async ({ data }) => {
    const req = getWebRequest()
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) throw new Error('Unauthorized')
    const { user } = session
    // role check if needed:
    if (user.role !== 'tl') throw new Error('Forbidden')
    // ...
  })
```

---

## Setup Flow

### `createDepartmentFn`

- **Auth:** TL only
- **Input:** `{ name, type, description }`
- **Action:** Insert `departments` row with `tlId = user.id`. Insert `department_members` row (role: tl). Insert default `cohorts` row (name: "Cohort 1", status: "active").
- **Returns:** `{ departmentId, cohortId }`

---

### `saveDeptProviderKeyFn`

- **Auth:** TL only
- **Input:** `{ departmentId, provider: 'google' | 'anthropic', apiKey: string }`
- **Validation:** `provider` must be in `['google', 'anthropic']`
- **Action:**
  1. Make a cheap test call to verify the key works:
     - Google: embed empty string with `gemini-embedding-001`
     - Anthropic: short `messages.create` call
  2. If test fails → return error. Nothing is saved.
  3. Encrypt the raw key with AES-256-GCM using `ENCRYPTION_SECRET`
  4. Upsert into `department_provider_keys` with `keyStatus = 'active'`, `keyLastVerifiedAt = now`
- **Returns:** `{ keyStatus: 'active', maskedKey: 'AIza...****' }`

---

### `getDeptProviderKeysStatusFn`

- **Auth:** TL only
- **Input:** `{ departmentId }`
- **Action:** Fetch all rows from `department_provider_keys` for this department. Fetch `departments.generationModel` and `departments.embeddingModel`. Derive `requiredProviders` via `MODEL_PROVIDER_MAP`.
- **Returns:** Per-provider status objects (maskedKey, keyStatus, keyLastVerifiedAt) + current model selections + requiredProviders list.
- **Never returns raw keys.**

---

### `saveDeptAiModelsFn`

- **Auth:** TL only
- **Input:** `{ departmentId, generationModel?: string, embeddingModel?: string }`
- **Validation:** Both values checked against server-side allowlist before storing. Reject invalid model IDs.
- **Action:** Update `departments` row. Derive new `requiredProviders` from updated model selections.
- **Returns:** `{ generationModel, embeddingModel, requiredProviders }`

---

### `uploadDocumentFn`

- **Auth:** TL only
- **Input:** `{ departmentId, file: File }` (multipart form data)
- **Action:**
  1. Compute SHA-256 hash of file buffer
  2. Check `documents` for existing row with same `fileHash` and `departmentId` — return existing if found (dedup)
  3. Upload to Netlify Blobs at path `departments/{departmentId}/{fileHash}/{fileName}`
  4. Insert `documents` row with `status = 'pending'`
  5. Trigger Inngest `document/process` event with `{ documentId, departmentId }`
- **Returns:** `{ documentId, status: 'pending' }`

---

### `deleteDocumentFn`

- **Auth:** TL only
- **Input:** `{ documentId }`
- **Action:** Delete `documents` row (cascades to `document_chunks`). Delete from Netlify Blobs.
- **Returns:** `{ ok: true }`

---

### `saveSkillTreeFn`

- **Auth:** TL only
- **Input:** `{ departmentId, categories: SkillCategory[], skills: Skill[] }`
- **Action:**
  1. Upsert all skill categories (by `id` if provided, insert if new)
  2. Upsert all skills
  3. For each skill: trigger Inngest `skill/embed` event with `{ skillId, departmentId }`
  4. Remove deleted skills/categories (diff against DB state)
- **Returns:** `{ ok: true }`

---

### `saveIntakeFormSchemaFn`

- **Auth:** TL only
- **Input:** `{ departmentId, fields: IntakeField[] }`
- **Action:** Upsert `intake_form_schemas` row (one per department).
- **Returns:** `{ schemaId }`

---

### `generateInviteLinkFn`

- **Auth:** TL only
- **Input:** `{ departmentId, cohortId, maxUses?: number, expiresAt?: Date }`
- **Action:** Generate random 32-byte hex token. Insert `invite_tokens` row.
- **Returns:** `{ token, inviteUrl: '/join/{token}' }`

---

### `regenerateInviteLinkFn`

- **Auth:** TL only
- **Input:** `{ departmentId, cohortId }`
- **Action:** Delete existing `invite_tokens` row for this cohort. Create new token.
- **Returns:** `{ token, inviteUrl }`

---

## Intern Onboarding Flow

### `validateInviteTokenFn`

- **Auth:** None (public)
- **Input:** `{ token }`
- **Action:** Fetch invite token. Check: not expired, `usesCount < maxUses`. Fetch department name.
- **Returns:** `{ valid: boolean, departmentName?, cohortId?, departmentId? }`

---

### `submitIntakeFormFn`

- **Auth:** Intern only
- **Input:** `{ schemaId, departmentId, cohortId, answers: Record<string, string | string[]> }`
- **Action:**
  1. Insert `intern_profiles` row
  2. Insert `department_members` row (role: intern)
  3. Increment `invite_tokens.usesCount`
  4. Insert `curriculum_jobs` row with `status = 'pending'`
  5. Trigger Inngest `curriculum/generate-outline` with `{ internId, cohortId, departmentId }`
- **Returns:** `{ jobId }`

---

### `getIntakeFormSchemaFn`

- **Auth:** Intern (session required after joining)
- **Input:** `{ departmentId }`
- **Returns:** Full `intake_form_schemas.fields` array for the department.

---

## Curriculum + Learning

### `generateLessonFn`

- **Auth:** Intern only
- **Input:** `{ skillId, departmentId, regenerateNote?: string }`
- **Pre-check:** Count existing non-archived lessons for (skillId, internId). Max 3 regenerations. Return error if exceeded.
- **Action:** Set `lessonStatus = 'generating'` on `intern_skill_progress`. Trigger Inngest `lesson/generate`.
- **Returns:** `{ ok: true }` or `{ error: 'max_regenerations_reached' }`

---

### `markLessonReadFn`

- **Auth:** Intern only
- **Input:** `{ skillId }`
- **Action:** Update `intern_skill_progress`: set `lessonReadAt = now`, `status = 'in_progress'` (if currently `lesson_ready`).
- **Returns:** `{ ok: true }`

---

### `generateQuizFn`

- **Auth:** Intern only
- **Input:** `{ skillId, departmentId, isRetry?: boolean, previousQuizId?: string, weakAreas?: string[] }`
- **Action:** Set `quizStatus = 'generating'`. Trigger Inngest `quiz/generate`.
- **Returns:** `{ ok: true }`

---

### `submitQuizFn`

- **Auth:** Intern only
- **Input:** `{ quizId, skillId, answers: number[] }`
- **Action (all in one transaction):**
  1. Fetch quiz questions from `quizzes`
  2. Calculate score server-side: count correct answers, compute percentage
  3. Insert `quiz_attempts` row
  4. Update `intern_skill_progress`: score, status (passed → 'completed', failed → back to 'in_progress')
  5. Update `intern_scores`: add `percentage` to `quizPoints` and `totalPoints` if passed
  6. Check if all core skills in this week are completed → if yes, trigger `week/generate-summary`
- **Returns:** `{ score, percentage, passed, weakAreas }`

---

### `submitTaskFn`

- **Auth:** Intern only
- **Input:** `{ skillId, submissionType, writtenContent, externalLink?, repoLink? }`
- **Validation:** If `externalLink` provided: must start with `https://github.com/`, `https://gitlab.com/`, or be a valid `https://` URL depending on `submissionType`.
- **Action:**
  1. Insert `task_submissions` row with `status = 'pending_review'`
  2. Update `intern_skill_progress.status = 'pending_review'`
  3. Create notification for TL: "Priya submitted '{skill name}' for review"
- **Returns:** `{ submissionId }`

---

### `markSelfCompleteFn`

- **Auth:** Intern only
- **Input:** `{ skillId }`
- **Action:** Update `intern_skill_progress.status = 'completed'`. Award 50 pts to `intern_scores`. Check week completion.
- **Returns:** `{ ok: true }`

---

### `submitDailyCheckInFn`

- **Auth:** Intern only
- **Input:** `{ mood: string | null, blocker?: string }` — null mood = skip
- **Action:**
  - Done (mood selected): Insert row with mood + reset `consecutiveSkips = 0`
  - Skip (mood null): Insert row with `mood = null` + increment `consecutiveSkips`
  - Note: absence (no login today) does NOT increment `consecutiveSkips` — only an explicit Skip click does
- **Returns:** `{ ok: true }`

---

### `flagSkillFn`

- **Auth:** Intern only
- **Input:** `{ skillId, reason, details? }`
- **Action:** Insert `skill_flags` row. Trigger Inngest `skill/flag-triage`.
- **Returns:** `{ flagId }`

---

### `savePersonalNoteFn`

- **Auth:** Intern only
- **Input:** `{ skillId?: string, content: string, isShared?: boolean }`
- **Action:** Upsert `personal_notes` row (by internId + skillId for skill-linked, or internId + null skillId for general).
- **Returns:** `{ noteId }`

---

## TL Review + Management

### `approveSubmissionFn`

- **Auth:** TL only
- **Input:** `{ submissionId, skillId, internId }`
- **Action (in transaction):**
  1. Update `task_submissions.status = 'approved'`, set `reviewedBy`, `reviewedAt`
  2. Update `intern_skill_progress.status = 'completed'`
  3. Award 100 pts to `intern_scores`
  4. Notify intern: "{skill name} approved — great work!"
  5. Check if all core skills in week complete → trigger `week/generate-summary`
- **Returns:** `{ ok: true }`

---

### `requestChangesFn`

- **Auth:** TL only
- **Input:** `{ submissionId, internId, tlFeedback: string }`
- **Action:** Update `task_submissions.status = 'changes_requested'`, write `tlFeedback`. Notify intern: "Feedback received on '{skill name}' — check the Reviews tab."
- **Returns:** `{ ok: true }`

---

### `overrideSkillCompleteFn`

- **Auth:** TL only
- **Input:** `{ skillId, internId, overrideReason: string }`
- **Action:** Update `intern_skill_progress.status = 'overridden'`, set `overriddenBy`, `overrideReason`. Award 0 pts (no score for overrides). Notify intern.
- **Returns:** `{ ok: true }`

---

### `saveTLNotesFn`

- **Auth:** TL only
- **Input:** `{ internId, content: string }`
- **Action:** Upsert `tl_intern_notes` row (unique by tlId + internId).
- **Returns:** `{ ok: true }`

---

### `postAnnouncementFn`

- **Auth:** TL only
- **Input:** `{ departmentId, cohortId, title, message, isPinned?: boolean }`
- **Action:**
  1. Insert `announcements` row
  2. Fetch all intern user IDs in the cohort
  3. Bulk insert `notifications` rows for all interns
- **Returns:** `{ announcementId }`

---

### `archiveCohortFn`

- **Auth:** TL only
- **Input:** `{ cohortId, departmentId, newCohortName: string }`
- **Action:** Set `cohorts.status = 'archived'` for current cohort. Insert new `cohorts` row with status `active`.
- **Returns:** `{ newCohortId }`

---

### `deleteDepartmentFn`

- **Auth:** TL only
- **Input:** `{ departmentId, confirmName: string }` — user must type the department name to confirm
- **Validation:** `confirmName` must exactly match `departments.name`
- **Action:** Delete `departments` row (cascades everything).
- **Returns:** `{ ok: true }`

---

## Notification

### `markNotificationReadFn`

- **Auth:** Any authenticated user
- **Input:** `{ notificationId?: string, markAll?: boolean }`
- **Action:** If `notificationId` provided: set `isRead = true` for that row. If `markAll`: set `isRead = true` for all unread rows for this user.
- **Returns:** `{ ok: true }`

---

## Polling Queries

These use `refetchInterval` in TanStack Query. They stop polling when the job reaches a terminal state.

```ts
refetchInterval: (query) => (query.state.data?.status === 'processing' ? 3000 : false)
```

| Function                   | Poll interval | Stop condition                     |
| -------------------------- | ------------- | ---------------------------------- |
| `getDocumentStatusFn`      | 3s            | status = 'ready' or 'failed'       |
| `getCurriculumJobStatusFn` | 4s            | status = 'complete' or 'failed'    |
| `getLessonStatusFn`        | 3s            | lessonStatus = 'ready' or 'failed' |
| `getQuizStatusFn`          | 3s            | quizStatus = 'ready' or 'failed'   |
| `getTLDashboardFn`         | 30s           | Always running                     |
| `getNotificationsCountFn`  | 30s           | Always running                     |

### `getDocumentStatusFn`

- **Input:** `{ documentId }`
- **Returns:** `{ status, processStep, processProgress }`

### `getCurriculumJobStatusFn`

- **Input:** `{ internId, cohortId }`
- **Returns:** `{ status, step, progress }`

### `getLessonStatusFn`

- **Input:** `{ skillId, internId }`
- **Returns:** `{ lessonStatus, lessonProgress }`

### `getQuizStatusFn`

- **Input:** `{ skillId, internId }`
- **Returns:** `{ quizStatus, quizProgress }`

### `getTLDashboardFn`

- **Input:** `{ departmentId, cohortId }`
- **Returns:** All intern cards with mood, progress, stuck flags. Cached 60s in Redis.

### `getNotificationsCountFn`

- **Input:** none (uses session userId)
- **Returns:** `{ unreadCount: number }`
