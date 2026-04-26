# Onboardly — Routes Implementation Order

> Build order follows user journey: Auth → TL Setup → TL Dashboard → Intern Flow.
> Complete each group before moving to the next — later groups depend on earlier ones.

---

## Status Legend

- `[ ]` Not started
- `[~]` In progress
- `[x]` Done

---

## Group 1 — Auth (TL + Shared)

| #   | Status | Route     | File                      | Notes                      |
| --- | ------ | --------- | ------------------------- | -------------------------- |
| 1   | `[x]`  | `/signup` | `(auth)/signup/index.tsx` | TL sign up                 |
| 2   | `[x]`  | `/login`  | `(auth)/login/index.tsx`  | TL + Intern shared sign in |

---

## Group 2 — TL Setup Flow (First-Time Only)

New TL lands here immediately after signup. All 6 steps must be completable before the TL reaches the dashboard. Each step saves data and unlocks the next.

| #   | Status | Route               | File                              | Notes                                                            |
| --- | ------ | ------------------- | --------------------------------- | ---------------------------------------------------------------- |
| 3   | `[x]`  | `/setup`            | `(tl)/setup/route.tsx`            | Shell with 6-step progress bar, step guard logic                 |
| 4   | `[x]`  | `/setup/department` | `(tl)/setup/department/index.tsx` | Step 1 — name, type, description                                 |
| 5   | `[x]`  | `/setup/ai`         | `(tl)/setup/ai/index.tsx`         | Step 2 — model selection + API key verify                        |
| 6   | `[x]`  | `/setup/knowledge`  | `(tl)/setup/knowledge/index.tsx`  | Step 3 — drag-and-drop upload + Inngest polling                  |
| 7   | `[x]`  | `/setup/skills`     | `(tl)/setup/skills/index.tsx`     | Step 4 — category + skill tree builder, drag reorder             |
| 8   | `[x]`  | `/setup/intake`     | `(tl)/setup/intake/index.tsx`     | Step 5 — dynamic field builder (radio, checkbox, textarea, etc.) |
| 9   | `[x]`  | `/setup/invite`     | `(tl)/setup/invite/index.tsx`     | Step 6 — generate + copy invite link                             |

---

## Group 3 — TL Dashboard

TL lands here on every login after setup. Built top-down: dashboard first, then detail pages.

| #   | Status | Route                      | File                                     | Notes                                                                                  |
| --- | ------ | -------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------- |
| 10  | `[x]`  | `/dashboard`               | `(tl)/dashboard/index.tsx`               | Intern grid, stuck alerts, activity feed, AI usage card                                |
| 11  | `[x]`  | `/dashboard/knowledge`     | `(tl)/dashboard/knowledge/index.tsx`     | Upload + manage docs, version history                                                  |
| 12  | `[x]`  | `/dashboard/skills`        | `(tl)/dashboard/skills/index.tsx`        | Skill tree editor (same UI as setup step 4)                                            |
| 13  | `[x]`  | `/dashboard/intake`        | `(tl)/dashboard/intake/index.tsx`        | Intake form editor (same UI as setup step 5)                                           |
| 14  | `[x]`  | `/dashboard/interns`       | `(tl)/dashboard/interns/index.tsx`       | Cohort overview list                                                                   |
| 15  | `[x]`  | `/dashboard/interns/$id`   | `(tl)/dashboard/interns/$id/index.tsx`   | Intern profile — 5 tabs: Progress, Quiz Results, Submissions, AI Tutor Activity, Notes |
| 16  | `[x]`  | `/dashboard/reviews`       | `(tl)/dashboard/reviews/index.tsx`       | Reviews inbox — All / Pending / Approved / Changes Requested                           |
| 17  | `[x]`  | `/dashboard/announcements` | `(tl)/dashboard/announcements/index.tsx` | Post + pin + manage announcements                                                      |
| 18  | `[x]`  | `/dashboard/settings`      | `(tl)/dashboard/settings/index.tsx`      | 4 tabs: Department, AI Configuration, Cohort & Invites, Danger Zone                    |

