import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { AppError } from "@/lib/errors/app-error";
import { logger } from "@/lib/observability/logger";
import { getRequestId } from "@/lib/observability/request-id";

type ApiMeta = {
  requestId: string;
  timestamp: string;
};

export async function apiSuccess<T>(data: T, status = 200) {
  const meta: ApiMeta = {
    requestId: await getRequestId(),
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(
    { data, meta },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export async function apiError({
  code,
  message,
  status,
  fields,
}: {
  code: string;
  message: string;
  status: number;
  fields?: Record<string, string[] | undefined>;
}) {
  const requestId = await getRequestId();

  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(fields ? { fields } : {}),
        requestId,
      },
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export async function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return apiError({
      code: "VALIDATION_FAILED",
      message: "The request contains invalid data.",
      status: 422,
      fields: error.flatten().fieldErrors,
    });
  }

  if (error instanceof AppError) {
    return apiError({
      code: error.code,
      message: error.message,
      status: error.statusCode,
    });
  }

  const requestId = await getRequestId();

  logger.error("Unhandled API error", {
    requestId,
    error: error instanceof Error ? error.message : "Unknown error",
  });

  return apiError({
    code: "INTERNAL_SERVER_ERROR",
    message: "The request could not be completed.",
    status: 500,
  });
}

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError({
      code: "INVALID_JSON",
      message: "The request body must contain valid JSON.",
      statusCode: 400,
    });
  }
}

export async function parseOptionalJsonBody(
  request: Request,
): Promise<Record<string, unknown>> {
  const text = await request.text();

  if (!text.trim()) {
    return {};
  }

  try {
    const value: unknown = JSON.parse(text);

    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("JSON body must be an object.");
    }

    return value as Record<string, unknown>;
  } catch {
    throw new AppError({
      code: "INVALID_JSON",
      message: "The request body must contain valid JSON.",
      statusCode: 400,
    });
  }
}
