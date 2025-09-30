import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { DomainEvent } from "@/core/event";

export interface OutboxRecord {
  id: string;
  eventName: string;
  aggregateId: string;
  payload: Record<string, unknown>;
  occurredOn: Date;
  processedAt: Date | null;
  createdAt: Date;
}

export interface OutboxRepository {
  saveEvents(events: DomainEvent[]): Promise<Result<void, RepositoryError>>;

  getPendingEvents(
    limit: number,
  ): Promise<Result<OutboxRecord[], RepositoryError>>;

  markAsProcessed(ids: string[]): Promise<Result<void, RepositoryError>>;

  cleanupProcessedEvents(
    olderThan: Date,
  ): Promise<Result<void, RepositoryError>>;
}
