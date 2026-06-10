---
id: SQ-003
status: verified
created: 2026-06-10
modified: 2026-06-10
last_verified: 2026-06-10
---

# Email Password Signup

## Story

As a new user,
I want to create a So Quoteable account with an email address and a manually set password,
so that I can sign in without relying on a magic link arriving in my inbox.

## Acceptance Criteria

- The sign-in page provides a clear option to create an account with email and password.
- A new user can enter an email address, enter a password, confirm the password when required, and submit the form.
- Password signup creates a usable account through the configured So Quoteable auth system.
- After successful email/password account creation, the user is logged in and lands in the authenticated product experience.
- A returning user can sign in with the same email address and password and reach the authenticated product experience.
- Invalid email addresses, missing passwords, weak passwords, mismatched confirmation values, and provider failures show recoverable user-facing feedback.
- Existing GitHub OAuth sign-in remains available unless intentionally removed by a later story.
- The email magic-link path is either removed, de-emphasized, or explicitly separated from password signup so users are not forced to depend on email-link delivery.

## Implemented By

Primary:

- `app/signin/page.tsx`
- `convex/auth.ts`
- `convex/auth.config.ts`
- `convex/http.ts`
- `convex/testAuthCleanup.ts`

Supporting:

- `components/SignInMethodDivider.tsx`
- `components/ui/button.tsx`
- `components/ui/input.tsx`
- `components/ConvexClientProvider.tsx`
- `proxy.ts`
- `convex/schema.ts`
- `package.json`
- `tests/e2e/account-flow.spec.ts`
- `convex/_generated/api.d.ts`

## Verified By

Automated:

- `git diff --check`
- `npm run lint`
- `npm run build`
- `npx convex dev --once`
- `npm run test:e2e`
- `tests/e2e/account-flow.spec.ts`: email/password signup UI, validation, returning-login UI, provider-backed signup, returning login, authenticated `/signin` redirect, unauthenticated `/product` redirect, GitHub option visibility, and SQ-003 test-account cleanup.

Manual:

- Not required for verification; provider-backed signup and returning login are covered by Playwright against the configured local/dev Convex deployment.

## Verification Gaps

- None remaining for local/dev SQ-003 verification.

## Notes

- Planning signal: Convex Auth + Next.js App Router + Playwright browser automation.
- This story is motivated by magic-link delivery not being reliable enough as the only email-based account creation path.
- Convex Auth Password is configured without email verification so password signup does not depend on email delivery.
- GitHub OAuth remains available; Resend magic links remain configured and are exposed as a secondary fallback.
- Provider-backed e2e tests use deterministic `sq003-e2e+...@example.test` accounts and clean them up through a narrowly scoped Convex mutation.
