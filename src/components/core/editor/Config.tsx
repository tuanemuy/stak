import { useState } from "react";
import type * as z from "zod";
import type { NodeProps } from "@/lib/core/node";
import type { Screen } from "@/lib/core/screen";
import { parseProps, type Field, type ElementDef } from "@/lib/core/element";
import { isCustomPropertyName } from "@/lib/core/customProperty";
import { getValue } from "@/lib/core/value";
import { useEditorStateContext } from "./context";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "./fields/Input";
import { SizeInput } from "./fields/SizeInput";
import { SelectInput } from "./fields/SelectInput";
import { WithCustomProperty } from "./fields/WithCustomProperty";
import {
  Expand,
  Shrink,
  Proportions,
  RulerDimensionLine,
  Image,
  Maximize,
  Minimize,
  SquareDot,
  SquareArrowUp,
  SquareArrowDown,
  SquareArrowLeft,
  SquareArrowRight,
  GalleryHorizontal,
  GalleryVertical,
  LayoutGrid,
  Square,
  CornerDownLeft,
  ArrowRightToLine,
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalSpaceBetween,
  AlignHorizontalSpaceAround,
} from "lucide-react";

export function Config() {
  const {
    focusedElementDef,
    focusedNode,
    focusedProps,
    updateOverlay,
    screen,
  } = useEditorStateContext();

  if (!focusedElementDef || !focusedNode || !focusedProps) {
    return null;
  }

  const parsed = parseProps(
    focusedProps,
    focusedElementDef as ElementDef<typeof focusedElementDef.schema>,
  );

  if (parsed.isErr()) {
    return null;
  }

  const props = parsed.value;

  return (
    <div>
      {focusedElementDef.fields
        .filter((field) =>
          checkCondition(
            field,
            focusedElementDef as ElementDef<typeof focusedElementDef.schema>,
            props,
            screen,
          ),
        )
        .map((field) => {
          return (
            <FieldInput
              key={`${focusedNode.id}-${field.label}`}
              field={field}
              elementDef={
                focusedElementDef as ElementDef<typeof focusedElementDef.schema>
              }
              props={focusedProps}
              onChange={(value) => {
                const newProps = {
                  ...focusedProps,
                  [field.target]: value,
                };
                updateOverlay(focusedNode.id, newProps);
              }}
              className="not-first:mt-4"
            />
          );
        })}
    </div>
  );
}

type FieldInputProps<T extends z.ZodType = z.ZodType> = {
  field: Field<keyof z.infer<T>>;
  elementDef: ElementDef<T>;
  props: NodeProps<keyof z.infer<T>>;
  onChange?: (value: string) => void;
  className?: string;
};

