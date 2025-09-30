import type { DomainEvent } from "@/core/event";
import type { UserId } from "../user/valueObject";
import type { ComponentId, ComponentName } from "./valueObject";

export interface ComponentCreatedEvent
  extends DomainEvent<{
    componentId: ComponentId;
    ownerId: UserId;
    name: ComponentName;
    createdAt: Date;
  }> {
  readonly eventName: "ComponentCreated";
  payload: {
    componentId: ComponentId;
    ownerId: UserId;
    name: ComponentName;
    createdAt: Date;
  };
}

export function createComponentCreatedEvent(
  componentId: ComponentId,
  ownerId: UserId,
  name: ComponentName,
  createdAt: Date,
): ComponentCreatedEvent {
  return {
    eventName: "ComponentCreated",
    aggregateId: componentId,
    occurredOn: createdAt,
    payload: { componentId, ownerId, name, createdAt },
  };
}

export interface ComponentPublishedEvent
  extends DomainEvent<{
    componentId: ComponentId;
    ownerId: UserId;
    name: ComponentName;
    publishedAt: Date;
  }> {
  readonly eventName: "ComponentPublished";
  payload: {
    componentId: ComponentId;
    ownerId: UserId;
    name: ComponentName;
    publishedAt: Date;
  };
}

export function createComponentPublishedEvent(
  componentId: ComponentId,
  ownerId: UserId,
  name: ComponentName,
  publishedAt: Date,
): ComponentPublishedEvent {
  return {
    eventName: "ComponentPublished",
    aggregateId: componentId,
    occurredOn: publishedAt,
    payload: { componentId, ownerId, name, publishedAt },
  };
}

export interface ComponentDeletedEvent
  extends DomainEvent<{
    componentId: ComponentId;
    ownerId: UserId;
    deletedAt: Date;
  }> {
  readonly eventName: "ComponentDeleted";
  payload: {
    componentId: ComponentId;
    ownerId: UserId;
    deletedAt: Date;
  };
}

export function createComponentDeletedEvent(
  componentId: ComponentId,
  ownerId: UserId,
  deletedAt: Date,
): ComponentDeletedEvent {
  return {
    eventName: "ComponentDeleted",
    aggregateId: componentId,
    occurredOn: deletedAt,
    payload: { componentId, ownerId, deletedAt },
  };
}
