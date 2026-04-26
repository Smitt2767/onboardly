# Intern Route #25 — Skill Detail: Ask AI Tutor Tab (Pending)

> The "Ask AI Tutor" tab inside the skill detail page (`/learn/skills/$id`). Inline chat scoped to the current skill — retrieves context from both skill-specific chunks and department documentation. Shares the same streaming API and message storage as the global tutor, but the scope is narrowed.

**Build after:** `INTERN_ROUTE_26_AI_TUTOR.md` — the global AI tutor must be built first. This tab reuses the same API route (`/api/tutor/send`), streaming hook (`use-tutor-chat.ts`), and `save-tutor-exchange.ts` server function.

---

## Location

`src/features/learn/components/skill-tabs/tutor-tab.tsx`

This file already exists as a placeholder. It will be replaced with the full implementation.

---

## Key Difference vs Global Tutor

| Aspect | Skill Tutor Tab | Global Tutor Page |
|--------|-----------------|-------------------|
| Context | Scoped to one skill | Entire department docs |
| RAG retrieval | skill_chunks (top 3) + doc_chunks (top 3) | doc_chunks only (top 5) |
| skillId | Always provided (from parent) | Optional (from URL param) |
| Layout | Single column (no right panel) | Two-column with context panel |
| Skill context card | Not needed (already shown in page header) | Shown in right panel if `skillId` set |
| Navigation | Stays in skill page | Full page |
| Rate limit | Shared 50/day pool with global tutor | Same |

---

## Component Props

```ts
interface TutorTabProps {
  skillId: string
  skillName: string
  departmentName: string  // for the greeting message
  internName: string      // for the greeting message
}
```

Props are already passed from `skill-detail-page.tsx` (check the existing `TutorTab` call).

---

## Chat Hook Reuse

Uses the same `useTutorChat` hook from `INTERN_ROUTE_26_AI_TUTOR.md`:
```ts
const { messages, isStreaming, sendMessage, messagesUsed, limit } = useTutorChat({ skillId })
```

The `skillId` is passed into the hook, which forwards it in every `/api/tutor/send` request.

On the server, when `skillId` is provided, the API route adds skill_chunks retrieval to the RAG pipeline in addition to document_chunks. The system prompt is also augmented: "The intern is working on: [skill name]. Prioritise answers relevant to this skill."

---

## Message History

The skill tutor tab loads **only messages for this specific skill** from `tutor_messages` WHERE `skillId = X`:
```ts
useTutorHistory({ skillId })  // skill-scoped history
```

This means the skill tutor shows a focused conversation history for that skill only. The global tutor shows all messages regardless of skill.

Add a new query key:
```ts
tutorHistoryBySkill: (skillId: string) => ['learn', 'tutorHistory', skillId] as const,
```

And a new overload / variant of `get-tutor-history.ts` that accepts an optional `skillId` filter.

---

## UI Layout

Single column within the tab container. No right panel — the skill's context (name, week, type) is already visible in the page header above the tabs.

```
┌────────────────────────────────────────────────────┐
│  AI Tutor — scoped to [Skill Name]                 │
│  Answered using your team's documentation only.    │
│─────────────────────────────────────────────────── │
│                                                    │
│  [message bubbles...]                              │
│                                                    │
│─────────────────────────────────────────────────── │
│  [Ask about [Skill Name]…]            [Send ↑]     │
│  38 messages left today                            │
└────────────────────────────────────────────────────┘
```

---

## Components (within `tutor-tab.tsx` or extracted)

### `skill-tutor-chat.tsx`
The inline chat. Reuses `<TutorMessage />` and `<TypingIndicator />` from the global tutor feature. No additional component needed if the global tutor components are well-extracted.

### Streaming + citation display
Identical to global tutor. Citations still show `📄 Source: [document name]` at the bottom of each model response.

---

## Empty State (First Message in Skill)

```
Hi [Intern Name]! Ask me anything about [Skill Name].

I'll answer using your team's documentation.

Suggested questions:
[What should I focus on for this skill?]
[Can you explain the key concepts in [Skill Name]?]
[What are common mistakes to avoid?]

────────────────────────────────────────────────────
[Ask about [Skill Name]…]                 [Send ↑]
```

Quick prompts are dynamically built from the skill name. They pre-fill the input on click.

---

## Rate Limit Display

Same amber/red usage indicator as global tutor:
- Muted text: "38 messages left today" (updates after each send)
- At 10 remaining: amber text
- At 0: input disabled, inline message "Daily limit reached (50/50). Come back tomorrow."

---

## Navigation Link

A small `[Open in full page →]` link in the tab header navigates to `/learn/tutor?skillId=xxx`. This lets interns switch to the full-page tutor for a wider view while keeping the same skill context.

---

## Post-Completion State

When the skill is already completed (`progress.status === 'completed'`), the tutor tab still works normally. The intern can still ask questions for review purposes. A subtle banner reads: "You've completed this skill — use the tutor to review or go deeper."

---

## Implementation Note

The `tutor-tab.tsx` placeholder currently renders a "Coming in Phase 4" empty state. Replace the entire file body with the new implementation. The props interface already matches (`skillId`, `skillName`).
