import { useDroppable } from "@dnd-kit/core";
import type { NodeId } from "@/lib/core/node";

type Props = React.ComponentProps<"div"> & {
  nodeId: NodeId;
  disabled?: boolean;
};

export function DroppableWrapper({
  nodeId,
  disabled,
  children,
  ...props
}: Props) {
  const { setNodeRef } = useDroppable({
    id: `${nodeId}&inner`,
  });

  if (!disabled) {
    return (
      <div ref={setNodeRef} className="min-h-[2rem]" {...props}>
        {children}
      </div>
    );
  }

  return children;
}
