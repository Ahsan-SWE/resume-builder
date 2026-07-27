# Upgrade from Phase 1 to Phase 2

1. Commit the verified Phase 1 checkpoint:

```bash
git add .
git commit -m "feat: complete phase 1 authentication"
git tag phase-1-complete
```

2. Create a Phase 2 branch:

```bash
git switch -c phase-2-resume-management
```

3. Copy the Phase 2 update files into the repository root. Do not replace
   `.env.local`.

4. Install and format:

```bash
npm ci
npm run format
```

5. Apply the committed migration:

```bash
npm run db:migrate
```

6. Verify in Neon SQL Editor:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('resumes', 'resume_basics', 'resume_sections')
ORDER BY table_name;
```

7. Validate:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

8. Start the app and complete `phase-2-acceptance.md`:

```bash
npm run dev
```

The migration is additive. It does not modify existing authentication rows.
