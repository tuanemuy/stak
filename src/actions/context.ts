import { BcryptPasswordHashService } from "@/core/adapters/bcrypt/passwordHashService";
import {
  type Database,
  getDatabase,
} from "@/core/adapters/drizzlePglite/client";
import { DrizzlePgliteComponentRepository } from "@/core/adapters/drizzlePglite/componentRepository";
import { DrizzlePgliteComponentVersionRepository } from "@/core/adapters/drizzlePglite/componentVersionRepository";
import { DrizzlePgliteOutboxRepository } from "@/core/adapters/drizzlePglite/outboxRepository";
import { DrizzlePglitePageRepository } from "@/core/adapters/drizzlePglite/pageRepository";
import { DrizzlePglitePageVersionRepository } from "@/core/adapters/drizzlePglite/pageVersionRepository";
import { DrizzlePglitePasswordResetTokenRepository } from "@/core/adapters/drizzlePglite/passwordResetTokenRepository";
import { DrizzlePgliteProjectRepository } from "@/core/adapters/drizzlePglite/projectRepository";
import { DrizzlePgliteUserRepository } from "@/core/adapters/drizzlePglite/userRepository";
import { JwtTokenService } from "@/core/adapters/jwt/tokenService";
import { MockEmailService } from "@/core/adapters/mock/emailService";
import { MockImageUploadService } from "@/core/adapters/mock/imageUploadService";
import type { Context } from "@/core/application/context";
import { createEventBus } from "@/core/event";

let dbInstance: Database | null = null;
let contextInstance: Context | null = null;

async function initializeDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = process.env.DATABASE_PATH || "./data/db";
  dbInstance = await getDatabase(dbPath);
  return dbInstance;
}

export async function getContext(): Promise<Context> {
  if (contextInstance) {
    return contextInstance;
  }

  const db = await initializeDatabase();

  // Initialize repositories
  const outboxRepository = new DrizzlePgliteOutboxRepository(db);
  const userRepository = new DrizzlePgliteUserRepository(db);
  const passwordResetTokenRepository =
    new DrizzlePglitePasswordResetTokenRepository(db);
  const componentRepository = new DrizzlePgliteComponentRepository(db);
  const componentVersionRepository =
    new DrizzlePgliteComponentVersionRepository(db);
  const projectRepository = new DrizzlePgliteProjectRepository(db);
  const pageRepository = new DrizzlePglitePageRepository(db);
  const pageVersionRepository = new DrizzlePglitePageVersionRepository(db);

  // Initialize services
  const passwordHashService = new BcryptPasswordHashService();
  const tokenService = new JwtTokenService(
    process.env.JWT_SESSION_SECRET ||
      "development-session-secret-key-change-in-production",
    process.env.JWT_REFRESH_SECRET ||
      "development-refresh-secret-key-change-in-production",
  );
  const emailService = new MockEmailService();
  const imageUploadService = new MockImageUploadService();

  // Initialize event bus
  const eventBus = createEventBus();

  contextInstance = {
    db,
    outboxRepository,
    userRepository,
    passwordResetTokenRepository,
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
      outboxRepository: new DrizzlePgliteOutboxRepository(tx),
      userRepository: new DrizzlePgliteUserRepository(tx),
      passwordResetTokenRepository:
        new DrizzlePglitePasswordResetTokenRepository(tx),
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
  };

  return contextInstance;
}

// Export a singleton instance for use in Server Actions
export const context = await getContext();
