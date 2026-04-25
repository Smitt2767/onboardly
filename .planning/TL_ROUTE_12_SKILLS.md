# TL Route #12 — `/dashboard/skills`

> Skill tree editor — identical UI to Setup Step 4, fully editable post-setup.

---

## Route File

`src/routes/(tl)/dashboard/skills/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })`

**loader:** Fetch full skill tree (categories + skills) for the department.

**component:** `<SkillsPage />`

---

## Feature Location

`src/features/dashboard/`

Reuses components from `src/features/setup/components/build-skill-tree-form.tsx` where possible. Wrap or extend rather than duplicate.

---

## Server Functions

Reuse existing functions from `src/features/setup/functions/`:
- `get-skill-tree.ts` — returns categories with nested skills
- `save-skill-tree.ts` — upsert categories and skills

No new server functions needed unless post-setup editing requires separate routes.

---

## React Query Hooks

`src/features/dashboard/hooks/use-skill-tree.ts`
- Wraps existing setup hooks or duplicates with dashboard query keys.
- `queryKey: dashboardKeys.skillTree(departmentId)`

`src/features/dashboard/hooks/use-save-skill-tree.ts`
- Mutation. `meta.invalidates: [dashboardKeys.skillTree(departmentId)]`

---

## UI Components

### `skills-page.tsx`
Header: "Skill Tree" title + "Add Category" button top-right.

Renders `<BuildSkillTreeForm />` (from setup feature) in edit mode.

**Key difference from setup:** No "Continue" button. Changes auto-save or have an explicit "Save" button. Page does not navigate anywhere on save.

### `quiz-regeneration-notice-dialog.tsx`
When TL edits a quiz-type skill:
"Updating this skill will not affect quizzes already generated for interns. New interns will receive updated quizzes." Confirm / Cancel before saving.

### Pending review badges
Quiz/Code/Written/Demo skills with pending submissions show orange count badge on the skill card. Badge value comes from `pendingReviewCounts` returned by the loader.

---

## Additional Loader Data

Alongside the skill tree, fetch `pendingReviewCounts: { skillId: string; count: number }[]` so the skill cards can render pending badges without a separate query.

---

## Empty State

Same as setup step 4: centered illustration + "No skills added yet." + "Add Your First Category" button.

---

## Notes

- Drag-reorder within categories and category reorder both work the same as setup.
- No AI is involved in this route — pure CRUD.
- If TL removes a skill that has intern progress records, show a warning: "Interns who have already completed this skill will retain their progress. Removing it hides it from the skill tree for new interns." Confirm / Cancel.
