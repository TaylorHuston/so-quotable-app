# Admin Operations

## Bootstrap Admin Access

So Quotable uses the optional `isAdmin` field on Convex Auth `users` records for the initial admin dashboard.

To bootstrap an admin in a production or long-lived environment:

1. Set `ADMIN_EMAIL_ALLOWLIST` in the Convex deployment environment to a comma-separated list of trusted admin email addresses.
2. Have the trusted user create or sign into So Quotable with one of those exact email addresses.
3. Have the user open `/admin`.
4. The user will see `Access denied` with an `Activate admin access` action.
5. After activation, the user record is patched with `isAdmin: true` and the admin dashboard becomes available.

Only the signed-in account can claim its own configured admin access. The mutation does not accept a user id, email, or admin flag from the client.

Example Convex environment command:

```bash
npx convex env set ADMIN_EMAIL_ALLOWLIST "admin@example.com"
```

For multiple users, separate emails with commas:

```bash
npx convex env set ADMIN_EMAIL_ALLOWLIST "admin@example.com,ops@example.com"
```

## Local E2E Helpers

`convex/testAdmin.ts` contains narrowly scoped test helpers for deterministic local/dev browser tests. They require:

```text
TEST_ADMIN_HELPERS_ENABLED=true
```

Do not enable test helpers in production deployments.
