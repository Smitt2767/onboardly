# Intern Route #26 — `/learn/tutor`

> Full-page global AI tutor — the heart of the intern experience. Answers anything using the department's uploaded documentation. Streaming responses via SSE. Scoped to the department; never invents information.

---

## Route File

`src/routes/(intern)/learn/tutor/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['intern'] } })`

**loader:** Fetch tutor history (last 20 messages) + rate limit status. `staleTime: 0` — always fresh.

**search params:** `{ skillId?: string }` — optional. When navigated from a skill page, the context panel pre-loads that skill. When absent, tutor opens in global mode.

**component:** `<GlobalTutorPage />`

---

## Feature Location

`src/features/learn/`

---

## Architecture Overview

The AI tutor is a **streaming chat** system. The critical design constraint is that responses arrive word-by-word from the AI provider and must be rendered incrementally — no waiting for the full response before displaying.

### Streaming Strategy

The tutor uses a **dedicated API route** (`/api/tutor/send`) that returns a `ReadableStream` with Server-Sent Events format. This cannot be a `createServerFn` because those return JSON payloads — streaming requires a raw `Response` with a `ReadableStream` body.

```
Client                              Server
──────                              ──────
useTutorChat hook
  │
  ├─ fetch('/api/tutor/send', ...)
  │   body: { message, skillId?, history }
  │
  │                              1. Validate session + rate limit
  │                              2. RAG retrieval (document_chunks)
  │                              3. Build prompt with context
  │                              4. Stream from AI provider (Gemini/Claude)
  │◄──── SSE: token token token ─────────
  │
  ├─ onToken: append to in-progress message
  ├─ onDone: finalize message, save to DB
  └─ onError: show error state
```

### Message Storage

Both user message and AI response are stored in `tutor_messages` after the stream completes:
- User message: saved before streaming starts (optimistic — confirms the message was sent)
- AI response: saved after `[DONE]` SSE event, in a single `createServerFn` call from the client

---

## API Route — `/api/tutor/send`

`src/routes/api/tutor/send.ts`

This is a TanStack Start API handler (not a `createServerFn`). Returns `text/event-stream`.

**Method:** POST

**Request body:**
```ts
{
  message: string          // intern's current message (max 2000 chars)
  skillId?: string         // optional — if scoped to a skill
  history: Array<{         // last 6 messages for context window
    role: 'user' | 'model'
    content: string
  }>
}
```

**Processing steps:**
1. Extract session from request cookies via `getAuthSession(request)`
2. Validate intern role
3. Check rate limit: Redis key `tutor:rate:{internId}:{localDate}` — max 50/day
   - If exceeded: return `{ error: 'rate_limited', messagesUsed: 50, limit: 50 }` as SSE error event
4. Fetch department's `generationModel` + resolve API key (AI Key Resolution pattern)
5. RAG retrieval:
   - Embed the intern's message using the department's `embeddingModel`
   - HNSW cosine similarity search on `document_chunks` WHERE `departmentId = X`
   - If `skillId` provided: also search `skill_chunks` WHERE `skillId = X` (top 3)
   - Re-rank: drop below 0.80 cosine similarity
   - Keep top 3 document chunks + top 2 skill chunks = 5 context chunks max
6. Build system prompt with intern context + retrieved chunks
7. Stream from provider:
   - **Gemini:** `model.generateContentStream(...)` — iterate `streamResult.stream`
   - **Anthropic:** `client.messages.stream(...)` — iterate via `.on('text', cb)`
8. For each token: write SSE event `data: {"token":"..."}` to stream
9. On completion: write `data: {"done":true,"chunksUsed":["doc1","doc2"]}` then close
10. Increment Redis rate limit counter

**SSE event format:**
```
data: {"token":"Hello"}

data: {"token":" —"}

data: {"token":" from"}

data: {"done":true,"chunksUsed":["react-standards.md","git-workflow.md"]}
```

**Error events:**
```
data: {"error":"rate_limited","messagesUsed":50,"limit":50}

data: {"error":"ai_unavailable"}
```

**System prompt directives:**
- "You are the AI tutor for [Department Name]. Answer strictly from the provided documentation context."
- "If the answer is not in the provided documentation, respond exactly: 'I don't have that in the provided documentation — ask [TL Name] directly.'"
- "Never invent company-specific processes, tools, or conventions."
- "Be concise, practical, and encouraging."
- "End every response with: '📄 Source: [document name]'"
- If `skillId` provided: "The intern is currently working on: [skill name]. Focus answers in relation to this skill when relevant."

