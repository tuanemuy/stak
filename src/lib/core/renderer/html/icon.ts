import { icons, createElement, Check } from "lucide";
import type { IconNode } from "../../node";
import type { IconName } from "../../element";
import { getValue } from "../../value";
import { type Screen, breakpoints } from "../../screen";
import { printIf } from "../";
import { type HTMLRenderer } from "./";

export const iconRenderer: HTMLRenderer<IconNode> = (key, node) => {
  const { icon, size, color, offset, gridColumns, gridRows } =
    node.element.props;
  const svg = createElement(icon ? icons[icon as IconName] : Check);

  const html = `<div class=${key}>${svg.outerHTML}></div>`;

  const css = `
.${key} {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: ${getValue(offset, "xl") || "0"};
  grid-area: span ${getValue(gridRows, "xl") || "1"} / span ${getValue(gridColumns, "xl") || "1"};

  svg {
    height: auto;
    ${printIf(true, size && getValue(size, "xl"), (value) => `width: ${value};`)}
    ${printIf(true, color, (value) => `stroke: ${value};`)}
  }

  ${(Object.entries(breakpoints) as [Screen, number][])
    .map(
      ([screen, breakpoint]) => `@media (max-width: ${breakpoint}) {
    margin-top: ${getValue(offset, screen) || "0"};
    grid-area: span ${getValue(gridRows, screen) || "1"} / span ${getValue(gridColumns, screen) || "1"};

    svg {
      ${printIf(true, size && getValue(size, screen), (value) => `width: ${value};`)}
    }
  }`,
    )
    .join("\n")}
}
`;

  return { html, css };
};
