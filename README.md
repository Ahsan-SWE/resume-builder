# Resume Builder SaaS — Phase 0

Foundation scaffold for the approved multi-user resume builder architecture.

## Included

- Next.js App Router with strict TypeScript
- Tailwind CSS design tokens
- Landing, dashboard, and resume-editor wireframes
- Accessible Button, Input, Select, FormField, Dialog, Toast, Card, and Badge primitives
- Global error, route error, loading, and not-found experiences
- Request ID propagation through `src/proxy.ts`
- Structured JSON logger
- Health endpoint at `/api/health`
- Vitest + React Testing Library
- Playwright end-to-end test setup
- ESLint, Prettier, Husky, and lint-staged
- GitHub Actions CI
- Vercel-ready Next.js configuration

## Requirements

- Node.js 20.9 or newer
- npm 10 or newer

## Start locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

The first `npm install` creates `package-lock.json`. Commit that lockfile before
the first shared or production deployment. After it is committed, replace
`npm install` with `npm ci` in CI and enable the npm cache in `setup-node` for
fully reproducible, faster installs.

## Quality commands

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

Install Playwright browsers once:

```bash
npx playwright install --with-deps chromium
```

## Routes

- `/` — public landing page
- `/dashboard` — dashboard wireframe
- `/dashboard/resumes/demo/edit` — editor wireframe
- `/api/health` — health endpoint

## Phase 0 definition of done

- The app builds locally and on Vercel.
- Formatting, linting, type checking, unit tests, and E2E tests run in CI.
- Shared UI primitives support keyboard and screen-reader usage.
- Dashboard and editor layouts work on desktop and mobile.
- Every routed request receives an `x-request-id`.
- Errors can be correlated with a request ID.

## Next milestone

Phase 1 implements Neon PostgreSQL, Drizzle migrations, Better Auth,
email verification, password reset, and protected dashboard routes.
