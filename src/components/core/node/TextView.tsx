import type { TextNode } from "@/lib/core/node";
import type { Text } from "@/lib/core/element";
import { type RenderKey, generateRenderKey } from "@/lib/core/renderer";
import { textRenderer } from "@/lib/core/renderer/html/text";

type Props<T extends React.ElementType> = React.ComponentProps<T> & {
  node: TextNode;
};

export function TextView<T extends React.ElementType>({ node, ref }: Props<T>) {
  const key = generateRenderKey(node.id);
  const { css } = textRenderer(key, node);

  return (
    <>
      <style>{css}</style>
      <Tagged ref={ref} className={key} element={node.element} />
    </>
  );
}

type TaggedProps<T extends React.ElementType> = React.ComponentProps<T> & {
  className: RenderKey;
  element: Text;
};

function Tagged<T extends React.ElementType>({
  className,
  element,
  ref,
}: TaggedProps<T>) {
  const { tag, content, href } = element.props;

  switch (tag) {
    case "p":
      return (
        <p ref={ref} className={className}>
          {content}
        </p>
      );
    case "h1":
      return (
        <h1 ref={ref} className={className}>
          {content}
        </h1>
      );
    case "h2":
      return (
        <h2 ref={ref} className={className}>
          {content}
        </h2>
      );
    case "h3":
      return (
        <h3 ref={ref} className={className}>
          {content}
        </h3>
      );
    case "h4":
      return (
        <h4 ref={ref} className={className}>
          {content}
        </h4>
      );
    case "h5":
      return (
        <h5 ref={ref} className={className}>
          {content}
        </h5>
      );
    case "h6":
      return (
        <h6 ref={ref} className={className}>
          {content}
        </h6>
      );
    case "a":
      return (
        <a ref={ref} className={className} href={href}>
          {content}
        </a>
      );
    case "span":
      return (
        <span ref={ref} className={className}>
          {content}
        </span>
      );
    case "div":
      return (
        <div ref={ref} className={className}>
          {content}
        </div>
      );
    default:
      return (
        <p ref={ref} className={className}>
          {content}
        </p>
      );
  }
}
