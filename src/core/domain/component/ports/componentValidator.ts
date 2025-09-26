import type { Result } from "neverthrow";
import type { Component } from "../entity";
import type {
  ComponentProps,
  ComponentSchema,
  TestResult,
  ValidationResult,
} from "../valueObject";

export interface ComponentValidator {
  validateSchema(
    schema: ComponentSchema,
  ): Promise<Result<ValidationResult, Error>>;
  validateProps(
    schema: ComponentSchema,
    props: ComponentProps,
  ): Promise<Result<ValidationResult, Error>>;
  testComponent(component: Component): Promise<Result<TestResult, Error>>;
}
