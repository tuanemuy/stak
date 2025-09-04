import { useEffect, useRef } from "react";
import type { NodeId, Node } from "@/lib/core/node";
import { Draggable } from "../dnd/Draggable";
import { findItemDeep } from "@/lib/core/dnd";

import { useEditorStateContext } from "@/store/editorState";

type Props = React.ComponentProps<"div"> & {
  node: Node;
  parentId?: NodeId | null;
};

export function Editable({ node, parentId, children, ...props }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const { focused, setFocused } = useEditorStateContext();

  const isFocused = focused === node.id;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      e.preventDefault();

      if (!parentId && !focused) {
        setFocused(node.id);
        e.stopPropagation();
      }

      if (parentId === focused) {
        setFocused(node.id);
        e.stopPropagation();
      }

      if (focused && findItemDeep(node.items, focused)) {
        setFocused(node.id);
        e.stopPropagation();
      }
    };

    if (ref.current && node) {
      ref.current.addEventListener("click", handleClick);
    }

    return () => {
      if (ref.current) {
        ref.current.removeEventListener("click", handleClick);
      }
    };
  }, [node, parentId, focused, setFocused]);

  // Get overlay

  return (
    <div
      ref={ref}
      style={{
        position: "relative",
        minHeight: "1rem",
        border: isFocused ? "1px solid #333333" : "1px solid transparent",
        cursor: "grab",
      }}
      {...props}
    >
      <Draggable nodeId={node.id} disabled={!isFocused}>
        {children}
      </Draggable>
    </div>
  );
}
