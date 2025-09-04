import type { Element } from "../element";
import { spacing } from "../customProperty";

export type BaseField<T extends Element> = {
  label: string;
  target?: keyof T["props"];
  type: string;
  defaultValue?: string;
  customProperties?: {
    label: string;
    value: string;
  }[];
  condition?: {
    target: keyof T["props"];
    validate: (value: string) => boolean;
  };
  items?: (Field<T> | Field<T>[])[]; // Nested fields
};

export type SelectField<T extends Element> = BaseField<T> & {
  type: "select";
  options: {
    label: string;
    value: string;
  }[];
};

export type Field<T extends Element> = BaseField<T> | SelectField<T>;

export type Component<T extends Element> = {
  fields: (Field<T> | Field<T>[])[];
};

export const baseFields: Field<Element>[] = [
  {
    target: "offset",
    label: "Offset",
    type: "spacing",
    defaultValue: "var(--spacing-none)",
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
