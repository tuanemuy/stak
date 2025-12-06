import * as z from "zod";
import { icons, createElement, Check } from "lucide";
import { type RenderKey, printIf } from "../renderer";
import type { NodeProps } from "../node";
import { zStatic, zResponsive, getValue } from "../value";
import { breakpoints } from "../screen";
import {
  createElementDef,
  createSchema,
  createFields,
  type ElementView,
} from "./";

export const iconNameSchema = z.enum(Object.keys(icons));
export type IconName = keyof typeof icons;

const schema = createSchema({
  icon: zStatic(iconNameSchema, "Check"),
  size: zResponsive(z.string(), "24px"),
  color: zStatic(z.string(), "#000000"),
});
type Schema = z.infer<typeof schema>;

const fields = createFields<keyof Schema>([
  {
    target: "icon",
    label: "Icon",
    type: "icon",
  },
  {
    target: "size",
    label: "Size",
    type: "size",
  },
  {
    target: "color",
    label: "Color",
    type: "color",
  },
]);

const view: ElementView<keyof Schema> = ({ renderKey, props }) => {
  const { icon } = props;
  const svg = createElement(icon ? icons[icon as IconName] : Check);

  return (
    <>
      <style>{generateCss(renderKey, props)}</style>
      <div
        className={renderKey}
        dangerouslySetInnerHTML={{ __html: svg.outerHTML }}
      />
    </>
  );
};

function generateCss(renderKey: RenderKey, props: NodeProps<keyof Schema>) {
  const { size, color, offset, gridColumns, gridRows } = props;

  return `
.${renderKey} {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: ${getValue(offset, "xl") || "0"};
  grid-area: span ${getValue(gridRows, "xl") || "1"} / span ${getValue(gridColumns, "xl") || "1"};

  svg {
    height: auto;
    ${printIf(true, size, (value) => `width: ${value};`, "xl")}
    ${printIf(true, color, (value) => `stroke: ${value};`)}
  }

  ${breakpoints
    .entries()
    .map(
      ([screen, breakpoint]) => `@media (max-width: ${breakpoint}) {
    margin-top: ${getValue(offset, screen) || "0"};
    grid-area: span ${getValue(gridRows, screen) || "1"} / span ${getValue(gridColumns, screen) || "1"};

    svg {
      ${printIf(true, size, (value) => `width: ${value};`, screen)}
    }
  }`,
    )
    .reduce((a, b) => `${a}\n${b}`, "")}
}
`;
}

export const iconDef = createElementDef({
  name: "icon",
  label: "Icon",
  schema,
  fields,
  view,
  hasChildren: false,
  color: "var(--chart-4)",
});
