import { z } from "zod";
import { nanoid } from "nanoid";
import type { Node } from "../node";

const renderKeySchema = z
  .string()
  .regex(/^[a-zA-Z]+[a-zA-Z0-9_-]*$/)
  .brand("RenderKey");
export type RenderKey = z.infer<typeof renderKeySchema>;

export type Renderer<T extends Node, U> = (key: RenderKey, node: T) => U;

export function generateRenderKey(key?: string) {
  return renderKeySchema.parse(key || `key-${nanoid()}`);
}
