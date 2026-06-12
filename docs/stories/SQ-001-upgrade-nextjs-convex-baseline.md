---
id: SQ-001
status: archived
created: 2026-06-10
modified: 2026-06-11
archived: 2026-06-11
---

# Archived Task History: Upgrade Next.js And Convex Baseline

## Archived Classification

SQ-001 is preserved as historical implementation and verification record for a dependency/framework upgrade. Under the current Story-Driven Development doctrine, it should be treated as task, ADR, and repository history rather than an active user-path Story or durable behavior contract.

Do not use this file as current acceptance criteria for user behavior. Future dependency upgrades, scaffold changes, CI/CD work, or infrastructure maintenance should be tracked with normal plans, tasks, ADRs, commits, or release notes unless they codify a meaningful user path.

## Historical Completion Criteria

- The application uses the latest stable compatible versions of Next.js and Convex available at implementation time.
- Related framework packages are reviewed and updated as needed, including React, React DOM, `eslint-config-next`, and `@convex-dev/auth`.
- The lint command is compatible with the selected Next.js version and does not rely on removed Next lint behavior.
- Next.js configuration, middleware, App Router files, Convex provider wiring, and Convex Auth integration still work after the upgrade.
- Dependency changes are captured in both `package.json` and `package-lock.json`.
- Any package intentionally held below latest is documented in `Notes` with the compatibility reason.

## Historical Files Touched

Primary:

- `package.json`
- `package-lock.json`
- `next.config.ts`
- `eslint.config.mjs`
- `tailwind.config.ts`
- `tsconfig.json`
- `components/ConvexClientProvider.tsx`
- `proxy.ts`
- `convex/auth.ts`
- `convex/auth.config.ts`
- `convex/http.ts`
- `convex/tsconfig.json`

Supporting:

- `app/layout.tsx`
- `app/(splash)/layout.tsx`
- `app/product/layout.tsx`
- `app/signin/page.tsx`
- `convex/schema.ts`
- `convex/users.ts`
- `convex/messages.ts`
- `convex/_generated/ai/guidelines.md`

## Historical Verification

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `Next.js production build` / `npm run build` | Next.js 16, React, App Router layouts, Convex provider wiring, Tailwind config, and TypeScript compile together after the dependency upgrade. | Passing locally on 2026-06-11 |
| Automated | `ESLint flat-config project scan` / `npm run lint` | The lint path is compatible with the selected Next.js version and no longer depends on removed Next lint behavior. | Passing locally on 2026-06-11 |
| Automated | `Convex dev/codegen startup check` / `npx convex dev --once` | Convex functions, auth config, generated API typing, and Convex TypeScript settings are compatible with the upgraded Convex stack. | Passing locally on 2026-06-11 |
| Manual | Local app with Convex and Next.js running; open the landing page. | The upgraded frontend renders the public landing surface. | Passing locally on 2026-06-10 |
| Manual | Local app with Convex and Next.js running; open `/signin`. | The upgraded auth provider wiring still renders the sign-in UI. | Passing locally on 2026-06-10 |
| Manual | Local app with Convex and Next.js running; open unauthenticated `/product`. | The upgraded route protection redirects unauthenticated product access to `/signin`. | Passing locally on 2026-06-10 |
| Browser smoke | Local app with Convex and Next.js running; create a password account, reach `/generator`, then open `/product`. | Authenticated product routes still load after sign-in. | Passing locally on 2026-06-11 |

## Historical Verification Gaps

- None remaining.

## Notes

- Archived on 2026-06-11 because this file records dependency/framework upgrade history, not an active user path. Keep it for traceability, but do not include it in active Story-Driven Development behavior contracts.
- Current scaffold versions before this story: Next.js `15.5.7`, React `19.2.1`, React DOM `19.2.1`, `eslint-config-next` `15.1.3`, `@convex-dev/auth` `0.0.77`, and `convex` declared as `^1.17.4`.
- Latest npm versions checked on 2026-06-10: Next.js `16.2.9`, React `19.2.7`, React DOM `19.2.7`, `eslint-config-next` `16.2.9`, `@convex-dev/auth` `0.0.94`, and Convex `1.41.0`.
- During planning, `package-lock.json` resolved Convex to `1.41.0` while `package.json` declared `^1.17.4`; the implementation made the manifest explicit.
- Next.js 16 compatibility required replacing deprecated or removed Next lint usage with an ESLint CLI command.
- Phase 1 selected package versions: Next.js `16.2.9`, React `19.2.7`, React DOM `19.2.7`, Convex `1.41.0`, `@convex-dev/auth` `0.0.94`, `@auth/core` `0.41.2`, `eslint-config-next` `16.2.9`, ESLint `9.39.4`, TypeScript `6.0.3`, `@types/react` `19.2.17`, `@types/react-dom` `19.2.3`, and `@types/node` `25.9.2`.
- ESLint is intentionally held below latest `10.4.1` because dependencies bundled with `eslint-config-next@16.2.9`, including React/import/a11y ESLint plugins, do not all accept ESLint 10 yet.
- `@auth/core` is set to `0.41.2` to satisfy `@convex-dev/auth@0.0.94`; npm's `latest` dist tag reports `0.34.3` even though `0.41.2` is published and required by the peer range.
- `npm audit` reports a moderate advisory through Next.js' bundled PostCSS. The available audit fix points to an old Next.js 9 release, so this remains a framework-upstream caveat while using the latest stable Next.js.
- Phase 2 replaced the removed Next lint command with `eslint .`, migrated `eslint.config.mjs` to the native Next.js 16 flat config exports, ignored generated Convex files, converted Tailwind's plugin import to ESM, and named the Convex auth config default export.
- Phase 3 migrated the deprecated Next.js `middleware.ts` convention to `proxy.ts`, preserving the Convex Auth redirect logic. Next.js also updated `tsconfig.json` for React automatic JSX and `.next/dev/types/**/*.ts`.
- Phase 4 added Node types to `convex/tsconfig.json` so Convex typechecking recognizes `process.env.CONVEX_SITE_URL` in `convex/auth.config.ts`; `npx convex dev --once` passes with no generated-file churn.
- Phase 5 local smoke verification ran the Next.js frontend and Convex backend together. The landing page and sign-in UI returned `200`, and unauthenticated `/product` returned `307` to `/signin`; authenticated `/signin` redirect still requires a local signed-in session.
- Phase 6 final automated verification passed: `git diff --check`, `npm run lint`, `npm run build`, and `npx convex dev --once`.
- Follow-up verification on 2026-06-11 confirmed authenticated `/product` loading after password account creation in a local Playwright browser smoke check, closing the final SQ-001 verification gap.
