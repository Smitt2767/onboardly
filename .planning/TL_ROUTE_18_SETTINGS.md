# TL Route #18 — `/dashboard/settings`

> 4-tab settings page: Department · AI Configuration · Cohort & Invites · Danger Zone.

---

## Route File

`src/routes/(tl)/dashboard/settings/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['team_lead'] } })`

**loader:** Fetch all settings data in one call (department info, AI config, provider keys status, cohort + invite link). `staleTime: 5 * 60 * 1000`.

**search params:** `{ tab?: 'department' | 'ai' | 'cohort' | 'danger' }` — defaults to `'department'`.

**component:** `<SettingsPage />`

---

## Feature Location

`src/features/dashboard/`

Reuses functions from `src/features/setup/functions/` where possible.

---

## Server Functions

### `get-settings-data.ts`
Aggregated call returning:
```ts
{
  department: { name, type, description }
  ai: { generationModel, embeddingModel }
  providerKeys: Array<{ provider, keyStatus, keyLastVerifiedAt, maskedKey }>
  cohort: { id, name, startDate, internCount }
  inviteLink: { token, url, maxUses, expiresAt, usedCount }
}
```

### `save-department-settings.ts`
Input: `{ name?: string; type?: string; description?: string }`
Partial update to `departments` row.

### `save-ai-model-settings.ts`
Input: `{ generationModel: string; embeddingModel: string }`
Updates models. No key re-verification needed.

### `update-provider-key.ts`
Reuse `save-provider-key.ts` and `test-provider-key.ts` from setup feature.

### `save-invite-settings.ts`
Input: `{ maxUses?: number; expiresAt?: string }`
Updates the active invite token row.

### `regenerate-invite-link.ts`
Creates a new token, invalidates the old one.

### `archive-cohort.ts`
Input: `{ newCohortName: string }`
Marks current cohort archived, creates a new one, moves current interns to archived status.

### `delete-department.ts`
Input: `{ confirmName: string }` — must match dept name exactly.
Hard-deletes department + all related data (cascades). Signs TL out after.

---

## React Query Hooks

- `use-settings-data.ts` — aggregate read
- `use-save-department-settings.ts` — mutation
- `use-save-ai-model-settings.ts` — mutation
- `use-update-provider-key.ts` — mutation (wraps test + save flow)
- `use-save-invite-settings.ts` — mutation
- `use-regenerate-invite-link.ts` — mutation
- `use-archive-cohort.ts` — mutation
- `use-delete-department.ts` — mutation

---

## UI Components

### `settings-page.tsx`
Tab bar at top. Active tab driven by URL search param. Tab content below.

### Tab 1 — `settings-department-tab.tsx`
Fields: Department name (text), Department type (select), Description (textarea).
"Save Changes" button. Unsaved dot on tab label when dirty.
States: Default / Saving (spinner) / Saved ✓ (green, fades).

### Tab 2 — `settings-ai-tab.tsx`
Two independent sections:

**AI Models section:**
- Generation model dropdown (grouped by provider, same options as setup step 2)
- Embedding model dropdown
- "Required providers:" auto-updates as selections change
- Embedding model change warning: yellow advisory about re-indexing not happening automatically
- "Save Model Settings" button

**Provider Keys section:**
One `<ProviderKeyCard />` per provider. States:
- Active (green dot): "Connected and working · Last verified: X ago · Current key: AIza...****" + [Update Key]
- Quota exceeded (yellow dot): error message + [Update Key]
- Invalid (red dot): error message + [Update Key]
- Not configured (grey dot): key input field + [Verify & Save]

"Update Key" opens inline input replacing the masked row. Same verify-then-save flow as setup.

Yellow notice when new provider required: "Your model selections now require an Anthropic Claude key."

### Tab 3 — `settings-cohort-tab.tsx`
**Current cohort card:** Cohort name, start date, intern count.
"Archive Current Cohort & Start New One" button → `<ArchiveCohortDialog />`.

**Invite link section:**
- Masked link + Reveal (10s) + Copy buttons
- Max uses field (number, blank = unlimited)
- Expiry dropdown: 3d / 7d / 14d / 30d / Never
- Regenerate button (warning tooltip: "This invalidates the current link immediately")
- "Save Invite Settings" button

Copy button: "Copied ✓" for 2 seconds on click.

### `archive-cohort-dialog.tsx`
Confirmation modal:
- Lists what will happen (preserve data, create fresh cohort, move interns to archived)
- Warning: "Current interns will lose access."
- New cohort name input (required)
- "Archive & Start New Cohort" button (only active when name filled)

### Tab 4 — `settings-danger-tab.tsx`
Red-bordered section. "Delete Department" with description of consequences.
"Delete" button → `<DeleteDepartmentDialog />`.

### `delete-department-dialog.tsx`
Input: type department name exactly to confirm.
"Permanently Delete Department" button only active when typed name matches. Red styling.
On success: sign out + redirect to `/`.

---

## Notes

- Tab state in URL: `?tab=ai` lets TL bookmark or share the AI tab directly.
- Provider key cards are independent — updating one does not affect others.
- "Required providers" line in AI tab recalculates client-side from the two selected model values — no server call needed.
- Unsaved indicator (dot on tab label) only applies to Tab 1 (Department) — other tabs save immediately or have their own save buttons per section.
