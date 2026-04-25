# TL Route #13 — `/dashboard/intake`

> Intake form editor — identical UI to Setup Step 5, fully editable post-setup.

---

## Route File

`src/routes/(tl)/dashboard/intake/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })`

**loader:** Fetch current intake form schema for the department.

**component:** `<IntakePage />`

---

## Feature Location

`src/features/dashboard/`

Reuses `src/features/setup/components/build-intake-form-form.tsx` and related hooks. Wrap or extend rather than duplicate.

---

## Server Functions

Reuse existing:
- `get-intake-form-schema.ts` — returns `{ fields: IntakeFormField[] }`
- `save-intake-form-schema.ts` — upserts the full schema

No new server functions needed.

---

## React Query Hooks

Reuse or mirror from setup:
- `use-intake-form-schema.ts` — `queryKey: dashboardKeys.intakeForm(departmentId)`
- `use-save-intake-form-schema.ts` — mutation with invalidation

---

## UI Components

### `intake-page.tsx`
Header: "Intern Intake Form" + "Add Field" button + "Preview Form" button top-right.

Renders `<BuildIntakeFormForm />` in edit mode (no "Continue" navigation).

### Post-setup notice banner
Yellow info banner at top of the page (always visible when interns already exist):
```
ℹ️ Interns who have already submitted this form are not affected.
   Changes apply to new interns joining after you save.
```

### `intake-form-preview-dialog.tsx`
Modal showing the form exactly as interns will see it. Live — updates as TL edits before saving.

### Scheduling field warning
If TL tries to save without a scheduling field:
```
⚠️ Missing required scheduling question
The AI needs to know how many hours per day each intern can dedicate.
Add a Radio or Select field and mark it as the "Hours per day" scheduling role.
```
Save button disabled until resolved.

---

## Empty State

"No intake form yet." illustration + message explaining interns cannot join without it + "Create Your Intake Form →" button.

---

## Notes

- Field type picker, field editors, drag reorder are all identical to setup step 5.
- Scheduling field missing warning appears inline — same behaviour as setup step 5.
- Delete field confirmation: "Remove this question? Interns who have already submitted are not affected." Cancel / Remove.
- "Preview Form" button opens `<IntakeFormPreviewDialog />` — same markup as the intern intake form render.
