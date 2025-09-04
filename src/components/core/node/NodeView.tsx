import type { Node } from "@/lib/core/node";

import { RootView } from "./RootView";
import { BlockView } from "./BlockView";
import { TextView } from "./TextView";
import { IconView } from "./IconView";

type Props<T extends React.ElementType> = React.ComponentProps<T> & {
  node: Node;
};

export function NodeView<T extends React.ElementType>({
  node,
  children,
  ref,
}: Props<T>) {
  switch (node.element?.name) {
    case "root":
      return (
        <RootView ref={ref} node={node}>
          {children}
        </RootView>
      );
    case "block":
      return (
        <BlockView ref={ref} node={node}>
          {children}
        </BlockView>
      );
    case "text":
      return <TextView ref={ref} node={node} />;
    case "icon":
      return <IconView ref={ref} node={node} />;
    default:
      return undefined;
  }
}

export function NodeTreeView<T extends React.ElementType>({
  node,
  ref,
}: Props<T>) {
  switch (node.element?.name) {
    case "root":
      return (
        <RootView ref={ref} node={node}>
          {node.items.map((item: Node) => (
            <NodeTreeView key={item.id} node={item} />
          ))}
        </RootView>
      );
    case "block":
      return (
        <BlockView ref={ref} node={node}>
          {node.items.map((item: Node) => (
            <NodeTreeView key={item.id} node={item} />
          ))}
        </BlockView>
      );
    case "text":
      return <TextView ref={ref} node={node} />;
    case "icon":
      return <IconView ref={ref} node={node} />;
    default:
      return undefined;
  }
}
