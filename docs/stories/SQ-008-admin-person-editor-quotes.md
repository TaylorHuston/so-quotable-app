---
id: SQ-008
status: planned
created: 2026-06-11
modified: 2026-06-11
last_verified:
---

# Admin Person Editor Quotes

## Story

As an admin,
I want to add quotes attributed to a Person from that Person's editor page,
so that each Person can have sourced quotes ready for later quote image generation.

## Acceptance Criteria

- An authenticated admin can open a Person editor page for an existing editable Person.
- The Person editor page includes a quote management section that clearly identifies the selected Person.
- An admin can enter quote text for the selected Person.
- An admin must enter at least one source URL before a quote can be created.
- Source URLs are validated as URLs before the quote is saved.
- Creating a quote stores the quote with the selected Person's stable Person id.
- Creating a quote creates or links at least one source record for the provided URL.
- Creating a quote creates a quote-source relationship between the quote and the source.
- The saved quote remains attributed to the same Person across later Person renames.
- A successful save updates the editor page so the new quote is visible for the selected Person without returning to `/admin`.
- Empty quote text, missing source URL, invalid source URL, duplicate-submit attempts, backend validation failures, and mutation failures are handled with visible recoverable feedback.
- A direct visit to a valid Person editor URL lets an authenticated admin add a sourced quote without first visiting `/admin`.
- Non-admin authenticated users cannot add or view Person quote management controls.
- Unauthenticated users who open a Person editor quote workflow are redirected to the authentication UI.
- Admin access is enforced by server-trusted user data for quote creation, source creation/linking, and quote listing, not by client-only route hiding.
- Quote editing, quote deletion, source editing, multiple source URLs per quote, source verification review, public quote pages, and final quote-image generation are out of scope for this story.

## Planned By

| Path | Role | Recheck Trigger |
|---|---|---|
| `app/(signed-in)/admin/people/[personId]/PersonEditor.tsx` | Planned primary | Recheck when Person editor quote section, quote form state, source URL inputs, validation, or saved quote list changes. |
| `app/(signed-in)/admin/people/[personId]/page.tsx` | Planned supporting | Recheck when editor route params, direct access, or editor page composition changes. |
| `convex/quotes.ts` | Planned primary | Recheck when admin quote creation, quote listing, source URL validation, or quote-source linking changes. |
| `convex/schema.ts` | Planned supporting | Recheck when quote, source, or quote-source schema/indexes change. |
| `convex/people.ts` | Planned supporting | Recheck when Person editor detail data or quote count/summary integration changes. |
| `convex/testAdmin.ts` | Planned supporting | Recheck when SQ-008 e2e setup, cleanup, quote/source assertions, or admin marking changes. |
| `convex/_generated/api.d.ts` | Planned supporting | Recheck after Convex quote/source functions or schema changes are generated. |
| `tests/e2e/admin-people.spec.ts` | Planned verification support | Recheck when browser coverage for editor quote creation, source URL validation, direct access, and auth boundaries changes. |

## Implemented By

| Path | Role | Recheck Trigger |
|---|---|---|
| `TBD` | TBD | No Person editor quote creation behavior is implemented yet. Existing schema tables are available, but no admin quote/source functions or editor UI currently own this user path. |

## Planned Verification

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `tests/e2e/admin-people.spec.ts` - `authenticated admin can add a sourced quote from the person editor page` | A flagged admin can open a Person editor, enter quote text and a source URL, save, and see the quote appear for that Person. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `person editor quote requires a source URL` | Missing source URL blocks quote creation with recoverable feedback and no orphan quote record. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `person editor quote validates source URL` | Invalid source URL blocks quote creation with recoverable feedback and no orphan quote/source relationship. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `person editor quote attribution survives person rename` | A quote created for a Person remains associated with the same Person id after the Person is renamed. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `direct person editor access can add a sourced quote` | A flagged admin can open a valid editor URL directly and create a sourced quote without first visiting `/admin`. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `non-admin cannot manage person editor quotes` | Authenticated non-admin users cannot see or use quote management controls for a Person. | Planned |
| Automated | `tests/e2e/admin-people.spec.ts` - `unauthenticated person editor quote workflow redirects to sign-in` | Unauthenticated users who open the Person editor quote workflow are redirected to `/signin`. | Planned |
| Manual | Local app with Convex and Next.js running; sign in as a seeded or flagged admin, open a Person editor, create a quote with a URL source, and verify it appears for that Person. | The live editor workflow creates the quote, source, and relationship against real local services. | Planned |

## Verified By

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| `TBD` | `TBD` | No passing SQ-008 verification exists yet. | Not run |

## Verification Gaps

- The dedicated Person editor page is planned in SQ-006 and is not implemented yet.
- Quote/source schema tables exist, but no admin quote creation, source linking, or quote listing functions are implemented yet.
- Person editor quote creation UI is not implemented or verified.
- Source URL validation, quote-source relationship creation, non-admin protection, unauthenticated redirect, and direct editor access are not implemented or verified for this path.

## Notes

- SQ-008 depends on the SQ-006 Person editor route. If SQ-006 is not implemented first, implementation should coordinate with that editor baseline and reconcile both stories.
- The initial source requirement is intentionally narrow: one source URL is required for every new quote.
- The initial quote should be stored with `status: "unverified"` unless implementation discovers a stronger existing convention.
- The initial quote-source relationship should use a conservative verification status such as `inconclusive` unless implementation discovers a stronger existing convention.
- Source URL deduplication may reuse an existing `sources` row with the same URL, but this story requires the saved quote to have at least one source relationship either way.
- Planning signal: Convex for quote/source mutations, validators, indexes, relationship creation, and server-trusted admin authorization.
- Planning signal: Next.js for integration with the planned Person editor route.
- Planning signal: frontend_developer for quote form, source URL validation feedback, saved quote list, and editor state updates.
- Planning signal: test_engineer for provider-backed Playwright coverage of sourced quote creation and auth boundaries.
- Planning signal: security_expert for admin-only quote/source mutation access and URL validation boundaries.
