import { useCallback } from "react";
import type { NodeId, Node } from "@/lib/core/node";
import { useEffect, useRef } from "react";
import { findItemDeep } from "@/lib/core/dnd";
import { useEditorStateContext } from "../editor/context";

import { NodeView } from "./NodeView";

type Props<T extends React.ElementType> = React.ComponentProps<T> & {
  node: Node;
  parentId?: NodeId | null;
  color?: string;
};

export function EditableNodeView<T extends React.ElementType>({
  node,
  parentId,
  color,
  children,
  ...props
}: Props<T>) {
  const { overlay, focusedNode, setFocusedNode } = useEditorStateContext();

  const overlayProps = overlay.get(node.id);
  const clickRef = useRef<HTMLDivElement>(null);
  const isFocused = focusedNode?.id === node.id;

  const handleClick = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();

      if (!parentId && !focusedNode) {
        setFocusedNode(node);
        e.stopPropagation();
      }

      if (parentId === focusedNode?.id) {
        setFocusedNode(node);
        e.stopPropagation();
      }

      if (focusedNode && findItemDeep(node.items, focusedNode.id)) {
        setFocusedNode(node);
        e.stopPropagation();
      }
    },
    [node, parentId, focusedNode, setFocusedNode],
  );

  useEffect(() => {
    if (clickRef.current && node) {
      clickRef.current.addEventListener("click", handleClick);
    }

    return () => {
      if (clickRef.current) {
        clickRef.current.removeEventListener("click", handleClick);
      }
    };
  }, [node, handleClick]);

  return (
    <div ref={clickRef} className="relative min-h-[2rem]" {...props}>
      {isFocused && (
        <div
          className="absolute top-0 left-0 w-full h-full pointer-events-none border-3 border-solid"
          style={{
            borderColor: color,
          }}
        />
      )}
      <NodeView
        node={
          overlayProps
            ? {
                ...node,
                props: overlayProps,
              }
            : node
        }
      >
        {children}
      </NodeView>
    </div>
  );
}
