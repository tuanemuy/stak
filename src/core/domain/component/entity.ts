import { ok, type Result } from "neverthrow";
import * as z from "zod";
import type { AggregateOperationResult } from "@/core/types";
import type { ValidationError } from "@/lib/validation";
import { validate } from "@/lib/validation";
import type { UserId } from "../user/valueObject";
import { userIdSchema } from "../user/valueObject";
import {
  createComponentCreatedEvent,
  createComponentDeletedEvent,
  createComponentPublishedEvent,
  createComponentUpdatedEvent,
} from "./events";
import {
  type ComponentCategory,
  type ComponentId,
  type ComponentName,
  type ComponentProps,
  type ComponentSchema,
  ComponentVisibility,
  componentCategorySchema,
  componentIdSchema,
  componentNameSchema,
  componentPropsSchema,
  componentSchemaSchema,
  componentVisibilitySchema,
  createSemanticVersion,
  generateComponentId,
  generateVersionId,
  type SemanticVersion,
  semanticVersionSchema,
  type Url,
  urlSchema,
  type VersionId,
  versionIdSchema,
} from "./valueObject";

export type Component = Readonly<{
  id: ComponentId;
  name: ComponentName;
  description?: string;
  category: ComponentCategory;
  schema: ComponentSchema;
  defaultProps: ComponentProps;
  thumbnail?: Url;
  author: UserId;
  version: SemanticVersion;
  visibility: ComponentVisibility;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}>;

export const componentSchema = z.object({
  id: componentIdSchema,
  name: componentNameSchema,
  description: z.string().max(1000).optional(),
  category: componentCategorySchema,
  schema: componentSchemaSchema,
  defaultProps: componentPropsSchema,
  thumbnail: urlSchema.optional(),
  author: userIdSchema,
  version: semanticVersionSchema,
  visibility: componentVisibilitySchema,
  tags: z.array(z.string()).max(10),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructComponent(
  data: unknown,
): Result<Component, ValidationError> {
  return validate(componentSchema, data);
}

export type CreateComponentParams = {
  name: ComponentName;
  description?: string;
  category: ComponentCategory;
  schema: ComponentSchema;
  defaultProps?: ComponentProps;
  tags?: string[];
  author: UserId;
};

export function createComponent(
  params: CreateComponentParams,
): Result<AggregateOperationResult<Component>, ValidationError> {
  const now = new Date();

  const component: Component = {
    id: generateComponentId(),
    name: params.name,
    description: params.description,
    category: params.category,
    schema: params.schema,
    defaultProps: params.defaultProps || {},
    author: params.author,
    version: createSemanticVersion(1, 0, 0),
    visibility: ComponentVisibility.PRIVATE,
    tags: params.tags || [],
    createdAt: now,
    updatedAt: now,
  };

  return validate(componentSchema, component).map((validatedComponent) => ({
    data: validatedComponent,
    events: [
      createComponentCreatedEvent(
        validatedComponent.id,
        validatedComponent.author,
        validatedComponent.category,
      ),
    ],
  }));
}

export function updateComponent(
  component: Component,
  updates: {
    name?: ComponentName;
    description?: string;
    schema?: ComponentSchema;
    defaultProps?: ComponentProps;
    tags?: string[];
    createVersion?: boolean;
  },
): Result<AggregateOperationResult<Component>, ValidationError> {
  let newVersion = component.version;
  const changes: string[] = [];

  if (updates.name && updates.name !== component.name) {
    changes.push("name");
  }
  if (updates.description !== component.description) {
    changes.push("description");
  }
  if (
    updates.schema &&
    JSON.stringify(updates.schema) !== JSON.stringify(component.schema)
  ) {
    changes.push("schema");
    if (updates.createVersion) {
      newVersion = {
        ...component.version,
        minor: component.version.minor + 1,
        patch: 0,
      };
    }
  }
  if (
    updates.defaultProps &&
    JSON.stringify(updates.defaultProps) !==
      JSON.stringify(component.defaultProps)
  ) {
    changes.push("defaultProps");
  }
  if (
    updates.tags &&
    JSON.stringify(updates.tags) !== JSON.stringify(component.tags)
  ) {
    changes.push("tags");
  }

  const updatedComponent: Component = {
    ...component,
    ...updates,
    version: newVersion,
    updatedAt: new Date(),
  };

  return validate(componentSchema, updatedComponent).map(
    (validatedComponent) => ({
      data: validatedComponent,
      events: [
        createComponentUpdatedEvent(
          validatedComponent.id,
          validatedComponent.version,
          changes,
        ),
      ],
    }),
  );
}

export function publishComponent(
  component: Component,
  visibility: ComponentVisibility,
): Result<AggregateOperationResult<Component>, ValidationError> {
  const updatedComponent: Component = {
    ...component,
    visibility,
    updatedAt: new Date(),
  };

  return validate(componentSchema, updatedComponent).map(
    (validatedComponent) => ({
      data: validatedComponent,
      events: [
        createComponentPublishedEvent(
          validatedComponent.id,
          validatedComponent.visibility,
        ),
      ],
    }),
  );
}

export function deleteComponent(
  component: Component,
): Result<AggregateOperationResult<never>, ValidationError> {
  return ok({
    events: [createComponentDeletedEvent(component.id)],
  });
}

export function bumpComponentVersion(
  component: Component,
  versionType: "major" | "minor" | "patch" = "patch",
): Result<AggregateOperationResult<Component>, ValidationError> {
  let newVersion: SemanticVersion;

  switch (versionType) {
    case "major":
      newVersion = { major: component.version.major + 1, minor: 0, patch: 0 };
      break;
    case "minor":
      newVersion = {
        ...component.version,
        minor: component.version.minor + 1,
        patch: 0,
      };
      break;
    case "patch":
      newVersion = { ...component.version, patch: component.version.patch + 1 };
      break;
  }

  const updatedComponent: Component = {
    ...component,
    version: newVersion,
    updatedAt: new Date(),
  };

  return validate(componentSchema, updatedComponent).map(
    (validatedComponent) => ({
      data: validatedComponent,
      events: [
        createComponentUpdatedEvent(
          validatedComponent.id,
          validatedComponent.version,
          ["version"],
        ),
      ],
    }),
  );
}

export type ComponentVersion = Readonly<{
  id: VersionId;
  componentId: ComponentId;
  version: SemanticVersion;
  schema: ComponentSchema;
  changelog?: string;
  createdAt: Date;
}>;

export const componentVersionSchema = z.object({
  id: versionIdSchema,
  componentId: componentIdSchema,
  version: semanticVersionSchema,
  schema: componentSchemaSchema,
  changelog: z.string().max(2000).optional(),
  createdAt: z.date(),
});

export function reconstructComponentVersion(
  data: unknown,
): Result<ComponentVersion, ValidationError> {
  return validate(componentVersionSchema, data);
}

export function createComponentVersion(
  componentId: ComponentId,
  version: SemanticVersion,
  schema: ComponentSchema,
  changelog?: string,
): Result<ComponentVersion, ValidationError> {
  const componentVersion: ComponentVersion = {
    id: generateVersionId(),
    componentId,
    version,
    schema,
    changelog,
    createdAt: new Date(),
  };

  return validate(componentVersionSchema, componentVersion);
}
