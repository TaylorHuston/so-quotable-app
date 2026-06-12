---
id: SQ-002
status: verified
created: 2026-06-10
modified: 2026-06-11
last_verified: 2026-06-11
---

# Create Account From Homepage

## Story

As a new user,
I want to create a password-based account for So Quotable through a link on the homepage,
so that I can log into that account and start using the product.

## Acceptance Criteria

- The homepage presents a clear account creation or get-started path for unauthenticated users.
- A new user can follow the homepage path to the authentication UI without first visiting a protected route.
- The authentication UI supports creating a new account with an email address and password.
- A new user can enter an email address, enter a password, confirm the password when required, and submit the form.
- Password signup creates a usable account through the configured So Quotable auth system.
- After successful email/password account creation, the user is logged in and lands on the authenticated `/generator` page.
- A returning user can log into the same account with the same email address and password and reach the authenticated `/generator` page.
- Authenticated users who visit the sign-in page are redirected away from sign-in and into `/generator`.
- A signed-in user can sign out from the authenticated app shell.
- After sign-out, the user returns to the authentication UI and protected routes require signing in again.
- Unauthenticated users who try to open protected generator routes are redirected to the authentication UI.
- Invalid email addresses, missing passwords, weak passwords, mismatched confirmation values, and provider failures show recoverable user-facing feedback.
- GitHub OAuth and email magic-link sign-in are intentionally out of scope for this story and should be added by later stories.

## Implemented By

Primary:

- `app/(splash)/GetStarted/GetStarted.tsx`
- `app/(signed-in)/_components/SignedInShell.tsx`
- `app/(signed-in)/layout.tsx`
- `app/(signed-in)/generator/page.tsx`
- `app/(splash)/layout.tsx`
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

| Type | Test / Scenario | Proves | Status |
|---|---|---|---|
| Automated | `tests/e2e/account-flow.spec.ts` / `homepage presents So Quotable account creation copy` | The homepage presents the So Quotable entry point for unauthenticated users. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `homepage primary account CTA leads directly to sign-in` | A new user can follow the homepage account CTA directly to `/signin`. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `homepage mobile layout exposes account CTA` | The account creation path remains visible and linked to `/signin` on mobile. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `sign-in page shows configured account methods` | The authentication UI renders the configured email account method. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `unauthenticated generator route redirects to sign-in` | Unauthenticated users who open `/generator` are redirected to `/signin`. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `invalid email submission shows recoverable feedback` | Invalid email input shows recoverable user-facing feedback. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `sign-in page exposes email/password signup only` | Password signup fields and autocomplete behavior are configured for account creation, with out-of-scope auth methods absent. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `password signup validation is recoverable` | Missing password and mismatched confirmation errors are visible and recoverable. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `weak non-empty password validation is recoverable` | Weak non-empty passwords show recoverable validation and clear after correction. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `signup validation errors clear after correction and mode change` | Validation errors clear after corrected input and after switching to sign-in mode. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `returning email/password login is available` | Returning-user login mode is available with current-password autocomplete and no confirmation field. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `failed password login shows inline feedback` | Failed login shows inline recoverable feedback and keeps the user on `/signin`. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `duplicate email signup shows recoverable account-exists feedback` | Duplicate email signup failure is recoverable, does not leave `/signin`, and clears after password edits. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `password signup and returning login reach generator` | Provider-backed password signup creates a usable account, logs the user into `/generator`, returning login reaches `/generator`, authenticated `/signin` redirects to `/generator`, and test-account cleanup runs. | Passing locally on 2026-06-11 |
| Automated | `tests/e2e/account-flow.spec.ts` / `signed-in user can sign out completely` | A signed-in user can sign out from the authenticated app shell, returns to `/signin`, and cannot reopen `/generator` without signing in again. | Passing locally on 2026-06-11 |
| Manual | Provider-backed Playwright run against the configured local/dev Convex deployment. | Manual verification is not required for current SQ-002 proof once the listed Playwright cases pass. | Not required |

## Verification Gaps

- None remaining.

## Notes

- This story absorbs the email/password signup behavior. There should not be a separate story for the initial signup path.
- Initial account creation is password-based. GitHub OAuth and magic-link sign-in will be introduced by later stories.
- Convex Auth Password is configured without email verification so password signup does not depend on email delivery.
- Provider-backed e2e tests use deterministic `sq002-e2e+...@example.test` accounts and clean them up through a narrowly scoped Convex mutation.
- Merge/relabel verification passed on 2026-06-10 with `git diff --check`, `npm run lint`, `npm run build`, `npx convex dev --once`, and `npm run test:e2e`.
- Additional signup edge-case verification passed on 2026-06-10 with `git diff --check`, `npm run lint`, `npm run build`, and `npm run test:e2e` after adding duplicate-email signup failure, weak non-empty password, and validation-error clearing coverage.
- Signup now waits for the protected generator route to become reachable after Convex Auth returns so the route guard cannot bounce users back to `/signin` during the session handshake.
- The authenticated app shell exposes a sign-out control that calls Convex Auth sign-out and returns the user to `/signin`.
- Sign-out verification passed on 2026-06-11 with `npm run test:e2e -- --grep "signed-in user can sign out completely"`.
- Full SQ-002 verification passed on 2026-06-11 as part of `npx playwright test tests/e2e/account-flow.spec.ts tests/e2e/admin-dashboard.spec.ts tests/e2e/admin-people.spec.ts --project=chromium`.
- Authenticated users land on `/generator`, a placeholder route for future quote generation.
- Development signup requires a hydrated client. `next.config.ts` allows `127.0.0.1` as a dev origin, and the signup form uses `method="post"` so an unhydrated form cannot leak credentials into the URL as query parameters.
