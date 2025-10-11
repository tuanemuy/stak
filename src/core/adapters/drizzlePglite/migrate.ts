import * as path from "node:path";
import { migrate as pgliteMigrate } from "drizzle-orm/pglite/migrator";

import type { Database } from "./client";

export async function migrate(db: Database) {
  await pgliteMigrate(db, {
    migrationsFolder: path.join(__dirname, "migrations"),
  });
}
