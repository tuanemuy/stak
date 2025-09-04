import type { TextNode } from "../../node";
import { getValue } from "../../value";
import { type Screen, breakpoints } from "../../screen";
import type { HTMLRenderer } from "./";

export const textRenderer: HTMLRenderer<TextNode> = (key, node) => {
  const {
    tag,
    content,
    fontSize,
    fontFamily,
    fontWeight,
    fontStyle,
    color,
    textAlign,
    lineHeight,
    letterSpacing,
    offset,
    gridColumns,
    gridRows,
  } = node.element.props;

  const html = `<${tag || "p"} class="${key}">${content}</${tag || "p"}>`;

  const css = `
.${key} {
  margin-top: ${getValue(offset, "xl") || "0"};
  grid-area: span ${getValue(gridRows, "xl") || "1"} / span ${getValue(gridColumns, "xl") || "1"};

  font-size: ${getValue(fontSize, "xl") || "1rem"};
  font-family: ${fontFamily || "inherit"};
  font-weight: ${fontWeight || "normal"};
  font-style: ${fontStyle || "normal"};
  color: ${color || "inherit"};
  text-align: ${getValue(textAlign, "xl") || "left"};
  line-height: ${getValue(lineHeight, "xl") || "inherit"};
  letter-spacing: ${getValue(letterSpacing, "xl") || "inherit"};
  text-decoration: none;

  ${(Object.entries(breakpoints) as [Screen, number][])
    .map(
      ([screen, breakpoint]) => `@media (max-width: ${breakpoint}) {
    margin-top: ${getValue(offset, screen) || "0"};
    grid-area: span ${getValue(gridRows, screen) || "1"} / span ${getValue(gridColumns, screen) || "1"};

    font-size: ${getValue(fontSize, screen) || "1rem"};
    text-align: ${getValue(textAlign, screen) || "left"};
    line-height: ${getValue(lineHeight, screen) || "inherit"};
    letter-spacing: ${getValue(letterSpacing, screen) || "inherit"};
  }`,
    )
    .join("\n")}
}
`;

  return { html, css };
};
