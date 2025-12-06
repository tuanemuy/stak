import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { Tags } from "lucide-react";

type Props = {
  usingCustomProperty: boolean;
  onToggle: (using: boolean) => void;
  properties: {
    label: string;
    name: string;
  }[];
  value: string;
  onChange?: (value: string) => void;
  children: React.ReactNode;
};

export function WithCustomProperty({
  usingCustomProperty,
  onToggle,
  properties,
  value,
  onChange,
  children,
}: Props) {
  if (properties.length === 0) {
    return <>{children}</>;
  }

  return (
    <div className="flex gap-1 w-full">
      {!usingCustomProperty && children}
      {usingCustomProperty && (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger className="w-full" size="sm">
            <SelectValue placeholder="Select a variable" />
          </SelectTrigger>
          <SelectContent>
            {properties.map((option) => (
              <SelectItem key={option.name} value={option.name}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <Toggle
        pressed={usingCustomProperty}
        onPressedChange={onToggle}
        variant="outline"
        size="sm"
      >
        <Tags />
      </Toggle>
    </div>
  );
}
