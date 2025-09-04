import { z } from "zod";
import { nanoid } from "nanoid";
import {
  elementSchema,
  rootSchema,
  blockSchema,
  textSchema,
  iconSchema,
} from "./element";

export const nodeIdSchema = z
  .string()
  .regex(/^n-[a-zA-Z0-9_-]+$/)
  .brand("NodeId");
export type NodeId = z.infer<typeof nodeIdSchema>;

export function generateId(): NodeId {
  return `n-${nanoid()}` as NodeId;
}

export const nodeSchema = z.object({
  id: nodeIdSchema,
  element: elementSchema,
  get items() {
    return z.array(nodeSchema);
  },
});
export type Node = z.infer<typeof nodeSchema>;

export const rootNodeSchema = z.object({
  id: nodeIdSchema,
  element: rootSchema,
  get items() {
    return z.array(nodeSchema);
  },
});
export type RootNode = z.infer<typeof rootNodeSchema>;

export const blockNodeSchema = z.object({
  id: nodeIdSchema,
  element: blockSchema,
  get items() {
    return z.array(nodeSchema);
  },
});
export type BlockNode = z.infer<typeof blockNodeSchema>;

export const textNodeSchema = z.object({
  id: nodeIdSchema,
  element: textSchema,
  get items() {
    return z.array(nodeSchema);
  },
});
export type TextNode = z.infer<typeof textNodeSchema>;

export const iconNodeSchema = z.object({
  id: nodeIdSchema,
  element: iconSchema,
  get items() {
    return z.array(nodeSchema);
  },
});
export type IconNode = z.infer<typeof iconNodeSchema>;

export interface FlattenedNode extends Node {
  parentId: NodeId | null;
}

export function flattenNode(node: Node, parentId?: NodeId): FlattenedNode[] {
  const flattened = [
    {
      ...node,
      parentId: parentId ?? null,
    },
    ...node.items.reduce<FlattenedNode[]>((acc, item) => {
      acc.push(...flattenNode(item, node.id));
      return acc;
    }, []),
  ];
  return flattened;
}
