import "server-only";

import { AppError } from "@/lib/errors/app-error";

const MAX_JSON_BODY_BYTES = 256 * 1024;

export function assertTrustedMutationRequest(request: Request) {
  const origin = request.headers.get("origin");

  if (origin && origin !== new URL(request.url).origin) {
    throw new AppError({
      code: "ORIGIN_NOT_ALLOWED",
      message: "The request origin is not allowed.",
      statusCode: 403,
    });
  }

  const contentLength = request.headers.get("content-length");

  if (
    contentLength &&
    Number.isFinite(Number(contentLength)) &&
    Number(contentLength) > MAX_JSON_BODY_BYTES
  ) {
    throw new AppError({
      code: "REQUEST_TOO_LARGE",
      message: "The request body is too large.",
      statusCode: 413,
    });
  }
}
