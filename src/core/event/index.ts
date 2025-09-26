export * from "./eventBus";

export interface DomainEvent<T = unknown> {
  readonly occurredOn: Date;
  readonly aggregateId: string;
  readonly eventName: string;
  readonly payload: T;
}
