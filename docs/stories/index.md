# Story Index

Generated from canonical story files. Do not edit by hand; update `docs/stories/*.md` and regenerate this index.

## Stories

| Story | Status | Source | Implemented Paths | Planned Paths | Verification Artifacts | Planned Verification |
|---|---|---|---:|---:|---:|---:|
| [`SQ-001`](SQ-001-upgrade-nextjs-convex-baseline.md) Archived Task History: Upgrade Next.js And Convex Baseline | `archived` | `docs/stories/SQ-001-upgrade-nextjs-convex-baseline.md` | 0 | 0 | 0 | 0 |
| [`SQ-002`](SQ-002-create-account-from-homepage.md) Create Account From Homepage | `verified` | `docs/stories/SQ-002-create-account-from-homepage.md` | 24 | 0 | 1 | 0 |
| [`SQ-003`](SQ-003-admin-dashboard-user-list.md) Admin Dashboard User List | `verified` | `docs/stories/SQ-003-admin-dashboard-user-list.md` | 14 | 0 | 1 | 0 |
| [`SQ-004`](SQ-004-admin-manage-people.md) Admin Manage People | `verified` | `docs/stories/SQ-004-admin-manage-people.md` | 13 | 0 | 1 | 0 |
| [`SQ-005`](SQ-005-admin-person-images.md) Admin Person Images | `verified` | `docs/stories/SQ-005-admin-person-images.md` | 10 | 0 | 3 | 0 |
| [`SQ-006`](SQ-006-admin-open-person-editor.md) Admin Open Person Editor | `verified` | `docs/stories/SQ-006-admin-open-person-editor.md` | 7 | 0 | 1 | 0 |
| [`SQ-007`](SQ-007-admin-person-editor-images.md) Admin Person Editor Images | `in_progress` | `docs/stories/SQ-007-admin-person-editor-images.md` | 5 | 5 | 1 | 0 |
| [`SQ-008`](SQ-008-admin-person-editor-quotes.md) Admin Person Editor Quotes | `planned` | `docs/stories/SQ-008-admin-person-editor-quotes.md` | 0 | 8 | 0 | 1 |

## File To Stories

