# Intern Route #30 — `/learn/settings`

> Intern account settings — display name, email (read-only), change password.

---

## Route File

`src/routes/(intern)/learn/settings/index.tsx`

**beforeLoad:** `protectRoute({ data: { allowedRoles: ['intern'] } })`

**loader:** Fetch current user data (name, email). `staleTime: Infinity`.

**component:** `<InternSettingsPage />`

---

## Feature Location

`src/features/learn/`

---

## Server Functions

### `update-intern-profile.ts`

`src/features/learn/functions/update-intern-profile.ts`

Input: `{ name: string }` (min 1 char, max 100 chars)

Updates `users.name` for the current intern. Returns updated user data.

Middleware: `rateLimitMiddleware('updateInternProfile')`, `requireRoleMiddleware('intern')`

### `change-intern-password.ts`

`src/features/learn/functions/change-intern-password.ts`

Input: `{ currentPassword: string; newPassword: string }`

1. Verify `currentPassword` against stored hash using better-auth's `verifyPassword` utility
2. If mismatch: throw `AppError` with message "Current password is incorrect"
3. Hash new password with better-auth's `hashPassword`
4. Update `accounts.password` (better-auth's credential account row) for this user
5. Return `{ success: true }`

Validation: `newPassword` min 8 chars. Server-side only — never trust client validation alone.

Middleware: `rateLimitMiddleware('changeInternPassword')`, `requireRoleMiddleware('intern')`

---

## React Query Keys

Uses the existing `auth` user query (from better-auth's useSession or equivalent) — no new query key needed for displaying current user data. The loader pre-populates it.

---

## React Query Hooks

`src/features/learn/hooks/use-update-intern-profile.ts`
- Mutation. On success: invalidate session/user query to refresh displayed name in sidebar.

`src/features/learn/hooks/use-change-intern-password.ts`
- Mutation. On success: clear the password form fields.

---

## Rate Limit Configuration

`src/lib/redis/rate-limit.ts` — add:
```ts
updateInternProfile: new Ratelimit({ slidingWindow(10, '1m'), prefix: 'rl:updateInternProfile' }),
changeInternPassword: new Ratelimit({ slidingWindow(5, '1m'), prefix: 'rl:changeInternPassword' }),
```

---

## UI Components

### `intern-settings-page.tsx`

`src/features/learn/components/intern-settings-page.tsx`

Single page, two sections stacked vertically (no tabs needed — content is minimal).

### Section 1 — Profile

```
Display Name
[Priya Sharma                    ]

Email
[priya@example.com               ]  (read-only, muted)

[Save Changes]
```

- Display name: editable text input, required
- Email: read-only (`disabled` attribute), shown for reference
- "Save Changes" button: disabled if name hasn't changed from the loaded value
- Loading: "Saving…" spinner
- Success: "Saved ✓" briefly in green (2 seconds), button returns to default

### Section 2 — Change Password

```
Current Password
[••••••••••••                    ]  [👁]

New Password
[••••••••••••                    ]  [👁]

Confirm New Password
[••••••••••••                    ]  [👁]

[Update Password]
```

- All three fields required
- Eye icon toggles visibility per field
- "Update Password" disabled until all three fields have content
- Client-side validation: new password = confirm password (inline error if mismatch)
- Loading: "Updating…" spinner
- Success: form clears, brief green "Password updated ✓" message
- Error — current password wrong: red inline error under "Current Password": "Current password is incorrect"
- Error — passwords don't match: red inline error under "Confirm New Password": "Passwords do not match"

---

## Empty States

None needed — this page always has content (the user always has a name and email).

---

## Accessibility From Sidebar

Settings is accessible from the intern avatar/name dropdown in the top bar of `learn-layout.tsx`. Not a primary sidebar nav item — it's in the user menu (alongside "Sign Out").
