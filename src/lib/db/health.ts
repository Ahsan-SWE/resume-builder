import "server-only";

import { sql } from "drizzle-orm";

import { db } from "@/lib/db";

export async function checkDatabaseConnection() {
  await db.execute(sql`select 1 as ok`);
}
