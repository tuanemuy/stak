import type * as z from "zod";
import type { Node } from "@/lib/core/node";
import { generateRenderKey } from "@/lib/core/renderer";
import { parseProps, type ElementDef } from "@/lib/core/element";

import { useEditorStateContext } from "../editor/context";

type Props = React.PropsWithChildren<{
  node: Node;
}>;

export function NodeView<T extends z.ZodType = z.ZodType>({
  node,
  children,
}: Props) {
  const { elementDefs } = useEditorStateContext();
  const maybeElementDef = elementDefs.get(node.element);

  if (!maybeElementDef) {
    return null;
  }

  const elementDef = maybeElementDef as ElementDef<T>;
  const View = elementDef.view;

  const result = parseProps(node.props, elementDef);
  if (result.isErr()) {
    return null;
  }

  const props = result.value;

  if (elementDef?.hasChildren) {
    return (
      <View renderKey={generateRenderKey(node.id)} props={props}>
        {children}
      </View>
    );
  }

  return <View renderKey={generateRenderKey(node.id)} props={props} />;
}

export function NodeTreeView({ node }: Props) {
  const { elementDefs } = useEditorStateContext();
  const elementDef = elementDefs.get(node.element);
  const View = elementDef?.view;

  if (!View) {
    return null;
  }

  if (elementDef.hasChildren) {
    return (
      <View renderKey={generateRenderKey(node.id)} props={node.props}>
        {node.items.map((item: Node) => (
          <NodeTreeView key={item.id} node={item} />
        ))}
      </View>
    );
  }

  return <View renderKey={generateRenderKey(node.id)} props={node.props} />;
}
