import type { Icon } from "../element";
import { type Component, baseFields } from "./";
import { color } from "../customProperty";

export const iconComponent: Component<Icon> = {
  fields: [
    {
      target: "icon",
      label: "Icon",
      type: "icon",
      defaultValue: "",
    },
    {
      target: "size",
      label: "Size",
      type: "size",
      defaultValue: "24px",
    },
    {
      target: "color",
      label: "Color",
      type: "color",
      defaultValue: "var(--color-primary)",
      customProperties: color,
    },
    ...baseFields,
  ],
};
