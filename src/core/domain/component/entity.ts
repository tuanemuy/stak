import { err, ok, type Result } from "neverthrow";
import * as z from "zod";
import type {
  AggregateDeleteResult,
  AggregateOperationResult,
} from "@/core/types";
import { ValidationError, validate } from "@/lib/validation";
import { type UserId, userIdSchema } from "../user/valueObject";
import {
  createComponentCreatedEvent,
  createComponentDeletedEvent,
  createComponentPublishedEvent,
} from "./events";
import {
  type ComponentCategory,
  type ComponentDescription,
  type ComponentId,
  type ComponentName,
  type ComponentStatus,
  type ComponentTag,
  type ComponentVersionId,
  componentCategorySchema,
  componentDescriptionSchema,
  componentIdSchema,
  componentNameSchema,
  componentStatusSchema,
  componentTagsSchema,
  componentVersionIdSchema,
  generateComponentId,
  generateComponentVersionId,
  type ThumbnailUrl,
  thumbnailUrlSchema,
  type VersionMetadata,
  type VersionNumber,
  versionMetadataSchema,
  versionNumberSchema,
} from "./valueObject";

// JsonValue type for content structure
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

export type Component = Readonly<{
  id: ComponentId;
  ownerId: UserId;
  name: ComponentName;
  description: ComponentDescription;
  category: ComponentCategory;
  tags: ComponentTag[];
  content: JsonValue;
  status: ComponentStatus;
  thumbnailUrl: ThumbnailUrl | null;
  createdAt: Date;
  updatedAt: Date;
}>;

const componentSchema = z.object({
  id: componentIdSchema,
  ownerId: userIdSchema,
  name: componentNameSchema,
  description: componentDescriptionSchema,
  category: componentCategorySchema,
  tags: componentTagsSchema,
  content: jsonValueSchema,
  status: componentStatusSchema,
  thumbnailUrl: thumbnailUrlSchema.nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructComponent(data: {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  content: JsonValue;
  status: string;
  thumbnailUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Result<Component, ValidationError> {
  const result = validate(componentSchema, data);

  if (result.isErr()) {
    return result;
  }

  const component = result.value;

  // Business rule: public components must have a thumbnail
  if (component.status === "public" && !component.thumbnailUrl) {
    const zodError = new z.ZodError([
      {
        code: "custom",
        path: ["thumbnailUrl"],
        message: "Thumbnail is required for public components",
      },
    ]);
    return err(
      new ValidationError(zodError, "Public components must have a thumbnail"),
    );
  }

  return ok(component);
}

export type CreateComponentParams = {
  ownerId: UserId;
  name: ComponentName;
  description: ComponentDescription;
  category: ComponentCategory;
  tags: ComponentTag[];
};

export function createComponent(
  params: CreateComponentParams,
): Result<AggregateOperationResult<Component>, ValidationError> {
  return validate(
    z.object({
      ownerId: userIdSchema,
      name: componentNameSchema,
      description: componentDescriptionSchema,
      category: componentCategorySchema,
      tags: componentTagsSchema,
    }),
    params,
  ).map((validated) => {
    const now = new Date();
    const component: Component = {
      id: generateComponentId(),
      ownerId: validated.ownerId,
      name: validated.name,
      description: validated.description,
      category: validated.category,
      tags: validated.tags,
      content: {},
      status: "draft",
      thumbnailUrl: null,
      createdAt: now,
      updatedAt: now,
    };

    return {
      data: component,
      events: [
        createComponentCreatedEvent(
          component.id,
          component.ownerId,
          component.name,
          component.createdAt,
        ),
      ],
    };
  });
}

export function updateComponentContent(
  component: Component,
  content: JsonValue,
): Result<AggregateOperationResult<Component>, ValidationError> {
  return validate(jsonValueSchema, content).map((validated) => ({
    data: {
      ...component,
      content: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updateComponentMetadata(
  component: Component,
  updates: {
    name?: ComponentName;
    description?: ComponentDescription;
    category?: ComponentCategory;
    tags?: ComponentTag[];
  },
): Result<AggregateOperationResult<Component>, ValidationError> {
  return validate(
    z.object({
      name: componentNameSchema.optional(),
      description: componentDescriptionSchema.optional(),
      category: componentCategorySchema.optional(),
      tags: componentTagsSchema.optional(),
    }),
    updates,
  ).map((validated) => ({
    data: {
      ...component,
      ...(validated.name !== undefined && { name: validated.name }),
      ...(validated.description !== undefined && {
        description: validated.description,
      }),
      ...(validated.category !== undefined && {
        category: validated.category,
      }),
      ...(validated.tags !== undefined && { tags: validated.tags }),
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updateComponentThumbnail(
  component: Component,
  thumbnailUrl: ThumbnailUrl,
): Result<AggregateOperationResult<Component>, ValidationError> {
  return validate(thumbnailUrlSchema, thumbnailUrl).map((validated) => ({
    data: {
      ...component,
      thumbnailUrl: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function publishComponent(
  component: Component,
): Result<AggregateOperationResult<Component>, ValidationError> {
  if (component.thumbnailUrl === null) {
    return validate(z.object({ thumbnailUrl: z.string().min(1) }), {
      thumbnailUrl: null,
    }).mapErr((error) => {
      const newError = new ValidationError(
        error.error,
        "Public components must have a thumbnail",
      );
      return newError;
    }) as Result<never, ValidationError>;
  }

  const updatedAt = new Date();
  return ok({
    data: {
      ...component,
      status: "public",
      updatedAt,
    },
    events: [
      createComponentPublishedEvent(
        component.id,
        component.ownerId,
        component.name,
        updatedAt,
      ),
    ],
  });
}

export function archiveComponent(
  component: Component,
): Result<AggregateOperationResult<Component>, ValidationError> {
  return ok({
    data: {
      ...component,
      status: "archived",
      updatedAt: new Date(),
    },
    events: [],
  });
}

export function deleteComponent(
  component: Component,
): Result<AggregateDeleteResult, ValidationError> {
  return ok({
    events: [
      createComponentDeletedEvent(component.id, component.ownerId, new Date()),
    ],
  });
}

// ComponentVersion
export type ComponentVersion = Readonly<{
  id: ComponentVersionId;
  componentId: ComponentId;
  versionNumber: VersionNumber;
  content: JsonValue;
  metadata: VersionMetadata;
  createdAt: Date;
}>;

const componentVersionSchema = z.object({
  id: componentVersionIdSchema,
  componentId: componentIdSchema,
  versionNumber: versionNumberSchema,
  content: jsonValueSchema,
  metadata: versionMetadataSchema,
  createdAt: z.date(),
});

export function reconstructComponentVersion(data: {
  id: string;
  componentId: string;
  versionNumber: number;
  content: JsonValue;
  metadata: VersionMetadata;
  createdAt: Date;
}): Result<ComponentVersion, ValidationError> {
  return validate(componentVersionSchema, data);
}

export type CreateComponentVersionParams = {
  componentId: ComponentId;
  versionNumber: VersionNumber;
  content: JsonValue;
  metadata: VersionMetadata;
};

export function createComponentVersion(
  params: CreateComponentVersionParams,
): Result<ComponentVersion, ValidationError> {
  return validate(
    z.object({
      componentId: componentIdSchema,
      versionNumber: versionNumberSchema,
      content: jsonValueSchema,
      metadata: versionMetadataSchema,
    }),
    params,
  ).map((validated) => ({
    id: generateComponentVersionId(),
    componentId: validated.componentId,
    versionNumber: validated.versionNumber,
    content: validated.content,
    metadata: validated.metadata,
    createdAt: new Date(),
  }));
}
