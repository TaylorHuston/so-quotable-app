# Story Index

Generated from canonical story files. Do not edit by hand; update `docs/stories/*.md` and regenerate this index.

## Stories

| Story | Status | Source | Implemented Paths | Planned Paths | Verification Artifacts | Planned Verification |
|---|---|---|---:|---:|---:|---:|
| [`SQ-001`](SQ-001-upgrade-nextjs-convex-baseline.md) Upgrade Next.js And Convex Baseline | `implemented` | `docs/stories/SQ-001-upgrade-nextjs-convex-baseline.md` | 20 | 0 | 0 | 0 |
| [`SQ-002`](SQ-002-create-account-from-homepage.md) Create Account From Homepage | `implemented` | `docs/stories/SQ-002-create-account-from-homepage.md` | 23 | 0 | 1 | 0 |
| [`SQ-003`](SQ-003-admin-dashboard-user-list.md) Admin Dashboard User List | `in_progress` | `docs/stories/SQ-003-admin-dashboard-user-list.md` | 13 | 0 | 1 | 0 |
| [`SQ-004`](SQ-004-admin-manage-people.md) Admin Manage People | `in_progress` | `docs/stories/SQ-004-admin-manage-people.md` | 13 | 0 | 1 | 0 |
| [`SQ-005`](SQ-005-admin-person-images.md) Admin Person Images | `in_progress` | `docs/stories/SQ-005-admin-person-images.md` | 9 | 0 | 1 | 0 |

## File To Stories

| Path | Stories |
|---|---|
| `app/(signed-in)/_components/SignedInShell.tsx` | `SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress |
| `app/(signed-in)/admin/AdminDashboard.tsx` | `SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress<br>`SQ-005` role: implemented; status: in_progress |
| `app/(signed-in)/admin/error.tsx` | `SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress |
| `app/(signed-in)/admin/page.tsx` | `SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress |
| `app/(signed-in)/admin/PeopleAdmin.tsx` | `SQ-004` role: implemented; status: in_progress<br>`SQ-005` role: implemented; status: in_progress |
| `app/(signed-in)/layout.tsx` | `SQ-003` role: implemented; status: in_progress |
| `app/(splash)/GetStarted/GetStarted.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/(splash)/layout.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `app/(splash)/page.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/generator/page.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/layout.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `app/product/layout.tsx` | `SQ-001` role: implemented; status: implemented |
| `app/signin/page.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `components/ConvexClientProvider.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress |
| `components/ui/button.tsx` | `SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress |
| `components/ui/input.tsx` | `SQ-002` role: implemented; status: implemented<br>`SQ-004` role: implemented; status: in_progress |
| `convex/_generated/ai/guidelines.md` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/_generated/api.d.ts` | `SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress<br>`SQ-005` role: implemented; status: in_progress |
| `convex/auth.config.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/auth.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/http.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/messages.ts` | `SQ-001` role: implemented; status: implemented |
| `convex/people.ts` | `SQ-004` role: implemented; status: in_progress<br>`SQ-005` role: implemented; status: in_progress |
| `convex/personImages.ts` | `SQ-005` role: implemented; status: in_progress |
| `convex/schema.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress<br>`SQ-005` role: implemented; status: in_progress |
| `convex/testAdmin.ts` | `SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress<br>`SQ-005` role: implemented; status: in_progress |
| `convex/testAuthCleanup.ts` | `SQ-002` role: implemented; status: implemented |
| `convex/tsconfig.json` | `SQ-001` role: implemented; status: implemented |
| `convex/users.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress<br>`SQ-004` role: implemented; status: in_progress<br>`SQ-005` role: implemented; status: in_progress |
| `eslint.config.mjs` | `SQ-001` role: implemented; status: implemented |
| `next.config.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `package-lock.json` | `SQ-001` role: implemented; status: implemented |
| `package.json` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `playwright.config.ts` | `SQ-002` role: implemented; status: implemented |
| `proxy.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress |
| `tailwind.config.ts` | `SQ-001` role: implemented; status: implemented |
| `tests/e2e/account-flow.spec.ts` | `SQ-002` role: implemented; status: implemented<br>`SQ-002` role: verified; status: implemented |
| `tests/e2e/admin-dashboard.spec.ts` | `SQ-003` role: implemented; status: in_progress<br>`SQ-003` role: verified; status: in_progress |
| `tests/e2e/admin-people.spec.ts` | `SQ-004` role: implemented; status: in_progress<br>`SQ-004` role: verified; status: in_progress<br>`SQ-005` role: implemented; status: in_progress<br>`SQ-005` role: verified; status: in_progress |
| `tsconfig.json` | `SQ-001` role: implemented; status: implemented |

