import type { Result } from "neverthrow";
import type { Component } from "../entity";
import type { ComponentProps, Url } from "../valueObject";

export interface ComponentRenderer {
  render(
    component: Component,
    props: ComponentProps,
  ): Promise<Result<string, Error>>;
  preview(component: Component): Promise<Result<string, Error>>;
  generateThumbnail(component: Component): Promise<Result<Url, Error>>;
}
