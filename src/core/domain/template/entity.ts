import { ok, type Result } from "neverthrow";
import * as z from "zod";
import type { AggregateOperationResult } from "@/core/types";
import type { ValidationError } from "@/lib/validation";
import { validate } from "@/lib/validation";
import type { ProjectId } from "../project/valueObject";
import { type UserId, userIdSchema } from "../user/valueObject";
import { createTemplateCreatedEvent, createTemplateUsedEvent } from "./events";
import {
  generateTemplateId,
  type ProjectStructure,
  projectStructureSchema,
  type TemplateCategory,
  type TemplateId,
  type TemplateName,
  TemplateVisibility,
  templateCategorySchema,
  templateIdSchema,
  templateNameSchema,
  templateVisibilitySchema,
  type Url,
  urlSchema,
} from "./valueObject";

export type Template = Readonly<{
  id: TemplateId;
  name: TemplateName;
  description?: string;
  category: TemplateCategory;
  thumbnail?: Url;
  screenshots?: Url[];
  projectStructure: ProjectStructure;
  author: UserId;
  visibility: TemplateVisibility;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}>;

export const templateSchema = z.object({
  id: templateIdSchema,
  name: templateNameSchema,
  description: z.string().max(2000).optional(),
  category: templateCategorySchema,
  thumbnail: urlSchema.optional(),
  screenshots: z.array(urlSchema).optional(),
  projectStructure: projectStructureSchema,
  author: userIdSchema,
  visibility: templateVisibilitySchema,
  tags: z.array(z.string()).max(20),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructTemplate(
  data: unknown,
): Result<Template, ValidationError> {
  return validate(templateSchema, data);
}

export type CreateTemplateParams = {
  name: TemplateName;
  description?: string;
  category: TemplateCategory;
  projectStructure: ProjectStructure;
  tags?: string[];
  author: UserId;
  fromProjectId?: ProjectId;
};

export function createTemplate(
  params: CreateTemplateParams,
): Result<AggregateOperationResult<Template>, ValidationError> {
  const now = new Date();

  const template: Template = {
    id: generateTemplateId(),
    name: params.name,
    description: params.description,
    category: params.category,
    projectStructure: params.projectStructure,
    author: params.author,
    visibility: TemplateVisibility.PRIVATE,
    tags: params.tags || [],
    createdAt: now,
    updatedAt: now,
  };

  return validate(templateSchema, template).map((validatedTemplate) => ({
    data: validatedTemplate,
    events: [
      createTemplateCreatedEvent(
        validatedTemplate.id,
        validatedTemplate.author,
        params.fromProjectId,
      ),
    ],
  }));
}

export function updateTemplate(
  template: Template,
  updates: {
    name?: TemplateName;
    description?: string;
    category?: TemplateCategory;
    thumbnail?: Url;
    screenshots?: Url[];
    tags?: string[];
    visibility?: TemplateVisibility;
  },
): Result<AggregateOperationResult<Template>, ValidationError> {
  const updatedTemplate: Template = {
    ...template,
    ...updates,
    updatedAt: new Date(),
  };

  return validate(templateSchema, updatedTemplate).map((validatedTemplate) => ({
    data: validatedTemplate,
    events: [],
  }));
}

export function publishTemplate(
  template: Template,
  visibility: TemplateVisibility,
): Result<AggregateOperationResult<Template>, ValidationError> {
  const updatedTemplate: Template = {
    ...template,
    visibility,
    updatedAt: new Date(),
  };

  return validate(templateSchema, updatedTemplate).map((validatedTemplate) => ({
    data: validatedTemplate,
    events: [],
  }));
}

export function useTemplate(
  template: Template,
  projectId: ProjectId,
  userId: UserId,
): Result<AggregateOperationResult<never>, ValidationError> {
  return ok({
    events: [createTemplateUsedEvent(template.id, projectId, userId)],
  });
}

export function deleteTemplate(
  _template: Template,
): Result<AggregateOperationResult<never>, ValidationError> {
  return ok({
    events: [],
  });
}
