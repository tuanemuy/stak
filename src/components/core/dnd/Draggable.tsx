import { useDraggable } from "@dnd-kit/core";
import type { NodeId } from "@/lib/core/node";

type Props = React.ComponentProps<"div"> & {
  nodeId: NodeId;
  disabled?: boolean;
  children?: React.ReactNode;
};

export function Draggable({ nodeId, disabled, children, ...props }: Props) {
  const { setNodeRef, attributes, listeners } = useDraggable({
    id: nodeId,
  });

  if (disabled) {
    return children;
  }

  return (
    <div
      ref={setNodeRef}
      className="relative cursor-grab"
      {...attributes}
      {...listeners}
      {...props}
    >
      {children}
    </div>
  );
}