| Path | Stories |
|---|---|
| `app/(signed-in)/_components/SignedInShell.tsx` | `SQ-002` role: implemented; status: verified<br>`SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified |
| `app/(signed-in)/admin/AdminDashboard.tsx` | `SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified<br>`SQ-005` role: implemented; status: verified |
| `app/(signed-in)/admin/error.tsx` | `SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified |
| `app/(signed-in)/admin/page.tsx` | `SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified |
| `app/(signed-in)/admin/people/[personId]/error.tsx` | `SQ-006` role: implemented; status: verified |
| `app/(signed-in)/admin/people/[personId]/page.tsx` | `SQ-006` role: implemented; status: verified<br>`SQ-007` role: planned; status: in_progress<br>`SQ-008` role: planned; status: planned |
| `app/(signed-in)/admin/people/[personId]/PersonEditor.tsx` | `SQ-006` role: implemented; status: verified<br>`SQ-007` role: implemented; status: in_progress<br>`SQ-008` role: planned; status: planned |
| `app/(signed-in)/admin/PeopleAdmin.tsx` | `SQ-004` role: implemented; status: verified<br>`SQ-005` role: implemented; status: verified<br>`SQ-006` role: implemented; status: verified<br>`SQ-007` role: implemented; status: in_progress |
| `app/(signed-in)/admin/personImageUpload.ts` | `SQ-007` role: implemented; status: in_progress |
| `app/(signed-in)/generator/page.tsx` | `SQ-002` role: implemented; status: verified |
| `app/(signed-in)/layout.tsx` | `SQ-002` role: implemented; status: verified<br>`SQ-003` role: implemented; status: verified |
| `app/(splash)/GetStarted/GetStarted.tsx` | `SQ-002` role: implemented; status: verified |
| `app/(splash)/layout.tsx` | `SQ-002` role: implemented; status: verified |
| `app/(splash)/page.tsx` | `SQ-002` role: implemented; status: verified |
| `app/layout.tsx` | `SQ-002` role: implemented; status: verified |
| `app/signin/page.tsx` | `SQ-002` role: implemented; status: verified |
| `components/ConvexClientProvider.tsx` | `SQ-002` role: implemented; status: verified<br>`SQ-003` role: implemented; status: verified |
| `components/ui/button.tsx` | `SQ-002` role: implemented; status: verified<br>`SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified |
| `components/ui/input.tsx` | `SQ-002` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified |
| `convex/_generated/ai/guidelines.md` | `SQ-002` role: implemented; status: verified |
| `convex/_generated/api.d.ts` | `SQ-002` role: implemented; status: verified<br>`SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified<br>`SQ-005` role: implemented; status: verified<br>`SQ-007` role: planned; status: in_progress<br>`SQ-008` role: planned; status: planned |
| `convex/auth.config.ts` | `SQ-002` role: implemented; status: verified |
| `convex/auth.ts` | `SQ-002` role: implemented; status: verified |
| `convex/http.ts` | `SQ-002` role: implemented; status: verified |
| `convex/imageDimensions.ts` | `SQ-005` role: implemented; status: verified |
| `convex/people.ts` | `SQ-004` role: implemented; status: verified<br>`SQ-005` role: implemented; status: verified<br>`SQ-006` role: implemented; status: verified<br>`SQ-007` role: planned; status: in_progress<br>`SQ-008` role: planned; status: planned |
| `convex/personImages.ts` | `SQ-005` role: implemented; status: verified<br>`SQ-007` role: implemented; status: in_progress |
| `convex/quotes.ts` | `SQ-008` role: planned; status: planned |
| `convex/schema.ts` | `SQ-002` role: implemented; status: verified<br>`SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified<br>`SQ-005` role: implemented; status: verified<br>`SQ-007` role: planned; status: in_progress<br>`SQ-008` role: planned; status: planned |
| `convex/testAdmin.ts` | `SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified<br>`SQ-005` role: implemented; status: verified<br>`SQ-006` role: implemented; status: verified<br>`SQ-007` role: implemented; status: in_progress<br>`SQ-008` role: planned; status: planned |
| `convex/testAuthCleanup.ts` | `SQ-002` role: implemented; status: verified |
| `convex/users.ts` | `SQ-002` role: implemented; status: verified<br>`SQ-003` role: implemented; status: verified<br>`SQ-004` role: implemented; status: verified<br>`SQ-005` role: implemented; status: verified |
| `docs/admin-operations.md` | `SQ-003` role: implemented; status: verified |
| `next.config.ts` | `SQ-002` role: implemented; status: verified |
| `package.json` | `SQ-002` role: implemented; status: verified |
| `playwright.config.ts` | `SQ-002` role: implemented; status: verified |
| `proxy.ts` | `SQ-002` role: implemented; status: verified<br>`SQ-003` role: implemented; status: verified |
| `tests/e2e/account-flow.spec.ts` | `SQ-002` role: implemented; status: verified<br>`SQ-002` role: verified; status: verified<br>`SQ-005` role: verified; status: verified |
| `tests/e2e/admin-dashboard.spec.ts` | `SQ-003` role: implemented; status: verified<br>`SQ-003` role: verified; status: verified<br>`SQ-005` role: verified; status: verified |
| `tests/e2e/admin-people.spec.ts` | `SQ-004` role: implemented; status: verified<br>`SQ-004` role: verified; status: verified<br>`SQ-005` role: implemented; status: verified<br>`SQ-005` role: verified; status: verified<br>`SQ-006` role: implemented; status: verified<br>`SQ-006` role: verified; status: verified<br>`SQ-007` role: planned; status: in_progress<br>`SQ-007` role: verified; status: in_progress<br>`SQ-008` role: planned; status: planned<br>`SQ-008` role: planned-verification; status: planned |

## Routes To Stories

| Route | Stories |
|---|---|
| `/admin` | `SQ-003` role: verified; status: verified<br>`SQ-004` role: verified; status: verified<br>`SQ-006` role: verified; status: verified<br>`SQ-008` role: planned-verification; status: planned |
| `/generator` | `SQ-002` role: verified; status: verified |
| `/signin` | `SQ-002` role: verified; status: verified<br>`SQ-003` role: verified; status: verified<br>`SQ-004` role: verified; status: verified<br>`SQ-005` role: verified; status: verified<br>`SQ-006` role: verified; status: verified<br>`SQ-007` role: verified; status: in_progress<br>`SQ-008` role: planned-verification; status: planned |

## Verification Entries To Stories

