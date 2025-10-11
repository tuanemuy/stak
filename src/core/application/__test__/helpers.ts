import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BcryptPasswordHashService } from "@/core/adapters/bcrypt/passwordHashService";
import {
  type Database,
  getDatabase,
} from "@/core/adapters/drizzlePglite/client";
import { DrizzlePgliteComponentRepository } from "@/core/adapters/drizzlePglite/componentRepository";
import { DrizzlePgliteComponentVersionRepository } from "@/core/adapters/drizzlePglite/componentVersionRepository";
import { migrate } from "@/core/adapters/drizzlePglite/migrate";
import { DrizzlePgliteOutboxRepository } from "@/core/adapters/drizzlePglite/outboxRepository";
import { DrizzlePglitePageRepository } from "@/core/adapters/drizzlePglite/pageRepository";
import { DrizzlePglitePageVersionRepository } from "@/core/adapters/drizzlePglite/pageVersionRepository";
import { DrizzlePglitePasswordResetTokenRepository } from "@/core/adapters/drizzlePglite/passwordResetTokenRepository";
import { DrizzlePgliteProjectRepository } from "@/core/adapters/drizzlePglite/projectRepository";
import { DrizzlePgliteUserRepository } from "@/core/adapters/drizzlePglite/userRepository";
import { JwtTokenService } from "@/core/adapters/jwt/tokenService";
import { MockEmailService } from "@/core/adapters/mock/emailService";
import { MockImageUploadService } from "@/core/adapters/mock/imageUploadService";
import { createEventBus } from "@/core/event";
import type { Context } from "../context";

export type TestDatabaseType = "memory" | "file";

export interface TestDatabaseCleanup {
  cleanup: () => Promise<void>;
}

/**
 * Create and initialize a test database with schema
 * @param type - "memory" for in-memory database, "file" for temporary file-based database
 */
export async function createTestDatabase(
  type: TestDatabaseType = "memory",
): Promise<Database & TestDatabaseCleanup> {
  let dbPath: string;

  if (type === "memory") {
    dbPath = "memory://";
  } else {
    // Create a temporary directory for the database
    const tempDir = await mkdtemp(join(tmpdir(), "pglite-test-"));
    dbPath = tempDir;
  }

  const db = await getDatabase(dbPath);
  await migrate(db);

  const cleanup = async () => {
    try {
      // Close database connection first
      await db.$client.close();
    } catch (error) {
      console.warn("Failed to close database connection:", error);
    }

    // Clean up temporary directory for file-based databases
    if (type === "file") {
      try {
        const tempDir = dbPath;
        await rm(tempDir, { recursive: true, force: true });
      } catch (error) {
        console.warn(`Failed to cleanup test database at ${dbPath}:`, error);
      }
    }
  };

  return Object.assign(db, { cleanup });
}

/**
 * Create a complete test context with all dependencies
 * @param dbType - "memory" for in-memory database, "file" for temporary file-based database
 */
export async function createTestContext(
  dbType: TestDatabaseType = "file",
): Promise<Context & TestDatabaseCleanup> {
  const db = await createTestDatabase(dbType);

  const userRepository = new DrizzlePgliteUserRepository(db);
  const passwordResetTokenRepository =
    new DrizzlePglitePasswordResetTokenRepository(db);
  const outboxRepository = new DrizzlePgliteOutboxRepository(db);
  const componentRepository = new DrizzlePgliteComponentRepository(db);
  const componentVersionRepository =
    new DrizzlePgliteComponentVersionRepository(db);
  const projectRepository = new DrizzlePgliteProjectRepository(db);
  const pageRepository = new DrizzlePglitePageRepository(db);
  const pageVersionRepository = new DrizzlePglitePageVersionRepository(db);
  const passwordHashService = new BcryptPasswordHashService();
  const tokenService = new JwtTokenService(
    "test-session-secret",
    "test-refresh-secret",
  );
  const emailService = new MockEmailService();
  const imageUploadService = new MockImageUploadService();
  const eventBus = createEventBus();

  const context: Context & TestDatabaseCleanup = {
    db,
    userRepository,
    passwordResetTokenRepository,
    outboxRepository,
    componentRepository,
    componentVersionRepository,
    projectRepository,
    pageRepository,
    pageVersionRepository,
    passwordHashService,
    tokenService,
    emailService,
    imageUploadService,
    eventBus,
    withTransaction: (tx) => ({
      userRepository: new DrizzlePgliteUserRepository(tx),
      passwordResetTokenRepository:
        new DrizzlePglitePasswordResetTokenRepository(tx),
      outboxRepository: new DrizzlePgliteOutboxRepository(tx),
      componentRepository: new DrizzlePgliteComponentRepository(tx),
      componentVersionRepository: new DrizzlePgliteComponentVersionRepository(
        tx,
      ),
      projectRepository: new DrizzlePgliteProjectRepository(tx),
      pageRepository: new DrizzlePglitePageRepository(tx),
      pageVersionRepository: new DrizzlePglitePageVersionRepository(tx),
      passwordHashService,
      tokenService,
      emailService,
      imageUploadService,
      eventBus,
    }),
    cleanup: db.cleanup,
  };

  return context;
}
