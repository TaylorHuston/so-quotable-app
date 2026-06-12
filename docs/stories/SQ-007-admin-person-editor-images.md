---
id: SQ-007
status: in_progress
created: 2026-06-11
modified: 2026-06-12
last_verified:
---

# Admin Person Editor Images

## Story

As an admin,
I want to upload and delete images for a Person from that Person's editor page,
so that I can manage the Person's source imagery without returning to the dashboard list.

## Acceptance Criteria

- An authenticated admin can open a Person editor page for an existing editable Person.
- The Person editor page includes an image management section that clearly identifies the selected Person.
- The image section shows the Person's existing image state before the admin uploads or deletes anything.
- An admin can choose and upload an image from the Person editor page.
- Upload from the editor page follows the existing Person image policy for accepted MIME types, upload size, source dimensions, normalization, metadata, and Person identity preservation.
- Uploaded image metadata remains associated with the selected Person across later Person renames.
- A successful upload updates the editor page image state without requiring the admin to return to `/admin`.
- Upload progress, validation errors, upload failures, and metadata-save failures are visible and recoverable without losing the current editor context.
- An admin can delete an existing Person image from the editor page.
- Deleting an image requires explicit confirmation before the image is removed from the editor-visible image set.
- After deletion, the deleted image no longer appears as available for that Person in the editor page.
- Deleting an image does not delete or archive the Person record.
- Deleting a primary image updates the Person's visible image state so the editor no longer claims that deleted image is primary.
- Missing image records, already-deleted images, storage cleanup failures, and mutation failures produce clear recoverable feedback.
- Non-admin authenticated users cannot upload, delete, or view Person image management controls.
- Unauthenticated users who open a Person editor image workflow are redirected to the authentication UI.
- Admin access is enforced by server-trusted user data for image listing, upload metadata linking, and deletion, not by client-only route hiding.
- Public image galleries, quote-image generation, quote text overlay editing, image licensing workflows, bulk image import, and changing the upload policy are out of scope for this story.

## Planned By

| Path | Role | Recheck Trigger |
|---|---|---|
| `app/(signed-in)/admin/people/[personId]/PersonEditor.tsx` | Planned primary | Recheck when Person editor image section, upload controls, delete controls, confirmation, or image states change. |
| `app/(signed-in)/admin/people/[personId]/page.tsx` | Planned supporting | Recheck when the editor route, route params, or direct access behavior changes. |
| `app/(signed-in)/admin/PeopleAdmin.tsx` | Planned supporting | Recheck if inline SQ-005 image controls are moved, removed, or need to stay consistent with editor image state. |
| `convex/personImages.ts` | Planned primary | Recheck when admin image listing, upload metadata linking, deletion, primary image handling, or storage cleanup changes. |
| `convex/people.ts` | Planned supporting | Recheck when Person editor detail data, primary image summaries, or image state returned with Person records changes. |
| `convex/schema.ts` | Planned supporting | Recheck if Person image deletion requires new status fields, indexes, or metadata fields. |
| `convex/testAdmin.ts` | Planned supporting | Recheck when SQ-007 e2e setup, cleanup, image creation, image deletion, or assertions change. |
| `convex/_generated/api.d.ts` | Planned supporting | Recheck after Convex image functions or schema changes are generated. |
| `tests/e2e/admin-people.spec.ts` | Planned verification support | Recheck when browser coverage for editor image upload, delete, validation, and access control changes. |

## Implemented By

| Path | Role | Recheck Trigger |
|---|---|---|
| `app/(signed-in)/admin/people/[personId]/PersonEditor.tsx` | Editor image UI | Recheck when Person editor image section, upload controls, delete controls, confirmation, or image states change. |
| `app/(signed-in)/admin/personImageUpload.ts` | Shared browser upload policy | Recheck when client-side image validation, source dimension checks, or normalization behavior changes. |
| `app/(signed-in)/admin/PeopleAdmin.tsx` | Existing inline image UI consumer | Recheck when shared upload helper behavior changes or inline SQ-005 image controls need to stay consistent with editor image state. |
| `convex/personImages.ts` | Backend image contract | Recheck when admin image listing, upload metadata linking, deletion, primary image handling, storage cleanup, or server-trusted admin authorization changes. |
| `convex/testAdmin.ts` | E2E helper support | Recheck when SQ-007 account cleanup, admin flagging, test Person cleanup, or image summary assertions change. |

