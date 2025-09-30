import { err, ok, type Result } from "neverthrow";
import * as z from "zod";
import type {
  AggregateDeleteResult,
  AggregateOperationResult,
} from "@/core/types";
import { ValidationError, validate } from "@/lib/validation";
import { type UserId, userIdSchema } from "../user/valueObject";
import {
  createProjectCreatedEvent,
  createProjectDeletedEvent,
  createProjectPublishedEvent,
} from "./events";
import {
  type FaviconUrl,
  faviconUrlSchema,
  generateProjectId,
  type ProjectDescription,
  type ProjectId,
  type ProjectName,
  type ProjectStatus,
  type ProjectTitle,
  projectDescriptionSchema,
  projectIdSchema,
  projectNameSchema,
  projectStatusSchema,
  projectTitleSchema,
  type SEOWarning,
  type ThumbnailUrl,
  thumbnailUrlSchema,
  type UpdatePublishStatusResult,
} from "./valueObject";

export type Project = Readonly<{
  id: ProjectId;
  ownerId: UserId;
  name: ProjectName;
  description: ProjectDescription;
  status: ProjectStatus;
  title: ProjectTitle;
  thumbnail: ThumbnailUrl | null;
  favicon: FaviconUrl | null;
  createdAt: Date;
  updatedAt: Date;
}>;

const projectSchema = z.object({
  id: projectIdSchema,
  ownerId: userIdSchema,
  name: projectNameSchema,
  description: projectDescriptionSchema,
  status: projectStatusSchema,
  title: projectTitleSchema,
  thumbnail: thumbnailUrlSchema.nullable(),
  favicon: faviconUrlSchema.nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructProject(data: {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  status: string;
  title: string;
  thumbnail: string | null;
  favicon: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Result<Project, ValidationError> {
  return validate(projectSchema, data);
}

export type CreateProjectParams = {
  ownerId: UserId;
  name: ProjectName;
  description: ProjectDescription;
};

export function createProject(
  params: CreateProjectParams,
): Result<AggregateOperationResult<Project>, ValidationError> {
  return validate(
    z.object({
      ownerId: userIdSchema,
      name: projectNameSchema,
      description: projectDescriptionSchema,
    }),
    params,
  ).map((validated) => {
    const now = new Date();
    const project: Project = {
      id: generateProjectId(),
      ownerId: validated.ownerId,
      name: validated.name,
      description: validated.description,
      status: "draft",
      title: "" as ProjectTitle,
      thumbnail: null,
      favicon: null,
      createdAt: now,
      updatedAt: now,
    };

    return {
      data: project,
      events: [
        createProjectCreatedEvent(
          project.id,
          project.ownerId,
          project.name,
          project.createdAt,
        ),
      ],
    };
  });
}

export function updateProject(
  project: Project,
  updates: {
    name?: ProjectName;
    description?: ProjectDescription;
  },
): Result<AggregateOperationResult<Project>, ValidationError> {
  return validate(
    z.object({
      name: projectNameSchema.optional(),
      description: projectDescriptionSchema.optional(),
    }),
    updates,
  ).map((validated) => ({
    data: {
      ...project,
      ...(validated.name !== undefined && { name: validated.name }),
      ...(validated.description !== undefined && {
        description: validated.description,
      }),
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updateProjectMetadata(
  project: Project,
  updates: {
    title?: ProjectTitle;
    description?: ProjectDescription;
  },
): Result<AggregateOperationResult<Project>, ValidationError> {
  return validate(
    z.object({
      title: projectTitleSchema.optional(),
      description: projectDescriptionSchema.optional(),
    }),
    updates,
  ).map((validated) => ({
    data: {
      ...project,
      ...(validated.title !== undefined && { title: validated.title }),
      ...(validated.description !== undefined && {
        description: validated.description,
      }),
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updateProjectFavicon(
  project: Project,
  favicon: FaviconUrl,
): Result<AggregateOperationResult<Project>, ValidationError> {
  return validate(faviconUrlSchema, favicon).map((validated) => ({
    data: {
      ...project,
      favicon: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updateProjectThumbnail(
  project: Project,
  thumbnail: ThumbnailUrl,
): Result<AggregateOperationResult<Project>, ValidationError> {
  return validate(thumbnailUrlSchema, thumbnail).map((validated) => ({
    data: {
      ...project,
      thumbnail: validated,
      updatedAt: new Date(),
    },
    events: [],
  }));
}

export function updatePublishStatus(
  project: Project,
  status: ProjectStatus,
): Result<
  AggregateOperationResult<Project> & UpdatePublishStatusResult,
  ValidationError
> {
  return validate(projectStatusSchema, status).andThen((validatedStatus) => {
    const warnings: SEOWarning[] = [];

    // Validate required metadata for published status
    if (validatedStatus === "published") {
      if (!project.title || project.title.trim() === "") {
        return err(
          new ValidationError(
            {} as never,
            "Title is required for published projects",
          ),
        );
      }
      if (!project.description || project.description.trim() === "") {
        return err(
          new ValidationError(
            {} as never,
            "Description is required for published projects",
          ),
        );
      }

      // Check for recommended fields
      if (!project.thumbnail) {
        warnings.push({
          field: "thumbnail",
          message:
            "サムネイル画像が設定されていません。SNSでのシェア時にサムネイルが表示されません。",
        });
      }
    }

    const updatedAt = new Date();
    const updatedProject: Project = {
      ...project,
      status: validatedStatus,
      updatedAt,
    };

    const events =
      validatedStatus === "published"
        ? [
            createProjectPublishedEvent(
              project.id,
              project.ownerId,
              project.name,
              updatedAt,
            ),
          ]
        : [];

    return ok({
      data: updatedProject,
      events,
      warnings,
    });
  });
}

export function deleteProject(
  project: Project,
): Result<AggregateDeleteResult, ValidationError> {
  return ok({
    events: [
      createProjectDeletedEvent(project.id, project.ownerId, new Date()),
    ],
  });
}
