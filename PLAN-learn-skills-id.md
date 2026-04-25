# Plan — `/learn/skills/$id` (Route 25)

> Skill detail page — 5 tabs: Learn, Quiz/Submit/Self-mark, My Notes, Ask AI Tutor.

---

## Route Info

| Property | Value |
|---|---|
| Route | `/learn/skills/$id` |
| File | `src/routes/(intern)/learn/skills/$id/index.tsx` |
| Status | `[ ]` Not started |
| Layout | Inherits `LearnLayout` (sidebar + sticky header already done) |
| Auth guard | Handled by parent `/(intern)/learn` route — no extra guard needed |
| URL param | `$id` = `skillId` (UUID) from `skills` table |

---

## What This Page Does

This is the **core learning page** — where interns do all their actual work. It is a tabbed interface per skill:

1. **Learn** — generates and displays the AI lesson
2. **[Action tab]** — varies by `completionType`:
   - `quiz` → Quiz tab (generate + take quiz)
   - `code` → Submit tab (GitHub/GitLab link + written explanation)
   - `written` → Submit tab (written explanation only)
   - `demo` → Submit tab (deployed URL + written explanation + optional repo)
   - `self-mark` → Mark Complete tab
3. **My Notes** — markdown editor, auto-saves, optional sharing with TL
4. **Ask AI Tutor** — inline chat scoped to this skill

The second tab is **locked** until the intern checks "I've read and understood this lesson."

---

## Data Sources

### Existing server functions

| Function | File | Used for |
|---|---|---|
| `getCurriculumFn` | `src/features/curriculum/functions/get-curriculum.ts` | Get skill metadata from `outlineJson` (completionType, personalizedNote, adjustedHours, etc.) |
| `getLessonStatusFn` | `src/features/learning/functions/get-lesson-status.ts` | Poll lesson generation status |
| `getLessonContentFn` | `src/features/learning/functions/get-lesson-content.ts` | Fetch lesson content once ready |
| `generateLessonFn` | `src/features/learning/functions/generate-lesson.ts` | Trigger lesson generation / regeneration |
| `getQuizStatusFn` | `src/features/learning/functions/get-quiz-status.ts` | Poll quiz generation + fetch quiz questions (stripped of correct answers) |
| `generateQuizFn` | `src/features/learning/functions/generate-quiz.ts` | Trigger quiz generation |
| `submitQuizFn` | `src/features/learning/functions/submit-quiz.ts` | Submit quiz answers, get score back |
| `submitTaskFn` | `src/features/learning/functions/submit-task.ts` | Submit code/written/demo for TL review |
| `markSelfCompleteFn` | `src/features/learning/functions/mark-self-complete.ts` | Mark self-mark skill as complete |
| `getQuizStatusesFn` | `src/features/learning/functions/get-quiz-statuses.ts` | Bulk quiz status (for path page — not needed here) |

### New server functions needed

| Function | Location | Purpose |
|---|---|---|
| `markLessonReadFn` | `src/features/learning/functions/mark-lesson-read.ts` | Sets `lessonReadAt`, updates `status = 'in_progress'`. Called when intern checks the completion checkbox. |
| `getSkillDetailFn` | `src/features/learning/functions/get-skill-detail.ts` | Fetches full skill row + intern's progress row + task submission + quiz attempt count for this skill. Single round-trip for all the info the page needs beyond the curriculum outline. |
| `getPersonalNoteFn` | `src/features/learning/functions/get-personal-note.ts` | Fetches `personal_notes` for this intern + skill. |
| `savePersonalNoteFn` | `src/features/learning/functions/save-personal-note.ts` | Upserts `personal_notes` for this intern + skill. |

### Skill metadata from curriculum outline

The skill's `completionType`, `personalizedNote`, `adjustedHours`, and `dailyBreakdown` live in `curriculums.outline` (already fetched by `getCurriculumFn`). The parent route or a shared query can provide this — do not duplicate the curriculum fetch inside this page.

**Pattern:** Read the curriculum from TanStack Query cache (populated by `/learn` or `/learn/path`). Fall back to calling `getCurriculumFn` directly if not cached.

---

## New DAL Functions Needed

```
src/features/learning/dal/
├── lessons.ts     ← existing
├── progress.ts    ← existing
├── quizzes.ts     ← existing
├── rag.ts         ← existing
├── tasks.ts       ← existing
└── notes.ts       ← NEW — getPersonalNote, upsertPersonalNote
```

### `notes.ts`

