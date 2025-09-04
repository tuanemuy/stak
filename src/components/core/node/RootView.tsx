import type { RootNode } from "@/lib/core/node";

type Props = React.ComponentProps<"div"> & {
  node: RootNode;
};

export function RootView({ children, ref }: Props) {
  return (
    <div ref={ref} className="root">
      {children}
    </div>
  );
}
