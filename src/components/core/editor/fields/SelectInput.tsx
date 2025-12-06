import { cn } from "@/lib/utils";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  options: {
    label: string;
    value: string;
    icon?: React.ReactNode;
  }[];
  value: string;
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
};

export function SelectInput({
  options,
  value,
  onChange,
  disabled,
  className,
}: Props) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className={cn("w-full", className)} size="sm">
        <SelectValue placeholder="Select an option" />
      </SelectTrigger>
      <SelectContent>
        {options.map((options) => (
          <SelectItem key={options.value} value={options.value}>
            {options.icon && options.icon}
            {options.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
