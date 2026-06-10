# Story Index

Generated from canonical story files. Do not edit by hand; update `docs/stories/*.md` and regenerate this index.

## Stories

| Story | Status | Source | Important Paths | Verification Paths |
|---|---|---|---:|---:|
| [`SQ-001`](SQ-001-upgrade-nextjs-convex-baseline.md) Upgrade Next.js And Convex Baseline | `implemented` | `docs/stories/SQ-001-upgrade-nextjs-convex-baseline.md` | 20 | 0 |
| [`SQ-002`](SQ-002-create-account-from-homepage.md) Create Account From Homepage | `implemented` | `docs/stories/SQ-002-create-account-from-homepage.md` | 22 | 1 |

## File To Stories

| Path | Stories |
|---|---|
| `app/(splash)/GetStarted/GetStarted.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/(splash)/layout.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `app/(splash)/page.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/generator/page.tsx` | `SQ-002` role: implemented; status: implemented |
| `app/layout.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `app/product/layout.tsx` | `SQ-001` role: implemented; status: implemented |
| `app/signin/page.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `components/ConvexClientProvider.tsx` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `components/ui/button.tsx` | `SQ-002` role: implemented; status: implemented |
| `components/ui/input.tsx` | `SQ-002` role: implemented; status: implemented |
| `convex/_generated/ai/guidelines.md` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/_generated/api.d.ts` | `SQ-002` role: implemented; status: implemented |
| `convex/auth.config.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/auth.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/http.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/messages.ts` | `SQ-001` role: implemented; status: implemented |
| `convex/schema.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `convex/testAuthCleanup.ts` | `SQ-002` role: implemented; status: implemented |
| `convex/tsconfig.json` | `SQ-001` role: implemented; status: implemented |
| `convex/users.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `eslint.config.mjs` | `SQ-001` role: implemented; status: implemented |
| `next.config.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `package-lock.json` | `SQ-001` role: implemented; status: implemented |
| `package.json` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `playwright.config.ts` | `SQ-002` role: implemented; status: implemented |
| `proxy.ts` | `SQ-001` role: implemented; status: implemented<br>`SQ-002` role: implemented; status: implemented |
| `tailwind.config.ts` | `SQ-001` role: implemented; status: implemented |
| `tests/e2e/account-flow.spec.ts` | `SQ-002` role: implemented; status: implemented<br>`SQ-002` role: verified; status: implemented |
| `tsconfig.json` | `SQ-001` role: implemented; status: implemented |

## Routes To Stories

| Route | Stories |
|---|---|
| `/generator` | `SQ-002` role: verified; status: implemented |
| `/signin` | `SQ-002` role: verified; status: implemented |

## Verification Commands To Stories

| Command | Stories |
|---|---|
| `git diff --check` | `SQ-002` role: verified; status: implemented |
| `npm run build` | `SQ-001` role: verified; status: implemented<br>`SQ-002` role: verified; status: implemented |
| `npm run lint` | `SQ-001` role: verified; status: implemented<br>`SQ-002` role: verified; status: implemented |
| `npm run test:e2e` | `SQ-002` role: verified; status: implemented |
| `npx convex dev --once` | `SQ-001` role: verified; status: implemented<br>`SQ-002` role: verified; status: implemented |

