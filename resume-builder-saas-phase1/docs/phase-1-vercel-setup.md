# Phase 1 Vercel Setup

## Required project integrations

- Neon PostgreSQL
- Resend

## Required environment variables

| Variable             | Development |  Preview | Production |
| -------------------- | ----------: | -------: | ---------: |
| `APP_URL`            |         Yes |      Yes |        Yes |
| `BETTER_AUTH_URL`    |         Yes |      Yes |        Yes |
| `DATABASE_URL`       |         Yes |      Yes |        Yes |
| `BETTER_AUTH_SECRET` |         Yes |      Yes |        Yes |
| `RESEND_API_KEY`     |         Yes |      Yes |        Yes |
| `EMAIL_FROM`         |         Yes |      Yes |        Yes |
| `LOG_LEVEL`          |    Optional | Optional |   Optional |

Use different secrets and database branches for Preview and Production.

## Recommended URLs

Development:

```text
http://localhost:3000
```

Preview:

```text
https://your-preview-deployment.vercel.app
```

Production:

```text
https://yourdomain.com
```

`APP_URL` and `BETTER_AUTH_URL` must match the environment being deployed so
verification and reset links point to the correct host.

## Deployment sequence

1. Link Neon and Resend.
2. Add all environment variables.
3. Apply the migration to the target database.
4. Deploy the Next.js application.
5. Open `/api/health`.
6. Complete the manual authentication smoke test.
7. Promote the deployment only after the smoke test passes.

## Migration

From a trusted machine or CI job:

```bash
npm ci
npm run db:migrate
```

Never run an unreviewed schema push against Production.
