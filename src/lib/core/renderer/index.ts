import { z } from "zod";
import { nanoid } from "nanoid";
import type { Node } from "../node";
import { getValue, type Value } from "../value";
import type { Screen } from "../screen";

const renderKeySchema = z
  .string()
  .regex(/^[a-zA-Z]+[a-zA-Z0-9_-]*$/)
  .brand("RenderKey");
export type RenderKey = z.infer<typeof renderKeySchema>;

export type Renderer<T extends Node, U> = (key: RenderKey, node: T) => U;

export function generateRenderKey(key?: string) {
  return renderKeySchema.parse(key || `key-${nanoid()}`);
}

export function printIf<T>(
  condition: boolean,
  value: Value<T>,
  renderer: (value: string) => string,
  screen?: Screen,
): string | undefined {
  if (!condition) {
    return "";
  }
  return renderer(getValue(value as Value<string>, screen) || "");
}
