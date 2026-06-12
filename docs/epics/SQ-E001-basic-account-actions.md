---
id: SQ-E001
status: active
created: 2026-06-11
modified: 2026-06-11
stories:
  - SQ-002
potential_stories:
  - TBD-change-password
  - TBD-reset-password
  - TBD-account-profile
  - TBD-account-deletion
---

# Basic Account Actions

## Outcome

Users can create and return to a So Quotable account with predictable account controls: sign up, log in, fully log out, maintain their password, and eventually manage basic account profile and closure actions without needing admin help.

## Stories

| Story | Status | Role |
|---|---|---|
| [[SQ-002-create-account-from-homepage|SQ-002 Create Account From Homepage]] | verified | Initial password signup, returning login, protected-route redirect, and full logout behavior. |

## Potential Stories

Use this section for candidate stories that may be needed but do not yet have canonical `docs/stories/*.md` files. Do not create story files from this list.

| Candidate | Status | Story Shape | Acceptance Signals |
|---|---|---|---|
| `TBD-change-password` | Proposed | As a signed-in user, I want to change my password from account settings, so that I can keep my account secure after signup. | Signed-in user can enter current password, set and confirm a new password, receive recoverable validation errors, and log in later with the new password while the old password no longer works. |
| `TBD-reset-password` | Proposed | As a user who cannot access my account, I want to reset my password through the configured auth flow, so that I can regain access without creating a duplicate account. | User can request a password reset, complete the reset with provider-backed verification, see failure states for invalid or expired reset attempts, and log in with the new password. |
| `TBD-account-profile` | Proposed | As a signed-in user, I want to view and update basic account information, so that my account identity stays accurate. | User can view current email or identity details, update supported profile fields, and receive clear feedback for validation or provider limitations. |
| `TBD-account-deletion` | Deferred | As a signed-in user, I want to delete or deactivate my account, so that I can leave So Quotable and stop future access. | User can confirm deletion/deactivation, the account can no longer sign in afterward, and any retained generated content or audit data follows an explicit retention rule. |

## Current Scope

- Password-based account creation from the homepage.
- Returning email/password login.
- Redirecting authenticated users to `/generator`.
- Redirecting unauthenticated users away from protected generator routes.
- Complete user logout from the authenticated app shell.
- Recoverable validation and provider-failure feedback for the initial signup/login path.

## Deferred Scope

- Changing a password from account settings.
- Resetting a forgotten password.
- Email verification, magic-link sign-in, and GitHub OAuth.
- Account profile editing beyond the current authentication identity.
- Account deletion, deactivation, data export, and retention policy.
- Multi-factor authentication, device/session management, and organization/team accounts.

## Cross-Story Concerns

- Password maintenance should use the configured Convex Auth provider path rather than storing custom password state.
- Account actions need provider-backed browser coverage because route guards and auth hydration have already affected SQ-002 behavior.
- Logout, password change, and password reset stories should verify old sessions, protected routes, and returning-login behavior after each account-state transition.
- Any future account-deletion story needs a product decision for generated content, admin audit needs, and whether user records are hard-deleted or deactivated.

## Open Decisions

- Should password reset be enabled before email delivery infrastructure is formalized?
- Should account settings live under `/account`, `/settings/account`, or inside the authenticated app shell's existing navigation?
- Should the next account story be password change for signed-in users or forgotten-password reset for locked-out users?
- What data-retention behavior should apply before account deletion is offered?

## Notes

- `SQ-002` is the authoritative story for the implemented initial account path; this Epic only groups the broader account-management outcome.
- Proposed stories should be formalized with `/story-create --with-plan` before implementation starts.
