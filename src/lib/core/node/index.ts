import { nanoid } from "nanoid";
import type { NodeId, Node, FlattenedNode } from "./types";

export type * from "./types";

export function generateId(): NodeId {
  return `n-${nanoid()}` as NodeId;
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
