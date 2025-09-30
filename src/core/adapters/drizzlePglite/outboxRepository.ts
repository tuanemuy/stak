import { and, inArray, isNotNull, isNull, lt } from "drizzle-orm";
import { err, ok, type Result } from "neverthrow";
import { v7 as uuidv7 } from "uuid";
import type {
  OutboxRecord,
  OutboxRepository,
} from "@/core/domain/event/ports/outboxRepository";
import { RepositoryError, RepositoryErrorCode } from "@/core/error/adapter";
import type { DomainEvent } from "@/core/event";
import type { Executor } from "./client";
import { eventOutbox } from "./schema";

export class DrizzlePgliteOutboxRepository implements OutboxRepository {
  constructor(private readonly executor: Executor) {}

  async saveEvents(
    events: DomainEvent[],
  ): Promise<Result<void, RepositoryError>> {
    try {
      if (events.length === 0) {
        return ok(undefined);
      }

      await this.executor.insert(eventOutbox).values(
        events.map((event) => {
          // Ensure payload is a plain object that can be stored as JSONB
          const payload =
            event.payload !== null &&
            typeof event.payload === "object" &&
            !Array.isArray(event.payload)
              ? (event.payload as Record<string, unknown>)
              : { value: event.payload };

          return {
            id: uuidv7(),
            eventName: event.eventName,
            aggregateId: event.aggregateId,
            payload,
            occurredOn: event.occurredOn,
            processedAt: null,
          };
        }),
      );

      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to save events to outbox",
          error,
        ),
      );
    }
  }

  async getPendingEvents(
    limit: number,
  ): Promise<Result<OutboxRecord[], RepositoryError>> {
    try {
      const records = await this.executor
        .select()
        .from(eventOutbox)
        .where(isNull(eventOutbox.processedAt))
        .orderBy(eventOutbox.occurredOn)
        .limit(limit);

      return ok(
        records.map((record) => {
          // Validate that payload is a Record<string, unknown>
          const payload =
            record.payload !== null &&
            typeof record.payload === "object" &&
            !Array.isArray(record.payload)
              ? (record.payload as Record<string, unknown>)
              : { value: record.payload };

          return {
            id: record.id,
            eventName: record.eventName,
            aggregateId: record.aggregateId,
            payload,
            occurredOn: record.occurredOn,
            processedAt: record.processedAt,
            createdAt: record.createdAt,
          };
        }),
      );
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to get pending events from outbox",
          error,
        ),
      );
    }
  }

  async markAsProcessed(ids: string[]): Promise<Result<void, RepositoryError>> {
    try {
      if (ids.length === 0) {
        return ok(undefined);
      }

      await this.executor
        .update(eventOutbox)
        .set({ processedAt: new Date() })
        .where(inArray(eventOutbox.id, ids));

      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to mark events as processed",
          error,
        ),
      );
    }
  }

  async cleanupProcessedEvents(
    olderThan: Date,
  ): Promise<Result<void, RepositoryError>> {
    try {
      await this.executor
        .delete(eventOutbox)
        .where(
          and(
            isNotNull(eventOutbox.processedAt),
            lt(eventOutbox.processedAt, olderThan),
          ),
        );

      return ok(undefined);
    } catch (error) {
      return err(
        new RepositoryError(
          RepositoryErrorCode.OPERATION_FAILED,
          "Failed to cleanup processed events",
          error,
        ),
      );
    }
  }
}
