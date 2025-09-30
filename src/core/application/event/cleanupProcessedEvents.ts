import { err, ok, type Result } from "neverthrow";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ApplicationContext } from "../context";

export async function cleanupProcessedEvents(
  context: ApplicationContext,
  daysOld = 7,
): Promise<Result<void, ApplicationError>> {
  const { outboxRepository, logger } = context;

  // Calculate the threshold date (7 days ago by default)
  const olderThan = new Date();
  olderThan.setDate(olderThan.getDate() - daysOld);

  const cleanupResult =
    await outboxRepository.cleanupProcessedEvents(olderThan);

  if (cleanupResult.isErr()) {
    logger?.error("Failed to cleanup processed events", cleanupResult.error);
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to cleanup processed events",
        cleanupResult.error,
      ),
    );
  }

  logger?.info(
    `Cleaned up processed events older than ${olderThan.toISOString()}`,
  );

  return ok(undefined);
}
