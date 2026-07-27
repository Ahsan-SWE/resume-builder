import "server-only";

import { AppError } from "@/lib/errors/app-error";
import { getServerSession } from "@/lib/auth/session";

export async function requireApiUser() {
  const session = await getServerSession();

  if (!session) {
    throw new AppError({
      code: "AUTHENTICATION_REQUIRED",
      message: "You must sign in to continue.",
      statusCode: 401,
    });
  }

  return session.user;
}
