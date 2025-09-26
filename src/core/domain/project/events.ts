import type { DomainEvent } from "@/core/event";
import type { UserId } from "../user/valueObject";
import type { DomainName, ProjectId, ProjectName } from "./valueObject";

export interface ProjectCreatedEvent extends DomainEvent {
  readonly eventName: "ProjectCreated";
  readonly aggregateId: ProjectId;
  readonly occurredOn: Date;
  readonly payload: {
    projectId: ProjectId;
    userId: UserId;
    name: ProjectName;
  };
}

export function createProjectCreatedEvent(
  projectId: ProjectId,
  userId: UserId,
  name: ProjectName,
): ProjectCreatedEvent {
  return {
    eventName: "ProjectCreated",
    aggregateId: projectId,
    occurredOn: new Date(),
    payload: {
      projectId,
      userId,
      name,
    },
  };
}

export interface ProjectPublishedEvent extends DomainEvent {
  readonly eventName: "ProjectPublished";
  readonly aggregateId: ProjectId;
  readonly occurredOn: Date;
  readonly payload: {
    projectId: ProjectId;
    userId: UserId;
    url: string;
  };
}

export function createProjectPublishedEvent(
  projectId: ProjectId,
  userId: UserId,
  url: string,
): ProjectPublishedEvent {
  return {
    eventName: "ProjectPublished",
    aggregateId: projectId,
    occurredOn: new Date(),
    payload: {
      projectId,
      userId,
      url,
    },
  };
}

export interface ProjectUnpublishedEvent extends DomainEvent {
  readonly eventName: "ProjectUnpublished";
  readonly aggregateId: ProjectId;
  readonly occurredOn: Date;
  readonly payload: {
    projectId: ProjectId;
    userId: UserId;
  };
}

export function createProjectUnpublishedEvent(
  projectId: ProjectId,
  userId: UserId,
): ProjectUnpublishedEvent {
  return {
    eventName: "ProjectUnpublished",
    aggregateId: projectId,
    occurredOn: new Date(),
    payload: {
      projectId,
      userId,
    },
  };
}

export interface ProjectDeletedEvent extends DomainEvent {
  readonly eventName: "ProjectDeleted";
  readonly aggregateId: ProjectId;
  readonly occurredOn: Date;
  readonly payload: {
    projectId: ProjectId;
    userId: UserId;
  };
}

export function createProjectDeletedEvent(
  projectId: ProjectId,
  userId: UserId,
): ProjectDeletedEvent {
  return {
    eventName: "ProjectDeleted",
    aggregateId: projectId,
    occurredOn: new Date(),
    payload: {
      projectId,
      userId,
    },
  };
}

export interface DomainVerifiedEvent extends DomainEvent {
  readonly eventName: "DomainVerified";
  readonly aggregateId: ProjectId;
  readonly occurredOn: Date;
  readonly payload: {
    projectId: ProjectId;
    domain: DomainName;
  };
}

export function createDomainVerifiedEvent(
  projectId: ProjectId,
  domain: DomainName,
): DomainVerifiedEvent {
  return {
    eventName: "DomainVerified",
    aggregateId: projectId,
    occurredOn: new Date(),
    payload: {
      projectId,
      domain,
    },
  };
}

export type QuotaType = "pages" | "assets" | "bandwidth" | "storage";

export interface QuotaExceededEvent extends DomainEvent {
  readonly eventName: "QuotaExceeded";
  readonly aggregateId: ProjectId;
  readonly occurredOn: Date;
  readonly payload: {
    projectId: ProjectId;
    quotaType: QuotaType;
    currentUsage: number;
    limit: number;
  };
}

export function createQuotaExceededEvent(
  projectId: ProjectId,
  quotaType: QuotaType,
  currentUsage: number,
  limit: number,
): QuotaExceededEvent {
  return {
    eventName: "QuotaExceeded",
    aggregateId: projectId,
    occurredOn: new Date(),
    payload: {
      projectId,
      quotaType,
      currentUsage,
      limit,
    },
  };
}
