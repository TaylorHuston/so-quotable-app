# Story Index

Generated from canonical story files. Do not edit by hand; update `docs/stories/*.md` and regenerate this index.

## Stories

| Story | Status | Source | Important Paths | Verification Artifacts |
|---|---|---|---:|---:|
| [`SQ-001`](SQ-001-upgrade-nextjs-convex-baseline.md) Upgrade Next.js And Convex Baseline | `implemented` | `docs/stories/SQ-001-upgrade-nextjs-convex-baseline.md` | 20 | 0 |
| [`SQ-002`](SQ-002-create-account-from-homepage.md) Create Account From Homepage | `implemented` | `docs/stories/SQ-002-create-account-from-homepage.md` | 22 | 1 |
| [`SQ-003`](SQ-003-admin-dashboard-user-list.md) Admin Dashboard User List | `in_progress` | `docs/stories/SQ-003-admin-dashboard-user-list.md` | 12 | 1 |

## File To Stories

| Path | Stories |
|---|---|
| `app/(splash)/GetStarted/GetStarted.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/(splash)/layout.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `app/(splash)/page.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/admin/AdminDashboard.tsx` | `SQ-003` role: implemented; status: in_progress |
| `app/admin/error.tsx` | `SQ-003` role: implemented; status: in_progress |
| `app/admin/page.tsx` | `SQ-003` role: implemented; status: in_progress |
| `app/generator/page.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/layout.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `app/product/layout.tsx` | `SQ-001` role: implemented; status: implemented |
| `app/signin/page.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `components/ConvexClientProvider.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress |
| `components/ui/button.tsx` | `SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress |
| `components/ui/card.tsx` | `SQ-003` role: implemented; status: in_progress |
| `components/ui/input.tsx` | `SQ-002` role: implemented; status: implemented |
| `convex/_generated/ai/guidelines.md` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/_generated/api.d.ts` | `SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress |
| `convex/auth.config.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/auth.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/http.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/messages.ts` | `SQ-001` role: implemented; status: implemented |
| `convex/schema.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress |
| `convex/testAdmin.ts` | `SQ-003` role: implemented; status: in_progress |
| `convex/testAuthCleanup.ts` | `SQ-002` role: implemented; status: implemented |
| `convex/tsconfig.json` | `SQ-001` role: implemented; status: implemented |
| `convex/users.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress |
| `eslint.config.mjs` | `SQ-001` role: implemented; status: implemented |
| `next.config.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `package-lock.json` | `SQ-001` role: implemented; status: implemented |
| `package.json` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `playwright.config.ts` | `SQ-002` role: implemented; status: implemented |
| `proxy.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented<br>`SQ-003` role: implemented; status: in_progress |
| `tailwind.config.ts` | `SQ-001` role: implemented; status: implemented |
| `tests/e2e/account-flow.spec.ts` | `SQ-002` role: implemented; status: implemented<br>`SQ-002` role: verified; status: implemented |
| `tests/e2e/admin-dashboard.spec.ts` | `SQ-003` role: implemented; status: in_progress<br>`SQ-003` role: verified; status: in_progress |
| `tsconfig.json` | `SQ-001` role: implemented; status: implemented |

## Routes To Stories

| Route | Stories |
|---|---|
| `/admin` | `SQ-003` role: verified; status: in_progress |
| `/generator` | `SQ-002` role: verified; status: implemented |
| `/signin` | `SQ-002` role: verified; status: implemented<br>`SQ-003` role: verified; status: in_progress |

## Verification Entries To Stories

| Test Entry | Stories |
|---|---|
| `authenticated admin sees the admin dashboard and user list` | `SQ-003` role: verified; status: in_progress |
| `authenticated non-admin cannot see the admin dashboard` | `SQ-003` role: verified; status: in_progress |
| `unauthenticated admin route redirects to sign-in` | `SQ-003` role: verified; status: in_progress |