```ts
// Get personal note for a skill
getPersonalNote(internId: string, skillId: string): Promise<PersonalNote | null>

// Save personal note — find-then-update/insert (no unique constraint on internId+skillId in schema)
savePersonalNote(internId: string, skillId: string, data: {
  content: string
  isShared: boolean
}): Promise<void>
```

**Note:** `personal_notes` has only an index on `internId`, no unique constraint on `(internId, skillId)`. The DAL implementation must query for an existing row first, then update or insert — not use a conflict-based upsert.

---

## Page Structure

```
/learn/skills/$id
├── SkillDetailHeader
│   ├── Skill name (h1)
│   ├── Week badge + Core/Supplementary badge
│   ├── Completion type badge + Estimated hours
│   ├── Status badge (current status)
│   └── TL Note box (if tlNote exists — shown for all tabs)
│
└── TabGroup [Learn | Quiz/Submit/Mark Complete | My Notes | Ask AI Tutor]
    ├── Tab 1: LearnTab
    ├── Tab 2: ActionTab (renders one of: QuizTab | SubmitTab | SelfMarkTab)
    │          ← Locked with lock icon + tooltip until lesson checkbox checked
    ├── Tab 3: NotesTab
    └── Tab 4: TutorTab
```

---

## Component Breakdown

### `SkillDetailPage` (route component)
- Reads `$id` from URL params
- Fetches: `getSkillDetailFn({ skillId })`, curriculum from cache
- Owns tab state
- Derives `completionType` from curriculum outline (fallback: skill progress row)

### `SkillDetailHeader`
- **Props:** `skillName`, `weekNumber`, `priority`, `completionType`, `estimatedHours`, `status`, `tlNote?`
- TL Note renders in a highlighted box below the metadata row:
  ```
  💬 Note from [TL Name]:
  "[tlNote content]"
  ```
  TL name pulled from department context (not required — "Your Team Lead" is acceptable fallback in V1)

---

## Tab 1 — Learn Tab

### States

**A — No lesson generated yet**
```
No lesson generated yet.
Click Generate to create your personalized lesson
based on your experience level.

[Generate My Lesson →]

Scheduled: Monday + Tuesday · 2 hours today, 1 hour tomorrow
```

**B — Lesson generating** (poll `getLessonStatusFn` every 3s while `lessonStatus = 'generating'`)
```
Generating your personalized lesson...

✅ Retrieving team documentation
⚙️  Building lesson at your level...
○   Preparing your content

[■■■■■░░░░░░░░░░░░░░]  35%
```
Use `lessonProgress` from polling response if available; otherwise animate between known steps.

**C — Lesson ready (unread)**
Render the lesson content from `getLessonContentFn`. `lessons.content` is **raw GitHub-flavored Markdown** — not structured JSON. Use a Markdown renderer (e.g. `react-markdown` + `remark-gfm`) with custom component overrides.

The generator always outputs sections in this order: `## What You'll Learn`, `## Background`, `## Core Concepts`, `## Real-World Examples`, `## Common Mistakes`, `## Hands-On Exercise`, `## Key Takeaways`. Apply visual treatments via custom renderers:

| Markdown element | Visual treatment |
|---|---|
| Normal prose / `##` sections | White background, normal prose |
| Fenced code blocks | Syntax-highlighted code block |
| `> 💡 Tip:` blockquote | Softly tinted background (`bg-muted/40`) |
| `> ⚠️ Warning:` blockquote | Amber left border (`border-l-4 border-amber-400`) |
| `## Hands-On Exercise` section | Wrap in distinct background (`bg-primary/5`) |
| `## Key Takeaways` section | Green left border (`border-l-4 border-green-500`) |

The `## Key Takeaways` and source doc references are inline Markdown sections — there are no separate `keyTakeaways[]` or `furtherReading[]` arrays to render.

After the lesson body:
- Regenerate controls:
  ```
  [🔄 Regenerate Lesson]   [✏️ Regenerate with a note]
  ```
  "Regenerate with a note" expands a textarea + [Regenerate →] button.
  Max 3 regenerations — after limit: message + Tutor link, no button.

**Completion checkbox** (very bottom of lesson):
```
☐ I've read and understood this lesson
```
On check:
1. Call `markLessonReadFn({ skillId })`
2. Unlock Tab 2 (remove lock icon, add "Ready" green badge)

**D — Completed (returned to review)**
Lesson shows in full read-only. Checkbox pre-checked (disabled). Banner at top:
```
You completed this skill on April 9 · Score: 80%
```

