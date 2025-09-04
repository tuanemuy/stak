import { createContext, useContext } from "react";
import type { Node, NodeId } from "@/lib/core/node";
import type { DndState } from "@/lib/core/dnd";
import { useDnd } from "@/lib/core/dnd/useDnd";
import { findItemDeep } from "@/lib/core/dnd";

import { DndContext as DndKitContext, DragOverlay } from "@dnd-kit/core";
import { DroppableWrapper } from "../dnd/DroppableWrapper";
import { DroppableBorders } from "../dnd/DroppableBorders";
import { Editable } from "./Editable";
import { NodeView, NodeTreeView } from "./NodeView";

type Props = {
  node: Node;
  onUpdate?: (node: Node) => void;
};

export const DndContext = createContext<DndState>({} as DndState);

export function SortableNode({ node, onUpdate }: Props) {
  const dnd = useDnd({
    initialNode: node,
    onUpdate,
  });

  return (
    <DndKitContext
      sensors={dnd.sensors}
      collisionDetection={dnd.collisionDetection}
      onDragStart={dnd.handleDragStart}
      onDragMove={dnd.handleDragMove}
      onDragOver={dnd.handleDragOver}
      onDragEnd={dnd.handleDragEnd}
      onDragCancel={dnd.handleDragCancel}
    >
      <DndContext value={dnd}>
        <Sortable node={dnd.node} direction="vertical" />
      </DndContext>
      {dnd.activeItem && (
        <DragOverlay className="max-w-[90%] cursor-grabbing bg-muted opacity-50 rounded shadow">
          <NodeTreeView node={dnd.activeItem} />
        </DragOverlay>
      )}
    </DndKitContext>
  );
}

type SortableProps = {
  node: Node;
  parentId?: NodeId | null;
  direction: "horizontal" | "vertical";
};

export function Sortable({ node, parentId, direction }: SortableProps) {
  const { activeId, activeItem, moveTarget } = useContext(DndContext);

  return (
    <DroppableWrapper
      nodeId={node.id}
      disabled={node.element.name === "text" || node.element.name === "icon"}
      focused={moveTarget?.parentId === node.id}
    >
      <Editable node={node} parentId={parentId}>
        <NodeView node={node}>
          {node.items.map((item) => (
            <Sortable
              key={item.id}
              node={item}
              parentId={node.id}
              direction={
                (node.element.name === "block" &&
                  node.element.props.layout === "flex") ||
                (node.element.name === "block" &&
                  node.element.props.layout === "grid")
                  ? "horizontal"
                  : "vertical"
              }
            />
          ))}
        </NodeView>
        {/* activeItemにnodeIdが含まれていたら非表示？ */}
        {node.id !== activeId &&
          !(activeItem && findItemDeep(activeItem.items, node.id)) &&
          parentId && (
            <DroppableBorders
              nodeId={node.id}
              parentId={parentId}
              direction={direction}
            />
          )}
      </Editable>
    </DroppableWrapper>
  );
}
