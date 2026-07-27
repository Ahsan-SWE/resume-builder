import "server-only";

import { AppError } from "@/lib/errors/app-error";
import {
  createResumeRecord,
  duplicateResumeRecord,
  getResumeRecord,
  listResumeRecords,
  restoreResumeRecord,
  softDeleteResumeRecord,
  updateResumeRecord,
} from "@/lib/resumes/repository";
import type {
  CreateResumeInput,
  DuplicateResumeInput,
  UpdateResumeInput,
} from "@/lib/resumes/validation";
import type { ResumeStatus } from "@/lib/resumes/types";
import { writeResumeAuditEvent } from "@/lib/resumes/audit";
import { buildDuplicateResumeTitle } from "@/lib/resumes/naming";

function notFoundError() {
  return new AppError({
    code: "RESUME_NOT_FOUND",
    message: "The requested resume was not found.",
    statusCode: 404,
  });
}

export async function listUserResumes({
  userId,
  status = "active",
  limit = 50,
}: {
  userId: string;
  status?: ResumeStatus;
  limit?: number;
}) {
  return listResumeRecords({ userId, status, limit });
}

export async function getUserResume({
  userId,
  resumeId,
  includeDeleted = false,
}: {
  userId: string;
  resumeId: string;
  includeDeleted?: boolean;
}) {
  const resume = await getResumeRecord({
    userId,
    resumeId,
    includeDeleted,
  });

  if (!resume) {
    throw notFoundError();
  }

  return resume;
}

export async function createUserResume({
  userId,
  input,
}: {
  userId: string;
  input: CreateResumeInput;
}) {
  const resume = await createResumeRecord({
    userId,
    title: input.title,
    templateKey: input.templateKey,
  });

  await writeResumeAuditEvent({
    action: "resume.created",
    userId,
    resumeId: resume.id,
  });

  return resume;
}

export async function updateUserResume({
  userId,
  resumeId,
  input,
}: {
  userId: string;
  resumeId: string;
  input: UpdateResumeInput;
}) {
  const resume = await updateResumeRecord({
    userId,
    resumeId,
    ...input,
  });

  if (!resume) {
    throw notFoundError();
  }

  await writeResumeAuditEvent({
    action: "resume.updated",
    userId,
    resumeId,
    metadata: {
      fields: Object.keys(input),
    },
  });

  return resume;
}

export async function deleteUserResume({
  userId,
  resumeId,
}: {
  userId: string;
  resumeId: string;
}) {
  const deleted = await softDeleteResumeRecord({ userId, resumeId });

  if (!deleted) {
    throw notFoundError();
  }

  await writeResumeAuditEvent({
    action: "resume.deleted",
    userId,
    resumeId,
  });
}

export async function restoreUserResume({
  userId,
  resumeId,
}: {
  userId: string;
  resumeId: string;
}) {
  const resume = await restoreResumeRecord({ userId, resumeId });

  if (!resume) {
    throw notFoundError();
  }

  await writeResumeAuditEvent({
    action: "resume.restored",
    userId,
    resumeId,
  });

  return resume;
}

export async function duplicateUserResume({
  userId,
  sourceResumeId,
  input,
}: {
  userId: string;
  sourceResumeId: string;
  input: DuplicateResumeInput;
}) {
  const source = await getUserResume({
    userId,
    resumeId: sourceResumeId,
  });

  const defaultTitle = buildDuplicateResumeTitle(source.title);
  const resume = await duplicateResumeRecord({
    userId,
    sourceResumeId,
    title: input.title ?? defaultTitle,
  });

  if (!resume) {
    throw notFoundError();
  }

  await writeResumeAuditEvent({
    action: "resume.duplicated",
    userId,
    resumeId: resume.id,
    metadata: {
      sourceResumeId,
    },
  });

  return resume;
}
