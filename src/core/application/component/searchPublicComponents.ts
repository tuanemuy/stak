import { err, ok, type Result } from "neverthrow";
import type { Component } from "@/core/domain/component/entity";
import type {
  ComponentFilter,
  PaginatedResult,
  Pagination,
} from "@/core/domain/component/ports/componentRepository";
import type { RepositoryError } from "@/core/error/adapter";
import type { Context } from "../context";

export type SearchPublicComponentsInput = {
  filter?: ComponentFilter;
  pagination?: Pagination;
};

export type SearchPublicComponentsOutput = PaginatedResult<Component>;

export async function searchPublicComponents(
  context: Context,
  input: SearchPublicComponentsInput,
): Promise<Result<SearchPublicComponentsOutput, RepositoryError>> {
  const componentsResult = await context.componentRepository.findPublic(
    input.filter,
    input.pagination,
  );
  if (componentsResult.isErr()) {
    return err(componentsResult.error);
  }

  return ok(componentsResult.value);
}
