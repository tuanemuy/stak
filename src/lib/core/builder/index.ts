import type { Element } from "../element";

export type Builder<T extends Element, K> = (
  key: string,
  element: T,
  children?: K,
) => K;
