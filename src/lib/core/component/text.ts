import type { Text } from "../element";
import { type Component, baseFields } from "./";
import {
  color,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
} from "../customProperty";

export const textComponent: Component<Text> = {
  fields: [
    {
      target: "tag",
      label: "Tag",
      type: "select",
      defaultValue: "p",
      options: [
        { label: "p", value: "p" },
        { label: "h1", value: "h1" },
        { label: "h2", value: "h2" },
        { label: "h3", value: "h3" },
        { label: "h4", value: "h4" },
        { label: "h5", value: "h5" },
        { label: "h6", value: "h6" },
        { label: "a", value: "a" },
        { label: "span", value: "span" },
        { label: "div", value: "div" },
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
      target: "content",
      label: "Content",
      type: "text",
      defaultValue: "",
    },
    {
      target: "color",
      label: "Color",
      type: "color",
      defaultValue: "var(--color-foreground)",
      customProperties: color,
    },
    {
      target: "fontFamily",
      label: "Font Family",
      type: "text",
      defaultValue: "var(--font-sans)",
      customProperties: fontFamily,
    },
    {
      target: "fontSize",
      label: "Font Size",
      type: "size",
      defaultValue: "var(--text-base)",
      customProperties: fontSize,
    },
    {
      target: "fontWeight",
      label: "Font Weight",
      type: "select",
      defaultValue: "var(--font-normal)",
      options: fontWeight,
    },
    {
      target: "fontStyle",
      label: "Font Style",
      type: "select",
      defaultValue: "normal",
      options: [
        { label: "Normal", value: "normal" },
        { label: "Italic", value: "italic" },
        { label: "Oblique", value: "oblique" },
      ],
    },
    {
      target: "textAlign",
      label: "Text Align",
      type: "select",
      defaultValue: "left",
      options: [
        { label: "Left", value: "left" },
        { label: "Center", value: "center" },
        { label: "Right", value: "right" },
        { label: "Justify", value: "justify" },
      ],
    },
    {
      target: "lineHeight",
      label: "Line Height",
      type: "number",
      defaultValue: "var(--leading-normal)",
      customProperties: lineHeight,
    },
    {
      target: "letterSpacing",
      label: "Letter Spacing",
      type: "size",
      defaultValue: "var(--tracking-normal)",
      customProperties: letterSpacing,
    },
    ...baseFields,
  ],
};
