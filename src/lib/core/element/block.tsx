import * as z from "zod";
import { type RenderKey, printIf } from "../renderer";
import { zStatic, zResponsive, getValue } from "../value";
import { breakpoints } from "../screen";
import type { NodeProps } from "../node";
import {
  blockTagSchema,
  layoutSchema,
  flexDirectionSchema,
  flexWrapSchema,
  justifyContentSchema,
  alignItemsSchema,
  backgroundSizeSchema,
  backgroundPositionSchema,
  switchSchema,
} from "./schema";
import {
  createElementDef,
  createSchema,
  createFields,
  type ElementView,
} from "./";

type Tag = z.infer<typeof blockTagSchema>;

const schema = createSchema({
  tag: zStatic(blockTagSchema, "div"),
  href: zStatic(z.string(), ""),
  layout: zStatic(layoutSchema, "block"),
  flexDirection: zStatic(flexDirectionSchema, "row"),
  flexWrap: zStatic(flexWrapSchema, "nowrap"),
  justifyContent: zStatic(justifyContentSchema, "flex-start"),
  alignItems: zStatic(alignItemsSchema, "stretch"),
  columns: zResponsive(z.string(), "3"),
  gap: zResponsive(z.string(), "var(--spacing-sm)"),
  widthType: zStatic(z.enum(["fill", "container", "fixed"]), "fill"),
  width: zStatic(z.string(), "auto"),
  heightType: zStatic(z.enum(["contain", "fixed", "aspectRatio"]), "contain"),
  height: zResponsive(z.string(), "300px"),
  aspectRatio: zResponsive(z.string(), ""),
  paddingLabel: zStatic(z.string(), "paddingLabel"),
  individualPadding: zStatic(z.enum(["on", "off"]), "off"),
  paddingInline: zResponsive(z.string(), "var(--spacing-0)"),
  paddingBlock: zResponsive(z.string(), "var(--spacing-0)"),
  paddingTop: zResponsive(z.string(), "var(--spacing-0)"),
  paddingRight: zResponsive(z.string(), "var(--spacing-0)"),
  paddingBottom: zResponsive(z.string(), "var(--spacing-0)"),
  paddingLeft: zResponsive(z.string(), "var(--spacing-0)"),
  backgroundColorLabel: zStatic(z.string(), "backgroundColorLabel"),
  backgroundColor: zStatic(z.string(), "var(--color-background)"),
  backgroundOpacity: zStatic(z.string(), "0"),
  backgroundImage: zStatic(z.string(), ""),
  alt: zStatic(z.string(), ""),
  backgroundSize: zStatic(backgroundSizeSchema, "cover"),
  backgroundPosition: zStatic(backgroundPositionSchema, "center"),
  borderLabel: zStatic(z.string(), "borderLabel"),
  individualBorder: zStatic(switchSchema, "off"),
  borderWidth: zResponsive(z.string(), "0px"),
  borderTopWidth: zResponsive(z.string(), "0px"),
  borderRightWidth: zResponsive(z.string(), "0px"),
  borderBottomWidth: zResponsive(z.string(), "0px"),
  borderLeftWidth: zResponsive(z.string(), "0px"),
  borderColor: zStatic(z.string(), "var(--color-border)"),
  borderRadius: zResponsive(z.string(), "var(--radius-0)"),
  boxShadow: zResponsive(z.string(), "var(--shadow-none)"),
});
type Schema = z.infer<typeof schema>;

