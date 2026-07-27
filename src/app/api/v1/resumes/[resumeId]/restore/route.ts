import { requireApiUser } from "@/lib/api/auth";
import { assertTrustedMutationRequest } from "@/lib/api/security";
import { apiSuccess, handleApiError } from "@/lib/api/response";
import { restoreUserResume } from "@/lib/resumes/service";
import { resumeIdSchema } from "@/lib/resumes/validation";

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
    const resumeId = resumeIdSchema.parse(rawResumeId);
    const resume = await restoreUserResume({
      userId: user.id,
      resumeId,
    });

    return apiSuccess(resume);
  } catch (error) {
    return handleApiError(error);
  }
}
