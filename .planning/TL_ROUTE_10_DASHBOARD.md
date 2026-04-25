# TL Route #10 — `/dashboard`

> Main TL landing page after setup. Every sign-in after the first lands here.

---

## Route File

`src/routes/(tl)/dashboard/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })` — redirect to `/setup` if `activeDepartmentId` is null.

**loader:** Fetch dashboard aggregate data (cohort summary, intern grid, recent activity, AI usage) via a single server function. `staleTime: 2 * 60 * 1000`.

**component:** `<DashboardPage />`

---

## Feature Location

`src/features/dashboard/`

---

## Server Functions

### `get-dashboard-overview.ts`
Returns all data needed for the main dashboard in one call:
- `cohort` — active cohort row (name, start date, intern count, avg progress %, avg score)
- `interns[]` — each intern: id, name, currentWeek, currentSkillName, overallProgress, latestMood, lastActiveAt, isStuck
- `stuckAlerts[]` — interns flagged as stuck (on same skill > estimated days)
- `recentActivity[]` — last 20 events: type, internName, skillName, timestamp
- `aiUsage` — questionsToday, mostAskedTopic, avgResponseMs
- `setupWarnings[]` — which setup items are incomplete (knowledge empty, skills empty, intake missing)

**DAL:** `src/features/dashboard/dal/dashboard.ts`
Queries: `cohorts`, `users`, `curriculum_skills`, `lesson_statuses`, `daily_check_ins`, `intern_scores`, `tutor_questions`, `documents`.

---

## React Query Hook

`src/features/dashboard/hooks/use-dashboard-overview.ts`
- `queryKey: dashboardKeys.overview(departmentId)`
- `queryFn`: calls `getDashboardOverviewFn`
- `refetchInterval: 60_000` (auto-refresh for live-ish activity)

---

## UI Components

### `dashboard-page.tsx`
Orchestrator. Renders skeleton while loading, then hands data to sub-components.

### `setup-warning-banners.tsx`
Yellow banners stacked at top. One per incomplete setup item. Each has a CTA link to the relevant editor.

### `stuck-intern-alert.tsx`
Highest-priority block. Shows one alert card per stuck intern with intern name, skill name, days stuck. `[View Profile]` link to `/dashboard/interns/$id`.

### `cohort-overview-card.tsx`
Cohort name, total interns, avg progress bar, avg score, days since start.

### `intern-grid.tsx`
Responsive grid of `<InternCard />` items.

### `intern-card.tsx`
- Name + initials avatar
- Current week + skill
- Progress bar (overall %)
- Score
- Last active timestamp
- Today's mood emoji
- "Stuck" warning badge if `isStuck`
- Click → navigate to `/dashboard/interns/$id`

### `activity-feed.tsx`
Right-column chronological list. 20 items max. Each: icon, text, relative timestamp.
Event types: `quiz_completed`, `submission_received`, `lesson_generated`, `intern_joined`.

### `ai-usage-card.tsx`
Questions today, most asked topic, avg response time. Small card below activity feed.

---

## Empty States

- No interns: illustration + "No interns have joined yet." + Copy Invite Link button (reads invite link from `/dashboard/settings` data).
- No activity: "Activity will appear here once interns start their learning."

---

## Skeleton

`dashboard-skeleton.tsx` — full-page skeleton matching layout shape: banner area, cohort card, 3-column grid, feed column.
