import * as z from "zod";
import type { RenderKey } from "../renderer";
import type { NodeProps } from "../node";
import { zStatic, zResponsive, getValue } from "../value";
import { breakpoints } from "../screen";
import { textTagSchema } from "./schema";
import {
  createElementDef,
  createSchema,
  createFields,
  type ElementView,
} from "./";

export type Tag = z.infer<typeof textTagSchema>;

const schema = createSchema({
  tag: zStatic(textTagSchema, "p"),
  content: zStatic(z.string(), ""),
  href: zStatic(z.string(), ""),
  color: zStatic(z.string(), "#000000"),
  fontFamily: zStatic(z.string(), "sans-serif"),
  fontSize: zResponsive(z.string(), "inherit"),
  fontWeight: zStatic(z.string(), "normal"),
  fontStyle: zStatic(z.string(), "normal"),
  textAlign: zResponsive(z.string(), "left"),
  lineHeight: zResponsive(z.string(), "inherit"),
  letterSpacing: zResponsive(z.string(), "inherit"),
});
type Schema = z.infer<typeof schema>;

const fields = createFields<keyof Schema>([
  {
    target: "tag",
    label: "Tag",
    type: "textTag",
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
    target: "content",
    label: "Content",
    type: "text",
  },
  {
    target: "color",
    label: "Color",
    type: "color",
  },
  {
    target: "fontFamily",
    label: "Font Family",
    type: "fontFamily",
  },
  {
    target: "fontSize",
    label: "Font Size",
    type: "fontSize",
  },
  {
    target: "fontWeight",
    label: "Font Weight",
    type: "fontWeight",
  },
  {
    target: "fontStyle",
    label: "Font Style",
    type: "fontStyle",
  },
  {
    target: "textAlign",
    label: "Text Align",
    type: "textAlign",
  },
  {
    target: "lineHeight",
    label: "Line Height",
    type: "lineHeight",
  },
  {
    target: "letterSpacing",
    label: "Letter Spacing",
    type: "letterSpacing",
  },
]);

const view: ElementView<keyof Schema> = ({ renderKey, props }) => {
  const { tag, content, href } = props;

  return (
    <>
      <style>{generateCss(renderKey, props)}</style>
      <Tagged
        className={renderKey}
        tag={getValue(tag) || undefined}
        content={getValue(content) || ""}
        href={getValue(href) || undefined}
      />
    </>
  );
};

type TaggedProps = React.ComponentProps<Tag> & {
  tag?: string;
  content: string;
  href?: string;
};

function Tagged({ className, tag, content, href }: TaggedProps) {
  switch (tag) {
    case "p":
      return <p className={className}>{content}</p>;
    case "h1":
      return <h1 className={className}>{content}</h1>;
    case "h2":
      return <h2 className={className}>{content}</h2>;
    case "h3":
      return <h3 className={className}>{content}</h3>;
    case "h4":
      return <h4 className={className}>{content}</h4>;
    case "h5":
      return <h5 className={className}>{content}</h5>;
    case "h6":
      return <h6 className={className}>{content}</h6>;
    case "a":
      return (
        <a className={className} href={href}>
          {content}
        </a>
      );
    case "span":
      return <span className={className}>{content}</span>;
    case "div":
      return <div className={className}>{content}</div>;
    default:
      return <p className={className}>{content}</p>;
  }
}

function generateCss(
  renderKey: RenderKey,
  props: NodeProps<keyof Schema>,
): string {
  const {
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
  } = props;

  return `
.${renderKey} {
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

  ${breakpoints
    .entries()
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
    .reduce((a, b) => `${a}\n${b}`, "")}
}
`;
}

export const textDef = createElementDef({
  name: "text",
  label: "Text",
  schema,
  fields,
  view,
  hasChildren: true,
  color: "var(--chart-3)",
});
