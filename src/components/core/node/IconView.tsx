import { icons, createElement, Check } from "lucide";
import type { IconNode } from "@/lib/core/node";
import type { IconName } from "@/lib/core/element";
import { generateRenderKey } from "@/lib/core/renderer";
import { iconRenderer } from "@/lib/core/renderer/html/icon";

type Props = React.ComponentProps<"div"> & {
  node: IconNode;
};

export function IconView({ node, ref }: Props) {
  const key = generateRenderKey(node.id);
  const { css } = iconRenderer(key, node);
  const icon = node.element.props.icon;
  const svg = createElement(icon ? icons[icon as IconName] : Check);

  return (
    <>
      <style>{css}</style>
      <div
        ref={ref}
        className={key}
        dangerouslySetInnerHTML={{ __html: svg.outerHTML }}
      />
    </>
  );
}
