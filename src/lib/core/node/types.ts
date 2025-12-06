import { z } from "zod";
import type { Value } from "../value";

export const nodeIdSchema = z
  .string()
  .regex(/^n-[a-zA-Z0-9_-]+$/)
  .brand("NodeId");
export type NodeId = z.infer<typeof nodeIdSchema>;

export type NodePropsKey = string | number | symbol;

export type NodeProps<T extends NodePropsKey = NodePropsKey> = Record<T, Value>;

export type Node = {
  id: NodeId;
  element: string;
  props: NodeProps;
  items: Node[];
};

export interface FlattenedNode extends Node {
  parentId: NodeId | null;
}
