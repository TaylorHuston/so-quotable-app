---
id: SQ-003
status: in_progress
created: 2026-06-10
modified: 2026-06-10
last_verified:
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

Supporting:

- `components/SignInMethodDivider.tsx`
- `components/ui/button.tsx`
- `components/ui/input.tsx`
- `components/ConvexClientProvider.tsx`
- `proxy.ts`
- `convex/schema.ts`
- `package.json`
- `tests/e2e/account-flow.spec.ts`

## Verified By

Automated:

- `Planned: email/password signup e2e coverage`
- `Planned: email/password returning-login e2e coverage`
- `Planned: validation and recoverable-error coverage for password signup form`

Manual:

- Start the local app with Convex and Next.js running together.
- Open `/signin` as an unauthenticated user.
- Create a new account with an email address and password.
- Confirm successful signup lands on `/product`.
- Sign out, then sign in again with the same email address and password.
- Confirm failed signup and login attempts show recoverable feedback.

## Verification Gaps

- Password-provider support and required Convex Auth configuration are not yet confirmed.
- Automated authenticated-session coverage is not yet implemented for email/password signup or returning login.
- Test account cleanup strategy is TBD; tests must remove any dummy auth users or records they create.

## Notes

- Planning signal: Convex Auth + Next.js App Router + Playwright browser automation.
- This story is motivated by magic-link delivery not being reliable enough as the only email-based account creation path.
- Keep dummy test data cleanup explicit before adding provider-backed signup tests.
