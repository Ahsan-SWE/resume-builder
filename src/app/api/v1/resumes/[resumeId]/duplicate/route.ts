import { requireApiUser } from "@/lib/api/auth";
import { assertTrustedMutationRequest } from "@/lib/api/security";
import { apiSuccess, handleApiError, parseOptionalJsonBody } from "@/lib/api/response";
import { duplicateUserResume } from "@/lib/resumes/service";
import { duplicateResumeSchema, resumeIdSchema } from "@/lib/resumes/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    resumeId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    assertTrustedMutationRequest(request);
    const user = await requireApiUser();
    const { resumeId: rawResumeId } = await context.params;
    const sourceResumeId = resumeIdSchema.parse(rawResumeId);
    const input = duplicateResumeSchema.parse(await parseOptionalJsonBody(request));

    const resume = await duplicateUserResume({
      userId: user.id,
      sourceResumeId,
      input,
    });

    return apiSuccess(resume, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
