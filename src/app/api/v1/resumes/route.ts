import { requireApiUser } from "@/lib/api/auth";
import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api/response";
import { assertTrustedMutationRequest } from "@/lib/api/security";
import { createUserResume, listUserResumes } from "@/lib/resumes/service";
import { createResumeSchema, listResumesQuerySchema } from "@/lib/resumes/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireApiUser();
    const url = new URL(request.url);
    const query = listResumesQuerySchema.parse({
      status: url.searchParams.get("status") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });

    const result = await listUserResumes({
      userId: user.id,
      status: query.status,
      limit: query.limit,
    });

    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedMutationRequest(request);
    const user = await requireApiUser();
    const input = createResumeSchema.parse(await parseJsonBody(request));
    const resume = await createUserResume({
      userId: user.id,
      input,
    });

    return apiSuccess(resume, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
