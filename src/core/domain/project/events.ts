import type { DomainEvent } from "@/core/event";
import type { UserId } from "../user/valueObject";
import type { ProjectId, ProjectName } from "./valueObject";

export interface ProjectCreatedEvent
  extends DomainEvent<{
    projectId: ProjectId;
    ownerId: UserId;
    name: ProjectName;
    createdAt: Date;
  }> {
  readonly eventName: "ProjectCreated";
  payload: {
    projectId: ProjectId;
    ownerId: UserId;
    name: ProjectName;
    createdAt: Date;
  };
}

export function createProjectCreatedEvent(
  projectId: ProjectId,
  ownerId: UserId,
  name: ProjectName,
  createdAt: Date,
): ProjectCreatedEvent {
  return {
    eventName: "ProjectCreated",
    aggregateId: projectId,
    occurredOn: createdAt,
    payload: { projectId, ownerId, name, createdAt },
  };
}

export interface ProjectPublishedEvent
  extends DomainEvent<{
    projectId: ProjectId;
    ownerId: UserId;
    name: ProjectName;
    publishedAt: Date;
  }> {
  readonly eventName: "ProjectPublished";
  payload: {
    projectId: ProjectId;
    ownerId: UserId;
    name: ProjectName;
    publishedAt: Date;
  };
}

export function createProjectPublishedEvent(
  projectId: ProjectId,
  ownerId: UserId,
  name: ProjectName,
  publishedAt: Date,
): ProjectPublishedEvent {
  return {
    eventName: "ProjectPublished",
    aggregateId: projectId,
    occurredOn: publishedAt,
    payload: { projectId, ownerId, name, publishedAt },
  };
}

export interface ProjectDeletedEvent
  extends DomainEvent<{
    projectId: ProjectId;
    ownerId: UserId;
    deletedAt: Date;
  }> {
  readonly eventName: "ProjectDeleted";
  payload: {
    projectId: ProjectId;
    ownerId: UserId;
    deletedAt: Date;
  };
}

export function createProjectDeletedEvent(
  projectId: ProjectId,
  ownerId: UserId,
  deletedAt: Date,
): ProjectDeletedEvent {
  return {
    eventName: "ProjectDeleted",
    aggregateId: projectId,
    occurredOn: deletedAt,
    payload: { projectId, ownerId, deletedAt },
  };
}
