import type { HTMLRenderer } from "./";
import type { BlockNode } from "../../node";
import { getValue } from "../../value";
import { type Screen, breakpoints } from "../../screen";
import { generateRenderKey, printIf } from "../";
import { render } from "./";

export const blockRenderer: HTMLRenderer<BlockNode> = (key, node) => {
  const {
    tag,
    layout,
    flexDirection,
    flexWrap,
    justifyContent,
    alignItems,
    columns,
    gap,
    width,
    heightType,
    height,
    aspectRatio,
    splitPadding,
    paddingInline,
    paddingBlock,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    backgroundColor,
    backgroundOpacity,
    backgroundImage,
    alt,
    backgroundSize,
    backgroundPosition,
    splitBorder,
    borderWidth,
    borderTopWidth,
    borderRightWidth,
    borderBottomWidth,
    borderLeftWidth,
    borderColor,
    borderRadius,
    boxShadow,
    offset,
    gridColumns,
    gridRows,
    href,
  } = node.element.props;

  const renderedItems =
    node.items?.map((item, index) =>
      render(generateRenderKey(`${key}-${index}`), item),
    ) || [];

  const html = `
<${tag || "div"} ${href ? `href="${href}"` : ""} class="${key}">
  <div className="${key}--content">
    ${renderedItems.map((item) => item.html).join("\n")}
  </div>
  ${printIf(backgroundImage !== "", backgroundImage, (value) => `<img src=${value} alt=${alt}>`)}
</${tag || "div"}>
  `;

  const css = `
.${key} {
  position: relative;
  margin-top: ${getValue(offset, "xl") || "0"};
  grid-area: span ${getValue(gridRows, "xl") || "1"} / span ${getValue(gridColumns, "xl") || "1"};

  .${key}--content {
    position: relative;
    margin: 0 auto;
    display: ${layout};
    ${printIf(layout === "flex", flexDirection, (value) => `flex-direction: ${value};`)}
    ${printIf(layout === "flex", flexWrap, (value) => `flex-wrap: ${value};`)}
    ${printIf(layout === "flex", justifyContent, (value) => `justify-content: ${value};`)}
    ${printIf(layout === "flex", alignItems, (value) => `align-items: ${value};`)}
    ${printIf(layout === "grid", columns && getValue(columns, "xl"), (value) => `grid-template-columns: repeat(${value}, 1fr);`)}
    ${printIf(layout !== "block", gap && getValue(gap, "xl"), (value) => `gap: ${value};`)}

    width: 100%;
    ${printIf(width === "contain", "var(--container-xl)", (value) => `max-width: ${value};`)}

    ${printIf(splitPadding !== "on", paddingInline && getValue(paddingInline, "xl"), (value) => `padding-inline: ${value};`)}
    ${printIf(splitPadding !== "on", paddingBlock && getValue(paddingBlock, "xl"), (value) => `padding-block: ${value};`)}
    ${printIf(splitPadding === "on", paddingTop && getValue(paddingTop, "xl"), (value) => `padding-top: ${value};`)}
    ${printIf(splitPadding === "on", paddingRight && getValue(paddingRight, "xl"), (value) => `padding-right: ${value};`)}
    ${printIf(splitPadding === "on", paddingBottom && getValue(paddingBottom, "xl"), (value) => `padding-bottom: ${value};`)}
    ${printIf(splitPadding === "on", paddingLeft && getValue(paddingLeft, "xl"), (value) => `padding-left: ${value};`)}
  }

  ${printIf(heightType === "fixed", height && getValue(height, "xl"), (value) => `height: ${value};`)}
  ${printIf(heightType === "aspectRatio", aspectRatio && getValue(aspectRatio, "xl"), (value) => `aspect-ratio: ${value};`)}

  border-color: ${borderColor || "transparent"};
  border-style: solid;
  border-radius: ${getValue(borderRadius, "xl") || "0"};
  ${printIf(splitBorder !== "on", borderWidth && getValue(borderWidth, "xl"), (value) => `border-width: ${value};`)}
  ${printIf(splitBorder === "on", borderTopWidth && getValue(borderTopWidth, "xl"), (value) => `border-top-width: ${value};`)}
  ${printIf(splitBorder === "on", borderRightWidth && getValue(borderRightWidth, "xl"), (value) => `border-right-width: ${value};`)}
  ${printIf(splitBorder === "on", borderBottomWidth && getValue(borderBottomWidth, "xl"), (value) => `border-bottom-width: ${value};`)}
  ${printIf(splitBorder === "on", borderLeftWidth && getValue(borderLeftWidth, "xl"), (value) => `border-left-width: ${value};`)}

  box-shadow: ${getValue(boxShadow, "xl") || "none"};

  ${(Object.entries(breakpoints) as [Screen, number][])
    .map(
      ([screen, breakpoint]) => `@media (max-width: ${breakpoint}) {
    margin-top: ${getValue(offset, screen) || "0"};
    grid-area: span ${getValue(gridRows, screen) || "1"} / span ${getValue(gridColumns, screen) || "1"};

    .${key}--content {
      ${printIf(layout === "grid", columns && getValue(columns, screen), (value) => `grid-template-columns: repeat(${value}, 1fr);`)}
      ${printIf(layout !== "block", gap && getValue(gap, screen), (value) => `gap: ${value};`)}

      ${printIf(width === "contain", `var(--container-${screen})`, (value) => `max-width: ${value};`)}

      ${printIf(splitPadding !== "on", paddingInline && getValue(paddingInline, screen), (value) => `padding-inline: ${value};`)}
      ${printIf(splitPadding !== "on", paddingBlock && getValue(paddingBlock, screen), (value) => `padding-block: ${value};`)}
      ${printIf(splitPadding === "on", paddingTop && getValue(paddingTop, screen), (value) => `padding-top: ${value};`)}
      ${printIf(splitPadding === "on", paddingRight && getValue(paddingRight, screen), (value) => `padding-right: ${value};`)}
      ${printIf(splitPadding === "on", paddingBottom && getValue(paddingBottom, screen), (value) => `padding-bottom: ${value};`)}
      ${printIf(splitPadding === "on", paddingLeft && getValue(paddingLeft, screen), (value) => `padding-left: ${value};`)}
    }

    ${printIf(heightType === "fixed", height && getValue(height, screen), (value) => `height: ${value};`)};
    ${printIf(heightType === "aspectRatio", aspectRatio && getValue(aspectRatio, screen), (value) => `aspect-ratio: ${value};`)}

    border-radius: ${getValue(borderRadius, screen) || "0"};
    ${printIf(splitBorder !== "on", borderWidth && getValue(borderWidth, screen), (value) => `border-width: ${value};`)}
    ${printIf(splitBorder === "on", borderTopWidth && getValue(borderTopWidth, screen), (value) => `border-top-width: ${value};`)}
    ${printIf(splitBorder === "on", borderRightWidth && getValue(borderRightWidth, screen), (value) => `border-right-width: ${value};`)}
    ${printIf(splitBorder === "on", borderBottomWidth && getValue(borderBottomWidth, screen), (value) => `border-bottom-width: ${value};`)}
    ${printIf(splitBorder === "on", borderLeftWidth && getValue(borderLeftWidth, screen), (value) => `border-left-width: ${value};`)}

    box-shadow: ${getValue(boxShadow, screen) || "none"};
  }`,
    )
    .join("\n")}
}

.${key} img {
  position: absolute;
  z-index: -2;
  top: 0;
  left: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: ${backgroundSize || "cover"};
  object-position: ${backgroundPosition || "center"};
}

.${key}::before {
  position: absolute;
  z-index: -1;
  top: 0;
  left: 0;
  content: "";
  display: block;
  width: 100%;
  height: 100%;
  background-color: ${backgroundColor};
  opacity: ${backgroundOpacity};
}

${renderedItems.map((item) => item.css).join("\n")}
`;

  return {
    html,
    css,
  };
};