## Routes To Stories

| Route | Stories |
|---|---|
| `/admin` | `SQ-003` role: verified; status: in_progress<br>`SQ-004` role: verified; status: in_progress<br>`SQ-005` role: verified; status: in_progress |
| `/generator` | `SQ-002` role: verified; status: implemented |
| `/product` | `SQ-001` role: verified; status: implemented |
| `/signin` | `SQ-001` role: verified; status: implemented<br>`SQ-002` role: verified; status: implemented<br>`SQ-003` role: verified; status: in_progress<br>`SQ-004` role: verified; status: in_progress<br>`SQ-005` role: verified; status: in_progress |

## Verification Entries To Stories

| Test Entry | Stories |
|---|---|
| `admin can replace a person image explicitly` | `SQ-005` role: verified; status: in_progress |
| `admin people validation is recoverable` | `SQ-004` role: verified; status: in_progress |
| `admin person image validation is recoverable` | `SQ-005` role: verified; status: in_progress |
| `authenticated admin can add people` | `SQ-004` role: verified; status: in_progress |
| `authenticated admin can add rename and remove people` | `SQ-004` role: verified; status: in_progress |
| `authenticated admin can upload a valid person image` | `SQ-005` role: verified; status: in_progress |
| `authenticated admin sees the admin dashboard and user list` | `SQ-003` role: verified; status: in_progress |
| `authenticated non-admin cannot see the admin dashboard` | `SQ-003` role: verified; status: in_progress |
| `current admin appears when the bounded user list is already full` | `SQ-003` role: verified; status: in_progress |
| `duplicate email signup shows recoverable account-exists feedback` | `SQ-002` role: verified; status: implemented |
| `failed password login shows inline feedback` | `SQ-002` role: verified; status: implemented |
| `homepage mobile layout exposes account CTA` | `SQ-002` role: verified; status: implemented |
| `homepage presents So Quotable account creation copy` | `SQ-002` role: verified; status: implemented |
| `homepage primary account CTA leads directly to sign-in` | `SQ-002` role: verified; status: implemented |
| `invalid email submission shows recoverable feedback` | `SQ-002` role: verified; status: implemented |
| `next lint` | `SQ-001` role: verified; status: implemented |
| `non-admin cannot manage people` | `SQ-004` role: verified; status: in_progress |
| `non-admin cannot manage person images` | `SQ-005` role: verified; status: in_progress |
| `password signup and returning login reach generator` | `SQ-002` role: verified; status: implemented |
| `password signup validation is recoverable` | `SQ-002` role: verified; status: implemented |
| `returning email/password login is available` | `SQ-002` role: verified; status: implemented |
| `sign-in page exposes email/password signup only` | `SQ-002` role: verified; status: implemented |
| `sign-in page shows configured account methods` | `SQ-002` role: verified; status: implemented |
| `signed-in user can sign out completely` | `SQ-002` role: verified; status: implemented |
| `signup validation errors clear after correction and mode change` | `SQ-002` role: verified; status: implemented |
| `unauthenticated admin people route redirects to sign-in` | `SQ-004` role: verified; status: in_progress |
| `unauthenticated admin route redirects to sign-in` | `SQ-003` role: verified; status: in_progress |
| `unauthenticated generator route redirects to sign-in` | `SQ-002` role: verified; status: implemented |
| `unauthenticated person image route redirects to sign-in` | `SQ-005` role: verified; status: in_progress |
| `weak non-empty password validation is recoverable` | `SQ-002` role: verified; status: implemented |
