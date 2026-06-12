---
id: SQ-005
status: verified
created: 2026-06-11
modified: 2026-06-11
last_verified: 2026-06-11
---

# Admin Person Images

## Story

As an admin,
I want to upload images for a Person in the admin panel,
so that each Person has source imagery suitable for future quote text overlays.

## Acceptance Criteria

- An authenticated admin can open a Person image management surface from the admin People management area.
- The image management surface clearly identifies which Person the admin is editing.
- An admin can choose an image file for a Person and upload it.
- The upload accepts `image/jpeg`, `image/png`, and `image/webp` files.
- The upload rejects unsupported file types before storing the file.
- The upload rejects files larger than the configured upload limit.
- The upload rejects source images that are too small for quote-card use.
- A valid source image must be large enough for quote-card source use, with later rendering allowed to crop or upscale as needed for a `1080x1080` output.
- The initial minimum source-image rule is `1000px` on the shortest side as a lower acceptance bar, with `1600px` or larger preferred for cleaner `1080x1080` output.
- Uploaded images are normalized into storage-backed image records that can later support quote text overlays.
- The stored image metadata includes enough information to audit and reuse the image, including original file name, MIME type, pixel dimensions, storage id or ids, and the associated Person id.
- The Person image relationship preserves the Person's identity across later renames.
- The admin People list or Person detail surface shows whether a Person has an uploaded image.
- Replacing a Person's image is explicit and does not silently detach the Person from existing metadata.
- Image upload progress, validation errors, mutation failures, and empty image states are handled without crashing or losing the admin's current People context.
- Non-admin authenticated users cannot upload, replace, or view Person image management controls.
- Unauthenticated users who open the admin image management route are redirected to the authentication UI.
- Admin access is enforced by server-trusted user data for all image upload and image metadata mutations, not by client-only state or hidden controls.
- Quote text overlay editing, final quote-image generation, public quote pages, bulk image import, image attribution/licensing workflows, and multiple-image galleries are out of scope for this story.

## Implemented By

| Path | Role | Recheck Trigger |
|---|---|---|
| `app/(signed-in)/admin/PeopleAdmin.tsx` | Primary | Recheck when admin People rows, Person detail controls, image status indicators, or image upload entry points change. |
| `app/(signed-in)/admin/AdminDashboard.tsx` | Supporting | Recheck when admin portal navigation or the People management surface changes. |
| `convex/people.ts` | Primary | Recheck when Person queries, admin Person mutations, or Person image relationship reads change. |
| `convex/imageDimensions.ts` | Primary | Recheck when server-side JPEG, PNG, or WebP dimension parsing changes. |
| `convex/personImages.ts` | Primary | Recheck when upload URL generation, Person image metadata linking, replacement, or primary image reads change. |
| `convex/schema.ts` | Primary | Recheck when Person image metadata, Convex storage references, or Person indexes change. |
| `convex/users.ts` | Supporting | Recheck when server-trusted admin authorization checks change. |
| `convex/testAdmin.ts` | Supporting | Recheck when SQ-005 e2e cleanup, admin marking, or Person image metadata assertions change. |
| `tests/e2e/admin-people.spec.ts` | Primary | Recheck when admin People browser coverage gains image upload, validation, or replacement cases. |
| `convex/_generated/api.d.ts` | Supporting | Recheck after Convex schema or function changes are generated. |

## Verified By

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `tests/e2e/admin-people.spec.ts` / `authenticated admin can upload a valid person image` | A flagged admin can upload a supported, sufficiently large image for an existing Person and see that the Person now has image metadata. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `server image parser decodes lossless WebP dimensions` | The server-side parser decodes lossless WebP dimensions using the correct `VP8L` bit layout before metadata linking relies on decoded dimensions. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `authenticated admin can upload a valid WebP person image` | A flagged admin can upload a supported WebP source image and see storage-backed metadata linked to the selected Person. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `admin person image validation is recoverable` | Unsupported file types, oversize uploads, and undersized images show recoverable validation feedback without navigating away from the admin People context. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `admin can replace a person image explicitly` | Replacing a Person image requires a deliberate action, preserves the Person identity, and updates the visible image state. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `non-admin cannot manage person images` | Authenticated non-admin users cannot see or use Person image management controls. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / `unauthenticated person image route redirects to sign-in` | Unauthenticated users who open the admin image management route are redirected to `/signin`. | Passing |
| Automated | `tests/e2e/admin-people.spec.ts` / full SQ-004 and SQ-005 admin People suite | SQ-005 did not regress SQ-004 add, rename, remove, validation, non-admin, or unauthenticated People behavior. | Passing |
| Automated | `tests/e2e/admin-dashboard.spec.ts` / full SQ-003 admin dashboard suite | Internal admin authorization changes for server-side image validation did not regress dashboard access, admin activation, bounded user listing, or recoverable list failures. | Passing |
| Automated | `tests/e2e/account-flow.spec.ts` / full SQ-002 account flow suite | Shared auth changes did not regress public account entry, email/password signup, login, sign-out, or unauthenticated route protection. | Passing |

## Verification Gaps

- None remaining. Convex storage URLs returned to the admin client should still be treated as shareable once surfaced; private/authenticated file serving remains out of scope for SQ-005 and should be handled by a later story if needed.

## Notes

- Initial image policy: accept JPEG, PNG, and WebP; require at least `1000px` on the shortest side as a lower acceptance bar; prefer `1600px` or larger; cap uploads at `20MB`; normalize stored source imagery to a max edge suitable for later quote-card output, including possible `1080x1080` rendering.
- The image should be treated as quote-card source material, not just an avatar.
- Store enough metadata to support later deterministic quote-image generation without adding quote overlay behavior in this story.
- SQ-005 uses client-side validation and normalization before direct Convex storage upload; server-side functions enforce admin authorization, allowed MIME type, `20MB` size, minimum declared dimensions, normalized dimensions, storage content type, storage byte size, and decoded JPEG/PNG/WebP pixel dimensions before linking image metadata.
- Metadata-save failures delete the just-uploaded storage object before surfacing a recoverable error, and the admin client attempts an additional admin-gated discard for any uploaded-but-unlinked storage id when the save step fails.
- Replacement creates a new approved primary `personImages` record and marks previous primary records non-primary, preserving metadata history.
- The server-side metadata link now runs as a Convex action so it can read the uploaded blob and decode dimensions before calling an internal metadata mutation. Recheck platform limits and dependency compatibility before widening upload limits.
- Planning signal: backend-developer for Convex storage, Person image metadata schema, mutation authorization, and validation contracts.
- Planning signal: frontend-developer for admin upload controls, preview, progress, replacement, and validation states.
- Planning signal: test-engineer for browser upload fixtures, invalid-file coverage, admin/non-admin protection, and storage-backed assertions.
- Planning signal: security-expert for file type validation, upload limits, image metadata trust boundaries, and future public asset exposure.
