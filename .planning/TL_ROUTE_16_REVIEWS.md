# TL Route #16 — `/dashboard/reviews`

> Reviews inbox — all intern submissions awaiting or processed by the TL.

---

## Route File

`src/routes/(tl)/dashboard/reviews/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })`

**loader:** Fetch all submissions for the department. `staleTime: 30_000`.

**search params:** `{ status?: 'all' | 'pending' | 'approved' | 'changes_requested' }` — defaults to `'pending'`.

**component:** `<ReviewsPage />`

---

## Feature Location

`src/features/dashboard/`

---

## Server Functions

### `get-reviews.ts`
Returns submissions filtered by department + optional status:
```ts
Array<{
  submissionId: string
  internId: string
  internName: string
  skillId: string
  skillName: string
  completionType: 'code_submission' | 'written_explanation' | 'working_demo'
  submittedAt: string
  attemptNumber: number
  maxAttempts: number   // always 3
  status: 'pending' | 'approved' | 'changes_requested'
  writtenExplanation: string
  link?: string         // GitHub/GitLab URL or demo URL
  repoLink?: string     // optional second link for demo type
  feedbackNote?: string // TL's previous feedback
}>
```

### `approve-submission.ts`
Input: `{ submissionId: string }`
Sets `status = 'approved'`. Triggers in-app notification to intern. Awards points.

### `request-changes-submission.ts`
Input: `{ submissionId: string; feedbackNote: string }`
Sets `status = 'changes_requested'`. Stores feedback. Triggers in-app notification to intern.

---

## React Query Hooks

`src/features/dashboard/hooks/use-reviews.ts`
- `queryKey: dashboardKeys.reviews(departmentId, statusFilter)`
- `refetchInterval: 30_000`

`src/features/dashboard/hooks/use-approve-submission.ts`
- Mutation. `meta.invalidates: [dashboardKeys.reviews(departmentId)]`
- Also invalidates `dashboardKeys.overview` and sidebar badge count.

`src/features/dashboard/hooks/use-request-changes.ts`
- Mutation. Same invalidation pattern.

---

## UI Components

### `reviews-page.tsx`
Header: "Reviews" + pending count badge. Filter tabs below header.

### `reviews-filter-tabs.tsx`
Tabs: All · Pending · Approved · Changes Requested
Each tab shows count badge. Clicking updates URL search param. Active tab is highlighted.

### `reviews-list.tsx`
List of `<SubmissionCard />` components. Sorted: pending first, then by `submittedAt` desc.

### `submission-card.tsx`
Adapts based on `completionType`:

**Code Submission:**
```
[InternName] · [SkillName]
Code Submission · Submitted X ago · Attempt N of 3

Written explanation:
"..."

GitHub PR: github.com/... [Open ↗]

[Request Changes ↩]    [Approve ✓]
```

**Written Explanation:**
Same but no link field.

**Working Demo:**
Two links: Deployed URL + optional GitHub repo. Both [Open ↗].

### `approve-submission-dialog.tsx`
"Mark this as approved? The intern will be notified." Confirm / Cancel.

### `request-changes-dialog.tsx`
Text area (required): "Explain what needs to be improved." "Send Feedback" button. Disabled until textarea has content.

### Action button states:
- Pending card: both action buttons visible
- Approved card: green "Approved ✓" badge, no action buttons
- Changes Requested card: amber "Changes Requested" badge, feedback note shown, no action buttons

---

## Sidebar Badge

The Reviews nav item shows a live count badge of pending submissions. Driven by `dashboardKeys.pendingReviewCount`. Invalidated whenever approve/request-changes mutations run.

---

## Empty States

- All tab: "No submissions yet. They appear here when interns submit skills."
- Pending: "No pending reviews — you're all caught up ✓"
- Approved / Changes Requested: "No submissions with this status."
