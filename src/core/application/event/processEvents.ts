import { err, ok, type Result } from "neverthrow";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { ApplicationContext } from "../context";

export type ProcessEventsOutput = {
  processedCount: number;
  failedCount: number;
};

export async function processEvents(
  context: ApplicationContext,
  limit = 100,
): Promise<Result<ProcessEventsOutput, ApplicationError>> {
  const { outboxRepository, logger } = context;

  // Get pending events
  const pendingEventsResult = await outboxRepository.getPendingEvents(limit);

  if (pendingEventsResult.isErr()) {
    return err(
      new ApplicationError(
        ApplicationErrorCode.UNEXPECTED,
        "Failed to get pending events",
        pendingEventsResult.error,
      ),
    );
  }

  const events = pendingEventsResult.value;

  if (events.length === 0) {
    return ok({ processedCount: 0, failedCount: 0 });
  }

  let processedCount = 0;
  let failedCount = 0;
  const processedIds: string[] = [];

  // Process each event
  for (const eventRecord of events) {
    try {
      // Convert OutboxRecord to DomainEvent
      const event = {
        eventName: eventRecord.eventName,
        aggregateId: eventRecord.aggregateId,
        payload: eventRecord.payload,
        occurredOn: eventRecord.occurredOn,
      };

      // Dispatch to registered handlers
      const handlers = context.eventBus.handlers[event.eventName] ?? [];
      const dispatchResult =
        handlers.length > 0
          ? await Promise.allSettled(handlers.map((handler) => handler(event)))
          : [];

      // Check for handler errors
      const hasErrors = dispatchResult.some(
        (r: PromiseSettledResult<Result<void, ApplicationError>>) =>
          r.status === "rejected" ||
          (r.status === "fulfilled" && r.value.isErr()),
      );

      if (hasErrors) {
        failedCount++;
        logger?.error(`Failed to process event ${eventRecord.id}`, {
          eventName: event.eventName,
          aggregateId: event.aggregateId,
        });
      } else {
        processedIds.push(eventRecord.id);
        processedCount++;
      }
    } catch (error) {
      failedCount++;
      logger?.error(
        `Unexpected error processing event ${eventRecord.id}`,
        error,
      );
    }
  }

  // Mark successfully processed events
  if (processedIds.length > 0) {
    const markResult = await outboxRepository.markAsProcessed(processedIds);

    if (markResult.isErr()) {
      return err(
        new ApplicationError(
          ApplicationErrorCode.UNEXPECTED,
          "Failed to mark events as processed",
          markResult.error,
        ),
      );
    }
  }

  return ok({ processedCount, failedCount });
}
