import { useDroppable } from "@dnd-kit/core";
import type { NodeId } from "@/lib/core/node";

type Props = React.ComponentProps<"div"> & {
  nodeId: NodeId;
  disabled?: boolean;
  focused?: boolean;
};

export function DroppableWrapper({
  nodeId,
  disabled,
  focused,
  children,
  ...props
}: Props) {
  const { setNodeRef } = useDroppable({
    id: `${nodeId}&inner`,
  });

  if (!disabled) {
    return (
      <div
        ref={setNodeRef}
        style={{
          border: focused ? "1px dashed #555" : "none",
        }}
        {...props}
      >
        {children}
      </div>
    );
  }

  return children;
}
