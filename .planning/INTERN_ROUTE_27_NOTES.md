# Intern Route #27 — `/learn/notes`

> All personal notes grouped by skill — a searchable, read-only overview that links to each skill's notes editor.

---

## Route File

`src/routes/(intern)/learn/notes/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['intern'] } })`

**loader:** Fetch all personal notes for this intern. `staleTime: 30_000`.

**component:** `<NotesPage />`

---

## Feature Location

`src/features/learn/`

---

## Key Behaviour

Notes are created and edited **inside each skill detail page** (the "My Notes" tab). This page is a read-only aggregation view. Clicking any note card navigates the intern back to `/learn/skills/$id` with the "My Notes" tab active — the actual editing always happens in context of the skill.

The "My Notes" tab in skill detail already has `use-personal-note.ts` and `use-save-personal-note.ts` hooks that handle per-skill note CRUD. This page only needs a new `get-all-notes.ts` that fetches all notes in one query.

---

## Server Functions

### `get-all-notes.ts`

`src/features/learn/functions/get-all-notes.ts`

Returns all personal notes for this intern with their associated skill info:

```ts
Array<{
  noteId: string
  content: string          // full markdown content
  isShared: boolean
  skillId: string | null
  skillName: string | null
  weekNumber: number | null
  updatedAt: string
}>
```

Sorted: `updatedAt DESC` (most recently edited first).

Only returns notes where `content` is non-empty (trims whitespace before check).

Middleware: `rateLimitMiddleware('getAllNotes')`, `requireRoleMiddleware('intern')`, `requireDepartmentMiddleware()`

Implementation: `LEFT JOIN` `personal_notes` with `skills` on `skillId`. Filter `WHERE internId = X AND LENGTH(TRIM(content)) > 0`.

---

## React Query Keys

`src/features/learn/utils/query-keys.ts` — add:
```ts
allNotes: () => ['learn', 'allNotes'] as const,
```

---

## React Query Hooks

`src/features/learn/hooks/use-all-notes.ts`
- `queryKey: learnQueryKeys.allNotes()`
- `staleTime: 30_000`
- Refetch on window focus (notes may have been edited in another tab)

---

## Rate Limit Configuration

`src/lib/redis/rate-limit.ts` — add:
```ts
getAllNotes: new Ratelimit({ slidingWindow(30, '1m'), prefix: 'rl:getAllNotes' }),
```

---

## UI Components

### `notes-page.tsx`

`src/features/learn/components/notes-page.tsx`

Header: "My Notes" with total count badge.

Search bar at top (client-side filter — no server round-trip).

Notes list grouped by skill. Each note card links to the skill detail page.

### `notes-search-bar.tsx`

Plain text input. Filters the notes list in real time (client-side, no debounce needed for the list sizes involved). Clears on Escape. Placeholder: "Search your notes…"

Filter logic: case-insensitive match against `content` OR `skillName`.

### `note-card.tsx`

```
┌──────────────────────────────────────────────────────┐
│  Git Workflow & Branch Strategy   Week 1             │
│                                                      │
│  "Branches follow feat/fix/chore/ prefix. Always     │
│   create from main, never from another feature       │
│   branch. Rahul checks this in every PR review..."   │
│                                                      │
│  Edited 2 hours ago                   [Shared 👁]   │
└──────────────────────────────────────────────────────┘
```

- Skill name as card title with week badge
- First 3 lines of content as preview (truncated with ellipsis)
- Last edited timestamp (relative: "2 hours ago" / "yesterday" / "Apr 9")
- "Shared" badge (eye icon) if `isShared = true` — subtle, not prominent
- Entire card is a link to `/learn/skills/$id?tab=notes`
- No edit/delete on this page — those actions live in the skill detail

### Notes Grouped View (Optional Grouping Toggle)

Default: flat list sorted by `updatedAt DESC` (most recently edited first).

No grouping by skill in the default view — recent notes float to the top regardless of skill. This matches how people actually use notes (they want the note they just wrote, not to browse by week).

---

## Empty States

**No notes at all:**
```
No notes yet.

Take notes inside any skill — they'll all appear here.

[Go to Learning Path →]
```

**Search returns no results:**
```
No notes match "[search term]".
```

---

## Shared Notes Note

When `isShared = true`, the note is visible to the TL on the intern's profile Notes tab (clearly labelled "Shared by intern"). The shared state is toggled inside the skill detail My Notes tab — not on this page. The badge here is informational only.
