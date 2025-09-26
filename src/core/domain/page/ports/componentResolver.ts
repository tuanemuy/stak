import type { Result } from "neverthrow";
import type { ComponentId, ComponentProps } from "../../component/valueObject";

export interface ComponentDefinition {
  id: ComponentId;
  name: string;
  schema: any;
  defaultProps: ComponentProps;
}

export interface ComponentResolver {
  resolve(
    componentId: ComponentId,
  ): Promise<Result<ComponentDefinition, Error>>;
  validateProps(
    componentId: ComponentId,
    props: ComponentProps,
  ): Promise<Result<boolean, Error>>;
  getDefaults(componentId: ComponentId): Promise<Result<ComponentProps, Error>>;
}
