import "server-only";

import { db } from "@/lib/db";
import { auditLogs } from "@/lib/db/schema";
import { logger } from "@/lib/observability/logger";

type ResumeAuditInput = {
  action: string;
  userId: string;
  resumeId: string;
  metadata?: Record<string, unknown>;
};

export async function writeResumeAuditEvent({
  action,
  userId,
  resumeId,
  metadata = {},
}: ResumeAuditInput) {
  try {
    await db.insert(auditLogs).values({
      action,
      userId,
      actorType: "user",
      metadata: {
        resumeId,
        ...metadata,
      },
    });
  } catch (error) {
    logger.error("Unable to write resume audit event", {
      action,
      resumeId,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
