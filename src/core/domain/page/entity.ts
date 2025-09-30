import { ok, type Result } from "neverthrow";
import * as z from "zod";
import type {
  AggregateDeleteResult,
  AggregateOperationResult,
} from "@/core/types";
import type { ValidationError } from "@/lib/validation";
import { validate } from "@/lib/validation";
import { type ProjectId, projectIdSchema } from "../project/valueObject";
import { createPageCreatedEvent, createPageDeletedEvent } from "./events";
import {
  generatePageId,
  generatePageVersionId,
  type PageDescription,
  type PageId,
  type PageName,
  type PageOrder,
  type PagePath,
  type PageThumbnailUrl,
  type PageTitle,
  type PageVersionId,
  pageDescriptionSchema,
  pageIdSchema,
  pageNameSchema,
  pageOrderSchema,
  pagePathSchema,
  pageThumbnailUrlSchema,
  pageTitleSchema,
  pageVersionIdSchema,
  type VersionMetadata,
  type VersionNumber,
  versionMetadataSchema,
  versionNumberSchema,
} from "./valueObject";

// JsonValue type for content structure (reused from component)
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue }
  | JsonValue[];

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
) as z.ZodType<JsonValue>;

export type Page = Readonly<{
  id: PageId;
  projectId: ProjectId;
  name: PageName;
  path: PagePath;
  content: JsonValue;
  title: PageTitle | null;
  description: PageDescription | null;
  thumbnail: PageThumbnailUrl | null;
  parentPageId: PageId | null;
  order: PageOrder;
  createdAt: Date;
  updatedAt: Date;
}>;

const pageSchema = z.object({
  id: pageIdSchema,
  projectId: projectIdSchema,
  name: pageNameSchema,
  path: pagePathSchema,
  content: jsonValueSchema,
  title: pageTitleSchema.nullable(),
  description: pageDescriptionSchema.nullable(),
  thumbnail: pageThumbnailUrlSchema.nullable(),
  parentPageId: pageIdSchema.nullable(),
  order: pageOrderSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructPage(data: {
  id: string;
  projectId: string;
  name: string;
  path: string;
  content: JsonValue;
  title: string | null;
  description: string | null;
  thumbnail: string | null;
  parentPageId: string | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}): Result<Page, ValidationError> {
  return validate(pageSchema, data);
}

export type CreatePageParams = {
  projectId: ProjectId;
  name: PageName;
  path: PagePath;
  parentPageId: PageId | null;
  order: PageOrder;
};

export function createPage(
  params: CreatePageParams,
): Result<AggregateOperationResult<Page>, ValidationError> {
  return validate(
    z.object({
      projectId: projectIdSchema,
      name: pageNameSchema,
      path: pagePathSchema,
      parentPageId: pageIdSchema.nullable(),
      order: pageOrderSchema,
    }),
    params,
  ).map((validated) => {
    const now = new Date();
    const page: Page = {
      id: generatePageId(),
      projectId: validated.projectId,
      name: validated.name,
      path: validated.path,
      content: {},
      title: null,
      description: null,
      thumbnail: null,
      parentPageId: validated.parentPageId,
      order: validated.order,
      createdAt: now,
      updatedAt: now,
    };

    return {
      data: page,
      events: [
        createPageCreatedEvent(
          page.id,
          page.projectId,
          page.name,
          page.path,
          page.createdAt,
        ),
      ],
    };
  });
}

export function updatePageContent(
  page: Page,
  content: JsonValue,
): Result<AggregateOperationResult<Page>, ValidationError> {
  return validate(jsonValueSchema, content).map((validated) => ({
    data: {
      ...page,
      content: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updatePageMetadata(
  page: Page,
  updates: {
    name?: PageName;
    path?: PagePath;
    parentPageId?: PageId | null;
    title?: PageTitle | null;
    description?: PageDescription | null;
  },
): Result<AggregateOperationResult<Page>, ValidationError> {
  return validate(
    z.object({
      name: pageNameSchema.optional(),
      path: pagePathSchema.optional(),
      parentPageId: pageIdSchema.nullable().optional(),
      title: pageTitleSchema.nullable().optional(),
      description: pageDescriptionSchema.nullable().optional(),
    }),
    updates,
  ).map((validated) => ({
    data: {
      ...page,
      ...(validated.name !== undefined && { name: validated.name }),
      ...(validated.path !== undefined && { path: validated.path }),
      ...(validated.parentPageId !== undefined && {
        parentPageId: validated.parentPageId,
      }),
      ...(validated.title !== undefined && { title: validated.title }),
      ...(validated.description !== undefined && {
        description: validated.description,
      }),
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updatePageOrder(
  page: Page,
  newOrder: PageOrder,
): Result<AggregateOperationResult<Page>, ValidationError> {
  return validate(pageOrderSchema, newOrder).map((validated) => ({
    data: {
      ...page,
      order: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updatePageThumbnail(
  page: Page,
  thumbnail: PageThumbnailUrl,
): Result<AggregateOperationResult<Page>, ValidationError> {
  return validate(pageThumbnailUrlSchema, thumbnail).map((validated) => ({
    data: {
      ...page,
      thumbnail: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function deletePage(
  page: Page,
): Result<AggregateDeleteResult, ValidationError> {
  return ok({
    events: [createPageDeletedEvent(page.id, page.projectId, new Date())],
  });
}

// PageVersion
export type PageVersion = Readonly<{
  id: PageVersionId;
  pageId: PageId;
  versionNumber: VersionNumber;
  content: JsonValue;
  metadata: VersionMetadata;
  createdAt: Date;
}>;

const pageVersionSchema = z.object({
  id: pageVersionIdSchema,
  pageId: pageIdSchema,
  versionNumber: versionNumberSchema,
  content: jsonValueSchema,
  metadata: versionMetadataSchema,
  createdAt: z.date(),
});

export function reconstructPageVersion(data: {
  id: string;
  pageId: string;
  versionNumber: number;
  content: JsonValue;
  metadata: VersionMetadata;
  createdAt: Date;
}): Result<PageVersion, ValidationError> {
  return validate(pageVersionSchema, data);
}

export type CreatePageVersionParams = {
  pageId: PageId;
  versionNumber: VersionNumber;
  content: JsonValue;
  metadata: VersionMetadata;
};

export function createPageVersion(
  params: CreatePageVersionParams,
): Result<PageVersion, ValidationError> {
  return validate(
    z.object({
      pageId: pageIdSchema,
      versionNumber: versionNumberSchema,
      content: jsonValueSchema,
      metadata: versionMetadataSchema,
    }),
    params,
  ).map((validated) => ({
    id: generatePageVersionId(),
    pageId: validated.pageId,
    versionNumber: validated.versionNumber,
    content: validated.content,
    metadata: validated.metadata,
    createdAt: new Date(),
  }));
}