**E — Lesson generation failed**
```
We had trouble preparing your lesson. This usually resolves on retry.

[Try Again →]

In the meantime, you can read the source documentation:
· [doc name links from department knowledge base]
```

---

## Tab 2 — Action Tab (by completion type)

### Lock state (lesson not yet read)
Lock icon on tab label. Hover tooltip: "Complete the lesson first."

### Quiz Tab (completionType = `quiz`)

**No quiz generated yet:**
```
5 questions · Passing score: 70%
Your quiz is personalized to your experience level.

[Generate My Quiz →]
```
Clicking triggers `generateQuizFn({ skillId })`. Button shows "Generating…".
Poll `getQuizStatusFn({ skillId })` every 3s while `quizStatus = 'generating'`.

**Quiz ready — before starting:**
```
5 questions · Passing score: 70% · Ready

[Start Quiz]
```

**During quiz (managed locally, not persisted mid-quiz):**
- Question shown one at a time
- Progress bar across top: "Question 2 of 5"
- 4 options as large selectable cards (not radio buttons)
- No back button
- After selecting: immediate feedback before [Next →]:
  - Correct → card turns green, ✓, explanation appears
  - Wrong → selected card red, correct card green, explanation appears

**Quiz results screen:**
- Score, percentage, passed/failed
- For each missed question: question text + correct answer + source doc
- If passed: `[Ask AI Tutor →]` + `[Continue to next skill →]`
- If failed: weak areas listed + `[Ask AI Tutor about X →]` + `[Retry Quiz]`
- Failed + 3 attempts: "Consider asking your Team Lead before retrying." Retry still available.

**Retry quiz:**
Triggers `generateQuizFn({ skillId })` with previous quiz ID (so backend can avoid repeating questions and bias toward weak areas). Handled by existing `generateQuizFn` logic.

**State management for quiz:**
```ts
type QuizPhase = 'idle' | 'ready' | 'active' | 'complete'
type QuizState = {
  phase: QuizPhase
  currentQuestionIndex: number
  selectedAnswers: (number | null)[]  // index of selected option per question
  showFeedback: boolean
  results: { score: number; percentage: number; passed: boolean; weakAreas: string[] } | null
}
```
All quiz interaction state is local (React state). Only `submitQuizFn` writes to the server (called on quiz completion, not mid-quiz).

---

### Submit Tab (completionType = `code` | `written` | `demo`)

**Initial state (no submission yet):**

For `code`:
```
Task: [skill description — from curriculum outline]

Acceptance Criteria: [from skill's tlNote, if present]

Written Explanation (required)
[large textarea]

GitHub / GitLab Link (required)
[url input]
Note: "Make sure your repository or PR is set to public..."

[Submit for Review]
```

For `written`:
- Same as `code` but no link field

For `demo`:
```
Written Explanation (required) [textarea]
Deployed URL or Recording Link (required) [url input]
GitHub Repository (optional) [url input]
[Submit for Review]
```

**Validation:**
- `code`: link must start with `github.com/` or `gitlab.com/`
- `demo`: deployed URL must be a valid URL (not necessarily github/gitlab)
- Both written + link required for `code`; written + URL required for `demo`

**Pending review state:**
```
Submitted · Awaiting review from your Team Lead
Submitted Apr 8, 2:30 PM · Attempt 1 of 3

Your explanation:
"I created branch feature/FE-001-practice-pr..."

Your link: [github.com/... ↗]

[Ask AI Tutor while you wait →]
```

**Changes requested state:**
Orange banner with TL's feedback text. Textarea pre-filled with previous explanation (editable). Attempt counter shown. [Resubmit] button.

**Approved state:**
Green banner "Approved by your Team Lead ✓" + celebration micro-animation + [Continue →] button.

---

### Self-mark Tab (completionType = `self-mark`)

```
Mark this skill as complete.

Self-mark skills are based on your own judgment.
Only mark complete if you genuinely feel ready.

[Mark as Complete]
```

Clicking shows inline confirmation:
```
Mark '[Skill Name]' as complete?
This cannot be undone.

[Cancel]  [Confirm]
```

On confirm: calls `markSelfCompleteFn({ skillId })`. Status badge updates.

---

## Tab 3 — My Notes Tab

- Markdown-supported textarea (can use a lightweight markdown editor or plain `<textarea>`)
- Auto-saves on debounce (500ms after last keystroke) via `savePersonalNoteFn`
- "Last saved: just now" shown below editor
- "These notes are private — only you can see them."
- Share toggle at bottom:
  ```
  Share these notes with your Team Lead:  ○ Off  ● On
  ```
  Sharing state persisted in `personal_notes.isShared`

