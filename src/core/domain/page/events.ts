import type { DomainEvent } from "@/core/event";
import type { ComponentId } from "../component/valueObject";
import type { ProjectId } from "../project/valueObject";
import type { UserId } from "../user/valueObject";
import type { AssetId, PageId, PagePath } from "./valueObject";

export interface PageCreatedEvent extends DomainEvent {
  readonly eventName: "PageCreated";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    projectId: ProjectId;
    path: PagePath;
  };
}

export function createPageCreatedEvent(
  pageId: PageId,
  projectId: ProjectId,
  path: PagePath,
): PageCreatedEvent {
  return {
    eventName: "PageCreated",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      projectId,
      path,
    },
  };
}

export interface PageUpdatedEvent extends DomainEvent {
  readonly eventName: "PageUpdated";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    changes: string[];
  };
}

export function createPageUpdatedEvent(
  pageId: PageId,
  changes: string[],
): PageUpdatedEvent {
  return {
    eventName: "PageUpdated",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      changes,
    },
  };
}

export interface PageDeletedEvent extends DomainEvent {
  readonly eventName: "PageDeleted";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    projectId: ProjectId;
  };
}

export function createPageDeletedEvent(
  pageId: PageId,
  projectId: ProjectId,
): PageDeletedEvent {
  return {
    eventName: "PageDeleted",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      projectId,
    },
  };
}

export interface PagePublishedEvent extends DomainEvent {
  readonly eventName: "PagePublished";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    version: number;
  };
}

export function createPagePublishedEvent(
  pageId: PageId,
  version: number,
): PagePublishedEvent {
  return {
    eventName: "PagePublished",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      version,
    },
  };
}

export interface ComponentAddedEvent extends DomainEvent {
  readonly eventName: "ComponentAdded";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    componentId: ComponentId;
    nodeId: string;
  };
}

export function createComponentAddedEvent(
  pageId: PageId,
  componentId: ComponentId,
  nodeId: string,
): ComponentAddedEvent {
  return {
    eventName: "ComponentAdded",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      componentId,
      nodeId,
    },
  };
}

export interface ComponentRemovedEvent extends DomainEvent {
  readonly eventName: "ComponentRemoved";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    nodeId: string;
  };
}

export function createComponentRemovedEvent(
  pageId: PageId,
  nodeId: string,
): ComponentRemovedEvent {
  return {
    eventName: "ComponentRemoved",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      nodeId,
    },
  };
}

export interface AssetUploadedEvent extends DomainEvent {
  readonly eventName: "AssetUploaded";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    assetId: AssetId;
    size: number;
  };
}

export function createAssetUploadedEvent(
  pageId: PageId,
  assetId: AssetId,
  size: number,
): AssetUploadedEvent {
  return {
    eventName: "AssetUploaded",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      assetId,
      size,
    },
  };
}

export interface VersionCreatedEvent extends DomainEvent {
  readonly eventName: "VersionCreated";
  readonly aggregateId: PageId;
  readonly occurredOn: Date;
  readonly payload: {
    pageId: PageId;
    version: number;
    createdBy: UserId;
  };
}

export function createVersionCreatedEvent(
  pageId: PageId,
  version: number,
  createdBy: UserId,
): VersionCreatedEvent {
  return {
    eventName: "VersionCreated",
    aggregateId: pageId,
    occurredOn: new Date(),
    payload: {
      pageId,
      version,
      createdBy,
    },
  };
}
