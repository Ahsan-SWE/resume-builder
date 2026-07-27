# Phase 0 Acceptance

## Delivered

- [x] Next.js App Router scaffold
- [x] Strict TypeScript configuration
- [x] Tailwind CSS design tokens
- [x] Shared UI primitives
- [x] Responsive landing page
- [x] Responsive dashboard wireframe
- [x] Responsive editor/preview wireframe
- [x] Global and route error handling
- [x] Request ID propagation
- [x] Structured logger
- [x] Health route
- [x] Vitest and React Testing Library
- [x] Playwright configuration
- [x] ESLint and Prettier
- [x] Husky and lint-staged
- [x] GitHub Actions CI
- [x] Dependabot configuration

## Local verification still required

This archive was generated without installing npm dependencies. After extraction:

1. Run `npm install`.
2. Commit the generated `package-lock.json`.
3. Run `npm run quality`.
4. Run `npm run build`.
5. Run `npx playwright install --with-deps chromium`.
6. Run `npm run test:e2e`.
7. Deploy the repository to a Vercel Preview environment.
8. Change CI installation commands from `npm install` to `npm ci`.

## Phase 1 entry conditions

- All Phase 0 checks pass.
- Preview deployment is operational.
- Neon project and environment strategy are approved.
- Resend sending domain is available.
