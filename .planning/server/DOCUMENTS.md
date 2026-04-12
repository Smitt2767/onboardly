# Document Upload — Server Plan

## Context

TL Setup Step 3 requires uploading .md/.txt files that become the AI knowledge base. Files are stored in Netlify Blobs, then processed asynchronously via an Inngest job that chunks text, generates embeddings, and stores them as pgvector rows. The UI polls for progress every 3 seconds.

---

## Files to Create / Modify

### New files

| File                                                       | Purpose                                               |
| ---------------------------------------------------------- | ----------------------------------------------------- |
| `src/features/documents/schema/upload-document.schema.ts`  | Zod schemas for all document server fn inputs         |
| `src/features/documents/dal/documents.dal.ts`              | DB access: create, list, get, update progress, delete |
| `src/features/documents/functions/upload-document.ts`      | Upload to blob + create DB row + send Inngest event   |
| `src/features/documents/functions/get-documents-status.ts` | Poll list of doc statuses for a department            |
| `src/features/documents/functions/delete-document.ts`      | Delete blob + DB row                                  |
| `src/features/documents/functions/get-document-content.ts` | Fetch raw file content from blob for preview          |
| `src/lib/inngest/functions/document-process.ts`            | Inngest `document/process` job (5 steps)              |

### Modified files

| File                                 | Change                                                                      |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `src/lib/inngest/functions/index.ts` | Add `documentProcess` to exported functions array                           |
| `src/lib/redis/rate-limit.server.ts` | Add rate limiters: `uploadDocument`, `deleteDocument`, `getDocumentsStatus` |

---

## DAL — `documents.dal.ts`

- `createDocument(data)` — insert row with `status: 'pending'`, return id
- `getDocumentsByDepartment(departmentId)` — select id, name, status, processStep, processProgress, chunkCount, createdAt
- `getDocumentById(id)` — full row
- `updateDocumentProgress(id, { status, processStep, processProgress, chunkCount?, processedAt? })` — used by Inngest steps
- `deleteDocumentWithChunks(id)` — returns fileUrl before deletion (cascade handles chunks)
- `countDocumentsByDepartment(departmentId)` — for 20-file limit check

---

## Blob key convention

Store under key: `documents/{departmentId}/{documentId}` in a Netlify Blobs store named `"documents"`.

---

## Zod schemas

```ts
export const uploadDocumentSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.enum(['text/markdown', 'text/plain']),
  fileBase64: z.string().min(1), // client sends base64-encoded file content
})

export const deleteDocumentSchema = z.object({
  documentId: z.string().uuid(),
})

export const getDocumentContentSchema = z.object({
  documentId: z.string().uuid(),
})
```

---

## Server Functions

### `uploadDocumentFn` (POST)

Middleware: `rateLimitMiddleware('uploadDocument')`, `requireRoleMiddleware('team_lead')`, `requireDepartmentMiddleware()`

Steps:

1. Decode base64 → Buffer; reject if empty
2. Compute SHA-256 hash — check for duplicate (`fileHash` + `departmentId`); if duplicate return existing doc
3. Check 20-file limit via `countDocumentsByDepartment`
4. Pre-generate `documentId` (nanoid/uuid)
5. Upload buffer to Netlify Blobs under key `documents/{departmentId}/{documentId}`
6. Insert document row (`status: 'pending'`, `fileUrl` = blob key, `fileHash`)
7. Send Inngest event `"document/process"` with `{ documentId, departmentId }`
8. Return `ok({ documentId, name })`

### `getDocumentsStatusFn` (GET)

Middleware: `rateLimitMiddleware('getDocumentsStatus')`, `requireRoleMiddleware('team_lead')`, `requireDepartmentMiddleware()`

Returns: `[{ id, name, status, processStep, processProgress, chunkCount }]`
No caching — it's a polling endpoint.

### `deleteDocumentFn` (POST)

Middleware: `rateLimitMiddleware('deleteDocument')`, `requireRoleMiddleware('team_lead')`, `requireDepartmentMiddleware()`

Steps:

1. Load document, verify it belongs to context department (ownership check)
2. Delete from Netlify Blobs
3. Delete DB row (cascade removes `document_chunks`)
4. Return `ok({ deleted: true })`

### `getDocumentContentFn` (GET)

Middleware: `requireRoleMiddleware('team_lead')`, `requireDepartmentMiddleware()`

Steps:

1. Load document, verify ownership
2. Fetch raw text from Netlify Blobs by key
3. Return `ok({ content: text, name })`

---

## Inngest Job — `document/process`

Event: `"document/process"` | Retries: 3

Each step calls `updateDocumentProgress` before returning.

```
step 1 — extract-text
  fetch blob content as UTF-8 text
  update: status='processing', processStep='Extracting text', processProgress=10

step 2 — chunk-text
  split on \n\n, \n# , \n## , \n###
  merge small splits to ≤512 tokens (chars/4 approx), 50-token overlap
  update: processStep='Chunking content', processProgress=40

step 3 — embed-chunks (batches of 50)
  load department → embeddingModel
  resolve provider via MODEL_PROVIDER_MAP
  fetch + decrypt API key from department_provider_keys
  call createAIProvider(provider, apiKey).embed(chunkText, embeddingModel) per chunk
  update: processStep='Generating embeddings', processProgress=75

step 4 — store-chunks
  bulk insert to document_chunks (documentId, departmentId, text, embedding, position, tokenCount)
  update: processStep='Indexing knowledge base', processProgress=90

step 5 — mark-ready
  update document: status='ready', chunkCount, processedAt=now(), processProgress=100
```

On unhandled error → set `status='failed'`.

---

## Rate limiters to add

```ts
uploadDocument: slidingWindow(5, '1m')
deleteDocument: slidingWindow(20, '1m')
getDocumentsStatus: slidingWindow(60, '1m') // polling endpoint
```

---

## Validation notes

- Only `text/markdown` and `text/plain` accepted — enforced in Zod schema
- Empty decoded buffer → return error, do not create DB row or send Inngest event
- 20-file limit → `AppError.badRequest('You have reached the file limit...')`
- Duplicate hash → return existing document id (idempotent)

---

## Verification

1. Upload .md file → DB row `status='pending'`, blob stored
2. Inngest dev UI (localhost:8288) shows `document/process` job progressing through 5 steps
3. Poll `getDocumentsStatusFn` → progress: 10 → 40 → 75 → 90 → 100
4. Final: `status='ready'`, `chunkCount > 0`, `document_chunks` rows with 768-dim embeddings
5. Delete → blob removed, DB row + chunks gone
6. Get content → raw markdown returned
