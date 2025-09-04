import { type NodeId, type Node, generateId } from "./node";
import type { Element } from "./element";

export type Tree = {
  nodeId: NodeId;
  items: Tree[];
};

export type NodeMap = {
  [key: NodeId]: Element;
};

export function generateTree(node: Node): { tree: Tree; nodeMap: NodeMap } {
  const nodeMap: NodeMap = {};

  const traverse = (node: Node): Tree => {
    const nodeId = generateId();
    nodeMap[nodeId] = node.element;
    return {
      nodeId,
      items: node.items.map(traverse),
    };
  };

  return { tree: traverse(node), nodeMap };
}
