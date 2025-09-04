import { createContext, useContext, useState } from "react";
import type { Node, NodeId } from "@/lib/core/node";
import { useSize } from "@/hooks/useSize";

export type EditorState = {
  width: number;
  setWidth: React.Dispatch<React.SetStateAction<number>>;
  height: number;
  scale: number;
  node: Node;
  setNode: React.Dispatch<React.SetStateAction<Node>>;
  focused: NodeId | null;
  setFocused: (id: NodeId | null) => void;
};

export function useEditorState<T extends HTMLElement>(
  wrapperRef: React.RefObject<T | null>,
  initialNode: Node,
): EditorState {
  const wrapperSize = useSize(wrapperRef);
  const [width, setWidth] = useState(1440);
  const scale = wrapperSize.width < width ? wrapperSize.width / width : 1;
  const height = wrapperSize.height / scale;

  const [node, setNode] = useState<Node>(() => initialNode);
  const [focused, setFocused] = useState<NodeId | null>(null);

  return {
    width,
    setWidth,
    height,
    scale,
    node,
    setNode,
    focused,
    setFocused: (id: NodeId | null) => {
      setFocused(id);
    },
  };
}

export const EditorStateContext = createContext<EditorState>({} as EditorState);

export function useEditorStateContext() {
  return useContext(EditorStateContext);
}
