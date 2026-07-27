# Apply the Phase 2 update

This archive contains only files added or changed since the supplied Phase 1
starter.

1. Commit your current Phase 1 work.
2. Extract this archive into the repository root and allow file replacement.
3. Keep your existing `.env.local`; this archive does not contain secret files.
4. Run:

```bash
npm ci
npm run format
npm run db:migrate
npm run lint
npm run typecheck
npm run test
npm run build
npm run dev
```

5. Complete `docs/phase-2-acceptance.md`.

The migration is additive and leaves existing users, sessions, and credentials
unchanged.