| Test Entry | Stories |
|---|---|
| `admin can replace a person image explicitly` | `SQ-005` role: verified; status: verified |
| `admin people validation is recoverable` | `SQ-004` role: verified; status: verified |
| `admin person image validation is recoverable` | `SQ-005` role: verified; status: verified |
| `admin user-listing failure shows recoverable error state` | `SQ-003` role: verified; status: verified |
| `ADMIN_EMAIL_ALLOWLIST` | `SQ-003` role: verified; status: verified |
| `allowlisted user can activate configured admin access` | `SQ-003` role: verified; status: verified |
| `authenticated admin can add a sourced quote from the person editor page` | `SQ-008` role: planned-verification; status: planned |
| `authenticated admin can add and remove people` | `SQ-004` role: verified; status: verified |
| `authenticated admin can add people` | `SQ-004` role: verified; status: verified |
| `authenticated admin can edit a person from the person editor page` | `SQ-006` role: verified; status: verified |
| `authenticated admin can open a person editor from the admin dashboard` | `SQ-006` role: verified; status: verified |
| `authenticated admin can upload a valid person image` | `SQ-005` role: verified; status: verified |
| `authenticated admin can upload a valid WebP person image` | `SQ-005` role: verified; status: verified |
| `authenticated admin sees the admin dashboard and user list` | `SQ-003` role: verified; status: verified |
| `authenticated non-admin cannot see the admin dashboard` | `SQ-003` role: verified; status: verified |
| `current admin appears when the bounded user list is already full` | `SQ-003` role: verified; status: verified |
| `direct person editor access can add a sourced quote` | `SQ-008` role: planned-verification; status: planned |
| `direct person editor access works for admins` | `SQ-006` role: verified; status: verified |
| `duplicate email signup shows recoverable account-exists feedback` | `SQ-002` role: verified; status: verified |
| `failed password login shows inline feedback` | `SQ-002` role: verified; status: verified |
| `homepage mobile layout exposes account CTA` | `SQ-002` role: verified; status: verified |
| `homepage presents So Quotable account creation copy` | `SQ-002` role: verified; status: verified |
| `homepage primary account CTA leads directly to sign-in` | `SQ-002` role: verified; status: verified |
| `invalid email submission shows recoverable feedback` | `SQ-002` role: verified; status: verified |
| `malformed person editor URL is recoverable for admins` | `SQ-006` role: verified; status: verified |
| `non-admin cannot manage people` | `SQ-004` role: verified; status: verified |
| `non-admin cannot manage person editor quotes` | `SQ-008` role: planned-verification; status: planned |
| `non-admin cannot manage person images` | `SQ-005` role: verified; status: verified |
| `non-admin cannot open a person editor` | `SQ-006` role: verified; status: verified |
| `password signup and returning login reach generator` | `SQ-002` role: verified; status: verified |
| `password signup validation is recoverable` | `SQ-002` role: verified; status: verified |
| `person editor quote attribution survives person rename` | `SQ-008` role: planned-verification; status: planned |
| `person editor quote requires a source URL` | `SQ-008` role: planned-verification; status: planned |
| `person editor quote validates source URL` | `SQ-008` role: planned-verification; status: planned |
| `person editor unavailable states do not expose person details` | `SQ-006` role: verified; status: verified |
| `person editor validation is recoverable` | `SQ-006` role: verified; status: verified |
| `returning email/password login is available` | `SQ-002` role: verified; status: verified |
| `server image parser decodes lossless WebP dimensions` | `SQ-005` role: verified; status: verified |
| `sign-in page exposes email/password signup only` | `SQ-002` role: verified; status: verified |
| `sign-in page shows configured account methods` | `SQ-002` role: verified; status: verified |
| `signed-in user can sign out completely` | `SQ-002` role: verified; status: verified |
| `signup validation errors clear after correction and mode change` | `SQ-002` role: verified; status: verified |
| `SQ-007 authenticated admin can delete a person image from the editor page` | `SQ-007` role: verified; status: in_progress |
| `SQ-007 authenticated admin can upload a person image from the editor page` | `SQ-007` role: verified; status: in_progress |
| `SQ-007 non-admin cannot manage person editor images` | `SQ-007` role: verified; status: in_progress |
| `SQ-007 person editor image deletion preserves person identity` | `SQ-007` role: verified; status: in_progress |
| `SQ-007 person editor image validation is recoverable` | `SQ-007` role: verified; status: in_progress |
| `SQ-007 unauthenticated person editor image workflow redirects to sign-in` | `SQ-007` role: verified; status: in_progress |
| `unauthenticated admin people route redirects to sign-in` | `SQ-004` role: verified; status: verified |
| `unauthenticated admin route redirects to sign-in` | `SQ-003` role: verified; status: verified |
| `unauthenticated generator route redirects to sign-in` | `SQ-002` role: verified; status: verified |
| `unauthenticated person editor quote workflow redirects to sign-in` | `SQ-008` role: planned-verification; status: planned |
| `unauthenticated person editor route redirects to sign-in` | `SQ-006` role: verified; status: verified |
| `unauthenticated person image route redirects to sign-in` | `SQ-005` role: verified; status: verified |
| `VP8L` | `SQ-005` role: verified; status: verified |
| `weak non-empty password validation is recoverable` | `SQ-002` role: verified; status: verified |
