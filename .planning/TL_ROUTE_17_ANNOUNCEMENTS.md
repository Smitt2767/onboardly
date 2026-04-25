# TL Route #17 — `/dashboard/announcements`

> Post, pin, and manage department announcements visible to all interns.

---

## Route File

`src/routes/(tl)/dashboard/announcements/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })`

**loader:** Fetch announcements list. `staleTime: 60_000`.

**component:** `<AnnouncementsPage />`

---

## Feature Location

`src/features/dashboard/`

---

## Server Functions

### `get-announcements.ts`
Returns all announcements for department:
```ts
Array<{
  id: string
  title: string
  message: string
  isPinned: boolean
  postedAt: string
  viewedByCount: number
  totalInterns: number
}>
```
Sorted: pinned first, then by `postedAt` desc.

### `create-announcement.ts`
Input: `{ title: string; message: string; isPinned: boolean }`
Inserts into `announcements` table. Creates `announcement_views` row stubs for all active interns (unread).

### `update-announcement.ts`
Input: `{ id: string; title?: string; message?: string; isPinned?: boolean }`
Partial update. Pinning/unpinning a previously read announcement does not reset read status.

### `delete-announcement.ts`
Input: `{ id: string }`. Hard delete — cascades to `announcement_views`.

---

## Validation Schemas

`src/features/dashboard/schema/create-announcement.ts`
- `title`: string, 1–200 chars
- `message`: string, 1–5000 chars
- `isPinned`: boolean

---

## React Query Hooks

`use-announcements.ts`
- `queryKey: dashboardKeys.announcements(departmentId)`

`use-create-announcement.ts`
- Mutation. `meta.invalidates: [dashboardKeys.announcements(departmentId)]`
- On success: collapse the composer form.

`use-update-announcement.ts`
- Mutation. Same invalidation.

`use-delete-announcement.ts`
- Mutation. Same invalidation.

---

## UI Components

### `announcements-page.tsx`
Header: "Announcements" + "New Announcement" button top-right.
Pinned announcements at top (if any). Rest below.

### `announcement-composer.tsx`
Inline form (not modal). Expands when "New Announcement" clicked. Collapses on success or cancel.
Fields: Title, Message (textarea), Pin toggle. "Post Announcement" button. "Cancel" link.

### `announcement-card.tsx`
- Title + full message
- Posted timestamp
- "Pinned" badge (pin icon) if pinned
- View count: "Seen by N of M interns"
- Edit (pencil icon) — opens inline edit form replacing the card
- Delete (trash icon) — confirmation dialog

### `edit-announcement-form.tsx`
Inline edit replacing the card. Same fields as composer. "Save" / "Cancel" buttons.

### `delete-announcement-dialog.tsx`
"Delete this announcement? Interns who haven't read it yet will no longer see it." Delete / Cancel.

---

## Empty State

"No announcements yet. Post an update to keep your interns informed."
Includes illustration and "Post First Announcement" button that opens the composer.

---

## Notes

- Pinned announcements render with a distinct left border and pin icon — not a separate section. They sort to the top automatically.
- View count is updated when an intern opens the announcements page — their row in `announcement_views` is marked `readAt`.
- "New Announcement" button in the top bar re-uses the same composer; the button text changes to "Cancel" when composer is open.
