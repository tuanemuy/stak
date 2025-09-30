import type { Result } from "neverthrow";
import * as z from "zod";
import type { ValidationError } from "@/core/error/domain";
import { validate } from "@/lib/validation";
import type {
  AggregateId,
  EventName,
  EventOutboxId,
  EventPayload,
} from "./valueObject";
import {
  aggregateIdSchema,
  eventNameSchema,
  eventOutboxIdSchema,
  eventPayloadSchema,
} from "./valueObject";

export type EventOutbox = Readonly<{
  id: EventOutboxId;
  eventName: EventName;
  aggregateId: AggregateId;
  payload: EventPayload;
  occurredOn: Date;
  processedAt: Date | null;
  createdAt: Date;
}>;

const eventOutboxSchema = z
  .object({
    id: eventOutboxIdSchema,
    eventName: eventNameSchema,
    aggregateId: aggregateIdSchema,
    payload: eventPayloadSchema,
    occurredOn: z
      .date()
      .refine(
        (date) => date <= new Date(),
        "occurredOn cannot be a future date",
      ),
    processedAt: z.date().nullable(),
    createdAt: z.date(),
  })
  .refine(
    (data) => !data.processedAt || data.processedAt >= data.occurredOn,
    "processedAt must be after or equal to occurredOn",
  );

export function reconstructEventOutbox(data: {
  id: string;
  eventName: string;
  aggregateId: string;
  payload: unknown;
  occurredOn: Date;
  processedAt: Date | null;
  createdAt: Date;
}): Result<EventOutbox, ValidationError> {
  return validate(eventOutboxSchema, data);
}

export type CreateEventOutboxInput = {
  id: string;
  eventName: string;
  aggregateId: string;
  payload: unknown;
  occurredOn: Date;
  processedAt?: Date | null;
  createdAt?: Date;
};

export function createEventOutbox(
  input: CreateEventOutboxInput,
): Result<EventOutbox, ValidationError> {
  const createEventOutboxInputSchema = z
    .object({
      id: eventOutboxIdSchema,
      eventName: eventNameSchema,
      aggregateId: aggregateIdSchema,
      payload: eventPayloadSchema,
      occurredOn: z
        .date()
        .refine(
          (date) => date <= new Date(),
          "occurredOn cannot be a future date",
        ),
      processedAt: z.date().nullable(),
      createdAt: z.date(),
    })
    .refine(
      (data) => !data.processedAt || data.processedAt >= data.occurredOn,
      "processedAt must be after or equal to occurredOn",
    );

  return validate(createEventOutboxInputSchema, {
    id: input.id,
    eventName: input.eventName,
    aggregateId: input.aggregateId,
    payload: input.payload,
    occurredOn: input.occurredOn,
    processedAt: input.processedAt ?? null,
    createdAt: input.createdAt ?? new Date(),
  });
}
