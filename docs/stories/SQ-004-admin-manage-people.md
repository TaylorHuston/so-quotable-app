---
id: SQ-004
status: verified
created: 2026-06-11
modified: 2026-06-12
last_verified: 2026-06-12
---

# Admin Manage People

## Story

As an admin,
I want to add and remove People through the admin portal,
so that the public set of people who can have quotes attributed to them stays accurate.

## Acceptance Criteria

- An authenticated admin can open the People management surface from the admin portal.
- The People management surface lists existing People with enough stable information to distinguish them, including display name and a stable id or slug.
- An admin can add a new Person with a display name.
- Adding a Person creates a usable public Person record for later quote attribution.
- The system prevents duplicate or ambiguous People names when the resulting public identity would collide with an existing Person.
- The admin People list exposes an Edit action for Person-specific edits, including display-name changes handled by the dedicated Person editor.
- The admin People list does not expose a separate inline Rename action.
- An admin can remove an existing Person from the public People list.
- Removing a Person no longer shows that Person as an available public Person in the admin People list.
- Remove actions require an explicit confirmation before the Person is removed.
- Empty, loading, validation-error, and mutation-failure states are handled without crashing or losing the admin's current context.
- Non-admin authenticated users cannot see or mutate People management controls.
- Unauthenticated users who open the admin People management route are redirected to the authentication UI.
- Admin access is enforced by server-trusted user data for all People mutations, not by client-only state or hidden buttons.
- Person images, quote creation, quote editing, quote attribution reassignment, and source verification are out of scope for this story.

## Implemented By

Primary:

- `app/(signed-in)/admin/AdminDashboard.tsx`
- `app/(signed-in)/admin/PeopleAdmin.tsx`
- `convex/people.ts`
- `convex/schema.ts`
- `convex/users.ts`

Supporting:

- `app/(signed-in)/_components/SignedInShell.tsx`
- `app/(signed-in)/admin/error.tsx`
- `app/(signed-in)/admin/page.tsx`
- `components/ui/button.tsx`
- `components/ui/input.tsx`
- `convex/_generated/api.d.ts`
- `convex/testAdmin.ts`
- `tests/e2e/admin-people.spec.ts`

## Verified By

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `tests/e2e/admin-people.spec.ts` / `authenticated admin can add people` | A flagged admin can open `/admin`, add a Person, and see the Person display name and generated slug in the admin People list. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/admin-people.spec.ts` / `authenticated admin can add and remove people` | A flagged admin can create a Person, see it in the admin People list with an Edit action and no inline Rename action, confirm removal, no longer see it as public, and restore the archived Person identity by re-adding the same name. | Passing locally on 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` / `admin people validation is recoverable` | Empty names and duplicate names show recoverable feedback without losing the current People list or navigating away from `/admin`. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/admin-people.spec.ts` / `non-admin cannot manage people` | Authenticated non-admin users see access denied and cannot see People management controls. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/admin-people.spec.ts` / `unauthenticated admin people route redirects to sign-in` | Unauthenticated users who open the admin People management route are redirected to `/signin`. | Passing locally on 2026-06-11 |
| Manual | Local app with Convex and Next.js running; sign in as a seeded or flagged admin and manage People from `/admin`. | The admin portal workflow works against live local services and the People list reflects add and remove changes while display-name edits route through Edit. | Not required for local/dev proof once the automated SQ-004 browser tests pass |

## Verification Gaps

- None remaining.

## Notes

- The existing `people` table already models People separately from quotes, person images, and quote images.
- The People management surface lives inside the existing `/admin` dashboard.
- Phase 1 backend contract uses `status: "published"` for admin-created People and `status: "archived"` to remove People from the public active list while preserving record identity.
- People slugs are generated from normalized display names; slug collisions are rejected to prevent duplicate or ambiguous public identities.
- Display-name edits are owned by the dedicated Person editor introduced in SQ-006; the dashboard keeps only add, Edit navigation, image controls, and remove actions.
- If quote attribution exists by implementation time, removal must not silently orphan or corrupt existing quote records.
- Local/dev verification passed on 2026-06-11 with `npm run test:e2e -- tests/e2e/admin-people.spec.ts`, `npm run test:e2e -- tests/e2e/admin-dashboard.spec.ts`, `npm run test:e2e -- tests/e2e/account-flow.spec.ts`, `npm run lint`, `npm run build`, and `npx convex dev --once`.
- SQ-004 remained covered during SQ-003 strict closeout on 2026-06-11 with `PLAYWRIGHT_BASE_URL=http://localhost:3000 PLAYWRIGHT_WEB_SERVER_COMMAND='npm run dev:frontend' npx playwright test tests/e2e/account-flow.spec.ts tests/e2e/admin-people.spec.ts --project=chromium`.
- Merge review on 2026-06-11 fixed the public test-admin helper blocker by requiring `TEST_ADMIN_HELPERS_ENABLED=true` in the Convex deployment environment; the current dev deployment has that flag set for e2e and manual verification.
- Implementation plan: `.agents/plans/so-quotable/SQ-004-admin-manage-people-plan.md`.
- Planning signal: backend-developer for Convex People queries, mutations, slug/name collision handling, and server-side admin checks.
- Planning signal: frontend-developer for admin People management layout, forms, confirmation controls, and inline states.
- Planning signal: test-engineer for admin/non-admin route protection, People mutation coverage, and provider-backed Playwright coverage.