---

## Tab 4 — Ask AI Tutor Tab

Inline version of the full `/learn/tutor` page, scoped to this skill.

### Layout
- Chat messages area (scrollable)
- Input bar at bottom: `[Ask anything about your team's docs…]` + `[Send ↑]`
- Small footer: "Answered using your team's documentation only."

### Conversation behaviour
- Intern messages: right-aligned
- AI responses: left-aligned, stream word-by-word via SSE
- Source citation at bottom of each AI response: `📄 Source: git-workflow.md`
- "I don't know" responses in amber text

### First open (empty state)
```
Hi [Name]! I'm your AI tutor for the [Department] team.

I have access to your team's documentation and I'm here to
help you understand anything about how this team works.

Suggested questions:
[What is the branch naming format?]
[How do PRs work on this team?]
```

### Thinking state
Three animated dots in a bubble. Appears within 200ms. Disappears when first word arrives.

### Daily limit
Banner above input: "You've reached today's message limit. Come back tomorrow."
Input disabled. Subtle count shown.

### AI unavailable
```
🔧 AI Tutor temporarily unavailable.
Your Team Lead has been notified. Check back in a few minutes.
```

### Data + streaming
Reuse/mirror the pattern from `/learn/tutor` (full-page tutor). The AI tutor server function is streamed via SSE and is already planned in `PLAN.md` as "AI Call 4 — AI Tutor (Streaming)". In V1, the inline tab can call the same server function with the `skillId` provided as context.

Messages are persisted in `tutor_messages` with `skillId` set (vs. null for the full-page tutor).

---

## New Server Functions Spec

### `markLessonReadFn`
```ts
// File: src/features/learning/functions/mark-lesson-read.ts
// Method: POST
// Input: { skillId: string (UUID) }
// Middleware: rateLimitMiddleware, requireRoleMiddleware('intern'), requireDepartmentMiddleware
// Handler:
//   1. Get intern skill progress row — throw if not found
//   2. Update: lessonReadAt = now(), status = 'in_progress' (if not already further along)
//   3. Return ok({ ok: true })
```

### `getSkillDetailFn`
```ts
// File: src/features/learning/functions/get-skill-detail.ts
// Method: GET
// Input: { skillId: string (UUID) }
// Middleware: rateLimitMiddleware, requireRoleMiddleware('intern'), requireDepartmentMiddleware
// Handler:
//   1. Fetch skill row from skills table (name, description, completionType, tlNote, estimatedHours, categoryId)
//   2. Fetch skill_categories row for categoryId (name, colour)
//   3. Fetch intern_skill_progress row (status, lessonStatus, quizStatus, lessonReadAt, score, completedAt)
//   4. Fetch latest task_submission for this intern + skill (status, writtenContent, externalLink, attemptNumber, tlFeedback)
//   5. Fetch count of quiz attempts for this intern + skill (for "Attempt N of 3" display)
//   6. Return all above as one shaped response
```

### `getPersonalNoteFn`
```ts
// File: src/features/learning/functions/get-personal-note.ts
// Method: GET
// Input: { skillId: string (UUID) }
// Middleware: rateLimitMiddleware, requireRoleMiddleware('intern'), requireDepartmentMiddleware
// Handler:
//   1. Query personal_notes WHERE internId = user.id AND skillId = data.skillId
//   2. Return { note: { content, isShared } | null }
```

### `savePersonalNoteFn`
```ts
// File: src/features/learning/functions/save-personal-note.ts
// Method: POST
// Input: { skillId: string (UUID), content: string, isShared: boolean }
// Middleware: rateLimitMiddleware, requireRoleMiddleware('intern'), requireDepartmentMiddleware
// Handler:
//   1. Call savePersonalNote(user.id, skillId, { content, isShared }) — find-then-update/insert
//   2. Return ok({ ok: true })
```

---

## Routing

```ts
// src/routes/(intern)/learn/skills/$id/index.tsx
export const Route = createFileRoute('/(intern)/learn/skills/$id/')({
  head: () => ({
    ...seo({ title: 'Skill Detail', noIndex: true }),
  }),
  component: SkillDetailPage,
})
```

Read the skill ID:
```ts
const { id: skillId } = Route.useParams()
```

---

## Feature Folder

