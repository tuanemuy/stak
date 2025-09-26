import type { DomainEvent } from "@/core/event";
import type { UserId } from "../user/valueObject";
import type {
  ComponentCategory,
  ComponentId,
  ComponentVisibility,
  SemanticVersion,
} from "./valueObject";

export interface ComponentCreatedEvent extends DomainEvent {
  readonly eventName: "ComponentCreated";
  readonly aggregateId: ComponentId;
  readonly occurredOn: Date;
  readonly payload: {
    componentId: ComponentId;
    author: UserId;
    category: ComponentCategory;
  };
}

export function createComponentCreatedEvent(
  componentId: ComponentId,
  author: UserId,
  category: ComponentCategory,
): ComponentCreatedEvent {
  return {
    eventName: "ComponentCreated",
    aggregateId: componentId,
    occurredOn: new Date(),
    payload: {
      componentId,
      author,
      category,
    },
  };
}

export interface ComponentUpdatedEvent extends DomainEvent {
  readonly eventName: "ComponentUpdated";
  readonly aggregateId: ComponentId;
  readonly occurredOn: Date;
  readonly payload: {
    componentId: ComponentId;
    version: SemanticVersion;
    changes: string[];
  };
}

export function createComponentUpdatedEvent(
  componentId: ComponentId,
  version: SemanticVersion,
  changes: string[],
): ComponentUpdatedEvent {
  return {
    eventName: "ComponentUpdated",
    aggregateId: componentId,
    occurredOn: new Date(),
    payload: {
      componentId,
      version,
      changes,
    },
  };
}

export interface ComponentDeletedEvent extends DomainEvent {
  readonly eventName: "ComponentDeleted";
  readonly aggregateId: ComponentId;
  readonly occurredOn: Date;
  readonly payload: {
    componentId: ComponentId;
  };
}

export function createComponentDeletedEvent(
  componentId: ComponentId,
): ComponentDeletedEvent {
  return {
    eventName: "ComponentDeleted",
    aggregateId: componentId,
    occurredOn: new Date(),
    payload: {
      componentId,
    },
  };
}

export interface ComponentPublishedEvent extends DomainEvent {
  readonly eventName: "ComponentPublished";
  readonly aggregateId: ComponentId;
  readonly occurredOn: Date;
  readonly payload: {
    componentId: ComponentId;
    visibility: ComponentVisibility;
  };
}

export function createComponentPublishedEvent(
  componentId: ComponentId,
  visibility: ComponentVisibility,
): ComponentPublishedEvent {
  return {
    eventName: "ComponentPublished",
    aggregateId: componentId,
    occurredOn: new Date(),
    payload: {
      componentId,
      visibility,
    },
  };
}
