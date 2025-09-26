import type { DomainEvent } from "@/core/event";
import type { ComponentId } from "../component/valueObject";
import type { PageId } from "../page/valueObject";
import type { UserId } from "../user/valueObject";
import type { SessionId } from "./valueObject";

export interface ComponentAddedEvent extends DomainEvent {
  readonly eventName: "ComponentAdded";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    componentId: ComponentId;
    nodeId: string;
    userId: UserId;
  };
}

export function createComponentAddedEvent(
  pageId: PageId,
  componentId: ComponentId,
  nodeId: string,
  userId: UserId,
): ComponentAddedEvent {
  return {
    eventName: "ComponentAdded",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      componentId,
      nodeId,
      userId,
    },
  };
}

export interface ComponentUpdatedEvent extends DomainEvent {
  readonly eventName: "ComponentUpdated";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    nodeId: string;
    changes: string[];
    userId: UserId;
  };
}

export function createComponentUpdatedEvent(
  pageId: PageId,
  nodeId: string,
  changes: string[],
  userId: UserId,
): ComponentUpdatedEvent {
  return {
    eventName: "ComponentUpdated",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      nodeId,
      changes,
      userId,
    },
  };
}

export interface ComponentMovedEvent extends DomainEvent {
  readonly eventName: "ComponentMoved";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    nodeId: string;
    fromParent: string;
    toParent: string;
    userId: UserId;
  };
}

export function createComponentMovedEvent(
  pageId: PageId,
  nodeId: string,
  fromParent: string,
  toParent: string,
  userId: UserId,
): ComponentMovedEvent {
  return {
    eventName: "ComponentMoved",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      nodeId,
      fromParent,
      toParent,
      userId,
    },
  };
}

export interface EditSessionStartedEvent extends DomainEvent {
  readonly eventName: "EditSessionStarted";
  readonly aggregateId: SessionId;
  readonly occurredOn: Date;
  readonly payload: {
    sessionId: SessionId;
    pageId: PageId;
    userId: UserId;
  };
}

export function createEditSessionStartedEvent(
  sessionId: SessionId,
  pageId: PageId,
  userId: UserId,
): EditSessionStartedEvent {
  return {
    eventName: "EditSessionStarted",
    aggregateId: sessionId,
    occurredOn: new Date(),
    payload: {
      sessionId,
      pageId,
      userId,
    },
  };
}
