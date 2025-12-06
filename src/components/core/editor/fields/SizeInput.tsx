import {
  type Unit,
  toValue,
  fromValue,
  units,
} from "@/lib/core/attribute/size";
import { cn } from "@/lib/utils";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "./Input";

type Props = {
  value: string;
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
};

export function SizeInput({ value, onChange, disabled, className }: Props) {
  const size = fromValue(value);

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Input
        type="text"
        value={size.value}
        onChange={(e) => {
          const newValue = e.target.value;
          onChange?.(
            toValue({ value: Number.parseInt(newValue), unit: size.unit }),
          );
        }}
        disabled={size.unit === "auto" || disabled}
      />
      <Select
        value={size.unit}
        onValueChange={(unit) => {
          onChange?.(
            toValue({
              value: unit === "auto" ? 0 : size.value,
              unit: unit as Unit,
            }),
          );
        }}
        disabled={disabled}
      >
        <SelectTrigger className="w-20" size="sm">
          <SelectValue placeholder="auto" />
        </SelectTrigger>
        <SelectContent>
          {units.map((unit) => (
            <SelectItem key={unit} value={unit}>
              {unit}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
