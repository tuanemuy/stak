import type { Node, NodeId } from "@/lib/core/node";

import { DragOverlay } from "@dnd-kit/core";
import { useDndContext } from "@/lib/core/dnd/context";
import { DroppableWrapper } from "../dnd/DroppableWrapper";
import { Indicators } from "../dnd/Indicators";
import { Draggable } from "../dnd/Draggable";
import { NodeTreeView } from "./NodeView";
import { EditableNodeView } from "./EditableNodeView";
import { useEditorStateContext } from "../editor/context";

export function SortableNode() {
  const { rootNode, activeItem } = useDndContext();

  return (
    <>
      <Sortable node={rootNode} direction="vertical" />
      {activeItem && (
        <DragOverlay className="max-w-[90%] cursor-grabbing bg-muted opacity-50 rounded shadow">
          <NodeTreeView node={activeItem} />
        </DragOverlay>
      )}
    </>
  );
}

type SortableProps = {
  node: Node;
  parentId?: NodeId | null;
  direction: "horizontal" | "vertical";
};

export function Sortable({ node, parentId, direction }: SortableProps) {
  const { elementDefs, focusedNode } = useEditorStateContext();
  const elementDef = elementDefs.get(node.element);

  return (
    <DroppableWrapper nodeId={node.id} disabled={!elementDef?.hasChildren}>
      <Draggable
        node={node}
        parentId={parentId}
        disabled={focusedNode?.id !== node.id}
      >
        <EditableNodeView
          node={node}
          parentId={parentId}
          color={elementDef?.color}
        >
          {node.items.map((item) => (
            <Sortable
              key={item.id}
              node={item}
              parentId={node.id}
              direction={
                ("layout" in node.props && node.props.layout === "flex") ||
                ("layout" in node.props && node.props.layout === "grid")
                  ? "horizontal"
                  : "vertical"
              }
            />
          ))}
        </EditableNodeView>
        {parentId && (
          <Indicators
            nodeId={node.id}
            parentId={parentId}
            direction={direction}
            color={elementDef?.color}
          />
        )}
      </Draggable>
    </DroppableWrapper>
  );
}
