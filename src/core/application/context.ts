import type {
  Database,
  Transaction,
} from "@/core/adapters/drizzlePglite/client";
import type { ComponentRepository } from "@/core/domain/component/ports/componentRepository";
import type { ComponentVersionRepository } from "@/core/domain/component/ports/componentVersionRepository";
import type { OutboxRepository } from "@/core/domain/event/ports/outboxRepository";
import type { ImageUploadService } from "@/core/domain/imageUpload/ports/imageUploadService";
import type { PageRepository } from "@/core/domain/page/ports/pageRepository";
import type { PageVersionRepository } from "@/core/domain/page/ports/pageVersionRepository";
import type { ProjectRepository } from "@/core/domain/project/ports/projectRepository";
import type { EmailService } from "@/core/domain/user/ports/emailService";
import type { PasswordHashService } from "@/core/domain/user/ports/passwordHashService";
import type { PasswordResetTokenRepository } from "@/core/domain/user/ports/passwordResetTokenRepository";
import type { TokenService } from "@/core/domain/user/ports/tokenService";
import type { UserRepository } from "@/core/domain/user/ports/userRepository";
import type { EventBus } from "@/core/event";

export type Logger = {
  info: (message: string, meta?: unknown) => void;
  error: (message: string, error?: unknown) => void;
  warn: (message: string, meta?: unknown) => void;
};

export type Context = {
  readonly db: Database;
  readonly outboxRepository: OutboxRepository;
  readonly userRepository: UserRepository;
  readonly passwordResetTokenRepository: PasswordResetTokenRepository;
  readonly componentRepository: ComponentRepository;
  readonly componentVersionRepository: ComponentVersionRepository;
  readonly projectRepository: ProjectRepository;
  readonly pageRepository: PageRepository;
  readonly pageVersionRepository: PageVersionRepository;
  readonly passwordHashService: PasswordHashService;
  readonly tokenService: TokenService;
  readonly emailService: EmailService;
  readonly imageUploadService: ImageUploadService;
  readonly eventBus: EventBus;
  readonly logger?: Logger;
  readonly withTransaction: (tx: Transaction) => TransactionContext;
};

export type TransactionContext = Omit<Context, "db" | "withTransaction">;

export type ApplicationContext = Context | TransactionContext;
