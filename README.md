# Resume Builder SaaS — Phase 1

Production-oriented foundation for a multi-user resume builder built with
Next.js, Neon PostgreSQL, Drizzle ORM, Better Auth, Resend, and Vercel.

## Phase 1 includes

- Neon PostgreSQL through the serverless HTTP driver
- Drizzle schema and generated SQL migration
- UUID-based users, sessions, accounts, verification, rate-limit, and audit tables
- Better Auth email/password authentication
- Mandatory email verification
- Password reset with existing-session revocation
- Argon2id password hashing
- Database-backed sessions
- Database-backed authentication rate limiting
- Resend verification and password-reset emails
- Protected `/dashboard` routes
- Server-side session revalidation
- Auth pages for signup, login, verification, forgotten password, and reset
- Authentication audit events
- Database-aware `/api/health`
- PostgreSQL-backed GitHub Actions CI

The dashboard still contains Phase 0 resume demo data. Real resume persistence
starts in Phase 2.

## Requirements

- Node.js 20.17 or newer; Node.js 22 is recommended
- npm 10 or newer
- Neon PostgreSQL database
- Resend account with a verified sending domain

## Vercel and Neon setup

1. Create a Vercel project from this repository.
2. Open the project Marketplace and add Neon.
3. Link the Neon database to the Vercel project.
4. Confirm that `DATABASE_URL` is available in Development, Preview, and Production.
5. Use separate Neon databases or branches for Preview and Production.

Use the pooled Neon connection string. Do not expose it through a
`NEXT_PUBLIC_` variable.

## Resend setup

1. Add Resend through the Vercel Marketplace or create an API key in Resend.
2. Verify the domain used for authentication emails.
3. Configure:

```dotenv
RESEND_API_KEY=re_...
EMAIL_FROM=Resume Builder <auth@yourdomain.com>
```

## Local environment

```bash
cp .env.example .env.local
```

Fill in:

```dotenv
APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=...
RESEND_API_KEY=re_...
EMAIL_FROM=Resume Builder <auth@yourdomain.com>
LOG_LEVEL=info
```

Generate the auth secret:

```bash
openssl rand -base64 32
```

## Install and migrate

```bash
npm ci
npm run db:migrate
```

For the first install before a lockfile exists, use `npm install`. This
repository already includes the generated lockfile.

Start the application:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Authentication routes

- `/signup`
- `/login`
- `/verify-email`
- `/forgot-password`
- `/reset-password`
- `/api/auth/[...all]`

## Protected routes

- `/dashboard`
- `/dashboard/templates`
- `/dashboard/settings`
- `/dashboard/resumes/:resumeId/edit`

The proxy performs an optimistic cookie check for user experience. Every
protected server layout also validates the session against PostgreSQL. Never
treat the proxy cookie check as authorization.

## Database commands

```bash
npm run db:generate
npm run db:migrate
npm run db:push
npm run db:studio
```

Production deployments must use committed migrations. Do not use `db:push`
against Production.

Current migration:

```text
drizzle/0000_fine_dragon_lord.sql
```

## Quality commands

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

Install Playwright Chromium once:

```bash
npx playwright install --with-deps chromium
```

Public-page and redirect E2E tests can run without a database. After applying
migrations, set `E2E_DATABASE_READY=true` to enable the `/api/health`
readiness test.

A custom local Chromium executable can be selected when necessary:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e
```

## GitHub Actions

CI starts PostgreSQL 17 as a service, applies Drizzle migrations, then runs:

1. formatting
2. linting
3. TypeScript
4. unit tests
5. production build
6. Playwright tests

The CI email credentials are placeholders; tests do not send external email.

## Security defaults

- Email verification is mandatory.
- Password length is 10–128 characters.
- Password hashes use Argon2id with 64 MiB memory and three iterations.
- Password reset links expire after 30 minutes.
- Password reset revokes active sessions.
- Sessions expire after seven days and refresh daily.
- Verification identifiers are stored hashed.
- Auth mutation endpoints are rate limited in PostgreSQL.
- Session cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in Production.
- Dashboard pages validate sessions server-side.
- Audit records do not contain passwords, raw tokens, or resume content.

## Phase 1 acceptance and validation

- [`docs/phase-1-acceptance.md`](docs/phase-1-acceptance.md)
- [`docs/phase-1-validation.md`](docs/phase-1-validation.md)
- [`docs/phase-1-vercel-setup.md`](docs/phase-1-vercel-setup.md)

## Next milestone

Phase 2 implements the resume domain schema, owner-scoped repositories, resume
creation, listing, duplication, soft deletion, restore, and dashboard data.

> Windows note: if `npm ci` reports `EPERM`, close running Node/Next processes, delete `node_modules`, and retry from a short path such as `C:\\dev\\resume-builder-saas-phase1`.
