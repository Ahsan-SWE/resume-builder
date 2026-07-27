import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { getServerEnv } from "@/lib/env/server";

import { schema } from "./schema";

const globalForDatabase = globalThis as typeof globalThis & {
  resumeBuilderPool?: Pool;
};

const pool =
  globalForDatabase.resumeBuilderPool ??
  new Pool({
    connectionString: getServerEnv().DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.resumeBuilderPool = pool;
}

export const db = drizzle({
  client: pool,
  schema,
});
