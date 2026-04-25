# Plan — `/learn/path` (Route 24)

> Full personalized learning path — weekly breakdown + daily plan.

---

## Route Info

| Property | Value |
|---|---|
| Route | `/learn/path` |
| File | `src/routes/(intern)/learn/path/index.tsx` |
| Status | `[ ]` Not started |
| Layout | Inherits `LearnLayout` (sidebar + sticky header already done) |
| Auth guard | Handled by parent `/(intern)/learn` route — no extra guard needed |

---

## What This Page Does

Shows the intern's full AI-generated curriculum in a single scrollable view. Data comes from the `curriculums.outline` JSONB column, parsed client-side. No new data fetching infrastructure is needed — `getCurriculumFn` already exists.

The page must feel like a beautiful, scannable document — not a data table. Think of it as the intern's personal syllabus.

---

## Data Sources

### Existing functions (no new server functions needed)

| Function | File | What it returns |
|---|---|---|
| `getCurriculumFn` | `src/features/curriculum/functions/get-curriculum.ts` | `{ curriculum: { id, outlineJson, generatedAt } \| null }` |
| `getLessonStatusFn` | `src/features/learning/functions/get-lesson-status.ts` | `Array<{ skillId, lessonStatus }>` |

### Parsing `outlineJson`

The outline is stored as a JSON string. Parse it on the client:

```ts
type DailyBreakdown = {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'
  task: string
  durationMinutes: number
}

type CurriculumSkill = {
  skillId: string
  skillName: string
  priority: 'core' | 'supplementary'
  adjustedHours: number
  completionType: string
  personalizedNote: string
  dailyBreakdown: DailyBreakdown[]
}

type CurriculumWeek = {
  weekNumber: number
  theme: string
  weeklyGoal: string
  totalHoursThisWeek: number
  encouragement: string
  skills: CurriculumSkill[]
}

type CurriculumOutline = {
  totalAvailableHours: number
  totalSkillHours: number
  pacingNote: string
  weeks: CurriculumWeek[]
  deferredSkills: { skillName: string; reason: string }[]
}
```

### Skill status overlay

Cross-reference `getLessonStatusFn` results (keyed by `skillId`) so each skill card shows real-time status. The progress statuses map as follows:

| `lessonStatus` | Display |
|---|---|
| `not_generated` | ⬜ Not started |
| `generating` | ✨ Generating (spinner) |
| `ready` | 📖 Lesson ready |
| `failed` | ✗ Failed |

Full skill `status` (from `intern_skill_progress`) for completed/in-progress:

| `status` | Display |
|---|---|
| `in_progress` | 🔵 In progress |
| `pending_review` | ⏳ Awaiting review |
| `completed` | ✅ Completed |

---

## Page Structure

```
/learn/path
├── PageHeader (sticky or near-top)
│   ├── "Your Personalized Learning Path"
│   └── Subheading: "4h/day · 5 days/week · 4 weeks · 80h available"
│
├── WeekSection (×N — collapsible/expandable)
│   ├── WeekHeader
│   │   ├── Week number + theme
│   │   ├── Total hours badge
│   │   ├── Weekly goal text
│   │   └── Encouragement message (from AI)
│   ├── SkillList
│   │   └── SkillCard (×N)
│   │       ├── Status icon
│   │       ├── Skill name → links to /learn/skills/$id
│   │       ├── Priority badge (Core / Supplementary)
│   │       ├── Completion type badge
│   │       ├── Adjusted hours
│   │       └── AI personalized note (italic, below name)
│   └── DailyPlanAccordion (collapsible)
│       └── Day rows (Mon–Fri) with today highlighted + ✅ for past days
│
└── DeferredSkillsSection (only if deferredSkills.length > 0)
    └── List of skill name + reason
```

---

## Component Breakdown

### `LearnPathPage` (route component)
- Fetches curriculum and lesson statuses
- Parses `outlineJson`
- Owns all state: which weeks are expanded, which daily plans are open
- Passes data down to presentational components

