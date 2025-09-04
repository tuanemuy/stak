import { useMemo, useState } from "react";
import {
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import {
  type NodeId,
  type Node,
  type FlattenedNode,
  flattenNode,
} from "@/lib/core/node";
import {
  buildNode,
  findItemDeep,
  removeItem,
  removeItemsOf,
  getMoveTarget,
} from "./";
import type { DndState, MoveTarget } from "./";

type UseDndArgs = {
  initialNode: Node;
  onUpdate?: (node: Node) => void;
};

export function useDnd({ initialNode, onUpdate }: UseDndArgs): DndState {
  const separator = "&";
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );
  const collisionDetection = closestCenter;

  const [node, setNode] = useState<Node>(() => initialNode);
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [overId, setOverId] = useState<UniqueIdentifier | null>(null);
  const [clonedNode, setClonedNode] = useState<Node | null>(null);

  const flattenedNodes = useMemo(() => {
    const flattened = flattenNode(node);
    return removeItemsOf(
      flattened,
      activeId !== null ? [activeId as NodeId] : [],
    );
  }, [activeId, node]);

  const activeItem = activeId
    ? flattenedNodes.find(({ id }) => id === activeId) || null
    : null;

  const moveTarget = useMemo(() => {
    if (!overId) {
      return null;
    }
    return getMoveTarget(overId as NodeId, separator);
  }, [overId]);

  const handleDragStart = ({ active: { id: activeId } }: DragStartEvent) => {
    resetState();
    setActiveId(activeId as NodeId);
    setClonedNode(JSON.parse(JSON.stringify(node)));
  };

  const handleDragMove = (_event: DragStartEvent) => {};

  const moveNode = (activeId: NodeId, moveTarget: MoveTarget) => {
    if (!moveTarget) {
      return node;
    }

    if (moveTarget.parentId === activeId) {
      return node;
    }

    const clonedNodes: FlattenedNode[] = JSON.parse(
      JSON.stringify(flattenNode(node)),
    );

    const targetIndex = clonedNodes.findIndex(
      ({ id }) => id === moveTarget.nodeId,
    );

    const activeIndex = clonedNodes.findIndex(({ id }) => id === activeId);
    const activeTreeItem = clonedNodes[activeIndex];

    if (findItemDeep(activeTreeItem.items, moveTarget.parentId)) {
      return node;
    }

    clonedNodes[activeIndex] = {
      ...activeTreeItem,
      parentId: moveTarget.parentId,
    };

    const sortedItems =
      moveTarget.position !== "inner"
        ? arrayMove(
            clonedNodes,
            activeIndex,
            moveTarget.position === "previous"
              ? targetIndex - 1
              : targetIndex + 1,
          )
        : arrayMove(clonedNodes, activeIndex, clonedNodes.length - 1);
    return buildNode(sortedItems);
  };

  const handleDragOver = ({ over }: DragOverEvent) => {
    if (!over) {
      return;
    }

    setOverId((over?.id as NodeId) ?? null);
  };

  const handleDragEnd = ({ active }: DragEndEvent) => {
    if (!moveTarget) {
      resetState();
      return;
    }

    resetState();

    const newNode = moveNode(active.id as NodeId, moveTarget);
    setNode(newNode);

    onUpdate?.(newNode);
  };

  const handleDragCancel = () => {
    setNode(clonedNode || node);
    resetState();
  };

  const resetState = () => {
    setOverId(null);
    setActiveId(null);
    setClonedNode(null);
  };

  const handleRemove = (id: UniqueIdentifier) => {
    setNode((node) => {
      const newNode = removeItem(node, id as NodeId);
      onUpdate?.(newNode);
      return newNode;
    });
  };

  return {
    node,
    activeId,
    overId,
    flattenedNodes,
    activeItem,
    moveTarget,
    separator,
    collisionDetection,
    sensors,
    handleDragStart,
    handleDragMove,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
    handleRemove,
  };
}
