import type { RootNode } from "../../node";
import { generateRenderKey } from "../";
import { type HTMLRenderer, render } from "./";

export const rootRenderer: HTMLRenderer<RootNode> = (
  key: string,
  node: RootNode,
) => {
  const renderedItems =
    node.items?.map((item, index) =>
      render(generateRenderKey(`${key}-${index}`), item),
    ) || [];

  const html = `
<body className="${key}">
  ${renderedItems.map((item) => item.html).join("")}
</body>
  `;

  const css = renderedItems.map((item) => item.css).join("\n");

  return { html, css };
};
