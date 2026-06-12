---
id: SQ-003
status: verified
created: 2026-06-10
modified: 2026-06-11
last_verified: 2026-06-11
---

# Admin Dashboard User List

## Story

As an admin,
I want to navigate to `/admin` and see an admin dashboard with a list of user accounts,
so that I can inspect who has access to So Quotable before admin management tools are added.

## Acceptance Criteria

- An authenticated admin can navigate directly to `/admin`.
- `/admin` renders an admin dashboard as the first screen, not a placeholder or marketing page.
- The dashboard lists user accounts from the application user database.
- Each listed account includes enough stable identity information to distinguish users, such as email address when available and user id when email is unavailable.
- The current signed-in admin account is included in the list when it exists in the user table.
- Non-admin authenticated users cannot see the resolved dashboard or user account list.
- Unauthenticated users who open `/admin` are redirected to the authentication UI.
- Admin access is controlled by server-trusted user data, not by client-only state or route hiding.
- The initial admin marker can be represented as a boolean flag on the user record unless implementation discovers a stronger local convention.
- Empty and loading states are handled without crashing.
- User account listing failures show a recoverable dashboard error state and do not expose partial sensitive details to unauthorized users.
- Adding, editing, disabling, or deleting user accounts is out of scope for this story.

## Implemented By

Primary:

- `app/(signed-in)/admin/page.tsx`
- `app/(signed-in)/admin/AdminDashboard.tsx`
- `app/(signed-in)/admin/error.tsx`
- `convex/schema.ts`
- `convex/users.ts`
- `proxy.ts`
- `docs/admin-operations.md`

Supporting:

- `app/(signed-in)/layout.tsx`
- `app/(signed-in)/_components/SignedInShell.tsx`
- `components/ConvexClientProvider.tsx`
- `components/ui/button.tsx`
- `convex/_generated/api.d.ts`
- `convex/testAdmin.ts`
- `tests/e2e/admin-dashboard.spec.ts`

## Verified By

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `tests/e2e/admin-dashboard.spec.ts` / `unauthenticated admin route redirects to sign-in` | Unauthenticated users who open `/admin` are redirected to `/signin`. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/admin-dashboard.spec.ts` / `authenticated non-admin cannot see the admin dashboard` | Authenticated non-admin users resolve to an access-denied state and cannot see the admin dashboard, user list, or their email in the list. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/admin-dashboard.spec.ts` / `authenticated admin sees the admin dashboard and user list` | A flagged admin can open `/admin`, see the admin dashboard, and see their account email in the first bounded user-list result. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/admin-dashboard.spec.ts` / `allowlisted user can activate configured admin access` | A signed-in user whose email appears in `ADMIN_EMAIL_ALLOWLIST` can activate admin access for their own account without a client-supplied user id or admin flag. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/admin-dashboard.spec.ts` / `current admin appears when the bounded user list is already full` | A flagged admin remains visible in the bounded user list even when older SQ-003 test users fill the normal list window. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/admin-dashboard.spec.ts` / `admin user-listing failure shows recoverable error state` | A forced test-only list failure renders the recoverable admin error state and does not expose user-list details. | Passing locally on 2026-06-11 |

## Verification Gaps

- None remaining.

## Notes

- Admin authorization uses an optional `isAdmin` boolean on the Convex Auth `users` document for the initial admin-only surface.
- Production and long-lived environment admin bootstrap uses `ADMIN_EMAIL_ALLOWLIST`: an allowlisted signed-in user can activate admin access for their own account from `/admin`; the mutation derives the current user server-side and does not accept user ids, emails, or admin flags from the client.
- The initial dashboard lists user id, creation time, email, name, and admin marker only.
- `convex/users.ts` keeps the admin user list bounded and explicitly includes the current admin; if the initial bounded result is full and omits the current admin, the last row is replaced by the current admin.
- The `/admin` loading state uses neutral access-checking copy until `viewerAdminStatus` resolves; the `Admin dashboard` heading only appears for confirmed admins.
- Local/dev SQ-003 browser verification passed on 2026-06-10 with `npm run test:e2e -- tests/e2e/admin-dashboard.spec.ts` and full `npm run test:e2e`.
- Strict closeout verification passed on 2026-06-11 with `npx convex env set ADMIN_EMAIL_ALLOWLIST "sq003-e2e+claim-admin@example.test"`, `npx convex dev --once`, `npm run lint`, `npm run build`, and `PLAYWRIGHT_BASE_URL=http://localhost:3000 PLAYWRIGHT_WEB_SERVER_COMMAND='npm run dev:frontend' npx playwright test tests/e2e/admin-dashboard.spec.ts --project=chromium`.
- Shared auth/admin regression verification passed on 2026-06-11 with `PLAYWRIGHT_BASE_URL=http://localhost:3000 PLAYWRIGHT_WEB_SERVER_COMMAND='npm run dev:frontend' npx playwright test tests/e2e/account-flow.spec.ts tests/e2e/admin-people.spec.ts --project=chromium`.
- Follow-up remediation was completed through `.agents/plans/so-quotable/SQ-003-admin-dashboard-user-list-remediation-plan.md`.
- If later stories add multiple admin capabilities, support roles, moderation, billing, or team administration, replace the boolean with a role or permission model rather than expanding ad hoc flags.
- The admin dashboard should be a protected operational surface, not merely a hidden navigation link.
- Planning signal: backend-developer for Convex user schema, server-side admin checks, and user listing query.
- Planning signal: frontend-developer for `/admin` dashboard layout and user list states.
- Planning signal: test-engineer for admin/non-admin route protection and provider-backed Playwright coverage.
