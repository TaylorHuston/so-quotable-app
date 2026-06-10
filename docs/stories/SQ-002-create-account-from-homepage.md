---
id: SQ-002
status: implemented
created: 2026-06-10
modified: 2026-06-10
last_verified:
---

# Create Account From Homepage

## Story

As a new user,
I want to create an account for So Quoteable through a link on the homepage,
so that I can log into that account and start using the product.

## Acceptance Criteria

- The homepage presents a clear account creation or get-started path for unauthenticated users.
- A new user can follow the homepage path to the authentication UI without first visiting a protected route.
- The authentication UI supports creating a new account using the configured So Quoteable auth methods.
- After account creation, the user is logged in and lands in the authenticated product experience.
- A returning user can log into the same account and reach the authenticated product experience.
- Authenticated users who visit the sign-in page are redirected away from sign-in and into the product experience.
- Unauthenticated users who try to open protected product routes are redirected to the authentication UI.
- Account creation and login failures show recoverable user-facing feedback.

## Implemented By

Primary:

- `app/(splash)/GetStarted/GetStarted.tsx`
- `app/(splash)/layout.tsx`
- `app/signin/page.tsx`
- `components/ConvexClientProvider.tsx`
- `proxy.ts`
- `convex/auth.ts`
- `convex/auth.config.ts`
- `convex/http.ts`

Supporting:

- `app/(splash)/page.tsx`
- `app/layout.tsx`
- `components/SignInMethodDivider.tsx`
- `components/ui/button.tsx`
- `components/ui/input.tsx`
- `next.config.ts`
- `package.json`
- `playwright.config.ts`
- `tests/e2e/account-flow.spec.ts`
- `convex/schema.ts`
- `convex/users.ts`
- `convex/_generated/ai/guidelines.md`

## Verified By

Automated:

- `npm run test:e2e` with `tests/e2e/account-flow.spec.ts` for homepage account path, mobile account CTA visibility, sign-in methods, unauthenticated product redirect, and invalid email feedback.
- `git diff --check`
- `npm run lint`
- `npm run build`
- `npx convex dev --once`

Manual:

- Start the local app with Convex and Next.js running together.
- From the homepage, follow the account creation path.
- Create a new account with the configured auth provider or email link flow.
- Confirm the newly created user lands on `/product`.
- Sign out, log back into the same account, and confirm `/product` loads.
- Confirm unauthenticated `/product` redirects to `/signin`.
- Confirm authenticated `/signin` redirects to `/product`.

## Verification Gaps

- Test account strategy is TBD: implementation should decide whether to use a real provider test account, local email-link capture, mocked auth, or another repeatable approach.
- Authenticated account creation and authenticated `/signin` redirect coverage still need a repeatable auth session or provider-backed manual verification.

## Notes

- The current scaffold sign-in page already presents GitHub and email-link options under the heading `Sign in or create an account`; this story should make the homepage-to-account path intentional for So Quoteable rather than scaffold-default behavior.
- Playwright e2e tests clear browser storage and cookies after each test; current automated checks do not create backend records or provider accounts.
