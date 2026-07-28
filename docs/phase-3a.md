# Phase 3A — Core Resume Editor

This phase adds:

- Personal information and career summary
- Repeatable experience, education and skill forms
- Instant live preview
- 800 ms debounced autosave
- Revision-based optimistic concurrency protection
- Empty-item filtering
- Owner-scoped snapshot and update API

## API

### Load content

`GET /api/v1/resumes/{resumeId}/content`

### Save content

`PATCH /api/v1/resumes/{resumeId}/content`

```json
{
  "expectedRevision": 4,
  "basics": {
    "fullName": "Alex Morgan",
    "headline": "Software Engineer",
    "email": "alex@example.com",
    "phone": "",
    "location": "Dhaka",
    "website": "",
    "summary": "Product-focused engineer."
  },
  "experiences": [],
  "educations": [],
  "skills": []
}
```

A stale revision returns HTTP `409` with error code
`RESUME_REVISION_CONFLICT`.

## Deployment

Apply the database migration before starting the new editor:

```bash
npm run db:migrate
```

Then run the normal quality checks:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```
