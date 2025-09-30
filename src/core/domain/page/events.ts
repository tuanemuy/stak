import type { DomainEvent } from "@/core/event";
import type { ProjectId } from "../project/valueObject";
import type { PageId, PageName, PagePath } from "./valueObject";

export interface PageCreatedEvent
  extends DomainEvent<{
    pageId: PageId;
    projectId: ProjectId;
    name: PageName;
    path: PagePath;
    createdAt: Date;
  }> {
  readonly eventName: "PageCreated";
  payload: {
    pageId: PageId;
    projectId: ProjectId;
    name: PageName;
    path: PagePath;
    createdAt: Date;
  };
}

export function createPageCreatedEvent(
  pageId: PageId,
  projectId: ProjectId,
  name: PageName,
  path: PagePath,
  createdAt: Date,
): PageCreatedEvent {
  return {
    eventName: "PageCreated",
    aggregateId: pageId,
    occurredOn: createdAt,
    payload: { pageId, projectId, name, path, createdAt },
  };
}

export interface PageDeletedEvent
  extends DomainEvent<{
    pageId: PageId;
    projectId: ProjectId;
    deletedAt: Date;
  }> {
  readonly eventName: "PageDeleted";
  payload: {
    pageId: PageId;
    projectId: ProjectId;
    deletedAt: Date;
  };
}

export function createPageDeletedEvent(
  pageId: PageId,
  projectId: ProjectId,
  deletedAt: Date,
): PageDeletedEvent {
  return {
    eventName: "PageDeleted",
    aggregateId: pageId,
    occurredOn: deletedAt,
    payload: { pageId, projectId, deletedAt },
  };
}