function FieldInput<T extends z.ZodType = z.ZodType>({
  field,
  elementDef,
  props,
  onChange,
  className,
}: FieldInputProps<T>) {
  const { screen, customPropertiesMap } = useEditorStateContext();
  const initialValue = props[field.target]
    ? getValue(props[field.target], screen) || ""
    : "";

  const [usingCustomProperty, setUsingCustomProperty] = useState(
    isCustomPropertyName(initialValue),
  );
  const [customValue, setCustomValue] = useState(
    usingCustomProperty ? initialValue : "",
  );
  const [value, setValue] = useState(usingCustomProperty ? "" : initialValue);

  const onValueChange = (value: string) => {
    setValue(value);
    onChange?.(value);
  };

  const onCustomValueChange = (value: string) => {
    setCustomValue(value);
    onChange?.(value);
  };

  const onUsingCustomPropertyChange = (using: boolean) => {
    setUsingCustomProperty(using);
    if (using) {
      onChange?.(customValue);
    } else {
      onChange?.(value);
    }
  };

  const target = field.target as string;

  return (
    <div className={className}>
      <Label htmlFor={target} className="text-xs font-bold color-muted">
        {field.label}
      </Label>

      <div className="mt-1">
        <WithCustomProperty
          usingCustomProperty={usingCustomProperty}
          onToggle={onUsingCustomPropertyChange}
          properties={customPropertiesMap[field.type] || []}
          value={customValue}
          onChange={onCustomValueChange}
        >
          {field.type === "text" && (
            <Input
              type="text"
              id={target}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          )}

          {field.type === "number" && (
            <Input
              type="number"
              id={target}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          )}

          {field.type === "color" && (
            <Input
              type="color"
              id={target}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          )}

          {field.type === "textarea" && (
            <Textarea
              id={target}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={10}
            />
          )}

          {field.type === "size" && (
            <SizeInput value={value} onChange={(v) => setValue(v)} />
          )}

          {field.type === "select" && "options" in field && (
            <Select value={value} onValueChange={onValueChange}>
              <SelectTrigger className="w-full" size="sm">
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {field.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {field.type === "switch" && (
            <Switch
              id={target}
              checked={value === "on"}
              onCheckedChange={(checked) =>
                onValueChange(checked ? "on" : "off")
              }
            />
          )}

          {field.type === "widthType" && (
            <SelectInput
              options={[
                { label: "Fill", value: "fill", icon: <Expand /> },
                {
                  label: "Container",
                  value: "container",
                  icon: <Proportions />,
                },
                {
                  label: "Fixed",
                  value: "fixed",
                  icon: <RulerDimensionLine />,
                },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "heightType" && (
            <SelectInput
              options={[
                { label: "Contain", value: "contain", icon: <Shrink /> },
                {
                  label: "Fixed",
                  value: "fixed",
                  icon: <RulerDimensionLine />,
                },
                {
                  label: "Aspect Ratio",
                  value: "aspectRatio",
                  icon: <Proportions />,
                },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "backgroundSize" && (
            <SelectInput
              options={[
                { label: "Auto", value: "auto", icon: <Image /> },
                { label: "Cover", value: "cover", icon: <Maximize /> },
                { label: "Contain", value: "contain", icon: <Minimize /> },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "backgroundPosition" && (
            <SelectInput
              options={[
                { label: "Center", value: "center", icon: <SquareDot /> },
                { label: "Top", value: "top", icon: <SquareArrowUp /> },
                {
                  label: "Bottom",
                  value: "bottom",
                  icon: <SquareArrowDown />,
                },
                { label: "Left", value: "left", icon: <SquareArrowLeft /> },
                {
                  label: "Right",
                  value: "right",
                  icon: <SquareArrowRight />,
                },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "layout" && (
            <SelectInput
              options={[
                { label: "Block", value: "block", icon: <Square /> },
                {
                  label: "Flex",
                  value: "flex",
                  icon: <GalleryHorizontal />,
                },
                { label: "Grid", value: "grid", icon: <LayoutGrid /> },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "flexDirection" && (
            <SelectInput
              options={[
                { label: "Row", value: "row", icon: <GalleryHorizontal /> },
                {
                  label: "Column",
                  value: "column",
                  icon: <GalleryVertical />,
                },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "flexWrap" && (
            <SelectInput
              options={[
                {
                  label: "No Wrap",
                  value: "nowrap",
                  icon: <CornerDownLeft />,
                },
                {
                  label: "Wrap",
                  value: "wrap",
                  icon: <ArrowRightToLine />,
                },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "justifyContent" && (
            <SelectInput
              options={[
                {
                  label: "Start",
                  value: "flex-start",
                  icon: <AlignHorizontalJustifyStart />,
                },
                {
                  label: "Center",
                  value: "center",
                  icon: <AlignHorizontalJustifyCenter />,
                },
                {
                  label: "End",
                  value: "flex-end",
                  icon: <AlignHorizontalJustifyEnd />,
                },
                {
                  label: "Space Between",
                  value: "space-between",
                  icon: <AlignHorizontalSpaceBetween />,
                },
                {
                  label: "Space Around",
                  value: "space-around",
                  icon: <AlignHorizontalSpaceAround />,
                },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "blockTag" && (
            <SelectInput
              options={[
                { label: "div", value: "div" },
                { label: "section", value: "section" },
                { label: "article", value: "article" },
                { label: "header", value: "header" },
                { label: "footer", value: "footer" },
                { label: "main", value: "main" },
                { label: "aside", value: "aside" },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "textTag" && (
            <SelectInput
              options={[
                { label: "p", value: "p" },
                { label: "h1", value: "h1" },
                { label: "h2", value: "h2" },
                { label: "h3", value: "h3" },
                { label: "h4", value: "h4" },
                { label: "h5", value: "h5" },
                { label: "h6", value: "h6" },
                { label: "a", value: "a" },
                { label: "span", value: "span" },
                { label: "label", value: "label" },
                { label: "div", value: "div" },
              ]}
              value={value}
              onChange={(v) => setValue(v)}
            />
          )}

          {field.type === "spacing" && (
            <SizeInput value={value} onChange={(v) => setValue(v)} />
          )}
        </WithCustomProperty>

        {(() => {
          const items =
            field.items?.filter((item) =>
              checkCondition(item, elementDef, props, screen),
            ) || [];

          if (items.length > 0) {
            return (
              <div className="mt-2 p-2 border-1 rounded">
                <div>
                  {items.map((item) => (
                    <FieldInput
                      key={item.label}
                      field={item}
                      elementDef={elementDef}
                      props={props}
                      onChange={(value) => {
                        const newProps = {
                          ...props,
                          [item.target]: value,
                        };
                      }}
                      className="not-first:mt-2"
                    />
                  ))}
                </div>
              </div>
            );
          }
        })()}
      </div>
    </div>
  );
}

function checkCondition<T extends z.ZodType = z.ZodType>(
  field: Field<keyof z.infer<T>>,
  elementDef: ElementDef<T>,
  props: NodeProps,
  screen: Screen,
) {
  if (!field.condition) {
    return true;
  }

  const targetValue = getValueFromProps(
    props,
    elementDef,
    field.condition.target,
    screen,
  );

  if (!targetValue) {
    return false;
  }

  return field.condition.validate(targetValue);
}