---

## Server Functions

### `get-tutor-history.ts`

`src/features/learn/functions/get-tutor-history.ts`

Returns the last 20 messages for this intern (global context — not skill-scoped):
```ts
Array<{
  id: string
  role: 'user' | 'model'
  content: string
  skillId: string | null
  skillName: string | null
  chunksUsed: string[] | null
  createdAt: string
}>
```

Sorted: `createdAt ASC` (oldest first, for chat display order). Limit 20 most recent, then reverse to show chronologically.

Middleware: `rateLimitMiddleware('getTutorHistory')`, `requireRoleMiddleware('intern')`, `requireDepartmentMiddleware()`

### `save-tutor-exchange.ts`

`src/features/learn/functions/save-tutor-exchange.ts`

Called from client after stream completes. Saves both messages in a single DB transaction:
```ts
Input: {
  userMessage: string
  aiResponse: string
  skillId?: string
  chunksUsed: string[]
  tokensUsed?: number
}
```
Inserts two rows into `tutor_messages`: one with `role = 'user'`, one with `role = 'model'`.

### `get-tutor-rate-limit-status.ts`

`src/features/learn/functions/get-tutor-rate-limit-status.ts`

Returns current usage for today:
```ts
{
  messagesUsed: number
  limit: 50
  remaining: number
  resetsAt: string  // midnight in intern's timezone
}
```

Uses Redis key `tutor:rate:{internId}:{localDate}`.

---

## React Query Keys

`src/features/learn/utils/query-keys.ts` — add:
```ts
tutorHistory: () => ['learn', 'tutorHistory'] as const,
tutorRateLimit: () => ['learn', 'tutorRateLimit'] as const,
```

---

## React Query Hooks

`src/features/learn/hooks/use-tutor-history.ts`
- `queryKey: learnQueryKeys.tutorHistory()`
- `staleTime: 0` — always refetch on mount

`src/features/learn/hooks/use-tutor-rate-limit.ts`
- `queryKey: learnQueryKeys.tutorRateLimit()`
- `staleTime: 60_000`

---

## Custom Chat Hook — `use-tutor-chat.ts`

`src/features/learn/hooks/use-tutor-chat.ts`

This is the core hook powering the chat UI. Not a React Query mutation — it manages streaming state directly.

```ts
interface TutorMessage {
  id: string              // local UUID (before DB save)
  role: 'user' | 'model'
  content: string
  isStreaming?: boolean   // true while tokens arriving
  chunksUsed?: string[]   // source citations
  skillName?: string | null
  createdAt: string
}

interface UseTutorChatReturn {
  messages: TutorMessage[]
  isStreaming: boolean
  messagesUsed: number     // today's count
  limit: number            // 50
  sendMessage: (text: string) => Promise<void>
  clearMessages: () => void
}
```

**`sendMessage` flow:**
1. Append user message to local state immediately (optimistic)
2. Append empty `model` message with `isStreaming: true`
3. POST to `/api/tutor/send` with `{ message, skillId, history: last6 }`
4. Read response body as a `ReadableStream`
5. Decode stream with `TextDecoder`, split on `\n\n`, parse each `data: {...}` line
6. On each `token`: append to the in-progress model message
7. On `done`: set `isStreaming: false`, store `chunksUsed`, call `saveTutorExchangeFn`
8. On `error: rate_limited`: set rate limit state, show error banner
9. On `error: ai_unavailable`: show unavailable state

**History window:** sends last 6 messages (3 user + 3 model turns) to `/api/tutor/send` for conversation context.

---

## Rate Limit Configuration

`src/lib/redis/rate-limit.ts` — add:
```ts
getTutorHistory: new Ratelimit({ slidingWindow(60, '1m'), prefix: 'rl:getTutorHistory' }),
getTutorRateLimit: new Ratelimit({ slidingWindow(60, '1m'), prefix: 'rl:getTutorRateLimit' }),
saveTutorExchange: new Ratelimit({ slidingWindow(100, '1m'), prefix: 'rl:saveTutorExchange' }),
```

The **per-intern daily message limit** (50/day) is enforced in the API route handler using its own Redis key — separate from the endpoint rate limiters above.

---

## UI Components

### `global-tutor-page.tsx`

`src/features/learn/components/global-tutor-page.tsx`

