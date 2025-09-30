import type { Result } from "neverthrow";
import { z } from "zod";
import type { ValidationError } from "@/core/error/domain";
import { validate } from "@/lib/validation";

// EventOutboxId
export const eventOutboxIdSchema = z.string().min(1).brand<"EventOutboxId">();
export type EventOutboxId = z.infer<typeof eventOutboxIdSchema>;

export function createEventOutboxId(
  id: string,
): Result<EventOutboxId, ValidationError> {
  return validate(eventOutboxIdSchema, id);
}

// EventName
export const eventNameSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[A-Za-z_]+$/, "EventName must contain only letters and underscores")
  .brand<"EventName">();

export type EventName = z.infer<typeof eventNameSchema>;

export function createEventName(
  name: string,
): Result<EventName, ValidationError> {
  return validate(eventNameSchema, name);
}

// AggregateId
export const aggregateIdSchema = z.string().min(1).brand<"AggregateId">();
export type AggregateId = z.infer<typeof aggregateIdSchema>;

export function createAggregateId(
  id: string,
): Result<AggregateId, ValidationError> {
  return validate(aggregateIdSchema, id);
}

// EventPayload
const MAX_PAYLOAD_SIZE = 1024 * 1024; // 1MB

export const eventPayloadSchema = z
  .record(z.string(), z.unknown())
  .refine(
    (payload) => {
      try {
        const jsonString = JSON.stringify(payload);
        return jsonString.length <= MAX_PAYLOAD_SIZE;
      } catch {
        return false;
      }
    },
    {
      message: `EventPayload size exceeds maximum of ${MAX_PAYLOAD_SIZE} bytes`,
    },
  )
  .brand<"EventPayload">();
export type EventPayload = z.infer<typeof eventPayloadSchema>;

export function createEventPayload(
  payload: unknown,
): Result<EventPayload, ValidationError> {
  return validate(eventPayloadSchema, payload);
}
