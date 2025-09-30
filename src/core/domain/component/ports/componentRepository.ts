import type { Result } from "neverthrow";
import type { RepositoryError } from "@/core/error/adapter";
import type { UserId } from "../../user/valueObject";
import type { Component } from "../entity";
import type {
  ComponentCategory,
  ComponentId,
  ComponentStatus,
  ComponentTag,
} from "../valueObject";

export type ComponentFilter = {
  query?: string;
  category?: ComponentCategory;
  tags?: ComponentTag[];
  status?: ComponentStatus;
  sortBy?: "createdAt" | "updatedAt" | "name";
  sortOrder?: "asc" | "desc";
};

export type Pagination = {
  page: number;
  limit: number;
};

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export interface ComponentRepository {
  findById(id: ComponentId): Promise<Result<Component | null, RepositoryError>>;
  findByOwnerId(
    ownerId: UserId,
    filter?: ComponentFilter,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Component>, RepositoryError>>;
  findPublic(
    filter?: ComponentFilter,
    pagination?: Pagination,
  ): Promise<Result<PaginatedResult<Component>, RepositoryError>>;
  save(component: Component): Promise<Result<Component, RepositoryError>>;
  delete(id: ComponentId): Promise<Result<void, RepositoryError>>;
}
