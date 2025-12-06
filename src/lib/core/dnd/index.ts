import type {
  CollisionDetection,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  UniqueIdentifier,
  SensorDescriptor,
  SensorOptions,
} from "@dnd-kit/core";
import type { NodeId, Node, FlattenedNode } from "@/lib/core/node";

export type MoveTarget = {
  parentId: NodeId;
  nodeId: NodeId | null;
  position: "inner" | "previous" | "next";
};

export type DndState = {
  rootNode: Node;
  activeId: UniqueIdentifier | null;
  overId: UniqueIdentifier | null;
  flattenedNodes: FlattenedNode[];
  activeItem: FlattenedNode | null;
  moveTarget: MoveTarget | null;
  separator: string;
  collisionDetection: CollisionDetection;
  sensors: SensorDescriptor<SensorOptions>[];
  handleDragStart: (event: DragStartEvent) => void;
  handleDragMove: (event: DragStartEvent) => void;
  handleDragOver: (event: DragOverEvent) => void;
  handleDragEnd: (event: DragEndEvent) => void;
  handleDragCancel: () => void;
  handleRemove: (id: UniqueIdentifier) => void;
};

export const iOS = /iPad|iPhone|iPod/.test(navigator.platform);

export function buildNode(flattenedNodes: FlattenedNode[]): Node {
  const root = findRoot(flattenedNodes);
  if (!root) {
    throw new Error("Root node not found in flattened nodes");
  }

  return {
    ...root,
    items: buildItems(flattenedNodes, root.id),
  };
}

export function buildItems(
  flattenedNodes: FlattenedNode[],
  parentId: NodeId | null,
): Node[] {
  return flattenedNodes
    .filter(({ parentId: id }) => id === parentId)
    .map((node) => ({
      ...node,
      items: buildItems(flattenedNodes, node.id),
    }));
}

export function findRoot(
  flattenedNodes: FlattenedNode[],
): FlattenedNode | null {
  return flattenedNodes.find(({ parentId }) => parentId === null) || null;
}

export function findItem(items: Node[], itemId: NodeId) {
  return items.find(({ id }) => id === itemId);
}

export function findItemDeep(items: Node[], itemId: NodeId): Node | undefined {
  for (const item of items) {
    const { id, items } = item;

    if (id === itemId) {
      return item;
    }

    if (items.length) {
      const item = findItemDeep(items, itemId);

      if (item) {
        return item;
      }
    }
  }

  return undefined;
}

export function removeItem(node: Node, id: NodeId): Node {
  const newItems = [];

  for (const item of node.items) {
    if (item.id === id) {
      continue;
    }

    if (item.items.length) {
      newItems.push(removeItem(item, id));
    } else {
      newItems.push(item);
    }
  }

  return {
    ...node,
    items: newItems,
  };
}

export function removeItemsOf(items: FlattenedNode[], ids: NodeId[]) {
  const excludeParentIds = [...ids];

  return items.filter((item) => {
    if (item.parentId && excludeParentIds.includes(item.parentId)) {
      if (item.items.length) {
        excludeParentIds.push(item.id);
      }
      return false;
    }

    return true;
  });
}

export function getMoveTarget(
  overId: UniqueIdentifier | null,
  separator: string,
): MoveTarget | null {
  if (!overId) {
    return null;
  }

  const separated = overId.toString().split(separator);
  const parentId = separated[0] as NodeId;
  const position = separated[1] as "inner" | "previous" | "next";
  const nodeId = separated[2] ? (separated[2] as NodeId) : null;

  return {
    parentId,
    nodeId,
    position,
  };
}
