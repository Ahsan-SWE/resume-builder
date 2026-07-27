import { requireApiUser } from "@/lib/api/auth";
import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api/response";
import { assertTrustedMutationRequest } from "@/lib/api/security";
import { deleteUserResume, getUserResume, updateUserResume } from "@/lib/resumes/service";
import { resumeIdSchema, updateResumeSchema } from "@/lib/resumes/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    resumeId: string;
  }>;
};

async function parseResumeId(context: RouteContext) {
  const { resumeId } = await context.params;
  return resumeIdSchema.parse(resumeId);
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireApiUser();
    const resumeId = await parseResumeId(context);
    const resume = await getUserResume({
      userId: user.id,
      resumeId,
    });

    return apiSuccess(resume);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    assertTrustedMutationRequest(request);
    const user = await requireApiUser();
    const resumeId = await parseResumeId(context);
    const input = updateResumeSchema.parse(await parseJsonBody(request));
    const resume = await updateUserResume({
      userId: user.id,
      resumeId,
      input,
    });

    return apiSuccess(resume);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    assertTrustedMutationRequest(request);
    const user = await requireApiUser();
    const resumeId = await parseResumeId(context);

    await deleteUserResume({
      userId: user.id,
      resumeId,
    });

    return new Response(null, {
      status: 204,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
