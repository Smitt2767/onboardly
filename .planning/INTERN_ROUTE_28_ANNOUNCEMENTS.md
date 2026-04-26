# Intern Route #28 — `/learn/announcements`

> TL announcements — pinned first, unread badges, mark-as-read on view.

---

## Route File

`src/routes/(intern)/learn/announcements/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['intern'] } })`

**loader:** Fetch announcements for intern's department + cohort. `staleTime: 60_000`.

**component:** `<InternAnnouncementsPage />`

---

## Feature Location

`src/features/learn/`

---

## Data Model

Announcements are created by the TL in `announcements` table. Read status is tracked in `announcement_views` table (one row per announcement per user when viewed).

The TL's `create-announcement.ts` creates stub rows in `announcement_views` for all active interns when an announcement is posted. So an intern's "unread" = a row exists in `announcement_views` for them where `viewedAt IS NULL`.

---

## Server Functions

### `get-intern-announcements.ts`

`src/features/learn/functions/get-intern-announcements.ts`

Returns all announcements for intern's cohort + department:

```ts
Array<{
  id: string
  title: string
  message: string
  isPinned: boolean
  postedAt: string
  isRead: boolean    // true if announcement_views row has viewedAt set
}>
```

Sorted: pinned first (pinned `isPinned DESC`), then unread first within each group, then by `postedAt DESC`.

Implementation: `LEFT JOIN announcement_views` WHERE `userId = internId`. `isRead = viewedAt IS NOT NULL`.

Middleware: `rateLimitMiddleware('getInternAnnouncements')`, `requireRoleMiddleware('intern')`, `requireDepartmentMiddleware()`

### `mark-announcement-read.ts`

`src/features/learn/functions/mark-announcement-read.ts`

Input: `{ announcementId: string }`

Sets `viewedAt = NOW()` on the `announcement_views` row for `(announcementId, userId)`. Uses `UPDATE ... WHERE viewedAt IS NULL` to be idempotent.

Called automatically when an announcement card is visible on screen (intersection observer) OR when the user explicitly opens/reads it. Not a user-driven action — transparent.

Middleware: `rateLimitMiddleware('markAnnouncementRead')`, `requireRoleMiddleware('intern')`, `requireDepartmentMiddleware()`

### `mark-all-announcements-read.ts`

`src/features/learn/functions/mark-all-announcements-read.ts`

Input: none (acts on all unread for this intern).

Bulk update: `UPDATE announcement_views SET viewedAt = NOW() WHERE userId = X AND viewedAt IS NULL`.

Called when intern visits the announcements page (mark all as read on page open).

---

## React Query Keys

`src/features/learn/utils/query-keys.ts` — add:
```ts
announcements: () => ['learn', 'announcements'] as const,
```

---

## React Query Hooks

`src/features/learn/hooks/use-intern-announcements.ts`
- `queryKey: learnQueryKeys.announcements()`
- `staleTime: 60_000`

`src/features/learn/hooks/use-mark-announcement-read.ts`
- Mutation. `meta.invalidates: [learnQueryKeys.announcements()]`
- Also invalidates the unread count used by the sidebar bell/announcements badge.

---

## Rate Limit Configuration

`src/lib/redis/rate-limit.ts` — add:
```ts
getInternAnnouncements: new Ratelimit({ slidingWindow(30, '1m'), prefix: 'rl:getInternAnnouncements' }),
markAnnouncementRead: new Ratelimit({ slidingWindow(60, '1m'), prefix: 'rl:markAnnouncementRead' }),
markAllAnnouncementsRead: new Ratelimit({ slidingWindow(10, '1m'), prefix: 'rl:markAllAnnouncementsRead' }),
```

---

## UI Components

### `intern-announcements-page.tsx`

`src/features/learn/components/intern-announcements-page.tsx`

On mount: call `markAllAnnouncementsReadFn` (mark everything read in one shot).

Header: "Announcements" + unread count badge (disappears after mark-all-read call).

List of `<AnnouncementCard />` components.

### `announcement-card.tsx`

```
┌──────────────────────────────────────────────────────┐
│ 📌  Codebase Tour Recording               NEW        │
│                                                      │
│  Hey team — I recorded a quick 20-minute tour of the │
│  /server folder and how our server functions are     │
│  organized. Watch this before attempting Codebase    │
│  Exploration — it'll save you a lot of confusion.   │
│  Link: [loom.com/share/abc123]                       │
│                                                      │
│  Posted by Rahul Mehta · 2 hours ago                 │
└──────────────────────────────────────────────────────┘
```

- Pinned: 📌 icon + card has a subtle highlighted border/background
- Unread: "NEW" badge (blue, disappears after read)
- Full message text (no truncation on this page — these are short announcements)
- Posted timestamp (relative)
- No action buttons — read-only view for interns

**Unread tracking:** The intersection observer calls `markAnnouncementReadFn` when the card scrolls into view. But since we call `markAllAnnouncementsReadFn` on page mount anyway, this is just belt-and-suspenders. Optimistic update: `isRead` flips to `true` immediately on mutation call.

---

## Sidebar Badge

The Announcements nav item shows an unread count badge. This is driven by the same announcements data — `announcements.filter(a => !a.isRead).length`. No separate query needed.

The badge appears in `learn-layout.tsx` sidebar and `learn/index.tsx` announcements preview section.

---

## Empty State

```
No announcements yet.

Check back later for updates from your team.
```

---

## Dashboard Preview Integration

The intern dashboard (`/learn`) shows the latest 2 announcements as a preview card. The same `get-intern-announcements.ts` function can be reused there. No separate function needed.