Two-column layout on desktop. Single column on mobile (right panel collapses into a top info bar).

```
┌──────────────────────────────────────────────────────────────┐
│  AI Tutor                                       [≡ Context]  │
├─────────────────────────────────┬────────────────────────────┤
│                                 │  Context Panel             │
│         Chat Column             │  ────────────────────────  │
│         (60% width)             │  Current Skill (if set)    │
│                                 │  Source Documents          │
│  [message bubbles...]           │  Quick Prompts             │
│                                 │  ────────────────────────  │
│                                 │  Messages today: 12 / 50   │
├─────────────────────────────────┴────────────────────────────┤
│  [Ask anything about your team's docs…]          [Send ↑]    │
│   X / 50 messages used today                                  │
└──────────────────────────────────────────────────────────────┘
```

### `tutor-chat-column.tsx`

- Scrollable message list (auto-scrolls to bottom on new messages)
- `<TutorMessage />` component per message
- Typing indicator (three animated dots) while `isStreaming = true`
- "You're all caught up" empty state when no messages

### `tutor-message.tsx`

Renders a single message bubble:
- **User message:** right-aligned, filled background
- **Model message:** left-aligned, card style with:
  - Streaming state: renders tokens as they arrive, no layout shift
  - `isStreaming` = pulsing cursor at end of text
  - After stream: citation line `📄 Source: git-workflow.md`
  - "I don't have that..." responses styled amber/warning

### `tutor-context-panel.tsx`

Right panel (collapsible on mobile):
- **Current Skill** (if `skillId` search param or sent a message from a skill):
  - Skill name, week badge
  - "Tutor is focused on this skill's context"
- **Source Documents**:
  - List of all department documents (from intern's context, fetched from skill detail / intern profile)
  - Label: "Tutor has access to: git-workflow.md, react-standards.md..."
- **Quick Prompts** (contextual, static strings based on current skill):
  - If no skill context: generic prompts ("What tools does this team use?", "Explain the PR process")
  - If skill context: prompts specific to the skill name
- **Usage meter:** `Messages today: 12 / 50` progress bar. Turns amber at 40+, red at 50.

### `tutor-input-bar.tsx`

- Textarea (auto-expands, max 5 lines)
- Send button — disabled while streaming or when input is empty
- Keyboard: `Enter` submits, `Shift+Enter` adds newline
- Character limit: 2000 chars
- Shows remaining messages: "38 left today" in muted text
- Rate limited state: input disabled, banner "You've reached today's message limit (50/50). Come back tomorrow." with midnight reset countdown

### `tutor-unavailable-state.tsx`

Shown when `ai_unavailable` error received:
```
🔧 AI Tutor temporarily unavailable

Your Team Lead has been notified. Check back in a few minutes.
```

---

## Empty State (First Visit)

When `messages` is empty and no streaming:
```
Hi [Intern Name]! I'm your AI tutor for [Department Name].

I have access to your team's documentation and I'm here to
help you understand anything about how this team works.

Suggested questions:
[What is the branch naming format?]
[How do PRs work on this team?]
[What's the code review process?]

────────────────────────────────────────
[Ask anything about your team's docs…]     [Send ↑]

Answered using your team's documentation only.
```

Quick prompt chips are `<button>` elements that pre-fill the input on click.

---

## Navigation Context

When intern navigates from a skill page to the global tutor:
- The skill page's "Ask AI Tutor" link in the sidebar navigates to `/learn/tutor`
- The skill's "Ask AI Tutor" CTA button navigates to `/learn/tutor?skillId=xxx`
- The context panel loads the skill info automatically via the `skillId` search param

When no `skillId` in params: context panel shows global mode (no current skill card, generic prompts).

---

## Mobile Layout

- Right context panel hidden by default
- "Context" button in header reveals a bottom sheet with context panel content
- Chat takes full width
- Input bar fixed to bottom of viewport

---

## Empty States

- **No history + not streaming:** Greeting + quick prompts
- **Rate limited:** Input disabled, amber banner with daily limit message
- **AI unavailable:** Full-panel unavailable message with TL notification note
- **Network error:** "Connection lost. Check your connection and try again." with retry

---

## Scroll Behaviour

- Chat column auto-scrolls to bottom when:
  - A new user message is added
  - New tokens arrive (while streaming)
- Does NOT auto-scroll if user has scrolled up manually (reading history)
- "Scroll to bottom" floating button appears when user is not at bottom and messages arrive
