import type { Node, RootNode, BlockNode, TextNode, IconNode } from "../../node";
import type { Renderer } from "../";
import { rootRenderer } from "./root";
import { blockRenderer } from "./block";
import { textRenderer } from "./text";
import { iconRenderer } from "./icon";

export type RenderResult = {
  html: string;
  css: string;
};

export type HTMLRenderer<T extends Node> = Renderer<T, RenderResult>;

export function printIf<T>(
  condition: boolean,
  value: T | undefined | null,
  renderer: (value: T) => string,
): string | undefined {
  if (!condition || !value) {
    return "";
  }
  return renderer(value);
}

export const render: HTMLRenderer<Node> = (key, node) => {
  const name = node.element.name;
  switch (name) {
    case "root":
      return rootRenderer(key, node as RootNode);
    case "block":
      return blockRenderer(key, node as BlockNode);
    case "text":
      return textRenderer(key, node as TextNode);
    case "icon":
      return iconRenderer(key, node as IconNode);
    default:
      return name satisfies never; // Ensure all cases are handled
  }
};
