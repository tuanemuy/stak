import type { DomainEvent } from "./event";

export type AggregateOperationResult<T> = {
  readonly data: T;
  readonly events: DomainEvent[];
};

export type AggregateDeleteResult = {
  readonly events: DomainEvent[];
};
