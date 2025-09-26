import type { DomainEvent } from "@/core/event";
import type { ProjectId } from "../project/valueObject";
import type { UserId } from "../user/valueObject";
import type { TemplateId } from "./valueObject";

export interface TemplateCreatedEvent extends DomainEvent {
  readonly eventName: "TemplateCreated";
  readonly aggregateId: TemplateId;
  readonly occurredOn: Date;
  readonly payload: {
    templateId: TemplateId;
    author: UserId;
    fromProjectId?: ProjectId;
  };
}

export function createTemplateCreatedEvent(
  templateId: TemplateId,
  author: UserId,
  fromProjectId?: ProjectId,
): TemplateCreatedEvent {
  return {
    eventName: "TemplateCreated",
    aggregateId: templateId,
    occurredOn: new Date(),
    payload: {
      templateId,
      author,
      fromProjectId,
    },
  };
}

export interface TemplateUsedEvent extends DomainEvent {
  readonly eventName: "TemplateUsed";
  readonly aggregateId: TemplateId;
  readonly occurredOn: Date;
  readonly payload: {
    templateId: TemplateId;
    projectId: ProjectId;
    userId: UserId;
  };
}

export function createTemplateUsedEvent(
  templateId: TemplateId,
  projectId: ProjectId,
  userId: UserId,
): TemplateUsedEvent {
  return {
    eventName: "TemplateUsed",
    aggregateId: templateId,
    occurredOn: new Date(),
    payload: {
      templateId,
      projectId,
      userId,
    },
  };
}
