import "server-only";

import { db } from "@/lib/db";
import { auditLogs } from "@/lib/db/schema";
import { logger } from "@/lib/observability/logger";

type AuthAuditInput = {
  action: string;
  userId?: string | null;
  metadata?: Record<string, unknown>;
};

export async function writeAuthAuditEvent({
  action,
  userId,
  metadata = {},
}: AuthAuditInput) {
  try {
    await db.insert(auditLogs).values({
      action,
      userId: userId ?? null,
      actorType: userId ? "user" : "system",
      metadata,
    });
  } catch (error) {
    logger.error("Unable to write authentication audit event", {
      action,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
