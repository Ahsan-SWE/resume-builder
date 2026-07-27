import { NextResponse } from "next/server";

import { checkDatabaseConnection } from "@/lib/db/health";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await checkDatabaseConnection();

    return NextResponse.json(
      {
        status: "ok",
        version: process.env.npm_package_version ?? "unknown",
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json(
      {
        status: "unavailable",
        version: process.env.npm_package_version ?? "unknown",
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
