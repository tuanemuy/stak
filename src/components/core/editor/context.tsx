import { createContext, useContext, useState } from "react";
import { type Screen, getScreen } from "@/lib/core/screen";
import type { Value } from "@/lib/core/value";
import type { Node, NodeId, NodeProps } from "@/lib/core/node";
import type { ElementDef } from "@/lib/core/element";
import { rootDef } from "@/lib/core/element/root";
import { blockDef } from "@/lib/core/element/block";
import { textDef } from "@/lib/core/element/text";
import { iconDef } from "@/lib/core/element/icon";
import {
  type CustomPropertiesMap,
  sampleCustomProperties,
} from "@/lib/core/customProperty";
import { useSize } from "@/hooks/useSize";

export type EditorState = {
  width: number;
  setWidth: React.Dispatch<React.SetStateAction<number>>;
  height: number;
  scale: number;
  screen: Screen;
  rootNode: Node;
  setRootNode: React.Dispatch<React.SetStateAction<Node>>;
  focusedNode: Node | null;
  setFocusedNode: (node: Node | null) => void;
  elementDefs: Map<string, ElementDef>;
  focusedElementDef: ElementDef | null;
  overlay: Map<NodeId, NodeProps>;
  updateOverlay: (nodeId: NodeId, props: NodeProps) => void;
  focusedOverlay: NodeProps | null;
  focusedProps: NodeProps | null;
  customPropertiesMap: CustomPropertiesMap;
};

export function useEditorState<T extends HTMLElement>(
  wrapperRef: React.RefObject<T | null>,
  initialNode: Node,
): EditorState {
  const wrapperSize = useSize(wrapperRef);
  const [width, setWidth] = useState(1440);
  const scale = wrapperSize.width < width ? wrapperSize.width / width : 1;
  const height = wrapperSize.height / scale;
  const screen = getScreen(width);

  const [rootNode, setRootNode] = useState<Node>(() => initialNode);
  const [focusedNode, setFocusedNode] = useState<Node | null>(null);
  const [overlay, setOverlay] = useState<Map<NodeId, Record<string, Value>>>(
    new Map(),
  );

  const elementDefs = new Map<string, ElementDef>([
    ["root", rootDef],
    ["block", blockDef],
    ["text", textDef],
    ["icon", iconDef],
  ]);
  const focusedElementDef = focusedNode
    ? elementDefs.get(focusedNode.element) || null
    : null;

  const focusedProps = focusedNode
    ? overlay.get(focusedNode.id) || focusedNode.props || null
    : null;

  const updateOverlay = (nodeId: NodeId, props: NodeProps) => {
    setOverlay((prev) => {
      const newOverlay = new Map(prev);
      newOverlay.set(nodeId, props);
      return newOverlay;
    });
  };

  return {
    width,
    setWidth,
    height,
    scale,
    screen,
    rootNode,
    setRootNode,
    focusedNode,
    setFocusedNode: (node: Node | null) => {
      setFocusedNode(node);
    },
    elementDefs,
    focusedElementDef,
    overlay,
    updateOverlay,
    focusedOverlay: focusedNode ? overlay.get(focusedNode.id) || null : null,
    focusedProps,
    customPropertiesMap: sampleCustomProperties,
  };
}

export const EditorStateContext = createContext<EditorState>({} as EditorState);

export function useEditorStateContext() {
  return useContext(EditorStateContext);
}
