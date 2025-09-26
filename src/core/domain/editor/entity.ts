import { ok, type Result } from "neverthrow";
import * as z from "zod";
import type { AggregateOperationResult } from "@/core/types";
import type { ValidationError } from "@/lib/validation";
import { validate } from "@/lib/validation";
import type { ComponentId, ComponentProps } from "../component/valueObject";
import { type PageId, pageIdSchema } from "../page/valueObject";
import { type UserId, userIdSchema } from "../user/valueObject";
import {
  createComponentAddedEvent,
  createComponentMovedEvent,
  createComponentUpdatedEvent,
  createEditSessionStartedEvent,
} from "./events";
import {
  type ChangeId,
  type ChangeType,
  changeIdSchema,
  type DevicePreview,
  type DragDropContext,
  devicePreviewSchema,
  dragDropContextSchema,
  type EditAction,
  type EditChange,
  editActionSchema,
  editChangeSchema,
  generateChangeId,
  generateHistoryId,
  generateSessionId,
  type HistoryId,
  historyIdSchema,
  type SessionId,
  type ShareableLink,
  sessionIdSchema,
  shareableLinkSchema,
  type Url,
  urlSchema,
} from "./valueObject";

export type EditSession = Readonly<{
  id: SessionId;
  userId: UserId;
  pageId: PageId;
  startedAt: Date;
  lastActivityAt: Date;
  changes: EditChange[];
  autosaveEnabled: boolean;
}>;

export const editSessionSchema = z.object({
  id: sessionIdSchema,
  userId: userIdSchema,
  pageId: pageIdSchema,
  startedAt: z.date(),
  lastActivityAt: z.date(),
  changes: z.array(editChangeSchema),
  autosaveEnabled: z.boolean(),
});

export function reconstructEditSession(
  data: unknown,
): Result<EditSession, ValidationError> {
  return validate(editSessionSchema, data);
}

export function createEditSession(
  userId: UserId,
  pageId: PageId,
): Result<AggregateOperationResult<EditSession>, ValidationError> {
  const now = new Date();

  const session: EditSession = {
    id: generateSessionId(),
    userId,
    pageId,
    startedAt: now,
    lastActivityAt: now,
    changes: [],
    autosaveEnabled: true,
  };

  return validate(editSessionSchema, session).map((validatedSession) => ({
    data: validatedSession,
    events: [
      createEditSessionStartedEvent(validatedSession.id, pageId, userId),
    ],
  }));
}

export function updateSessionActivity(
  session: EditSession,
): Result<EditSession, ValidationError> {
  const updatedSession: EditSession = {
    ...session,
    lastActivityAt: new Date(),
  };

  return validate(editSessionSchema, updatedSession);
}

export function addChangeToSession(
  session: EditSession,
  change: EditChange,
): Result<EditSession, ValidationError> {
  const updatedSession: EditSession = {
    ...session,
    changes: [...session.changes, change],
    lastActivityAt: new Date(),
  };

  return validate(editSessionSchema, updatedSession);
}

export type EditHistory = Readonly<{
  id: HistoryId;
  pageId: PageId;
  userId: UserId;
  action: EditAction;
  before?: any;
  after?: any;
  timestamp: Date;
}>;

export const editHistorySchema = z.object({
  id: historyIdSchema,
  pageId: pageIdSchema,
  userId: userIdSchema,
  action: editActionSchema,
  before: z.any().optional(),
  after: z.any().optional(),
  timestamp: z.date(),
});

export function reconstructEditHistory(
  data: unknown,
): Result<EditHistory, ValidationError> {
  return validate(editHistorySchema, data);
}

export function createEditHistory(
  pageId: PageId,
  userId: UserId,
  action: EditAction,
  before?: any,
  after?: any,
): Result<EditHistory, ValidationError> {
  const history: EditHistory = {
    id: generateHistoryId(),
    pageId,
    userId,
    action,
    before,
    after,
    timestamp: new Date(),
  };

  return validate(editHistorySchema, history);
}

export function createEditChange(
  type: ChangeType,
  nodeId: string,
  componentId?: ComponentId,
  property?: string,
  oldValue?: any,
  newValue?: any,
): Result<EditChange, ValidationError> {
  const change: EditChange = {
    id: generateChangeId(),
    type,
    target: {
      nodeId,
      componentId,
      property,
    },
    oldValue,
    newValue,
    timestamp: new Date(),
  };

  return validate(editChangeSchema, change);
}

export function executeAddComponent(
  pageId: PageId,
  componentId: ComponentId,
  parentNodeId?: string,
  index?: number,
  props?: ComponentProps,
  userId?: UserId,
): Result<AggregateOperationResult<never>, ValidationError> {
  const nodeId = `node_${Date.now()}_${Math.random().toString(36).slice(2)}`;

  return ok({
    events: userId
      ? [createComponentAddedEvent(pageId, componentId, nodeId, userId)]
      : [],
  });
}

export function executeUpdateComponent(
  pageId: PageId,
  nodeId: string,
  changes: string[],
  userId?: UserId,
): Result<AggregateOperationResult<never>, ValidationError> {
  return ok({
    events: userId
      ? [createComponentUpdatedEvent(pageId, nodeId, changes, userId)]
      : [],
  });
}

export function executeMoveComponent(
  pageId: PageId,
  nodeId: string,
  fromParent: string,
  toParent: string,
  userId?: UserId,
): Result<AggregateOperationResult<never>, ValidationError> {
  return ok({
    events: userId
      ? [
          createComponentMovedEvent(
            pageId,
            nodeId,
            fromParent,
            toParent,
            userId,
          ),
        ]
      : [],
  });
}
