# Intern Route #23 — `/learn`

> Intern home base. Daily check-in overlay, today's focus card, weekly progress, announcements preview, overall score.

---

## Route File

`src/routes/(intern)/learn/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['intern'] } })`

Redirect guards:
- If intern has no `intern_profiles` row yet → redirect to `/onboarding`
- If `curriculum_jobs` status is `pending` or `processing` → redirect to `/onboarding/pending`
- If `curriculum_jobs` status is `complete` → render dashboard normally

**loader:** Fetch dashboard data via `getInternDashboardFn`. `staleTime: 60_000`.

**component:** `<InternDashboardPage />`

---

## Feature Location

`src/features/learn/`

---

## Data Model Summary

| Source table             | What the dashboard needs                                              |
| ------------------------ | --------------------------------------------------------------------- |
| `users`                  | Intern name (for greeting)                                            |
| `daily_check_ins`        | Whether today's check-in exists (to show/skip overlay)               |
| `curriculums`            | Curriculum outline — today's scheduled skill, weekly plan             |
| `intern_skill_progress`  | Per-skill status, lesson status, completion state                     |
| `announcements`          | Latest 2 announcements for this cohort + department                   |
| `announcement_views`     | Unread status for announcements preview                               |
| `intern_scores`          | Total points for score card                                           |
| `cohorts`                | Cohort name, intern count (for optional rank context)                 |

---

## Server Functions

### `get-intern-dashboard.ts`

`src/features/learning/functions/get-intern-dashboard.ts`

Single function returns all data the dashboard needs in one round trip:

```ts
{
  intern: {
    name: string
    timezone: string
  }
  checkIn: {
    doneToday: boolean        // true if a daily_check_ins row exists for today
    consecutiveSkips: number  // from the most recent check-in row
  }
  todaysFocus: {
    skillId: string
    skillName: string
    weekNumber: number
    completionType: string       // 'quiz' | 'code' | 'written' | 'demo' | 'self-mark'
    estimatedHours: number
    lessonStatus: string         // 'not_generated' | 'generating' | 'ready' | 'failed'
    overallSkillStatus: string   // mirrors intern_skill_progress.status
    isToday: 'weekend' | 'no_skill_today' | 'skill'
  } | null
  weeklyProgress: {
    weekNumber: number
    theme: string
    weeklyGoal: string
    encouragement: string
    totalSkillsInWeek: number    // all skills (core + supplementary)
    coreSkillsInWeek: number
    coreSkillsCompleted: number
    skills: Array<{
      skillId: string
      skillName: string
      priority: 'core' | 'supplementary'
      completionType: string
      status: string             // intern_skill_progress.status
    }>
  } | null
  announcementsPreview: Array<{
    id: string
    title: string
    isPinned: boolean
    postedAt: string
    isRead: boolean
  }>
  unreadAnnouncementsCount: number
  score: {
    totalPoints: number
  }
}
```

**Today's focus calculation logic (server-side):**
1. Determine intern's current local date using their stored `timezone`.
2. If it's a Saturday or Sunday → `isToday: 'weekend'`.
3. Read `curriculum.outline.weeks` to find which skill is scheduled for today's weekday.
4. Look up `intern_skill_progress` for that skill to get `lessonStatus` and `status`.
5. If no skill is scheduled for today (e.g. intern is ahead) → `isToday: 'no_skill_today'`.

**Weekly progress calculation logic (server-side):**
1. Find the current week — the first week in the outline where not all core skills are `completed`.
2. Join each skill in that week with its `intern_skill_progress` row.
3. Count `coreSkillsCompleted` (skills where `status = 'completed'`).

**Announcements preview:** Latest 2 from `announcements` for this intern's `cohortId` + `departmentId`, pinned first, then `postedAt DESC`. Join `announcement_views` to determine `isRead`.

Middleware: `rateLimitMiddleware('getInternDashboard')`, `requireRoleMiddleware('intern')`, `requireDepartmentMiddleware()`

---

### `submit-daily-check-in.ts`

`src/features/learning/functions/submit-daily-check-in.ts`

Input: `{ mood: 'lost' | 'getting_there' | 'confident' | 'flying'; blocker?: string }`

