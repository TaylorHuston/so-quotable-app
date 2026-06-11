---
id: SQ-006
status: planned
created: 2026-06-11
modified: 2026-06-11
last_verified:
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
| `app/(signed-in)/admin/people/[personId]/page.tsx` | Planned primary | Recheck when the admin Person editor route, dynamic route params, or direct editor navigation changes. |
| `app/(signed-in)/admin/people/[personId]/PersonEditor.tsx` | Planned primary | Recheck when Person editor loading, form state, save behavior, validation, or not-found/access states change. |
| `app/(signed-in)/admin/PeopleAdmin.tsx` | Planned primary | Recheck when admin People rows, clickable Person affordances, row actions, or dashboard-to-editor navigation changes. |
| `convex/people.ts` | Planned primary | Recheck when admin Person detail queries, editable Person mutation contracts, missing/archived handling, or server-side admin checks change. |
| `convex/testAdmin.ts` | Planned supporting | Recheck when e2e setup, cleanup, admin marking, or Person detail assertions change. |
| `convex/_generated/api.d.ts` | Planned supporting | Recheck after Convex functions or schema used by the Person editor are generated. |
| `tests/e2e/admin-people.spec.ts` | Planned verification support | Recheck when browser coverage for dashboard-to-editor navigation, direct editor access, save validation, or admin access control changes. |

## Implemented By

| Path | Role | Recheck Trigger |
|---|---|---|
| `TBD` | TBD | No dedicated Person editor route or dashboard-to-editor behavior is implemented yet. |

## Planned Verification

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `tests/e2e/admin-people.spec.ts` - `authenticated admin can open a person editor from the admin dashboard` | A flagged admin can create or find a Person on `/admin`, click the Person affordance, land on the stable editor URL, and see the selected Person identity. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `authenticated admin can edit a person from the person editor page` | The editor page can save supported Person edits, preserve the Person id, show updated fields, and keep the dashboard list consistent after navigating back. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `person editor validation is recoverable` | Empty or duplicate display-name edits show recoverable feedback without leaving the editor page or corrupting the Person record. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `direct person editor access works for admins` | A flagged admin can open a valid editor URL directly and see the same Person editor state without first visiting `/admin`. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `non-admin cannot open a person editor` | Authenticated non-admin users cannot see Person editor controls or selected Person data. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `unauthenticated person editor route redirects to sign-in` | Unauthenticated users who open a Person editor URL are redirected to `/signin`. | Planned |
| Manual | Local app with Convex and Next.js running; sign in as a seeded or flagged admin, open `/admin`, click a Person, edit the display name, and return to the dashboard. | The live admin workflow navigates to the editor, persists the edit, and keeps the Person identity stable across the dashboard and editor. | Planned |

## Verified By

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| `TBD` | `TBD` | No passing SQ-006 verification exists yet. | Not run |

## Verification Gaps

- The current admin People surface supports inline People management on `/admin`, but there is no dedicated Person editor route yet.
- Dashboard-to-editor click navigation is not implemented or verified.
- Direct admin access to a Person editor URL is not implemented or verified.
- Person editor save, validation, missing-record, archived-record, non-admin, and unauthenticated states are not implemented or verified.

## Notes

- This story introduces a dedicated editor page as the durable place for future Person-focused admin work.
- The initial editor should reuse the existing Person identity and rename behavior rather than changing the data model without evidence.
- The editor route should use the Convex `people` document id as the stable route identifier unless implementation discovers a stronger local convention.
- If the editor URL later needs a slug for readability, the id should remain the stable lookup key or the plan should add redirect handling for renamed People.
- Person image controls from SQ-005 may remain on the existing People list during the first implementation slice; moving or duplicating those controls into the editor should be explicit and should not broaden this story unless needed for a coherent editor page.
- Planning signal: Next.js for App Router dynamic route conventions and async route params.
- Planning signal: Convex for admin Person detail query, mutation validators, generated API types, and server-trusted authorization.
- Planning signal: frontend_developer for dashboard row affordances, editor page layout, form states, and navigation.
- Planning signal: test_engineer for provider-backed Playwright coverage of navigation, direct route access, validation, and access control.
- Planning signal: security_expert for admin-only route/data access and avoiding client-only authorization.
