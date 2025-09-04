import type { CSSProperties } from "react";
import { useDroppable } from "@dnd-kit/core";
import type { NodeId } from "@/lib/core/node";

type Props = {
  nodeId: NodeId;
  parentId: NodeId;
  direction: "horizontal" | "vertical";
};

export function DroppableBorders({ nodeId, parentId, direction }: Props) {
  const previous = useDroppable({
    id: `${parentId}&previous&${nodeId}`,
  });

  const next = useDroppable({
    id: `${parentId}&next&${nodeId}`,
  });

  const previousStyle: CSSProperties =
    direction === "horizontal"
      ? {
          position: "absolute",
          top: "0",
          left: "0",
          width: "10%",
          minWidth: "5px",
          height: "100%",
          backgroundColor: previous.isOver
            ? "rgba(0, 0, 0, 0.5)"
            : "transparent",
        }
      : {
          position: "absolute",
          top: "0",
          left: "0",
          width: "100%",
          height: "10%",
          minHeight: "5px",
          backgroundColor: previous.isOver
            ? "rgba(0, 0, 0, 0.5)"
            : "transparent",
        };

  const nextStyle: CSSProperties =
    direction === "horizontal"
      ? {
          position: "absolute",
          bottom: "0",
          right: "0",
          width: "10%",
          minWidth: "5px",
          height: "100%",
          backgroundColor: next.isOver
            ? "rgba(0, 0, 0, 0.5)"
            : "transparent",
        }
      : {
          position: "absolute",
          bottom: "0",
          right: "0",
          width: "100%",
          height: "10%",
          minHeight: "5px",
          backgroundColor: next.isOver
            ? "rgba(0, 0, 0, 0.5)"
            : "transparent",
        };

  return (
    <>
      <div ref={previous.setNodeRef} style={previousStyle} />
      <div ref={next.setNodeRef} style={nextStyle} />
    </>
  );
}
