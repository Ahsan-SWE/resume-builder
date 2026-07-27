# Agent Guidelines

- Use the Next.js App Router.
- Prefer Server Components; add `"use client"` only where browser state or effects are required.
- Keep user-owned data access behind server-side authorization.
- Use strict TypeScript and avoid `any`.
- Keep resume content independent from template renderers.
- Add tests for domain logic and critical user flows.
- Do not expose secrets, database credentials, session tokens, or private Blob URLs.
- Use `src/proxy.ts`, not the deprecated `middleware.ts` convention.
