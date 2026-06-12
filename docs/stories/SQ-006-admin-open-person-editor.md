---
id: SQ-006
status: verified
created: 2026-06-11
modified: 2026-06-12
last_verified: 2026-06-12
---

# Admin Open Person Editor

## Story

As an admin,
I want to click a Person from the admin dashboard,
so that I can open a dedicated Person editor page for that Person.

## Acceptance Criteria

- An authenticated admin can open `/admin` and see People listed from the admin People data.
- Each listed Person on the admin dashboard has a clear, clickable affordance that opens that Person's editor page.
- Clicking a Person keeps the interaction inside the app and navigates to a stable admin Person editor URL for that Person.
- The Person editor page clearly identifies the selected Person by display name and stable id or slug.
- The editor page loads the current Person record from server-trusted data rather than trusting only route text or client state.
- If the Person exists and is editable, the editor page shows editable Person fields that are already supported by the admin People model, including display name.
- Saving supported Person edits from the editor page preserves the Person's identity and returns visible success or updated-field feedback.
- Validation errors, missing Person records, archived Person records, loading states, and mutation failures are handled without crashing or dropping the admin into an unrelated page.
- A direct visit to a valid Person editor URL works for an authenticated admin without first visiting `/admin`.
- Non-admin authenticated users cannot see or use Person editor controls.
- Unauthenticated users who open a Person editor URL are redirected to the authentication UI.
- Admin access is enforced by server-trusted user data for the Person editor query and mutations, not by client-only route hiding.
- The route shape should remain compatible with future Person image, quote attribution, and quote management sections.
- Bulk People management, user account management, quote editing, quote attribution reassignment, image upload policy changes, and public Person pages are out of scope for this story.

## Planned By

| Path | Role | Recheck Trigger |
|---|---|---|
| `TBD` | TBD | No planned implementation paths remain for the current SQ-006 editor baseline. Future editor image and quote sections are tracked by SQ-007 and SQ-008. |

## Implemented By

| Path | Role | Recheck Trigger |
|---|---|---|
| `app/(signed-in)/admin/people/[personId]/page.tsx` | Primary | Recheck when the admin Person editor route, dynamic route params, or direct editor navigation changes. |
| `app/(signed-in)/admin/people/[personId]/PersonEditor.tsx` | Primary | Recheck when Person editor loading, form state, save behavior, validation, not-found/access states, or save feedback changes. |
| `app/(signed-in)/admin/people/[personId]/error.tsx` | Supporting | Recheck when malformed Person editor URLs, route-level editor failures, or generic unavailable states change. |
| `app/(signed-in)/admin/PeopleAdmin.tsx` | Primary | Recheck when admin People rows, clickable Person affordances, row actions, or dashboard-to-editor navigation changes. |
| `convex/people.ts` | Primary | Recheck when admin Person detail queries, editable Person mutation contracts, missing/archived handling, or server-side admin checks change. |
| `convex/testAdmin.ts` | Supporting | Recheck when SQ-006 e2e setup, cleanup, admin marking, or Person detail assertions change. |
| `tests/e2e/admin-people.spec.ts` | Primary | Recheck when browser coverage for dashboard-to-editor navigation, direct editor access, save validation, or admin access control changes. |

## Planned Verification

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Manual | Local app with Convex and Next.js running; sign in as a seeded or flagged admin, open `/admin`, click a Person, edit the display name, and return to the dashboard. | The live admin workflow navigates to the editor, persists the edit, and keeps the Person identity stable across the dashboard and editor. | Optional manual smoke |

## Verified By

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `tests/e2e/admin-people.spec.ts` / `authenticated admin can open a person editor from the admin dashboard` | A flagged admin can create a Person on `/admin`, click the editor affordance, land on the stable editor URL, and see the selected Person name, slug, and id. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `authenticated admin can edit a person from the person editor page` | The editor page can save a display-name edit, preserve the Person id, show save feedback and updated slug/name, and keep the dashboard list consistent after navigating back. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `person editor validation is recoverable` | Empty and duplicate display-name edits show recoverable inline feedback without leaving the editor page, then a valid edit succeeds. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `direct person editor access works for admins` | A flagged admin can open a valid editor URL directly and see the selected Person editor state without first visiting `/admin`. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `person editor unavailable states do not expose person details` | Archived and deleted SQ-006 test People show a generic unavailable state without exposing the Person name or slug. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `malformed person editor URL is recoverable for admins` | A signed-in admin who opens an invalid Person editor URL sees a generic unavailable state and can return to `/admin` without a route crash. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `non-admin cannot open a person editor` | Authenticated non-admin users see an access-denied state and do not see the selected Person name, slug, id, or editor controls. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `unauthenticated person editor route redirects to sign-in` | Unauthenticated users who open a Person editor URL are redirected to `/signin`. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / full SQ-004, SQ-005, and SQ-006 admin People suite | SQ-006 did not regress People add, remove, validation, image upload, image replacement, non-admin denial, unauthenticated admin protections, or editor-based display-name changes. | Passing |

## Verification Gaps

- No required SQ-006 verification gaps remain for the current editor baseline.

## Notes

- This story introduces a dedicated editor page as the durable place for future Person-focused admin work.
- Dashboard display-name changes now route through this editor; the main admin People list no longer exposes a separate inline Rename action.
- Closed as verified on 2026-06-12 after explicit user confirmation; required editor verification has passed and no required verification gaps remain.
- The initial editor reuses the existing Person identity and `renameForAdmin` behavior rather than changing the data model.
- The editor route uses the Convex `people` document id as the stable route identifier.
- If the editor URL later needs a slug for readability, the id should remain the stable lookup key or the plan should add redirect handling for renamed People.
- Person image controls from SQ-005 remain on the existing People list during this implementation slice; moving or duplicating those controls into the editor is left to SQ-007.
- The SQ-006 security review found no editor route/data-leak blocker. It did flag the existing public `convex/testAdmin.ts` helper pattern as a deployment hardening risk if `TEST_ADMIN_HELPERS_ENABLED=true` is ever enabled outside a test/dev deployment.
- Planning signal: Next.js for App Router dynamic route conventions and async route params.
- Planning signal: Convex for admin Person detail query, mutation validators, generated API types, and server-trusted authorization.
- Planning signal: frontend_developer for dashboard row affordances, editor page layout, form states, and navigation.
- Planning signal: test_engineer for provider-backed Playwright coverage of navigation, direct route access, validation, and access control.
- Planning signal: security_expert for admin-only route/data access and avoiding client-only authorization.