1. Insert a row into `daily_check_ins` with `date = today (intern's timezone)`, `mood`, `blocker`, `consecutiveSkips = 0`.
2. Uses `ON CONFLICT (internId, date) DO NOTHING` — idempotent (can't submit twice in one day).
3. Returns `{ success: true }`.

**Skip path:** Called with `mood = null` from a separate `skip-daily-check-in.ts` function (see below). The overlay's "Skip" button calls the skip function, not this one.

Middleware: `rateLimitMiddleware('submitDailyCheckIn')`, `requireRoleMiddleware('intern')`

---

### `skip-daily-check-in.ts`

`src/features/learning/functions/skip-daily-check-in.ts`

Input: none.

1. Reads most recent `daily_check_ins.consecutiveSkips` for this intern.
2. Inserts today's row with `mood = null`, `consecutiveSkips = previousCount + 1`.
3. Uses `ON CONFLICT (internId, date) DO NOTHING` — idempotent.
4. Returns `{ consecutiveSkips: number }`.

Middleware: `rateLimitMiddleware('skipDailyCheckIn')`, `requireRoleMiddleware('intern')`

---

## React Query Keys

`src/features/learn/utils/query-keys.ts` — add:

```ts
dashboard: () => ['learn', 'dashboard'] as const,
checkIn: (date: string) => ['learn', 'checkIn', date] as const,
```

---

## React Query Hooks

`src/features/learn/hooks/use-intern-dashboard.ts`
- `queryKey: learnQueryKeys.dashboard()`
- `staleTime: 60_000`
- `refetchOnWindowFocus: true`

`src/features/learn/hooks/use-submit-check-in.ts`
- Mutation. On success: invalidate `learnQueryKeys.dashboard()` to refresh `checkIn.doneToday`.

`src/features/learn/hooks/use-skip-check-in.ts`
- Mutation. On success: invalidate `learnQueryKeys.dashboard()`.

---

## Rate Limit Configuration

`src/lib/redis/rate-limit.ts` — add:

```ts
getInternDashboard: new Ratelimit({ slidingWindow(30, '1m'), prefix: 'rl:getInternDashboard' }),
submitDailyCheckIn: new Ratelimit({ slidingWindow(5, '1m'), prefix: 'rl:submitDailyCheckIn' }),
skipDailyCheckIn: new Ratelimit({ slidingWindow(10, '1m'), prefix: 'rl:skipDailyCheckIn' }),
```

---

## UI Components

### `intern-dashboard-page.tsx`

`src/features/learn/components/intern-dashboard-page.tsx`

Orchestrator. Renders loading skeleton while data fetches. On load:
- If `checkIn.doneToday === false` → render `<DailyCheckInOverlay />` over a blurred dashboard
- Otherwise → render dashboard directly

Layout: two-column on desktop (main content left, right sidebar), single column on mobile.

**Left column (main):**
1. `<TodaysFocusCard />` — most prominent, top
2. `<WeeklyProgressCard />` — below

**Right column:**
3. `<AnnouncementsPreviewCard />` — shown only if announcements exist
4. `<ScoreCard />` — always visible

---

### `daily-check-in-overlay.tsx`

`src/features/learn/components/daily-check-in-overlay.tsx`

Full-page overlay with blurred/dimmed backdrop. Appears once per calendar day (today's intern timezone).

```
Good morning Priya 👋

Quick check-in — how are you feeling today?

┌────────┐  ┌────────────────┐  ┌───────────┐  ┌─────────┐
│ 😰     │  │ 😐             │  │ 😊        │  │ 🚀      │
│ Lost   │  │ Getting there  │  │ Confident │  │ Flying  │
└────────┘  └────────────────┘  └───────────┘  └─────────┘

Is anything blocking you today? (optional)
[text input]

[Done]  [Skip]
```

- Greeting uses intern's first name
- Mood options rendered as large clickable cards — not radio buttons
- Selected mood card gets a highlighted ring
- Blocker field: single-line text input, optional, placeholder "Anything on your mind?"
- "Done" enabled only after a mood is selected. Calls `submitDailyCheckInFn`. On success: overlay fades out.
- "Skip" calls `skipDailyCheckInFn` immediately (no mood required). On success: overlay fades out.
- Consecutive skip nudge: if `checkIn.consecutiveSkips >= 3`, a soft note appears above the buttons:
  ```
  Quick check-ins help Rahul support you better — takes 5 seconds.
  ```
  Still skippable. Never blocks.
- Loading state: "Done" button shows spinner, both buttons disabled.

---

### `todays-focus-card.tsx`

`src/features/learn/components/todays-focus-card.tsx`

Most prominent card on the dashboard. State varies by `isToday` and `lessonStatus`:

**State A — Weekend:**
```
It's the weekend — no learning scheduled.
Enjoy your time off. See you Monday. 🌿
```
Muted, relaxed styling.

**State B — No skill today (ahead of schedule):**
```
You're ahead of schedule! Today's task is already done.

[Jump to next skill →]    or come back tomorrow.
```

**State C — Skill not yet generated:**
```
Today — Thursday, April 10

📚 Opening Your First Pull Request
   Week 1  ·  Code Submission  ·  3 hours planned today

No lesson generated yet.

[Generate Today's Content →]
```
CTA links to `/learn/skills/$id` with the generate button ready.

**State D — Lesson currently generating:**
```
Today — Thursday, April 10

📚 Opening Your First Pull Request

Generating your lesson... ⚙️

[Continue to skill →]
```
Polling badge — doesn't block the intern. CTA takes them to the skill detail to watch progress.

**State E — Lesson ready, unread:**
```
Today — Thursday, April 10

📚 Opening Your First Pull Request
   Lesson ready to read  ·  ~35 minutes estimated

[Continue Learning →]
```
CTA links to `/learn/skills/$id` (Learn tab).

**State F — Skill already completed today:**
```
You're done for today ✓

Come back tomorrow for React Component Standards.
```

Date header format: `Today — [Weekday], [Month D]` using intern's timezone.
CTA always links to `/learn/skills/$skillId`.

---

### `weekly-progress-card.tsx`

`src/features/learn/components/weekly-progress-card.tsx`

```
Week 1 — Team Foundations

Goal: Get comfortable with the team's tools, processes, and codebase.

Progress: ████████░░  2 of 3 core skills complete

"You've already used Git and TypeScript — Week 1 will feel familiar.
 Use that confidence to go deeper, not just faster."

Skills:
  ✅  Git Workflow & Branch Strategy         Core · Quiz
  ✅  Codebase Exploration                   Core · Written
  🔵  Opening Your First Pull Request        Core · Code  ← in progress
```

- Week number + theme as section header
- Weekly goal text (from outline)
- Progress bar: `coreSkillsCompleted / coreSkillsInWeek` — core skills only (supplementary don't block week completion)
- Encouragement message from outline (truncated to 2 lines, no expand needed)
- Skill list with status icons + completion type badges
- Clicking a skill name → navigates to `/learn/skills/$id`

**Skill status icons:**
- `⬜` `not_started`
- `✨` `lesson_generating` (spinner)
- `📖` `lesson_ready`
- `🔵` `in_progress`
- `⏳` `pending_review`
- `✅` `completed`

---

### `announcements-preview-card.tsx`

`src/features/learn/components/announcements-preview-card.tsx`

Shown only if at least one announcement exists. Hidden entirely if none.

```
Announcements

📌  Codebase Tour Recording                          NEW
    Posted by Rahul Mehta · 2 hours ago

    Stand-up Time Change                             
    Posted by Rahul Mehta · 1 day ago

[View all announcements →]
```

- Title + "NEW" badge if `!isRead`
- Pinned announcements show 📌 icon
- Message text NOT shown in preview — title only (keeps card compact)
- Posted timestamp (relative)
- "View all" link → navigates to `/learn/announcements`
- Max 2 items shown regardless of total count

---

### `score-card.tsx`

`src/features/learn/components/score-card.tsx`

```
Your Score

✨  185 pts
```

Small card. Total points from `intern_scores.totalPoints`. No rank (rank is a V2 feature gated on TL enabling it — not implemented in V1).

---

### `intern-dashboard-skeleton.tsx`

`src/features/learn/components/intern-dashboard-skeleton.tsx`

Skeleton layout matching the dashboard's two-column structure:
- Large skeleton block for TodaysFocusCard
- Medium skeleton block for WeeklyProgressCard
- Small skeleton blocks for AnnouncementsPreviewCard and ScoreCard

No spinners. Pure skeleton shapes with pulse animation.

---

## Dashboard Loading States

| State                          | What renders                                        |
| ------------------------------ | --------------------------------------------------- |
| Data fetching                  | `<InternDashboardSkeleton />`                       |
| Data loaded, check-in pending  | Blurred dashboard + `<DailyCheckInOverlay />`       |
| Data loaded, check-in done     | Full dashboard with all cards                       |
| Curriculum still generating    | Redirect to `/onboarding/pending` (loader guard)    |
| No curriculum at all           | Redirect to `/onboarding` (loader guard)            |

---

## Empty States Per Card

**Announcements preview:** Card hidden entirely — no "No announcements" message on dashboard.

**Score card:** Shows `0 pts` if no skills completed yet — always renders.

**Weekly progress:** If `weeklyProgress` is null (curriculum outline malformed or missing) → muted card: "Your learning plan is loading. Check back shortly."

**Today's focus:** If `todaysFocus` is null (shouldn't happen with a valid curriculum) → muted card: "No skill scheduled for today." + link to `/learn/path`.

---

## Sidebar Badge Integration

The announcements sidebar nav item shows `unreadAnnouncementsCount` as a badge. This value comes from the dashboard data — no separate query.

Implemented in `learn-layout.tsx` by reading from the dashboard query cache or by passing `unreadAnnouncementsCount` down via context/prop.

---

## `refetchInterval` Note

The dashboard does NOT auto-poll (no `refetchInterval`). Lesson generation polling happens inside `/learn/skills/$id`, not here. The dashboard refreshes on:
- Window focus (`refetchOnWindowFocus: true`)
- After check-in mutations (explicit invalidation)

This prevents unnecessary server load from interns who leave the dashboard tab open.
