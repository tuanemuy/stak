import * as z from "zod";
import { type Result, ok, err } from "neverthrow";
import type { NodeProps, NodePropsKey } from "../node";
import { zResponsive } from "../value";
import { spacing } from "../customProperty";
import type { Field, ElementView, ElementDef } from "./types";

export type * from "./types";

const baseSchema = z.object({
  offset: zResponsive(z.string(), "var(--spacing-0)"),
  gridColumns: zResponsive(z.string(), "3"),
  gridRows: zResponsive(z.string(), "1"),
});

export function createSchema<T extends z.ZodRawShape>(shape: T) {
  return baseSchema.extend(shape);
}

const baseFields: Field<"offset" | "gridColumns" | "gridRows">[] = [
  {
    target: "offset",
    label: "Offset",
    type: "spacing",
    defaultValue: "var(--spacing-0)",
    customProperties: spacing,
  },
  {
    target: "gridColumns",
    label: "Grid Columns",
    type: "number",
    defaultValue: "1",
  },
  {
    target: "gridRows",
    label: "Grid Rows",
    type: "number",
    defaultValue: "1",
  },
];
export function createFields<T extends NodePropsKey = NodePropsKey>(
  fields: Field<T>[],
) {
  return [...fields, ...baseFields];
}

type CreateElementDefArgs<T extends z.ZodType = z.ZodType> = {
  name: string;
  label: string;
  schema: T;
  view: ElementView<keyof z.infer<T>>;
  fields: Field<keyof z.infer<T>>[];
  hasChildren: boolean;
  color: string;
};
export function createElementDef<T extends z.ZodType = z.ZodType>({
  name,
  label,
  schema,
  view,
  fields,
  hasChildren,
  color,
}: CreateElementDefArgs<T>): ElementDef<T> {
  return {
    name,
    label,
    schema,
    view,
    fields,
    hasChildren,
    color,
  };
}

export function parseProps<T extends z.ZodType = z.ZodType>(
  props: NodeProps,
  def: ElementDef<T>,
): Result<NodeProps<keyof T>, z.ZodError> {
  try {
    return ok(def.schema.parse(props) as NodeProps<keyof T>);
  } catch (error) {
    return err(error as z.ZodError<T>);
  }
}