## Planned Verification

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 authenticated admin can upload a person image from the editor page` | A flagged admin can open a Person editor, upload a valid image, see success feedback, and see the editor image state update for the selected Person. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 authenticated admin can delete a person image from the editor page` | A flagged admin can explicitly confirm image deletion and the image no longer appears for that Person while the Person record remains. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 person editor image validation is recoverable` | Unsupported file types and undersized images show recoverable feedback without leaving the editor, then a valid image can still be uploaded. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 person editor image deletion preserves person identity` | Uploading and deleting images does not change or archive the Person id, display name, or slug. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 non-admin cannot manage person editor images` | Authenticated non-admin users cannot see or use image upload/delete controls on the Person editor. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 unauthenticated person editor image workflow redirects to sign-in` | Unauthenticated users who open the Person editor image workflow are redirected to `/signin`. | Passed 2026-06-12 |
| Manual | Local app with Convex and Next.js running; sign in as a seeded or flagged admin, open a Person editor, upload a valid image, delete it, and verify the image state changes. | The live editor workflow handles upload and delete against real local services. | Planned |

## Verified By

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `npx convex dev --once` | Convex accepts the SQ-007 image list/delete functions and test helper exports. | Passed 2026-06-12 |
| Automated | `npm run lint` | The SQ-007 backend and helper changes satisfy the project ESLint rules. | Passed 2026-06-12 |
| Automated | `npm run build` | Next.js compiles the editor image upload UI, shared upload helper, and route tree. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 authenticated admin can upload a person image from the editor page` | A flagged admin can open a Person editor, upload a valid image, see success feedback, keep the editor URL, and see the image state update for the selected Person. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 authenticated admin can delete a person image from the editor page` | A flagged admin can explicitly confirm image deletion, remove the image from editor-visible state, and preserve the Person record. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 person editor image validation is recoverable` | Unsupported file types and undersized images show recoverable feedback without leaving the editor, then a valid image can still be uploaded. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 person editor image deletion preserves person identity` | Uploading, renaming the Person, and deleting the image preserves Person id, display name, slug, and published status. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 non-admin cannot manage person editor images` | Authenticated non-admin users cannot see the Person images region or image upload/delete controls. | Passed 2026-06-12 |
| Automated | `tests/e2e/admin-people.spec.ts` - `SQ-007 unauthenticated person editor image workflow redirects to sign-in` | Unauthenticated users who open a Person editor image workflow are redirected to `/signin` without seeing image controls. | Passed 2026-06-12 |
| Automated | `npm run test:e2e -- tests/e2e/admin-people.spec.ts` | Rechecks shared SQ-004 People management, SQ-005 dashboard image upload/replace, SQ-006 editor route, and SQ-007 editor image workflows in one provider-backed run. | Passed 2026-06-12 |
| Automated | `npm run test:e2e -- tests/e2e/admin-dashboard.spec.ts` | Rechecks SQ-003 admin dashboard access, allowlist activation, and recoverable admin listing failures. | Passed 2026-06-12 |
| Automated | `node /Users/taylor/src/my-life/my-vault/.agents/skills/story-plan/scripts/story-index.mjs . --check` | Generated story indexes are current after SQ-007 traceability updates. | Passed 2026-06-12 |

## Verification Gaps

- The dedicated Person editor page exists through verified SQ-006 behavior.
- Person image upload exists in the inline `/admin` People list flow from SQ-005 and in the Person editor page through a shared browser upload policy helper.
- Person image listing, upload, and deletion are wired into the Person editor UI.
- Oversize upload and already-deleted image mutation failure are not covered by dedicated browser assertions; unsupported type, undersized image, successful upload, deletion, identity preservation, non-admin denial, and unauthenticated redirect are covered.

## Notes

- SQ-007 should reuse SQ-005's upload policy unless the user explicitly asks to change image validation or normalization rules.
- SQ-007 depends on the verified SQ-006 Person editor route.
- Deletion hard-deletes the Person image metadata and deletes the associated Convex storage object when present; the Person record is not deleted or archived.
- If the app keeps historical non-primary image records, the editor should make the admin-visible deletion result clear without corrupting audit metadata.
- Planning signal: Convex for image listing, delete mutation, storage cleanup, primary image state, validators, and server-trusted admin authorization.
- Planning signal: Next.js for integration with the planned Person editor route.
- Planning signal: frontend_developer for editor image controls, preview/state presentation, progress, confirmation, and recoverable errors.
- Planning signal: test_engineer for provider-backed Playwright image upload/delete fixtures and assertions.
- Planning signal: security_expert for file validation, admin-only image access, deletion authorization, and storage URL exposure.
- promotion_pending: implemented - code, story traceability, focused SQ-007 browser coverage, shared admin People regression, admin dashboard regression, lint, build, Convex readiness, story index check, and diff check have passed; lifecycle promotion needs explicit user confirmation.
