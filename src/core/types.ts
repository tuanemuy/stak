import type { DomainEvent } from "./event";

export type AggregateOperationResult<T> = {
  readonly data?: T;
  readonly events: DomainEvent[];
};
