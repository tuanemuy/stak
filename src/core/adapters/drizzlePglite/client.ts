import { PGlite } from "@electric-sql/pglite";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import type { PgTransaction } from "drizzle-orm/pg-core";
import type { PgliteQueryResultHKT } from "drizzle-orm/pglite";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import * as schema from "./schema";

export type Database = PgliteDatabase<typeof schema> & {
  $client: PGlite;
};

export type Transaction = PgTransaction<
  PgliteQueryResultHKT,
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>;

export type Executor = Database | Transaction;

export async function getDatabase(directory: string) {
  const client = new PGlite(directory);
  // Wait for PGLite to be ready
  await client.waitReady;
  const db = drizzle({
    client,
    schema,
  });
  return Object.assign(db, { $client: client });
}

export class TransactionError extends Error {
  override readonly name = "TransactionError";

  constructor(message: string, cause?: unknown) {
    super(message);
    this.cause = cause;
  }
}

interface DatabaseError {
  code: string;
}

export function isDatabaseError(value: unknown): value is DatabaseError {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  if ("code" in value) {
    return true;
  }

  return false;
}
