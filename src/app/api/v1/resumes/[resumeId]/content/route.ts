import { requireServerSession } from "@/lib/auth/session";
import {
  getResumeContentSnapshot,
  ResumeContentNotFoundError,
  ResumeRevisionConflictError,
  saveResumeContent,
} from "@/lib/phase3a/repository";
import { normalizeResumeContentUpdate } from "@/lib/phase3a/normalize";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    resumeId: string;
  }>;
};

function noStore(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(_request: Request, context: RouteContext): Promise<Response> {
  const session = await requireServerSession();
  const { resumeId } = await context.params;

  try {
    const snapshot = await getResumeContentSnapshot(session.user.id, resumeId);

    return noStore({ data: snapshot });
  } catch (error) {
    if (error instanceof ResumeContentNotFoundError) {
      return noStore(
        {
          error: {
            code: "RESUME_NOT_FOUND",
            message: "Resume not found.",
          },
        },
        404,
      );
    }

    throw error;
  }
}

export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  const session = await requireServerSession();
  const { resumeId } = await context.params;

  const rawBody = await request.text();

  if (rawBody.length > 262_144) {
    return noStore(
      {
        error: {
          code: "REQUEST_TOO_LARGE",
          message: "Resume content request is too large.",
        },
      },
      413,
    );
  }

  let parsedBody: unknown;

  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return noStore(
      {
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON.",
        },
      },
      400,
    );
  }

  const update = normalizeResumeContentUpdate(parsedBody);

  if (!update) {
    return noStore(
      {
        error: {
          code: "INVALID_RESUME_CONTENT",
          message: "Resume content or expected revision is invalid.",
        },
      },
      400,
    );
  }

  try {
    const snapshot = await saveResumeContent(session.user.id, resumeId, update);

    return noStore({ data: snapshot });
  } catch (error) {
    if (error instanceof ResumeContentNotFoundError) {
      return noStore(
        {
          error: {
            code: "RESUME_NOT_FOUND",
            message: "Resume not found.",
          },
        },
        404,
      );
    }

    if (error instanceof ResumeRevisionConflictError) {
      return noStore(
        {
          error: {
            code: "RESUME_REVISION_CONFLICT",
            message: error.message,
          },
        },
        409,
      );
    }

    throw error;
  }
}
