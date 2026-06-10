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
I want to create a password-based account for So Quoteable through a link on the homepage,
so that I can log into that account and start using the product.

## Acceptance Criteria

- The homepage presents a clear account creation or get-started path for unauthenticated users.
- A new user can follow the homepage path to the authentication UI without first visiting a protected route.
- The authentication UI supports creating a new account with an email address and password.
- A new user can enter an email address, enter a password, confirm the password when required, and submit the form.
- Password signup creates a usable account through the configured So Quoteable auth system.
- After successful email/password account creation, the user is logged in and lands on the authenticated `/generator` page.
- A returning user can log into the same account with the same email address and password and reach the authenticated `/generator` page.
- Authenticated users who visit the sign-in page are redirected away from sign-in and into `/generator`.
- Unauthenticated users who try to open protected generator routes are redirected to the authentication UI.
- Invalid email addresses, missing passwords, weak passwords, mismatched confirmation values, and provider failures show recoverable user-facing feedback.
- GitHub OAuth and email magic-link sign-in are intentionally out of scope for this story and should be added by later stories.

## Implemented By

Primary:

- `app/(splash)/GetStarted/GetStarted.tsx`
- `app/(splash)/layout.tsx`
- `app/generator/page.tsx`
- `app/signin/page.tsx`
- `components/ConvexClientProvider.tsx`
- `proxy.ts`
- `convex/auth.ts`
- `convex/auth.config.ts`
- `convex/http.ts`
- `convex/testAuthCleanup.ts`

Supporting:

- `app/(splash)/page.tsx`
- `app/layout.tsx`
- `components/ui/button.tsx`
- `components/ui/input.tsx`
- `next.config.ts`
- `package.json`
- `playwright.config.ts`
- `tests/e2e/account-flow.spec.ts`
- `convex/schema.ts`
- `convex/users.ts`
- `convex/_generated/ai/guidelines.md`
- `convex/_generated/api.d.ts`

## Verified By

Automated:

- `git diff --check`
- `npm run lint`
- `npm run build`
- `npx convex dev --once`
- `npm run test:e2e`
- `tests/e2e/account-flow.spec.ts`: homepage account path, mobile account CTA visibility, email/password signup UI, invalid email, missing password, weak non-empty password, mismatched confirmation, validation-error clearing, duplicate-email signup failure, returning-login UI, failed login feedback, provider-backed signup, returning login, authenticated `/signin` redirect, unauthenticated `/generator` redirect, and test-account cleanup.

Manual:

- Not required for current verification once provider-backed Playwright checks pass against the configured local/dev Convex deployment.

## Verification Gaps

- None remaining for local/dev SQ-002 verification. Story lifecycle remains `implemented` until the user confirms promotion to `verified`.

## Notes

- This story absorbs the email/password signup behavior. There should not be a separate story for the initial signup path.
- Initial account creation is password-based. GitHub OAuth and magic-link sign-in will be introduced by later stories.
- Convex Auth Password is configured without email verification so password signup does not depend on email delivery.
- Provider-backed e2e tests use deterministic `sq002-e2e+...@example.test` accounts and clean them up through a narrowly scoped Convex mutation.
- Merge/relabel verification passed on 2026-06-10 with `git diff --check`, `npm run lint`, `npm run build`, `npx convex dev --once`, and `npm run test:e2e`.
- Additional signup edge-case verification passed on 2026-06-10 with `git diff --check`, `npm run lint`, `npm run build`, and `npm run test:e2e` after adding duplicate-email signup failure, weak non-empty password, and validation-error clearing coverage.
- Signup now waits for the protected generator route to become reachable after Convex Auth returns so the route guard cannot bounce users back to `/signin` during the session handshake.
- Authenticated users land on `/generator`, a placeholder route for future quote generation.
- Development signup requires a hydrated client. `next.config.ts` allows `127.0.0.1` as a dev origin, and the signup form uses `method="post"` so an unhydrated form cannot leak credentials into the URL as query parameters.
