import type { NodeId } from "@/lib/core/node";
import type { Element } from "@/lib/core/element";

import { RootView } from "./RootView";
import { BlockView } from "./BlockView";
import { TextView } from "./TextView";
import { IconView } from "./IconView";

type Props<T extends React.ElementType> = React.ComponentProps<T> & {
  nodeId: NodeId;
  element: Element;
};

export function ElementView<T extends React.ElementType>({
  nodeId,
  element,
  children,
  ref,
}: Props<T>) {
  switch (element?.name) {
    case "root":
      return (
        <RootView ref={ref} nodeId={nodeId} element={element}>
          {children}
        </RootView>
      );
    case "block":
      return (
        <BlockView ref={ref} nodeId={nodeId} element={element}>
          {children}
        </BlockView>
      );
    case "text":
      return <TextView ref={ref} nodeId={nodeId} element={element} />;
    case "icon":
      return <IconView ref={ref} nodeId={nodeId} element={element} />;
    default:
      return undefined;
  }
}
