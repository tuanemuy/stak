import type { CSSProperties } from "react";
import { useDroppable } from "@dnd-kit/core";
import type { NodeId } from "@/lib/core/node";
import { findItemDeep } from "@/lib/core/dnd";
import { useDndContext } from "@/lib/core/dnd/context";
import { cn } from "@/lib/utils";

type Props = {
  nodeId: NodeId;
  parentId?: NodeId;
  direction: "horizontal" | "vertical";
  color?: string;
};

export function Indicators({ nodeId, parentId, direction, color }: Props) {
  const previous = useDroppable({
    id: `${parentId}&previous&${nodeId}`,
  });

  const next = useDroppable({
    id: `${parentId}&next&${nodeId}`,
  });

  const { activeId, activeItem, moveTarget } = useDndContext();

  const isOver = moveTarget?.parentId === nodeId;
  const isDragging = !!activeId;

  if (
    nodeId === activeId ||
    (activeItem && findItemDeep(activeItem.items, nodeId))
  ) {
    return null;
  }

  const opacity = 0.5;
  const indicatorColor = color || "var(--chart-1)";
  const previousStyle: CSSProperties =
    direction === "horizontal"
      ? {
          position: "absolute",
          top: "0",
          left: "max(-1.5rem, -25%)",
          width: "min(3rem, 50%)",
          height: "100%",
          backgroundColor: previous.isOver ? indicatorColor : "transparent",
          opacity,
        }
      : {
          position: "absolute",
          top: "max(-1.5rem, -25%)",
          left: "0",
          width: "100%",
          height: "min(3rem, 50%)",
          backgroundColor: previous.isOver ? indicatorColor : "transparent",
          opacity,
        };

  const nextStyle: CSSProperties =
    direction === "horizontal"
      ? {
          position: "absolute",
          bottom: "0",
          right: "max(-1.5rem, -25%)",
          width: "min(3rem, 50%)",
          height: "100%",
          backgroundColor: next.isOver ? indicatorColor : "transparent",
          opacity,
        }
      : {
          position: "absolute",
          bottom: "max(-1.5rem, -25%)",
          right: "0",
          width: "100%",
          height: "min(3rem, 50%)",
          backgroundColor: next.isOver ? indicatorColor : "transparent",
          opacity,
        };

  return (
    <>
      {(isOver || isDragging) && (
        <div
          className={cn(
            "absolute top-0 left-0 w-full h-full pointer-events-none border-3",
            isOver && "border-solid",
            !isOver && isDragging && "border-dashed",
          )}
          style={{
            borderColor: indicatorColor,
          }}
        />
      )}
      {parentId &&
        nodeId !== activeId &&
        !(activeItem && findItemDeep(activeItem.items, nodeId)) && (
          <>
            <div
              ref={previous.setNodeRef}
              className="pointer-events-none"
              style={previousStyle}
            />
            <div
              ref={next.setNodeRef}
              className="pointer-events-none"
              style={nextStyle}
            />
          </>
        )}
    </>
  );
}
