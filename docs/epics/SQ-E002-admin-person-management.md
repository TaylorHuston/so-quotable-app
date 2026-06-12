---
id: SQ-E002
status: active
created: 2026-06-11
modified: 2026-06-12
stories:
  - SQ-004
  - SQ-005
  - SQ-006
  - SQ-007
  - SQ-008
potential_stories:
  - TBD-person-aliases
  - TBD-merge-duplicate-people
  - TBD-person-public-preview
  - TBD-bulk-person-import
---

# Admin Person Management

## Outcome

Admins can manage the canonical People who quotes are attributed to: create and maintain Person records, open a dedicated Person editor, manage source imagery, and add sourced quotes while preserving each Person's stable identity across edits.

## Stories

| Story | Status | Role |
|---|---|---|
| [[SQ-004-admin-manage-people|SQ-004 Admin Manage People]] | verified | Initial admin People list with add, remove, validation, editor navigation, and admin-only protections. |
| [[SQ-005-admin-person-images|SQ-005 Admin Person Images]] | verified | Storage-backed image upload and replacement from the current admin People surface. |
| [[SQ-006-admin-open-person-editor|SQ-006 Admin Open Person Editor]] | verified | Dedicated Person editor route, dashboard-to-editor navigation, and editor-based display-name changes. |
| [[SQ-007-admin-person-editor-images|SQ-007 Admin Person Editor Images]] | planned | Upload and delete Person images from the dedicated Person editor. |
| [[SQ-008-admin-person-editor-quotes|SQ-008 Admin Person Editor Quotes]] | planned | Add sourced quotes attributed to the selected Person from the editor. |

## Potential Stories

Use this section for candidate stories that may be needed but do not yet have canonical `docs/stories/*.md` files. Do not create story files from this list.

| Candidate | Status | Story Shape | Acceptance Signals |
|---|---|---|---|
| `TBD-person-aliases` | Proposed | As an admin, I want to add aliases for a Person, so that searches and attribution review can recognize alternate names without creating duplicate People. | Admin can add, view, and remove aliases; duplicate alias collisions are handled; aliases remain attached across Person renames. |
| `TBD-merge-duplicate-people` | Proposed | As an admin, I want to merge duplicate People, so that quotes and images converge on one canonical Person identity. | Admin can choose source and target People, review affected quotes/images, confirm the merge, and see related records attached to the target Person. |
| `TBD-person-public-preview` | Proposed | As an admin, I want to preview how a Person will appear publicly, so that I can catch missing imagery or attribution issues before publishing quote content. | Admin can open a read-only preview from the editor showing public display name, image state, and quote summary without exposing unpublished data. |
| `TBD-bulk-person-import` | Deferred | As an admin, I want to import multiple People from a structured file, so that initial content seeding does not require repetitive manual entry. | Admin can upload a supported file, review validation results, resolve duplicates, and create People only after explicit confirmation. |

## Current Scope

- Admin-only Person add and remove from the admin portal, with display-name edits routed through the dedicated Person editor.
- Stable Person identity across display-name changes and image relationships.
- Image upload and replacement for People from the current admin People surface.
- Dedicated Person editor route from the admin dashboard with editor-based display-name changes.
- Planned editor-based image upload/delete.
- Planned editor-based sourced quote creation for the selected Person.

## Deferred Scope

- Person aliases, duplicate merge workflows, and canonical identity review.
- Bulk Person import or external data ingestion.
- Public Person pages and public Person profile previews beyond an admin-only preview.
- Quote editing, quote deletion, source editing, and quote attribution reassignment.
- Final quote-image generation, image licensing workflows, and public image galleries.
- User account administration, roles beyond the current admin marker, and organization/team administration.

## Cross-Story Concerns

- Person identity must remain stable across renames, image changes, quote creation, and future merge workflows.
- Admin authorization must be enforced through server-trusted Convex data for every Person, image, and quote mutation.
- SQ-006 is the sequencing hinge: SQ-007 and SQ-008 depend on the dedicated editor route unless their implementations explicitly include and reconcile the editor baseline.
- Image workflows should not silently detach or delete records that future quote generation may need for audit or reproducibility.
- Quote attribution must store the stable Person id, not just display text, so later Person renames do not orphan quotes.
- Browser verification should keep SQ-004 add/remove behavior covered while editor-specific stories own Person edits in the dedicated page.

## Open Decisions

- Should the dedicated editor route use only the Convex Person id, or eventually add a readable slug with id-based lookup and redirects?
- Should image deletion in SQ-007 hard-delete storage bytes, soft-delete metadata, or hide the image from admin-visible sets while preserving audit history?
- Should aliases or duplicate-merge support be required before larger quote import or quote creation workflows scale up?

## Notes

- `SQ-004` remains the authoritative story for current implemented Person creation, dashboard editor navigation, and removal behavior.
- Naming convention: app-facing product/package references use So Quotable and `so-quotable`; the current repository path remains `spaces/so-quoteable` as historical filesystem identity.
- `SQ-005` remains the authoritative story for the current image upload/replace policy and storage-backed validation.
- This Epic groups the admin Person-management outcome; it does not replace story-level implementation paths, verification evidence, or lifecycle state.
- Proposed stories should be formalized with `/story-create --with-plan` before implementation starts.
