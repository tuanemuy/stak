import { useDraggable } from "@dnd-kit/core";
import type { NodeId, Node } from "@/lib/core/node";
import { useDndContext } from "@/lib/core/dnd/context";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<"div"> & {
  node: Node;
  disabled?: boolean;
  parentId?: NodeId | null;
  children?: React.ReactNode;
};

export function Draggable({
  node,
  disabled,
  parentId,
  children,
  ...props
}: Props) {
  const { setNodeRef, attributes, listeners } = useDraggable({
    id: node.id,
  });

  const { activeId } = useDndContext();
  const isDragged = node.id === (activeId as NodeId);

  if (disabled) {
    return (
      <div className={cn("relative", isDragged && "opacity-10")}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      className={cn("relative cursor-grab", isDragged && "opacity-50")}
      {...attributes}
      {...listeners}
      {...props}
    >
      {children}
    </div>
  );
}
