# Phase 1 Acceptance Checklist

## Database

- [x] Neon-compatible Drizzle HTTP connection
- [x] UUID user, session, account, verification, rate-limit, and audit tables
- [x] Foreign keys and cascade rules
- [x] Case-insensitive email unique index
- [x] Session, verification, audit, and rate-limit indexes
- [x] Generated SQL migration committed
- [ ] Migration applied to the real Neon Preview database
- [ ] Migration applied to the real Neon Production database

## Authentication

- [x] Email/password enabled
- [x] Password length constrained to 10–128 characters
- [x] Argon2id password hashing
- [x] Mandatory email verification
- [x] Verification link expiry set to 30 minutes
- [x] Password-reset link expiry set to 30 minutes
- [x] Password reset revokes active sessions
- [x] Database-backed sessions
- [x] Seven-day session expiry and daily refresh
- [x] Hashed verification identifiers
- [x] Database-backed auth rate limiting
- [x] Auth audit events for signup, login/session creation, reset, and deletion

## Email

- [x] Resend adapter
- [x] HTML and plain-text verification email
- [x] HTML and plain-text password-reset email
- [x] Deferred email delivery through Next.js `after()`
- [ ] Real Resend sending domain verified
- [ ] Verification email tested against a real mailbox
- [ ] Password-reset email tested against a real mailbox

## Application

- [x] Signup page
- [x] Login page
- [x] Verify-email page with resend control
- [x] Forgot-password page
- [x] Reset-password page
- [x] Logout control
- [x] Optimistic dashboard redirect in `proxy.ts`
- [x] Server-side session validation in dashboard layout
- [x] Account identity displayed in the application shell
- [x] Database-aware health endpoint

## Testing and CI

- [x] Authentication validation unit tests
- [x] Argon2id hash/verify unit test
- [x] Accessible auth error component test
- [x] Public auth-page Playwright tests
- [x] Unauthenticated dashboard redirect test
- [x] PostgreSQL service in GitHub Actions
- [x] Migration execution in CI
- [ ] Full signup/verification/login E2E against a Resend test mailbox
- [ ] Real Neon Preview deployment smoke test
- [ ] Real Vercel Production deployment smoke test

## Manual production verification

Run these after configuring Neon and Resend:

1. Create an account with a new email.
2. Confirm that the verification email arrives.
3. Attempt login before verification and confirm access is denied.
4. Verify the email.
5. Sign in and confirm `/dashboard` loads.
6. Sign out and confirm `/dashboard` redirects to `/login`.
7. Request a password reset.
8. Reset the password and confirm old sessions are revoked.
9. Confirm the old password no longer works.
10. Confirm the new password works.
11. Inspect Neon and confirm no plaintext password exists.
12. Confirm audit events were created without raw tokens.
