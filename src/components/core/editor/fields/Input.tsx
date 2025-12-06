import { Input as InputComponent } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.ComponentProps<typeof InputComponent>) {
  return <InputComponent {...props} className={cn(className, "h-8")} />;
}
