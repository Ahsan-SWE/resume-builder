import "server-only";

import { randomUUID } from "node:crypto";

import { Pool, type PoolClient } from "pg";

import { getServerEnv } from "@/lib/env/server";

import { normalizeResumeContent } from "./normalize";
import type { ResumeContent, ResumeContentSnapshot, ResumeContentUpdate } from "./types";

const globalForPhase3 = globalThis as typeof globalThis & {
  phase3ResumePool?: Pool;
};

const pool =
  globalForPhase3.phase3ResumePool ??
  new Pool({
    connectionString: getServerEnv().DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPhase3.phase3ResumePool = pool;
}

export class ResumeContentNotFoundError extends Error {
  constructor() {
    super("Resume not found.");
    this.name = "ResumeContentNotFoundError";
  }
}

export class ResumeRevisionConflictError extends Error {
  constructor() {
    super("This resume was updated in another session.");
    this.name = "ResumeRevisionConflictError";
  }
}

type ResumeRow = {
  id: string;
  revision: number;
};

type ProfileRow = {
  full_name: string | null;
  headline: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  website: string | null;
  summary: string | null;
};

type ExperienceRow = {
  id: string;
  company: string | null;
  position: string | null;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
};

type EducationRow = {
  id: string;
  institution: string | null;
  degree: string | null;
  field: string | null;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
};

type SkillRow = {
  id: string;
  name: string;
  level: string | null;
};

function emptyContent(): ResumeContent {
  return {
    basics: {
      fullName: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      summary: "",
    },
    experiences: [],
    educations: [],
    skills: [],
  };
}

async function assertOwner(
  client: Pool | PoolClient,
  userId: string,
  resumeId: string,
): Promise<ResumeRow> {
  const result = await client.query<ResumeRow>(
    `
      SELECT id, revision
      FROM resumes
      WHERE id = $1
        AND user_id = $2
        AND deleted_at IS NULL
      LIMIT 1
    `,
    [resumeId, userId],
  );

  const resume = result.rows[0];

  if (!resume) {
    throw new ResumeContentNotFoundError();
  }

  return resume;
}

export async function getResumeContentSnapshot(
  userId: string,
  resumeId: string,
): Promise<ResumeContentSnapshot> {
  const resume = await assertOwner(pool, userId, resumeId);

  const [profileResult, experiencesResult, educationsResult, skillsResult] =
    await Promise.all([
      pool.query<ProfileRow>(
        `
          SELECT full_name, headline, email, phone, location, website, summary
          FROM resume_profiles
          WHERE resume_id = $1 AND user_id = $2
          LIMIT 1
        `,
        [resumeId, userId],
      ),
      pool.query<ExperienceRow>(
        `
          SELECT id, company, position, location, start_date, end_date,
                 is_current, description
          FROM resume_experiences
          WHERE resume_id = $1 AND user_id = $2
          ORDER BY sort_order ASC, created_at ASC
        `,
        [resumeId, userId],
      ),
      pool.query<EducationRow>(
        `
          SELECT id, institution, degree, field, location, start_date,
                 end_date, description
          FROM resume_educations
          WHERE resume_id = $1 AND user_id = $2
          ORDER BY sort_order ASC, created_at ASC
        `,
        [resumeId, userId],
      ),
      pool.query<SkillRow>(
        `
          SELECT id, name, level
          FROM resume_skills
          WHERE resume_id = $1 AND user_id = $2
          ORDER BY sort_order ASC, created_at ASC
        `,
        [resumeId, userId],
      ),
    ]);

  const content = emptyContent();
  const profile = profileResult.rows[0];

  if (profile) {
    content.basics = {
      fullName: profile.full_name ?? "",
      headline: profile.headline ?? "",
      email: profile.email ?? "",
      phone: profile.phone ?? "",
      location: profile.location ?? "",
      website: profile.website ?? "",
      summary: profile.summary ?? "",
    };
  }

  content.experiences = experiencesResult.rows.map((row) => ({
    id: row.id,
    company: row.company ?? "",
    position: row.position ?? "",
    location: row.location ?? "",
    startDate: row.start_date ?? "",
    endDate: row.end_date ?? "",
    isCurrent: row.is_current,
    description: row.description ?? "",
  }));

  content.educations = educationsResult.rows.map((row) => ({
    id: row.id,
    institution: row.institution ?? "",
    degree: row.degree ?? "",
    field: row.field ?? "",
    location: row.location ?? "",
    startDate: row.start_date ?? "",
    endDate: row.end_date ?? "",
    description: row.description ?? "",
  }));

  content.skills = skillsResult.rows.map((row) => ({
    id: row.id,
    name: row.name,
    level: row.level ?? "",
  }));

  return {
    resumeId,
    revision: resume.revision,
    ...content,
  };
}

async function replaceExperiences(
  client: PoolClient,
  userId: string,
  resumeId: string,
  content: ResumeContent,
): Promise<void> {
  await client.query(
    `DELETE FROM resume_experiences WHERE resume_id = $1 AND user_id = $2`,
    [resumeId, userId],
  );

  for (const [index, item] of content.experiences.entries()) {
    await client.query(
      `
        INSERT INTO resume_experiences (
          id, resume_id, user_id, company, position, location, start_date,
          end_date, is_current, description, sort_order
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `,
      [
        randomUUID(),
        resumeId,
        userId,
        item.company || null,
        item.position || null,
        item.location || null,
        item.startDate || null,
        item.isCurrent ? null : item.endDate || null,
        item.isCurrent,
        item.description || null,
        index,
      ],
    );
  }
}

async function replaceEducations(
  client: PoolClient,
  userId: string,
  resumeId: string,
  content: ResumeContent,
): Promise<void> {
  await client.query(
    `DELETE FROM resume_educations WHERE resume_id = $1 AND user_id = $2`,
    [resumeId, userId],
  );

  for (const [index, item] of content.educations.entries()) {
    await client.query(
      `
        INSERT INTO resume_educations (
          id, resume_id, user_id, institution, degree, field, location,
          start_date, end_date, description, sort_order
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `,
      [
        randomUUID(),
        resumeId,
        userId,
        item.institution || null,
        item.degree || null,
        item.field || null,
        item.location || null,
        item.startDate || null,
        item.endDate || null,
        item.description || null,
        index,
      ],
    );
  }
}

async function replaceSkills(
  client: PoolClient,
  userId: string,
  resumeId: string,
  content: ResumeContent,
): Promise<void> {
  await client.query(`DELETE FROM resume_skills WHERE resume_id = $1 AND user_id = $2`, [
    resumeId,
    userId,
  ]);

  for (const [index, item] of content.skills.entries()) {
    await client.query(
      `
        INSERT INTO resume_skills (
          id, resume_id, user_id, name, level, sort_order
        )
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [randomUUID(), resumeId, userId, item.name, item.level || null, index],
    );
  }
}

export async function saveResumeContent(
  userId: string,
  resumeId: string,
  update: ResumeContentUpdate,
): Promise<ResumeContentSnapshot> {
  const content = normalizeResumeContent(update);
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const revisionResult = await client.query<{ revision: number }>(
      `
        UPDATE resumes
        SET revision = revision + 1,
            updated_at = now()
        WHERE id = $1
          AND user_id = $2
          AND deleted_at IS NULL
          AND revision = $3
        RETURNING revision
      `,
      [resumeId, userId, update.expectedRevision],
    );

    if (!revisionResult.rows[0]) {
      await assertOwner(client, userId, resumeId);
      throw new ResumeRevisionConflictError();
    }

    await client.query(
      `
        INSERT INTO resume_profiles (
          resume_id, user_id, full_name, headline, email, phone, location,
          website, summary, created_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now(), now())
        ON CONFLICT (resume_id)
        DO UPDATE SET
          user_id = EXCLUDED.user_id,
          full_name = EXCLUDED.full_name,
          headline = EXCLUDED.headline,
          email = EXCLUDED.email,
          phone = EXCLUDED.phone,
          location = EXCLUDED.location,
          website = EXCLUDED.website,
          summary = EXCLUDED.summary,
          updated_at = now()
      `,
      [
        resumeId,
        userId,
        content.basics.fullName || null,
        content.basics.headline || null,
        content.basics.email || null,
        content.basics.phone || null,
        content.basics.location || null,
        content.basics.website || null,
        content.basics.summary || null,
      ],
    );

    await replaceExperiences(client, userId, resumeId, content);
    await replaceEducations(client, userId, resumeId, content);
    await replaceSkills(client, userId, resumeId, content);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  return getResumeContentSnapshot(userId, resumeId);
}
