import "server-only";

import { and, asc, count, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { resumeBasics, resumeSections, resumes } from "@/lib/db/schema";
import {
  DEFAULT_RESUME_SECTIONS,
  type ResumeSectionKey,
  type ResumeTemplateKey,
} from "@/lib/resumes/constants";
import type {
  ResumeBasicsDTO,
  ResumeCardDTO,
  ResumeListResult,
  ResumeSectionDTO,
  ResumeSnapshotDTO,
  ResumeStatus,
} from "@/lib/resumes/types";

type CreateResumeRecordInput = {
  userId: string;
  title: string;
  templateKey: ResumeTemplateKey;
};

type UpdateResumeRecordInput = {
  userId: string;
  resumeId: string;
  title?: string;
  templateKey?: ResumeTemplateKey;
};

function toIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

function mapCard(row: typeof resumes.$inferSelect): ResumeCardDTO {
  return {
    id: row.id,
    title: row.title,
    templateKey: row.templateKey as ResumeTemplateKey,
    templateVersion: row.templateVersion,
    revision: row.revision,
    updatedAt: row.updatedAt.toISOString(),
    deletedAt: toIso(row.deletedAt),
  };
}

function mapBasics(row: typeof resumeBasics.$inferSelect | undefined): ResumeBasicsDTO {
  return {
    fullName: row?.fullName ?? null,
    headline: row?.headline ?? null,
    email: row?.email ?? null,
    phone: row?.phone ?? null,
    website: row?.website ?? null,
    summary: row?.summary ?? null,
    photoBlobKey: row?.photoBlobKey ?? null,
    addressLine1: row?.addressLine1 ?? null,
    addressLine2: row?.addressLine2 ?? null,
    city: row?.city ?? null,
    region: row?.region ?? null,
    postalCode: row?.postalCode ?? null,
    country: row?.country ?? null,
  };
}

function mapSection(row: typeof resumeSections.$inferSelect): ResumeSectionDTO {
  return {
    id: row.id,
    key: row.sectionKey as ResumeSectionKey,
    customLabel: row.customLabel,
    enabled: row.enabled,
    sortOrder: row.sortOrder,
  };
}

export async function listResumeRecords({
  userId,
  status,
  limit,
}: {
  userId: string;
  status: ResumeStatus;
  limit: number;
}): Promise<ResumeListResult> {
  const deletedPredicate =
    status === "deleted" ? isNotNull(resumes.deletedAt) : isNull(resumes.deletedAt);

  const predicate = and(eq(resumes.userId, userId), deletedPredicate);
  const [rows, aggregateRows] = await Promise.all([
    db
      .select()
      .from(resumes)
      .where(predicate)
      .orderBy(desc(resumes.updatedAt))
      .limit(limit),
    db.select({ total: count() }).from(resumes).where(predicate),
  ]);

  return {
    items: rows.map(mapCard),
    total: aggregateRows[0]?.total ?? 0,
  };
}

export async function getResumeRecord({
  userId,
  resumeId,
  includeDeleted = false,
}: {
  userId: string;
  resumeId: string;
  includeDeleted?: boolean;
}): Promise<ResumeSnapshotDTO | null> {
  const predicates = [eq(resumes.id, resumeId), eq(resumes.userId, userId)];

  if (!includeDeleted) {
    predicates.push(isNull(resumes.deletedAt));
  }

  const [resume] = await db
    .select()
    .from(resumes)
    .where(and(...predicates))
    .limit(1);

  if (!resume) {
    return null;
  }

  const [basicsRows, sectionRows] = await Promise.all([
    db
      .select()
      .from(resumeBasics)
      .where(and(eq(resumeBasics.resumeId, resumeId), eq(resumeBasics.userId, userId)))
      .limit(1),
    db
      .select()
      .from(resumeSections)
      .where(
        and(eq(resumeSections.resumeId, resumeId), eq(resumeSections.userId, userId)),
      )
      .orderBy(asc(resumeSections.sortOrder)),
  ]);

  return {
    ...mapCard(resume),
    locale: resume.locale,
    themeSettings: resume.themeSettings,
    basics: mapBasics(basicsRows[0]),
    sections: sectionRows.map(mapSection),
    createdAt: resume.createdAt.toISOString(),
  };
}

export async function createResumeRecord({
  userId,
  title,
  templateKey,
}: CreateResumeRecordInput): Promise<ResumeSnapshotDTO> {
  const resumeId = crypto.randomUUID();
  const now = new Date();

  await db.transaction(async (tx) => {
    await tx.insert(resumes).values({
      id: resumeId,
      userId,
      title,
      templateKey,
      createdAt: now,
      updatedAt: now,
    });

    await tx.insert(resumeBasics).values({
      resumeId,
      userId,
      createdAt: now,
      updatedAt: now,
    });

    await tx.insert(resumeSections).values(
      DEFAULT_RESUME_SECTIONS.map((section) => ({
        id: crypto.randomUUID(),
        resumeId,
        userId,
        sectionKey: section.sectionKey,
        enabled: section.enabled,
        sortOrder: section.sortOrder,
        createdAt: now,
        updatedAt: now,
      })),
    );
  });

  const created = await getResumeRecord({ userId, resumeId });

  if (!created) {
    throw new Error("Created resume could not be loaded.");
  }

  return created;
}

export async function updateResumeRecord({
  userId,
  resumeId,
  title,
  templateKey,
}: UpdateResumeRecordInput): Promise<ResumeSnapshotDTO | null> {
  const changes = {
    updatedAt: new Date(),
    revision: sql`${resumes.revision} + 1`,
    ...(title !== undefined ? { title } : {}),
    ...(templateKey !== undefined ? { templateKey } : {}),
  };

  const [updated] = await db
    .update(resumes)
    .set(changes)
    .where(
      and(
        eq(resumes.id, resumeId),
        eq(resumes.userId, userId),
        isNull(resumes.deletedAt),
      ),
    )
    .returning({ id: resumes.id });

  if (!updated) {
    return null;
  }

  return getResumeRecord({ userId, resumeId });
}

export async function softDeleteResumeRecord({
  userId,
  resumeId,
}: {
  userId: string;
  resumeId: string;
}): Promise<boolean> {
  const now = new Date();

  const [deleted] = await db
    .update(resumes)
    .set({
      deletedAt: now,
      updatedAt: now,
      revision: sql`${resumes.revision} + 1`,
    })
    .where(
      and(
        eq(resumes.id, resumeId),
        eq(resumes.userId, userId),
        isNull(resumes.deletedAt),
      ),
    )
    .returning({ id: resumes.id });

  return Boolean(deleted);
}

export async function restoreResumeRecord({
  userId,
  resumeId,
}: {
  userId: string;
  resumeId: string;
}): Promise<ResumeSnapshotDTO | null> {
  const [restored] = await db
    .update(resumes)
    .set({
      deletedAt: null,
      updatedAt: new Date(),
      revision: sql`${resumes.revision} + 1`,
    })
    .where(
      and(
        eq(resumes.id, resumeId),
        eq(resumes.userId, userId),
        isNotNull(resumes.deletedAt),
      ),
    )
    .returning({ id: resumes.id });

  if (!restored) {
    return null;
  }

  return getResumeRecord({ userId, resumeId });
}

export async function duplicateResumeRecord({
  userId,
  sourceResumeId,
  title,
}: {
  userId: string;
  sourceResumeId: string;
  title: string;
}): Promise<ResumeSnapshotDTO | null> {
  const source = await getResumeRecord({
    userId,
    resumeId: sourceResumeId,
  });

  if (!source) {
    return null;
  }

  const resumeId = crypto.randomUUID();
  const now = new Date();
  const sections =
    source.sections.length > 0
      ? source.sections
      : DEFAULT_RESUME_SECTIONS.map((section) => ({
          key: section.sectionKey,
          customLabel: null,
          enabled: section.enabled,
          sortOrder: section.sortOrder,
        }));

  await db.transaction(async (tx) => {
    await tx.insert(resumes).values({
      id: resumeId,
      userId,
      title,
      templateKey: source.templateKey,
      templateVersion: source.templateVersion,
      locale: source.locale,
      revision: 1,
      themeSettings: source.themeSettings,
      createdAt: now,
      updatedAt: now,
    });

    await tx.insert(resumeBasics).values({
      resumeId,
      userId,
      ...source.basics,
      createdAt: now,
      updatedAt: now,
    });

    await tx.insert(resumeSections).values(
      sections.map((section) => ({
        id: crypto.randomUUID(),
        userId,
        resumeId,
        sectionKey: section.key,
        customLabel: section.customLabel,
        enabled: section.enabled,
        sortOrder: section.sortOrder,
        createdAt: now,
        updatedAt: now,
      })),
    );
  });

  return getResumeRecord({ userId, resumeId });
}
