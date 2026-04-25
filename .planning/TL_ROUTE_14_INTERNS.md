# TL Route #14 — `/dashboard/interns`

> Cohort overview list — all interns in the active cohort with progress at a glance.

---

## Route File

`src/routes/(tl)/dashboard/interns/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })`

**loader:** Fetch cohort + intern list with progress summary. `staleTime: 60_000`.

**component:** `<InternsPage />`

---

## Feature Location

`src/features/dashboard/`

---

## Server Functions

### `get-interns-list.ts`
Returns for the active cohort:
```ts
{
  cohort: { id, name, startDate, internCount }
  interns: Array<{
    id: string
    name: string
    email: string
    joinedAt: string
    overallProgress: number        // 0–100
    totalPoints: number
    score: number                  // latest quiz avg
    currentWeek: number
    currentSkillName: string
    lastActiveAt: string | null
    todayMood: string | null       // emoji from today's check-in
    consecutiveSkips: number
    isStuck: boolean
    submissionsAwaitingReview: number
  }>
}
```

**DAL queries:** `users`, `cohort_members`, `intern_scores`, `curriculum_skills`, `lesson_statuses`, `daily_check_ins`.

---

## React Query Hook

`src/features/dashboard/hooks/use-interns-list.ts`
- `queryKey: dashboardKeys.internsList(departmentId)`
- `refetchInterval: 60_000`

---

## UI Components

### `interns-page.tsx`
Header: cohort name + badge with intern count. Search/filter bar. Intern table below.

### `interns-filter-bar.tsx`
- Search by name
- Filter by status: All / Active / Stuck / Awaiting Review
- Sort: Progress (desc) / Last active / Name (A–Z)

### `interns-table.tsx`
Table layout (not grid — more data density):

| Name | Week | Progress | Score | Last Active | Mood | Reviews | |
|------|------|----------|-------|-------------|------|---------|---|

Each row is clickable → `/dashboard/interns/$id`.

Columns:
- **Name** — avatar + name + email
- **Week** — "Week 2"
- **Progress** — mini progress bar + %
- **Score** — total points
- **Last Active** — relative time (e.g. "2h ago", "Yesterday")
- **Mood** — today's check-in emoji (or `—` if none)
- **Reviews** — orange badge count if submissions pending
- **→** — chevron

### `intern-row.tsx`
Single table row. "Stuck" badge overlaid on progress bar if `isStuck`. Amber highlight on entire row if pending review.

---

## Empty State

"No interns have joined yet." + Copy Invite Link button.

---

## Notes

- This page shows the same intern data as the dashboard grid but in table form with more detail and filtering.
- "Stuck" determination: intern has been on the same skill for more than 2× the estimated hours without completing it.
- TL cannot perform actions from this list page — it's read-only navigation. All actions happen on `/dashboard/interns/$id`.