const fields = createFields<keyof Schema>([
  {
    target: "tag",
    label: "Tag",
    type: "blockTag",
  },
  {
    target: "href",
    label: "Link",
    type: "text",
    condition: {
      target: "tag",
      validate: (value: string) => value === "a",
    },
  },
  {
    target: "layout",
    label: "Layout",
    type: "layout",
    items: [
      {
        target: "flexDirection",
        label: "Direction",
        type: "flexDirection",
        condition: {
          target: "layout",
          validate: (value: string) => value === "flex",
        },
      },
      {
        target: "justifyContent",
        label: "Justify Content",
        type: "justifyContent",
        condition: {
          target: "layout",
          validate: (value: string) => value === "flex",
        },
      },
      {
        target: "alignItems",
        label: "Align Items",
        type: "alignItems",
        condition: {
          target: "layout",
          validate: (value: string) => value === "flex",
        },
      },
      {
        target: "columns",
        label: "Columns",
        type: "number",
        condition: {
          target: "layout",
          validate: (value: string) => value === "grid",
        },
      },
      {
        target: "gap",
        label: "Gap",
        type: "spacing",
        condition: {
          target: "layout",
          validate: (value: string) => value !== "block",
        },
      },
    ],
  },
  {
    target: "widthType",
    label: "Width",
    type: "widthType",
    items: [
      {
        target: "width",
        label: "Fixed",
        type: "size",
        condition: {
          target: "widthType",
          validate: (value: string) => value === "fixed",
        },
      },
    ],
  },
  {
    target: "heightType",
    label: "Height",
    type: "heightType",
    items: [
      {
        target: "height",
        label: "Fixed",
        type: "size",
        condition: {
          target: "heightType",
          validate: (value: string) => value === "fixed",
        },
      },
      {
        target: "aspectRatio",
        label: "Aspect Ratio",
        type: "text",
        condition: {
          target: "heightType",
          validate: (value: string) => value === "aspectRatio",
        },
      },
    ],
  },
  {
    label: "Padding",
    type: "label",
    target: "paddingLabel",
    items: [
      {
        target: "individualPadding",
        label: "Individual",
        type: "switch",
      },
      {
        target: "paddingBlock",
        label: "Block",
        type: "spacing",
        condition: {
          target: "individualPadding",
          validate: (value: string) => value === "off",
        },
      },
      {
        target: "paddingInline",
        label: "Inline",
        type: "spacing",
        condition: {
          target: "individualPadding",
          validate: (value: string) => value === "off",
        },
      },
      {
        target: "paddingTop",
        label: "Top",
        type: "spacing",
        condition: {
          target: "individualPadding",
          validate: (value: string) => value === "on",
        },
      },
      {
        target: "paddingRight",
        label: "Right",
        type: "spacing",
        condition: {
          target: "individualPadding",
          validate: (value: string) => value === "on",
        },
      },
      {
        target: "paddingBottom",
        label: "Bottom",
        type: "spacing",
        condition: {
          target: "individualPadding",
          validate: (value: string) => value === "on",
        },
      },
      {
        target: "paddingLeft",
        label: "Left",
        type: "spacing",
        condition: {
          target: "individualPadding",
          validate: (value: string) => value === "on",
        },
      },
    ],
  },
  {
    label: "Background Color",
    type: "label",
    target: "backgroundColorLabel",
    items: [
      {
        target: "backgroundColor",
        label: "Color",
        type: "color",
      },
      {
        target: "backgroundOpacity",
        label: "Opacity",
        type: "number",
      },
    ],
  },
  {
    target: "backgroundImage",
    label: "Background Image",
    type: "image",
    items: [
      {
        target: "backgroundSize",
        label: "Background Size",
        type: "backgroundSize",
        condition: {
          target: "backgroundImage",
          validate: (value: string) => value !== "",
        },
      },
      {
        target: "backgroundPosition",
        label: "Background Position",
        type: "backgroundPosition",
        condition: {
          target: "backgroundImage",
          validate: (value: string) => value !== "",
        },
      },
      {
        target: "alt",
        label: "Alt Text",
        type: "text",
        condition: {
          target: "backgroundImage",
          validate: (value: string) => value !== "",
        },
      },
    ],
  },
  {
    label: "Border",
    type: "label",
    target: "borderLabel",
    items: [
      {
        target: "borderColor",
        label: "Color",
        type: "color",
      },
      {
        target: "individualBorder",
        label: "Individual",
        type: "switch",
      },
      {
        target: "borderWidth",
        label: "Width",
        type: "size",
        condition: {
          target: "individualBorder",
          validate: (value: string) => value === "off",
        },
      },
      {
        target: "borderTopWidth",
        label: "Top",
        type: "size",
        condition: {
          target: "individualBorder",
          validate: (value: string) => value === "on",
        },
      },
      {
        target: "borderRightWidth",
        label: "Right",
        type: "size",
        condition: {
          target: "individualBorder",
          validate: (value: string) => value === "on",
        },
      },
      {
        target: "borderBottomWidth",
        label: "Bottom",
        type: "size",
        condition: {
          target: "individualBorder",
          validate: (value: string) => value === "on",
        },
      },
      {
        target: "borderLeftWidth",
        label: "Left",
        type: "size",
        condition: {
          target: "individualBorder",
          validate: (value: string) => value === "on",
        },
      },
      {
        target: "borderRadius",
        label: "Radius",
        type: "borderRadius",
      },
    ],
  },
  {
    target: "boxShadow",
    label: "Box Shadow",
    type: "boxShadow",
  },
]);