---

## Group 4 — Intern Invite + Auth

Interns only reach the platform via an invite link. These routes must exist before any intern can join.

| #   | Status | Route          | File                           | Notes                                                                                |
| --- | ------ | -------------- | ------------------------------ | ------------------------------------------------------------------------------------ |
| 19  | `[x]`  | `/join/$token` | `(auth)/join/$token/index.tsx` | Invite landing — dept name, TL name, CTA. Handles expired/invalid/at-capacity states |

---

## Group 5 — Intern Onboarding Flow (First-Time Only)

Intern lands here immediately after signup. Cannot access the dashboard until curriculum is generated.

| #   | Status | Route                 | File                                    | Notes                                                                           |
| --- | ------ | --------------------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| 21  | `[x]`  | `/onboarding`         | `(intern)/onboarding/index.tsx`         | Dynamic intake form rendered from TL's schema. Blocks dashboard until submitted |
| 22  | `[x]`  | `/onboarding/pending` | `(intern)/onboarding/pending/index.tsx` | Curriculum generation waiting screen with step-by-step polling progress         |

---

## Group 6 — Intern Dashboard + Learning

Core intern experience. Build in order — dashboard first, then skill detail, then AI tutor.

| #   | Status | Route                     | File                                        | Notes                                                                          |
| --- | ------ | ------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------ |
| 23  | `[~]`  | `/learn`                  | `(intern)/learn/index.tsx`                  | Intern dashboard — daily check-in overlay, today's focus card, weekly progress → `INTERN_ROUTE_23_DASHBOARD.md` |
| 24  | `[x]`  | `/learn/path`             | `(intern)/learn/path/index.tsx`             | Full personalized learning path — weekly breakdown + daily plan                |
| 25  | `[x]`  | `/learn/skills/$id`       | `(intern)/learn/skills/$id/index.tsx`       | Skill detail — 5 tabs: Learn, Quiz/Submit/Self-mark, My Notes, Ask AI Tutor · **Ask AI Tutor tab pending** → `INTERN_ROUTE_25_SKILL_TUTOR_TAB.md` |
| 26  | `[ ]`  | `/learn/tutor`            | `(intern)/learn/tutor/index.tsx`            | Full-page AI tutor with right-panel context (current skill, source docs) → `INTERN_ROUTE_26_AI_TUTOR.md` |
| 27  | `[ ]`  | `/learn/notes`            | `(intern)/learn/notes/index.tsx`            | All personal notes grouped by skill → `INTERN_ROUTE_27_NOTES.md`              |
| 28  | `[ ]`  | `/learn/announcements`    | `(intern)/learn/announcements/index.tsx`    | TL announcements with pinned-first ordering → `INTERN_ROUTE_28_ANNOUNCEMENTS.md` |
| 29  | `[ ]`  | `/learn/week-complete/$n` | `(intern)/learn/week-complete/$n/index.tsx` | Week completion celebration — AI summary, confetti, next week preview → `INTERN_ROUTE_29_WEEK_COMPLETE.md` |
| 30  | `[ ]`  | `/learn/settings`         | `(intern)/learn/settings/index.tsx`         | Intern account settings — display name, change password → `INTERN_ROUTE_30_SETTINGS.md` |

---

## Group 7 — API Routes (already scaffolded)

| #   | Status | Route          | File             | Notes                   |
| --- | ------ | -------------- | ---------------- | ----------------------- |
| 31  | `[x]`  | `/api/auth/$`  | `api/auth/$.ts`  | better-auth handler     |
| 32  | `[x]`  | `/api/inngest` | `api/inngest.ts` | Inngest webhook handler |

---

## Total: 32 routes — 4 done, 28 remaining

### Quick Reference — Critical Path

```
Signup → /setup (6 steps) → /dashboard → share invite link
  ↓
/join/$token → intern signup → /onboarding → /onboarding/pending
  ↓
/learn (dashboard) → /learn/skills/$id → submit → TL reviews at /dashboard/reviews
```
