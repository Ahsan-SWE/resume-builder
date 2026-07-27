# Phase 2 Resume API

All successful JSON responses use:

```json
{
  "data": {},
  "meta": {
    "requestId": "request-id",
    "timestamp": "2026-07-27T00:00:00.000Z"
  }
}
```

Errors use:

```json
{
  "error": {
    "code": "RESUME_NOT_FOUND",
    "message": "The requested resume was not found.",
    "requestId": "request-id"
  }
}
```

## Create

```http
POST /api/v1/resumes
Content-Type: application/json
```

```json
{
  "title": "Software Engineer Resume",
  "templateKey": "classic"
}
```

The server creates the resume, basics row, and default sections in one Neon
HTTP batch transaction.

## List

```http
GET /api/v1/resumes?status=active&limit=50
```

Supported statuses:

```text
active
deleted
```

## Read

```http
GET /api/v1/resumes/{resumeId}
```

Returns the resume metadata, basics, and ordered section configuration.

## Update

```http
PATCH /api/v1/resumes/{resumeId}
Content-Type: application/json
```

```json
{
  "title": "Backend Engineer Resume",
  "templateKey": "modern"
}
```

At least one field is required. Updating increments `revision`.

## Soft delete

```http
DELETE /api/v1/resumes/{resumeId}
```

Returns `204`. The row remains in PostgreSQL with `deleted_at` set.

## Duplicate

```http
POST /api/v1/resumes/{resumeId}/duplicate
```

An optional body can override the generated copy title:

```json
{
  "title": "Backend Engineer Resume Copy"
}
```

## Restore

```http
POST /api/v1/resumes/{resumeId}/restore
```

Only an owned, soft-deleted resume can be restored.

## Authorization rule

Every repository query includes both:

```sql
WHERE id = :resumeId
  AND user_id = :sessionUserId
```

Missing and non-owned resources both return `404`.
