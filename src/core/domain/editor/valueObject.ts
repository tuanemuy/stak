import { v7 as uuidv7 } from "uuid";
import * as z from "zod";
import type { ComponentId, ComponentProps } from "../component/valueObject";
import type { PageId } from "../page/valueObject";
import type { UserId } from "../user/valueObject";

export const sessionIdSchema = z.string().uuid().brand<"SessionId">();
export type SessionId = z.infer<typeof sessionIdSchema>;

export function generateSessionId(): SessionId {
  return uuidv7() as SessionId;
}

export const historyIdSchema = z.string().uuid().brand<"HistoryId">();
export type HistoryId = z.infer<typeof historyIdSchema>;

export function generateHistoryId(): HistoryId {
  return uuidv7() as HistoryId;
}

export const changeIdSchema = z.string().uuid().brand<"ChangeId">();
export type ChangeId = z.infer<typeof changeIdSchema>;

export function generateChangeId(): ChangeId {
  return uuidv7() as ChangeId;
}

export enum EditAction {
  ADD_COMPONENT = "add_component",
  REMOVE_COMPONENT = "remove_component",
  UPDATE_COMPONENT = "update_component",
  MOVE_COMPONENT = "move_component",
  UPDATE_STYLES = "update_styles",
  UPDATE_CONTENT = "update_content",
}

export const editActionSchema = z.nativeEnum(EditAction);

export enum ChangeType {
  ADD = "add",
  UPDATE = "update",
  DELETE = "delete",
  MOVE = "move",
}

export const changeTypeSchema = z.nativeEnum(ChangeType);

export const changeTargetSchema = z.object({
  nodeId: z.string(),
  componentId: z.string().uuid().optional(),
  property: z.string().optional(),
});
export type ChangeTarget = z.infer<typeof changeTargetSchema>;

export const editChangeSchema = z.object({
  id: changeIdSchema,
  type: changeTypeSchema,
  target: changeTargetSchema,
  oldValue: z.any().optional(),
  newValue: z.any().optional(),
  timestamp: z.date(),
});
export type EditChange = z.infer<typeof editChangeSchema>;

export const dragDropContextSchema = z.object({
  sourceNodeId: z.string(),
  targetParentId: z.string().optional(),
  targetIndex: z.number().nonnegative(),
  dropPosition: z.enum(["before", "after", "inside"]),
});
export type DragDropContext = z.infer<typeof dragDropContextSchema>;

export enum DevicePreview {
  DESKTOP = "desktop",
  TABLET = "tablet",
  MOBILE = "mobile",
}

export const devicePreviewSchema = z.nativeEnum(DevicePreview);

export const shareableLinkSchema = z.object({
  url: z.string().url(),
  token: z.string(),
  expiresAt: z.date(),
});
export type ShareableLink = z.infer<typeof shareableLinkSchema>;

export const urlSchema = z.string().url().brand<"Url">();
export type Url = z.infer<typeof urlSchema>;
