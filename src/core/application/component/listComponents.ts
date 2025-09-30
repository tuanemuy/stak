import { err, ok, type Result } from "neverthrow";
import type { Component } from "@/core/domain/component/entity";
import type {
  ComponentFilter,
  PaginatedResult,
  Pagination,
} from "@/core/domain/component/ports/componentRepository";
import type { UserId } from "@/core/domain/user/valueObject";
import type { RepositoryError } from "@/core/error/adapter";
import type { Context } from "../context";

export type ListComponentsInput = {
  userId: UserId;
  filter?: ComponentFilter;
  pagination?: Pagination;
};

export type ListComponentsOutput = PaginatedResult<Component>;

export async function listComponents(
  context: Context,
  input: ListComponentsInput,
): Promise<Result<ListComponentsOutput, RepositoryError>> {
  const componentsResult = await context.componentRepository.findByOwnerId(
    input.userId,
    input.filter,
    input.pagination,
  );
  if (componentsResult.isErr()) {
    return err(componentsResult.error);
  }

  return ok(componentsResult.value);
}
