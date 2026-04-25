# TL Route #11 — `/dashboard/knowledge`

> Upload and manage knowledge base documents. Same upload flow as Setup Step 3, extended with version history and delete.

---

## Route File

`src/routes/(tl)/dashboard/knowledge/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })`

**loader:** Fetch all documents for the department. `staleTime: 60_000`.

**component:** `<KnowledgePage />`

---

## Feature Location

`src/features/dashboard/`

Reuses upload logic from `src/features/documents/` and `src/features/setup/` where possible.

---

## Server Functions

### `get-knowledge-documents.ts`
Returns all documents for `activeDepartmentId`:
- `id`, `fileName`, `uploadedAt`, `chunkCount`, `status` (`ready | processing | failed`), `currentVersion`, `processingStep`, `processingProgress`

### `delete-knowledge-document.ts`
Soft-deletes a document row. Cascades to `document_chunks`.
Input: `{ documentId: string }`

### `get-document-versions.ts`
Returns version history for a document:
`[{ version, uploadedAt, chunkCount, fileName }]`

---

## React Query Hooks

`src/features/dashboard/hooks/use-knowledge-documents.ts`
- `queryKey: dashboardKeys.knowledgeDocs(departmentId)`
- Polling: `refetchInterval` of 5000ms when any doc is `processing`, else 0.

`src/features/dashboard/hooks/use-delete-document.ts`
- Mutation. `meta.invalidates: [dashboardKeys.knowledgeDocs(departmentId)]`

---

## UI Components

### `knowledge-page.tsx`
Orchestrator. Header with "Upload Files" button. Document list below.

### `knowledge-document-list.tsx`
Full list of documents. Each row is `<KnowledgeDocumentRow />`.

### `knowledge-document-row.tsx`
Per-document row:
- File type icon (.md / .txt)
- File name (clickable → raw content preview overlay)
- Upload date
- Chunk count badge
- Status badge: Ready (green) / Processing (yellow + step name + progress bar) / Failed (red + Retry button)
- Version badge: "v2 — Updated today" with "View history" link
- Delete button (trash icon) — triggers confirmation dialog

Progress bar only visible when `status === 'processing'`. Fills as steps complete:
`Extracting text → Chunking → Generating embeddings → Indexing → Complete`

### `knowledge-upload-zone.tsx`
Reuse or adapt from setup `upload-knowledge-form.tsx`. Drag-and-drop zone for `.md` and `.txt`.
Max 20 files. Per-file upload → Inngest job trigger → poll via `use-knowledge-documents`.

### `document-version-history-sheet.tsx`
Side sheet listing version rows. Read-only — no revert. Each row: version number, upload date, chunk count.

### `delete-document-dialog.tsx`
Confirmation: "Remove this file from the knowledge base? This cannot be undone." Cancel / Remove.

---

## Empty State

"No documents uploaded yet." + Upload Files button.

---

## Notes

- Upload flow is identical to setup step 3 — reuse `useUploadKnowledgeFile` and Inngest polling logic.
- The "Update" flow is just re-uploading the same filename — server increments version.
- After uploading a new version: row shows "v2 — Updated today" with a notice: "Interns who already completed skills using this document have been notified."