### `WeekAccordion`
- **Props:** `week: CurriculumWeek`, `skillStatuses: Map<string, string>`, `isExpanded: boolean`, `onToggle: () => void`
- Default: Week 1 expanded, all others collapsed
- Currently-active week (determined by today's date + daily breakdown) auto-expands on mount

### `SkillCard`
- **Props:** `skill: CurriculumSkill`, `status: string`
- Clickable → navigates to `/learn/skills/${skill.skillId}`
- Completion type badge uses colour coding consistent with the rest of the app

### `DailyPlanAccordion`
- **Props:** `skills: CurriculumSkill[]`, `weekNumber: number`
- Flattens all daily breakdowns from all skills in the week into an ordered day-by-day view
- Today's row: highlighted with a distinct background
- Completed days (past days in completed weeks): `✅` prefix
- Format: `Monday — Git Workflow: Read lesson (2h)`

### `DeferredSkillsCard`
- **Props:** `skills: { skillName: string; reason: string }[]`
- Shown only when `deferredSkills.length > 0`

---

## Loading + Error States

### Loading
- Skeleton: mimic the structure of the page (3 week sections, ~3 skill cards each)
- Use `shadcn/ui Skeleton` component

### No curriculum
- Should not occur (parent route guard redirects to `/onboarding/pending` if job not complete)
- Defensive fallback: "Your learning path isn't ready yet." with link back to dashboard

### Error
- Red banner at top: "Something went wrong loading your learning path." + Retry button
- Use TanStack Query's `isError` / `refetch`

---

## Data Fetching Pattern

Use TanStack Query via `useSuspenseQuery` or `useQuery` — consistent with the rest of the app.

```ts
// In LearnPathPage
const { data: curriculumData } = useQuery({
  queryKey: ['curriculum'],
  queryFn: () => getCurriculumFn(),
})

const { data: lessonStatuses } = useQuery({
  queryKey: ['lesson-statuses'],
  queryFn: () => getLessonStatusFn(),
})

const { data: skillProgresses } = useQuery({
  queryKey: ['skill-progresses'],
  queryFn: () => getQuizStatusesFn(),
})
```

`getLessonStatusFn` returns `{ skillId, lessonStatus }` — used for the lesson generation state (not_generated/generating/ready/failed).
`getQuizStatusesFn` returns `{ skillId, quizStatus, status }` — the `status` field is the overall skill progress status (in_progress/pending_review/completed). Both are needed to fully populate the status icon on each skill card.

No polling needed on this page — lesson status updates happen on the skill detail page. A manual refetch on focus is sufficient.

---

## Routing

```ts
// src/routes/(intern)/learn/path/index.tsx
export const Route = createFileRoute('/(intern)/learn/path/')({
  head: () => ({
    ...seo({ title: 'My Learning Path', noIndex: true }),
  }),
  component: LearnPathPage,
})
```

No `beforeLoad` needed — parent layout already handles auth + curriculum guard.

---

## Feature Folder

All new components live in `src/features/learn/components/`:

```
src/features/learn/components/
├── learn-layout.tsx          ← existing
├── learn-path-page.tsx       ← new — main page component
├── week-accordion.tsx        ← new
├── skill-card.tsx            ← new
├── daily-plan-accordion.tsx  ← new
└── deferred-skills-card.tsx  ← new
```

No new server functions, DAL files, or schema files are needed.

---

## Design Notes

- Follow the established design system in `src/styles.css`
- Use `shadcn/ui` primitives: `Accordion`, `Badge`, `Card`, `Skeleton`, `Tooltip`
- Priority badge: Core = solid fill, Supplementary = outlined/muted
- Completion type colour coding:
  - Quiz → `blue`
  - Code → `violet`
  - Written → `amber`
  - Demo → `orange`
  - Self-mark → `slate`
- Week headers: coloured left border matching the category colour (from curriculum data — the category colours are stored in `skill_categories.colour` but not in the curriculum outline; use week index to pick from a preset palette)
- AI encouragement message: italic, muted, with a subtle quote mark prefix
- Skill cards: hover state shows a subtle right-arrow or `→` affordance indicating clickability

---

## Acceptance Criteria

- [ ] Page loads with no layout shift once data arrives
- [ ] Curriculum outline parses correctly from `outlineJson`
- [ ] Each skill card shows the correct real-time status icon from `getLessonStatusFn`
- [ ] Clicking a skill card navigates to `/learn/skills/$id`
- [ ] Week sections are independently collapsible; current week auto-expands
- [ ] Daily plan accordion shows correct day rows with today highlighted
- [ ] Deferred skills section appears only when skills were deferred
- [ ] Skeleton loading state matches the page layout
- [ ] Fully responsive — readable on narrow viewports

---

## Dependencies

- **Must exist before building this:** Route 23 (`/learn`) layout complete (`LearnLayout` ✅ done)
- **Does not block:** Route 25 (`/learn/skills/$id`) — can be built in parallel
- **Blocks nothing** — this page is standalone read-only

---

## Estimated Complexity

**Medium.** No new backend work. All complexity is in the UI parsing + rendering of the nested curriculum outline structure and making the daily plan accordion feel polished.