const view: ElementView<keyof Schema> = ({ renderKey, props, children }) => {
  const { tag, href } = props;

  return (
    <>
      <style>{generateCss(renderKey, props)}</style>
      <Tagged
        className={renderKey}
        tag={getValue(tag) || undefined}
        href={getValue(href) || undefined}
      >
        <div className={`${renderKey}--content`}>{children}</div>
      </Tagged>
    </>
  );
};

type TaggedProps = React.ComponentProps<Tag> & {
  tag?: string;
  href?: string;
};

export function Tagged({ className, tag, href, children }: TaggedProps) {
  if (href) {
    return <a href={href}>{children}</a>;
  }

  switch (tag) {
    case "div":
      return <div className={className}>{children}</div>;
    case "section":
      return <section className={className}>{children}</section>;
    case "article":
      return <article className={className}>{children}</article>;
    case "aside":
      return <aside className={className}>{children}</aside>;
    case "header":
      return <header className={className}>{children}</header>;
    case "footer":
      return <footer className={className}>{children}</footer>;
    default:
      return <div className={className}>{children}</div>;
  }
}

function generateCss(
  renderKey: RenderKey,
  props: NodeProps<keyof Schema>,
): string {
  const {
    layout,
    flexDirection,
    flexWrap,
    justifyContent,
    alignItems,
    columns,
    gap,
    widthType,
    width,
    heightType,
    height,
    aspectRatio,
    individualPadding,
    paddingInline,
    paddingBlock,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    backgroundColor,
    backgroundOpacity,
    backgroundSize,
    backgroundPosition,
    individualBorder,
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
  } = props;

  return `
.${renderKey} {
  position: relative;
  margin-top: ${getValue(offset, "xl") || "0"};
  grid-area: span ${getValue(gridRows, "xl") || "1"} / span ${getValue(gridColumns, "xl") || "1"};

  .${renderKey}--content {
    position: relative;
    margin: 0 auto;
    display: ${layout};
    ${printIf(layout === "flex", flexDirection, (value) => `flex-direction: ${value};`)}
    ${printIf(layout === "flex", flexWrap, (value) => `flex-wrap: ${value};`)}
    ${printIf(layout === "flex", justifyContent, (value) => `justify-content: ${value};`)}
    ${printIf(layout === "flex", alignItems, (value) => `align-items: ${value};`)}
    ${printIf(layout === "grid", columns, (value) => `grid-template-columns: repeat(${value}, 1fr);`)}
    ${printIf(layout !== "block", gap, (value) => `gap: ${value};`)}

    max-width: 100%;
    ${printIf(widthType === "fill", "100%", (value) => `width: ${value};`)}
    ${printIf(widthType === "container", "var(--container-xl)", (value) => `max-width: ${value};`)}
    ${printIf(widthType === "fixed", width, (value) => `width: ${value};`, "xl")}

    ${printIf(individualPadding !== "on", paddingInline, (value) => `padding-inline: ${value};`, "xl")}
    ${printIf(individualPadding !== "on", paddingBlock, (value) => `padding-block: ${value};`, "xl")}
    ${printIf(individualPadding === "on", paddingTop, (value) => `padding-top: ${value};`, "xl")}
    ${printIf(individualPadding === "on", paddingRight, (value) => `padding-right: ${value};`, "xl")}
    ${printIf(individualPadding === "on", paddingBottom, (value) => `padding-bottom: ${value};`, "xl")}
    ${printIf(individualPadding === "on", paddingLeft, (value) => `padding-left: ${value};`, "xl")}
  }

  ${printIf(heightType === "fixed", height, (value) => `height: ${value};`, "xl")}
  ${printIf(heightType === "aspectRatio", aspectRatio, (value) => `aspect-ratio: ${value};`, "xl")}

  border-color: ${getValue(borderColor) || "transparent"};
  border-style: solid;
  border-radius: ${getValue(borderRadius, "xl") || "0"};
  ${printIf(individualBorder !== "on", borderWidth, (value) => `border-width: ${value};`, "xl")}
  ${printIf(individualBorder === "on", borderTopWidth, (value) => `border-top-width: ${value};`, "xl")}
  ${printIf(individualBorder === "on", borderRightWidth, (value) => `border-right-width: ${value};`, "xl")}
  ${printIf(individualBorder === "on", borderBottomWidth, (value) => `border-bottom-width: ${value};`, "xl")}
  ${printIf(individualBorder === "on", borderLeftWidth, (value) => `border-left-width: ${value};`, "xl")}

  box-shadow: ${getValue(boxShadow, "xl") || "none"};

  ${breakpoints
    .entries()
    .map(
      ([screen, breakpoint]) => `@media (max-width: ${breakpoint}) {
    margin-top: ${getValue(offset, screen) || "0"};
    grid-area: span ${getValue(gridRows, screen) || "1"} / span ${getValue(gridColumns, screen) || "1"};

    .${renderKey}--content {
      ${printIf(layout === "grid", columns, (value) => `grid-template-columns: repeat(${value}, 1fr);`, screen)}
      ${printIf(layout !== "block", gap, (value) => `gap: ${value};`, screen)}

      ${printIf(widthType === "container", `var(--container-${screen})`, (value) => `width: ${value};`)}
      ${printIf(widthType === "fixed", width, (value) => `width: ${value};`, screen)}

      ${printIf(individualPadding !== "on", paddingInline, (value) => `padding-inline: ${value};`, screen)}
      ${printIf(individualPadding !== "on", paddingBlock, (value) => `padding-block: ${value};`, screen)}
      ${printIf(individualPadding === "on", paddingTop, (value) => `padding-top: ${value};`, screen)}
      ${printIf(individualPadding === "on", paddingRight, (value) => `padding-right: ${value};`, screen)}
      ${printIf(individualPadding === "on", paddingBottom, (value) => `padding-bottom: ${value};`, screen)}
      ${printIf(individualPadding === "on", paddingLeft, (value) => `padding-left: ${value};`, screen)}
    }

    ${printIf(heightType === "fixed", height, (value) => `height: ${value};`, screen)};
    ${printIf(heightType === "aspectRatio", aspectRatio, (value) => `aspect-ratio: ${value};`, screen)}

    border-radius: ${getValue(borderRadius, screen) || "0"};
    ${printIf(individualBorder !== "on", borderWidth, (value) => `border-width: ${value};`, screen)}
    ${printIf(individualBorder === "on", borderTopWidth, (value) => `border-top-width: ${value};`, screen)}
    ${printIf(individualBorder === "on", borderRightWidth, (value) => `border-right-width: ${value};`, screen)}
    ${printIf(individualBorder === "on", borderBottomWidth, (value) => `border-bottom-width: ${value};`, screen)}
    ${printIf(individualBorder === "on", borderLeftWidth, (value) => `border-left-width: ${value};`, screen)}

    box-shadow: ${getValue(boxShadow, screen) || "none"};
  }`,
    )
    .reduce((a, b) => `${a}\n${b}`, "")}
}

.${renderKey} img {
  position: absolute;
  z-index: -2;
  top: 0;
  left: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: ${getValue(backgroundSize) || "cover"};
  object-position: ${getValue(backgroundPosition) || "center"};
}

.${renderKey}::before {
  position: absolute;
  z-index: -1;
  top: 0;
  left: 0;
  content: "";
  display: block;
  width: 100%;
  height: 100%;
  background-color: ${getValue(backgroundColor)};
  opacity: ${getValue(backgroundOpacity)};
}
`;
}

export const blockDef = createElementDef({
  name: "block",
  label: "Block",
  schema,
  fields,
  view,
  hasChildren: true,
  color: "var(--chart-2)",
});
