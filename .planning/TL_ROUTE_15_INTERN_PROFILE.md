# TL Route #15 — `/dashboard/interns/$id`

> Individual intern profile — 5 tabs: Progress, Quiz Results, Submissions, AI Tutor Activity, Notes.

---

## Route File

`src/routes/(tl)/dashboard/interns/$id/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })`

**loader:** Fetch intern profile header data (name, join date, cohort, overall progress, mood history).
Tabs load their own data lazily on first activation.

**params:** `{ id: string }` — intern's user ID.

**component:** `<InternProfilePage />`

---

## Feature Location

`src/features/dashboard/`

---

## Server Functions

### `get-intern-profile.ts`
Header data:
```ts
{
  intern: { id, name, email, joinedAt, cohortName }
  overallProgress: number
  totalPoints: number
  moodLast7Days: Array<{ date: string; mood: string | null }>
}
```

### `get-intern-progress-tab.ts`
Full skill tree per-intern. Each skill:
```ts
{
  skillId, skillName, weekNumber, categoryName,
  completionType, estimatedHours,
  status: 'not_started' | 'lesson_pending' | 'lesson_ready' | 'in_progress' | 'awaiting_review' | 'completed' | 'stuck',
  completedAt?: string,
  quizScore?: number,
  submissionDate?: string,
  submissionStatus?: string,
  timeSpentMinutes: number
}
```
Includes manual override action: `override-skill-status.ts`.

### `get-intern-quiz-results.ts`
All quiz attempts: `{ skillName, date, score, passed, attemptNumber, questions: QuestionResult[] }`

### `get-intern-submissions.ts`
All task/code/written/demo submissions: `{ skillName, type, submittedAt, status, attemptNumber, link?, feedbackNote? }`

### `get-intern-tutor-activity.ts`
Last 20 questions: `{ questionText, skillName, askedAt }`
Summary: `{ totalAllTime, totalToday }`

### `get-intern-tl-note.ts` / `save-intern-tl-note.ts`
TL private notes (markdown text). Auto-save on change.

### `override-skill-status.ts`
Input: `{ internId, skillId, reason: string }` → marks skill complete with override flag.

---

## React Query Hooks

- `use-intern-profile.ts` — header data
- `use-intern-progress.ts` — progress tab
- `use-intern-quiz-results.ts` — quiz tab
- `use-intern-submissions.ts` — submissions tab
- `use-intern-tutor-activity.ts` — tutor tab
- `use-intern-tl-note.ts` — notes tab (read)
- `use-save-intern-tl-note.ts` — notes mutation (debounced 800ms)
- `use-override-skill-status.ts` — override mutation

---

## UI Components

### `intern-profile-page.tsx`
Orchestrator. Renders header + tabs.

### `intern-profile-header.tsx`
- Name, avatar (initials), join date
- Cohort badge
- Overall progress bar + points
- Mood history last 7 days as emoji row

### Tabs: `<Tabs>` with 5 panels

#### `intern-progress-tab.tsx`
Skill tree grouped by week/category. Each skill row:
- Status icon
- Skill name + completion type badge
- Est hours + time spent
- For quiz: score % + date
- For submissions: status badge + link
- "Mark as Complete" override button (opens `<OverrideSkillDialog />`)

#### `intern-quiz-results-tab.tsx`
Table of all quiz attempts. Expandable row shows question-by-question breakdown.

#### `intern-submissions-tab.tsx`
List of all submissions. For code/demo: [Open ↗] link. Shows TL feedback note if changes were requested.

#### `intern-tutor-activity-tab.tsx`
Summary counts. List of last 20 questions with skill name + timestamp. No answers shown.

#### `intern-notes-tab.tsx`
Markdown editor. "Last saved: X ago". Auto-saves. Disclaimer banner: "These notes are private and never visible to this intern."

### `override-skill-dialog.tsx`
Confirmation dialog with required reason textarea. "Mark as Complete" / Cancel.

---

## Empty States

Each tab has its own empty message specific to that tab. No blank screens.

---

## Notes

- Tab state persists in URL search params: `?tab=quiz-results`
- Notes tab auto-save uses debounced mutation — same pattern as intern's `notes-tab.tsx`
- Override adds a `overriddenBy: tlId, overrideReason` to the skill status row
