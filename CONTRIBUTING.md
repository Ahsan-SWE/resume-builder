# Contributing

## Branches

- `main` must remain deployable.
- Use short-lived branches: `feature/*`, `fix/*`, or `chore/*`.
- Open a pull request before merging.

## Pull request checks

Every pull request must pass:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
```

Changes to user flows should include Playwright coverage. Changes to shared
components should include component tests.

## Commit safety

The pre-commit hook runs lint-staged. Do not bypass it except to recover from a
broken tooling change, and document that exception in the pull request.