```
src/features/learn/components/
├── learn-layout.tsx                      ← existing
├── learn-path-page.tsx                   ← (from Route 24 plan)
├── skill-detail-page.tsx                 ← new — top-level page
├── skill-detail-header.tsx               ← new
├── skill-tabs/
│   ├── learn-tab.tsx                     ← new
│   ├── learn-tab-lesson-renderer.tsx     ← new — renders lesson sections
│   ├── quiz-tab.tsx                      ← new
│   ├── submit-tab.tsx                    ← new (handles code/written/demo variants)
│   ├── self-mark-tab.tsx                 ← new
│   ├── notes-tab.tsx                     ← new
│   └── tutor-tab.tsx                     ← new (inline chat — reuses tutor logic)

src/features/learning/
├── dal/
│   └── notes.ts                          ← new
├── functions/
│   ├── mark-lesson-read.ts              ← new
│   ├── get-skill-detail.ts              ← new
│   ├── get-personal-note.ts             ← new
│   └── save-personal-note.ts            ← new
└── schema/
    └── save-personal-note.ts            ← new (zod schema for input validation)
```

---

## Polling

| What | Condition | Interval |
|---|---|---|
| `getLessonStatusFn` | `lessonStatus === 'generating'` | 3s |
| `getQuizStatusFn` | `quizStatus === 'generating'` | 3s |

Both stop polling when status is `ready` or `failed`.

```ts
refetchInterval: (query) => query.state.data?.lessonStatus === 'generating' ? 3000 : false
```

---

## Design Notes

- Use `shadcn/ui Tabs` for the tab group — match the design language of the rest of the app
- Section type backgrounds: keep contrast high — these are long-form text blocks that must be easy to read
- Quiz option cards: large tap targets, instant visual feedback on selection (no flicker)
- Lesson completion checkbox: make it feel intentional — not a throwaway tickbox. Consider a slightly larger, labelled checkbox with subtle animation on check.
- TL Note box: use a warm tint (e.g. `bg-primary/5 border-l-4 border-primary`) to distinguish it from lesson content
- Regenerate controls: placed *below* the lesson content, not above — the intern should read first, then decide to regenerate
- Auto-save indicator in Notes tab: subtle, never intrusive

---

## Acceptance Criteria

- [ ] Route reads `$id` from URL and fetches correct skill data
- [ ] `completionType` correctly determines which action tab renders (quiz vs. submit vs. self-mark)
- [ ] Tab 2 locked with lock icon + tooltip until lesson checkbox is checked
- [ ] Lesson generates on button click and polls until ready
- [ ] All 5 lesson section types render with correct visual treatment
- [ ] Completion checkbox calls `markLessonReadFn` and unlocks Tab 2
- [ ] Quiz generates, questions shown one at a time, immediate feedback per answer
- [ ] Quiz submits via `submitQuizFn`, results screen shows score + missed questions
- [ ] Code/Written/Demo submit validates links correctly and calls `submitTaskFn`
- [ ] Pending/Changes Requested/Approved states render correctly from fetched submission
- [ ] Self-mark shows confirmation step before calling `markSelfCompleteFn`
- [ ] Notes tab auto-saves on debounce, shows "Last saved" indicator
- [ ] Notes share toggle persists `isShared` state
- [ ] Tutor tab sends messages and streams responses via SSE
- [ ] Daily tutor limit banner shows correctly when limit reached
- [ ] Lesson status polling stops when `lessonStatus` is `ready` or `failed`
- [ ] Quiz status polling stops when `quizStatus` is `ready` or `failed`
- [ ] All loading and error states are handled — no blank screens

---

## Dependencies

- **Must exist before building this:** Route 23 (`/learn`) layout complete (`LearnLayout` ✅ done)
- **Can be built in parallel with:** Route 24 (`/learn/path`)
- **Blocks:** Route 26 (`/learn/tutor`) — tutor tab here reuses the same streaming infrastructure; the full-page tutor is the natural next step after this tab works

---

## Estimated Complexity

**High.** This is the most complex page in the intern flow. The tab system, multiple lesson states, quiz interaction state machine, three submission variants, notes auto-save, and streaming AI chat all need careful orchestration. Plan for the most work here.

Build order within this page:
1. Route scaffolding + header + tab shell
2. Learn tab (lesson states A → E, completion checkbox)
3. Action tab — quiz (state machine, one question at a time, results)
4. Action tab — submit (code variant first, then written, then demo)
5. Action tab — self-mark (simplest)
6. Notes tab (auto-save debounce)
7. Tutor tab (streaming chat last — depends on SSE infrastructure)
