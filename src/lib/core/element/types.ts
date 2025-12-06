import type * as z from "zod";
import type { NodeProps, NodePropsKey } from "../node";
import type { RenderKey } from "../renderer";

export type BaseElementType =
  | "label"
  | "text"
  | "textarea"
  | "number"
  | "color"
  | "select"
  | "switch"
  | "size"
  | "widthType"
  | "heightType"
  | "image"
  | "backgroundSize"
  | "backgroundPosition"
  | "layout"
  | "flexDirection"
  | "flexWrap"
  | "justifyContent"
  | "alignItems"
  | "spacing"
  | "fontFamily"
  | "fontSize"
  | "fontWeight"
  | "fontStyle"
  | "lineHeight"
  | "letterSpacing"
  | "textAlign"
  | "borderRadius"
  | "boxShadow"
  | "blockTag"
  | "textTag"
  | "icon"
  | "direction";

export type SelectElementType = "select" | "radio";

export type ElementType = BaseElementType | SelectElementType;

export type ElementConfig = {
  hasChildren: boolean;
};

export type BaseField<T extends NodePropsKey = NodePropsKey> = {
  label: string;
  target: T;
  type: ElementType;
  defaultValue?: string;
  customProperties?: {
    label: string;
    value: string;
  }[];
  condition?: {
    target: T;
    validate: (value: string) => boolean;
  };
  items?: Field<T>[];
};

export type SelectField<T extends NodePropsKey = NodePropsKey> =
  BaseField<T> & {
    type: ElementType;
    options: {
      label: string;
      value: string;
    }[];
  };

export function isSelectField<T extends NodePropsKey = NodePropsKey>(
  field: Field<T>,
): field is SelectField<T> {
  return "options" in field;
}

export type Field<T extends NodePropsKey = NodePropsKey> =
  | BaseField<T>
  | SelectField<T>;

export type ElementView<T extends NodePropsKey = NodePropsKey> = React.FC<
  React.PropsWithChildren<{
    renderKey: RenderKey;
    props: NodeProps<T>;
  }>
>;

export type ElementDef<T extends z.ZodType = z.ZodType> = {
  name: string;
  label: string;
  schema: T;
  view: ElementView;
  fields: Field<keyof z.infer<T>>[];
  hasChildren: boolean;
  color: string;
};
