# Resume Builder SaaS — Phase 2

Production-oriented multi-user resume builder built with Next.js, Neon
PostgreSQL, Drizzle ORM, Better Auth, Resend, and Vercel.

Phase 2 replaces the demo dashboard with an owner-scoped resume management
domain.

## Implemented

### Authentication foundation

- Email/password signup and login
- Mandatory email verification
- Password reset and database-backed sessions
- Argon2id password hashing
- Protected dashboard routes
- Resend transactional email
- Authentication audit events

### Resume management

- `resumes`, `resume_basics`, and `resume_sections` tables
- Composite owner foreign keys for child records
- Default resume sections created atomically with each resume
- Real user-owned dashboard data
- Create, list, read, rename, template selection, duplicate, soft delete, and restore
- Recently updated ordering
- Owner-scoped server queries
- `404` responses for missing or non-owned resumes
- Resume audit events
- Request validation and standard API error envelopes
- Same-origin mutation checks and 256 KB request limits
- Editor route ownership validation

## Requirements

- Node.js 20.17 or newer; Node.js 22 is recommended
- npm 10 or newer
- Neon PostgreSQL
- Resend account
- Custom domain only when emailing recipients other than the Resend account owner

## Local environment

Copy `.env.example` to `.env.local`. Next.js and Drizzle Kit both load
`.env.local`; `.env` remains an optional fallback.

```dotenv
APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=...
RESEND_API_KEY=re_...
EMAIL_FROM=Resume Builder <onboarding@resend.dev>
LOG_LEVEL=debug
```

Never commit either file.

Generate an auth secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Install and migrate

```bash
npm ci
npm run db:migrate
npm run dev
```

Phase 2 adds:

```text
drizzle/0001_resume_management.sql
```

After migration, Neon should contain:

```text
resumes
resume_basics
resume_sections
```

Production deployments must use committed migrations. Do not run `db:push`
against Production.

## Resume API

```text
GET    /api/v1/resumes
POST   /api/v1/resumes
GET    /api/v1/resumes/:resumeId
PATCH  /api/v1/resumes/:resumeId
DELETE /api/v1/resumes/:resumeId

POST   /api/v1/resumes/:resumeId/duplicate
POST   /api/v1/resumes/:resumeId/restore
```

List deleted resumes:

```text
GET /api/v1/resumes?status=deleted
```

All endpoints require an authenticated session. Mutation endpoints also verify
the request origin.

## Dashboard behaviour

- New resumes start with the `classic` template and 12 configured sections.
- Active resumes are ordered by `updated_at DESC`.
- Delete is a soft delete.
- Deleted resumes appear in the Trash section and can be restored.
- Duplicate creates an independent resume, basics record, and section records.
- Opening another user's resume returns `404`.

## Quality commands

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

## Phase 2 documentation

- [`docs/phase-2-acceptance.md`](docs/phase-2-acceptance.md)
- [`docs/phase-2-api.md`](docs/phase-2-api.md)
- [`docs/phase-2-validation.md`](docs/phase-2-validation.md)
- [`docs/phase-2-upgrade.md`](docs/phase-2-upgrade.md)

## Next milestone

Phase 3 implements the complete resume editor, repeatable resume content
tables, live preview, operation-based autosave, revision conflict handling,
section ordering, and item ordering.
