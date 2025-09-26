import { err, ok, type Result } from "neverthrow";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/core/error/application";
import type { DomainEvent } from "./";

export type EventHandler<T extends DomainEvent = DomainEvent> = (
  event: T,
) => Promise<Result<void, ApplicationError>>;

export type EventBus = {
  readonly handlers: Record<string, EventHandler[]>;
};

export function createEventBus(
  handlers?: Record<string, EventHandler[]>,
): EventBus {
  return {
    handlers: handlers ?? {},
  };
}

export function registerHandlers(
  bus: EventBus,
  eventName: string,
  handlers: EventHandler[],
): EventBus {
  return {
    handlers: {
      ...bus.handlers,
      [eventName]: [...(bus.handlers[eventName] ?? []), ...handlers],
    },
  };
}

export async function dispatchEvent(
  bus: EventBus,
  event: DomainEvent,
): Promise<Result<void, ApplicationError[]>> {
  const handlers = bus.handlers[event.eventName] ?? [];

  const results = await Promise.allSettled(
    handlers.map((handler) => handler(event)),
  );

  const errors = results
    .map((r) => {
      if (r.status === "rejected") {
        return new ApplicationError(
          ApplicationErrorCode.UNEXPECTED,
          "Event handler failed",
          r.reason,
        );
      }
      if (r.value.isErr()) {
        return r.value.error;
      }
      return undefined;
    })
    .filter((e): e is ApplicationError => e !== undefined);

  if (errors.length > 0) {
    return err(errors);
  }
  return ok(undefined);
}

export async function dispatchEvents(
  bus: EventBus,
  events: DomainEvent[],
): Promise<Result<void, ApplicationError[]>> {
  const allErrors: ApplicationError[] = [];

  for (const event of events) {
    const result = await dispatchEvent(bus, event);
    if (result.isErr()) {
      allErrors.push(...result.error);
    }
  }

  if (allErrors.length > 0) {
    return err(allErrors);
  }
  return ok(undefined);
}
