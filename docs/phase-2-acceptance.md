# Phase 2 Acceptance Checklist

## Database

- [ ] `npm run db:migrate` applies `0001_resume_management.sql`.
- [ ] `resumes` exists.
- [ ] `resume_basics` exists.
- [ ] `resume_sections` exists.
- [ ] A new resume creates one basics row.
- [ ] A new resume creates 12 section rows.
- [ ] Child rows cannot reference a different owner.
- [ ] Deleting a user cascades to owned resumes.

## Authentication and ownership

- [ ] An unauthenticated API request returns `401`.
- [ ] An authenticated user can only list their own resumes.
- [ ] User B receives `404` for User A's resume ID.
- [ ] The editor route rejects non-owned resume IDs.
- [ ] Cross-origin mutation requests return `403`.

## Dashboard

- [ ] Empty state is shown for a new user.
- [ ] Create Resume opens a dialog.
- [ ] Creating a resume redirects to its editor route.
- [ ] The new resume remains after refresh.
- [ ] Rename updates the card and database.
- [ ] Duplicate creates an independent copy.
- [ ] Delete moves the resume to Trash.
- [ ] Restore returns it to the active list.
- [ ] Active resumes are ordered by most recently updated.

## API

- [ ] `GET /api/v1/resumes` returns active resumes.
- [ ] `GET /api/v1/resumes?status=deleted` returns deleted resumes.
- [ ] `POST /api/v1/resumes` returns `201`.
- [ ] Invalid titles return `422`.
- [ ] Invalid UUIDs return `422`.
- [ ] Missing or non-owned resumes return `404`.
- [ ] Delete returns `204`.
- [ ] Duplicate returns `201`.
- [ ] Restore returns `200`.

## Quality

- [ ] `npm run format:check`
- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm run test`
- [ ] `npm run build`
- [ ] Manual two-user ownership test completed
