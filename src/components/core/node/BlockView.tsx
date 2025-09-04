import type { BlockNode } from "@/lib/core/node";
import type { Block } from "@/lib/core/element";
import { type RenderKey, generateRenderKey } from "@/lib/core/renderer";
import { blockRenderer } from "@/lib/core/renderer/html/block";

type Props<T extends React.ElementType> = React.ComponentProps<T> & {
  node: BlockNode;
};

export function BlockView<T extends React.ElementType>({
  node,
  children,
  ref,
}: Props<T>) {
  const key = generateRenderKey(node.id);
  const { css } = blockRenderer(key, node);

  return (
    <>
      <style>{css}</style>
      <Tagged ref={ref} className={key} element={node.element}>
        <div className={`${key}--content`}>{children}</div>
      </Tagged>
    </>
  );
}

type TaggedProps<T extends React.ElementType> = React.ComponentProps<T> & {
  className: RenderKey;
  element: Block;
};

function Tagged<T extends React.ElementType>({
  className,
  element,
  children,
  ref,
}: TaggedProps<T>) {
  const { tag, href } = element.props;

  if (href) {
    return <a href={href}>{children}</a>;
  }

  switch (tag) {
    case "div":
      return (
        <div ref={ref} className={className}>
          {children}
        </div>
      );
    case "section":
      return (
        <section ref={ref} className={className}>
          {children}
        </section>
      );
    default:
      return (
        <div ref={ref} className={className}>
          {children}
        </div>
      );
  }
}
