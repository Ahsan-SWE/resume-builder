CREATE TABLE IF NOT EXISTS "resume_profiles" (
  "resume_id" uuid PRIMARY KEY REFERENCES "resumes"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL,
  "full_name" varchar(160),
  "headline" varchar(200),
  "email" varchar(320),
  "phone" varchar(80),
  "location" varchar(200),
  "website" varchar(500),
  "summary" text,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "resume_profiles_user_id_idx"
  ON "resume_profiles" ("user_id");

CREATE TABLE IF NOT EXISTS "resume_experiences" (
  "id" uuid PRIMARY KEY,
  "resume_id" uuid NOT NULL REFERENCES "resumes"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL,
  "company" varchar(200),
  "position" varchar(200),
  "location" varchar(200),
  "start_date" varchar(7),
  "end_date" varchar(7),
  "is_current" boolean NOT NULL DEFAULT false,
  "description" text,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "resume_experiences_resume_id_idx"
  ON "resume_experiences" ("resume_id", "sort_order");

CREATE INDEX IF NOT EXISTS "resume_experiences_user_id_idx"
  ON "resume_experiences" ("user_id");

CREATE TABLE IF NOT EXISTS "resume_educations" (
  "id" uuid PRIMARY KEY,
  "resume_id" uuid NOT NULL REFERENCES "resumes"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL,
  "institution" varchar(240),
  "degree" varchar(200),
  "field" varchar(200),
  "location" varchar(200),
  "start_date" varchar(7),
  "end_date" varchar(7),
  "description" text,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "resume_educations_resume_id_idx"
  ON "resume_educations" ("resume_id", "sort_order");

CREATE INDEX IF NOT EXISTS "resume_educations_user_id_idx"
  ON "resume_educations" ("user_id");

CREATE TABLE IF NOT EXISTS "resume_skills" (
  "id" uuid PRIMARY KEY,
  "resume_id" uuid NOT NULL REFERENCES "resumes"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL,
  "name" varchar(120) NOT NULL,
  "level" varchar(80),
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "resume_skills_resume_id_idx"
  ON "resume_skills" ("resume_id", "sort_order");

CREATE INDEX IF NOT EXISTS "resume_skills_user_id_idx"
  ON "resume_skills" ("user_id");
