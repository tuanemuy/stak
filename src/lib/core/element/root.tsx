import * as z from "zod";
import { zStatic } from "../value";
import { directionSchema } from "./schema";
import {
  createElementDef,
  createSchema,
  createFields,
  type ElementView,
} from "./";

const schema = createSchema({
  title: zStatic(z.string(), "Untitled"),
  description: zStatic(z.string(), ""),
  lang: zStatic(z.string(), "en"),
  dir: zStatic(directionSchema, "ltr"),
  themeColor: zStatic(z.string(), "var(--color-primary)"),
  favicon: zStatic(z.string(), "/favicon.ico"),
  viewport: zStatic(z.string(), "width=device-width, initial-scale=1"),
});
type Schema = z.infer<typeof schema>;

const fields = createFields<keyof Schema>([
  {
    target: "title",
    label: "Title",
    type: "text",
  },
  {
    target: "description",
    label: "Description",
    type: "textarea",
  },
  {
    target: "lang",
    label: "Lang",
    type: "text",
  },
  {
    target: "dir",
    label: "Dir",
    type: "direction",
  },
  {
    target: "themeColor",
    label: "ThemeColor",
    type: "color",
    defaultValue: "#000000",
  },
  {
    target: "favicon",
    label: "Favicon",
    type: "text",
  },
  {
    target: "viewport",
    label: "Viewport",
    type: "text",
  },
]);

const view: ElementView = ({ renderKey, children }) => {
  return <div className={renderKey}>{children}</div>;
};

export const rootDef = createElementDef({
  name: "root",
  label: "Root",
  schema,
  fields,
  view,
  hasChildren: true,
  color: "var(--chart-1)",
});
