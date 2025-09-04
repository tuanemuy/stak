import type { Block } from "../element";
import { color, spacing, borderRadius, boxShadow } from "../customProperty";
import { type Component, baseFields } from "./";

export const blockComponent: Component<Block> = {
  fields: [
    {
      target: "tag",
      label: "Tag",
      type: "select",
      defaultValue: "div",
      options: [
        { label: "div", value: "div" },
        { label: "section", value: "section" },
        { label: "a", value: "a" },
        { label: "article", value: "article" },
        { label: "aside", value: "aside" },
        { label: "header", value: "header" },
        { label: "footer", value: "footer" },
        { label: "main", value: "main" },
        { label: "nav", value: "nav" },
      ],
    },
    {
      target: "href",
      label: "Link",
      type: "text",
      defaultValue: "",
      condition: {
        target: "tag",
        validate: (value: string) => value === "a",
      },
    },
    {
      target: "layout",
      label: "Layout",
      type: "select",
      defaultValue: "block",
      options: [
        { label: "Block", value: "block" },
        { label: "Flex", value: "flex" },
        { label: "Grid", value: "grid" },
      ],
      items: [
        {
          target: "flexDirection",
          label: "Direction",
          type: "select",
          defaultValue: "row",
          options: [
            { label: "Row", value: "row" },
            { label: "Column", value: "column" },
          ],
          condition: {
            target: "layout",
            validate: (value: string) => value === "flex",
          },
        },
        {
          target: "justifyContent",
          label: "Justify Content",
          type: "select",
          defaultValue: "flex-start",
          options: [
            { label: "Flex Start", value: "flex-start" },
            { label: "Center", value: "center" },
            { label: "Flex End", value: "flex-end" },
            { label: "Space Between", value: "space-between" },
            { label: "Space Around", value: "space-around" },
          ],
          condition: {
            target: "layout",
            validate: (value: string) => value === "flex",
          },
        },
        {
          target: "alignItems",
          label: "Align Items",
          type: "select",
          defaultValue: "stretch",
          options: [
            { label: "Flex Start", value: "flex-start" },
            { label: "Center", value: "center" },
            { label: "Flex End", value: "flex-end" },
            { label: "Stretch", value: "stretch" },
          ],
          condition: {
            target: "layout",
            validate: (value: string) => value === "flex",
          },
        },
        {
          target: "columns",
          label: "Columns",
          type: "number",
          defaultValue: "3",
          condition: {
            target: "layout",
            validate: (value: string) => value === "grid",
          },
        },
        {
          target: "gap",
          label: "Gap",
          type: "size",
          defaultValue: "var(--spacing-sm)",
          customProperties: spacing,
          condition: {
            target: "layout",
            validate: (value: string) => value !== "block",
          },
        },
      ],
    },
    {
      target: "width",
      label: "Width",
      type: "select",
      defaultValue: "fill",
      options: [
        { label: "Fill", value: "fill" },
        { label: "Contain", value: "contain" },
      ],
    },
    {
      target: "heightType",
      label: "Height",
      type: "select",
      defaultValue: "contain",
      options: [
        { label: "Contain", value: "contain" },
        { label: "Fixed", value: "fixed" },
        { label: "Aspect Ratio", value: "aspectRatio" },
      ],
      items: [
        {
          target: "height",
          label: "Fixed",
          type: "size",
          defaultValue: "300px",
          condition: {
            target: "heightType",
            validate: (value: string) => value === "fixed",
          },
        },
        {
          target: "aspectRatio",
          label: "Aspect Ratio",
          type: "text",
          defaultValue: "",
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
      items: [
        {
          target: "splitPadding",
          label: "Split",
          type: "switch",
          defaultValue: "off",
        },
        {
          target: "paddingBlock",
          label: "Block",
          type: "size",
          defaultValue: "var(--spacing-0)",
          customProperties: spacing,
          condition: {
            target: "splitPadding",
            validate: (value: string) => value === "off",
          },
        },
        {
          target: "paddingInline",
          label: "Inline",
          type: "size",
          defaultValue: "var(--spacing-0)",
          customProperties: spacing,
          condition: {
            target: "splitPadding",
            validate: (value: string) => value === "off",
          },
        },
        {
          target: "paddingTop",
          label: "Top",
          type: "size",
          defaultValue: "var(--spacing-0)",
          customProperties: spacing,
          condition: {
            target: "splitPadding",
            validate: (value: string) => value === "on",
          },
        },
        {
          target: "paddingRight",
          label: "Right",
          type: "size",
          defaultValue: "var(--spacing-0)",
          customProperties: spacing,
          condition: {
            target: "splitPadding",
            validate: (value: string) => value === "on",
          },
        },
        {
          target: "paddingBottom",
          label: "Bottom",
          type: "size",
          defaultValue: "var(--spacing-0)",
          customProperties: spacing,
          condition: {
            target: "splitPadding",
            validate: (value: string) => value === "on",
          },
        },
        {
          target: "paddingLeft",
          label: "Left",
          type: "size",
          defaultValue: "var(--spacing-0)",
          customProperties: spacing,
          condition: {
            target: "splitPadding",
            validate: (value: string) => value === "on",
          },
        },
      ],
    },
    {
      label: "Background Color",
      type: "label",
      items: [
        {
          target: "backgroundColor",
          label: "Color",
          type: "color",
          defaultValue: "var(--color-background)",
          customProperties: color,
        },
        {
          target: "backgroundOpacity",
          label: "Opacity",
          type: "number",
          defaultValue: "0",
        },
      ],
    },
    {
      target: "backgroundImage",
      label: "Background Image",
      type: "image",
      defaultValue: "",
      items: [
        {
          target: "backgroundSize",
          label: "Background Size",
          type: "select",
          defaultValue: "cover",
          options: [
            { label: "Cover", value: "cover" },
            { label: "Contain", value: "contain" },
            { label: "Auto", value: "auto" },
          ],
          condition: {
            target: "backgroundImage",
            validate: (value: string) => value !== "",
          },
        },
        {
          target: "backgroundPosition",
          label: "Background Position",
          type: "select",
          defaultValue: "center",
          options: [
            { label: "Center", value: "center" },
            { label: "Top", value: "top" },
            { label: "Bottom", value: "bottom" },
            { label: "Left", value: "left" },
            { label: "Right", value: "right" },
          ],
          condition: {
            target: "backgroundImage",
            validate: (value: string) => value !== "",
          },
        },
        {
          target: "alt",
          label: "Alt Text",
          type: "text",
          defaultValue: "",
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
      items: [
        {
          target: "borderColor",
          label: "Color",
          type: "color",
          defaultValue: "var(--color-border)",
          customProperties: color,
        },
        {
          target: "splitBorder",
          label: "Split",
          type: "switch",
          defaultValue: "off",
        },
        {
          target: "borderWidth",
          label: "Width",
          type: "size",
          defaultValue: "0px",
          condition: {
            target: "splitBorder",
            validate: (value: string) => value === "off",
          },
        },
        {
          target: "borderTopWidth",
          label: "Top",
          type: "size",
          defaultValue: "0px",
          condition: {
            target: "splitBorder",
            validate: (value: string) => value === "on",
          },
        },
        {
          target: "borderRightWidth",
          label: "Right",
          type: "size",
          defaultValue: "0px",
          condition: {
            target: "splitBorder",
            validate: (value: string) => value === "on",
          },
        },
        {
          target: "borderBottomWidth",
          label: "Bottom",
          type: "size",
          defaultValue: "0px",
          condition: {
            target: "splitBorder",
            validate: (value: string) => value === "on",
          },
        },
        {
          target: "borderLeftWidth",
          label: "Left",
          type: "size",
          defaultValue: "0px",
          condition: {
            target: "splitBorder",
            validate: (value: string) => value === "on",
          },
        },
        {
          target: "borderRadius",
          label: "Radius",
          type: "size",
          defaultValue: "var(--radius-0)",
          customProperties: borderRadius,
        },
      ],
    },
    {
      target: "boxShadow",
      label: "Box Shadow",
      type: "select",
      defaultValue: "var(--shadow-none)",
      options: boxShadow,
    },
    ...baseFields,
  ],
};
