"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { createProject } from "@/core/application/project/createProject";
import { deleteProject } from "@/core/application/project/deleteProject";
import { duplicateProject } from "@/core/application/project/duplicateProject";
import { getProject } from "@/core/application/project/getProject";
import { listProjects } from "@/core/application/project/listProjects";
import { updateMetadata } from "@/core/application/project/updateMetadata";
import { updateProject } from "@/core/application/project/updateProject";
import { updatePublishStatus } from "@/core/application/project/updatePublishStatus";
import { uploadFavicon } from "@/core/application/project/uploadFavicon";
import { uploadThumbnail } from "@/core/application/project/uploadThumbnail";
import {
  projectDescriptionSchema,
  projectIdSchema,
  projectNameSchema,
  projectStatusSchema,
  projectTitleSchema,
} from "@/core/domain/project/valueObject";
import { AnyError } from "@/lib/error";
import type { FormState } from "@/lib/formState";
import { requireAuth } from "@/lib/session";
import { validate } from "@/lib/validation";
import { context } from "./context";

// List Projects Action (not a form action)
export async function listProjectsAction() {
  const userId = await requireAuth();
  const result = await listProjects(context, { userId });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Get Project Action (not a form action)
export async function getProjectAction(projectId: string) {
  const userId = await requireAuth();

  const validatedId = validate(projectIdSchema, projectId);
  if (validatedId.isErr()) {
    throw new Error("Invalid project ID");
  }

  const result = await getProject(context, {
    projectId: validatedId.value,
    userId,
  });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Create Project Action
export const createProjectFormSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

export type CreateProjectFormInput = z.infer<typeof createProjectFormSchema>;

const createProjectValidationSchema = z.object({
  name: projectNameSchema,
  description: projectDescriptionSchema.optional(),
});

export async function createProjectAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: CreateProjectFormInput = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
  };

  const validated = validate(createProjectValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await createProject(context, {
    ownerId: userId,
    name: validated.value.name,
    description: validated.value.description,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/");
  redirect(`/projects/${result.value.id}`);
}

// Delete Project Action
export const deleteProjectFormSchema = z.object({
  projectId: z.string().uuid(),
});

export type DeleteProjectFormInput = z.infer<typeof deleteProjectFormSchema>;

const deleteProjectValidationSchema = z.object({
  projectId: projectIdSchema,
});

export async function deleteProjectAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: DeleteProjectFormInput = {
    projectId: formData.get("projectId") as string,
  };

  const validated = validate(deleteProjectValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await deleteProject(context, {
    projectId: validated.value.projectId,
    userId,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/");

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Update Project Action
export const updateProjectFormSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

export type UpdateProjectFormInput = z.infer<typeof updateProjectFormSchema>;

const updateProjectValidationSchema = z.object({
  projectId: projectIdSchema,
  name: projectNameSchema,
  description: projectDescriptionSchema.optional(),
});

export async function updateProjectAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdateProjectFormInput = {
    projectId: formData.get("projectId") as string,
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
  };

  const validated = validate(updateProjectValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updateProject(context, {
    projectId: validated.value.projectId,
    userId,
    name: validated.value.name,
    description: validated.value.description,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath(`/projects/${input.projectId}`);

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Update Metadata Action
export const updateMetadataFormSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
});

export type UpdateMetadataFormInput = z.infer<typeof updateMetadataFormSchema>;

const updateMetadataValidationSchema = z.object({
  projectId: projectIdSchema,
  title: projectTitleSchema.optional(),
  description: projectDescriptionSchema.optional(),
});

export async function updateMetadataAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdateMetadataFormInput = {
    projectId: formData.get("projectId") as string,
    title: (formData.get("title") as string) || undefined,
    description: (formData.get("description") as string) || undefined,
  };

  const validated = validate(updateMetadataValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updateMetadata(context, {
    projectId: validated.value.projectId,
    userId,
    title: validated.value.title,
    description: validated.value.description,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath(`/projects/${input.projectId}`);

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Upload Thumbnail Action
export const uploadThumbnailFormSchema = z.object({
  projectId: z.string().uuid(),
  file: z.instanceof(File),
});

export type UploadThumbnailFormInput = z.infer<
  typeof uploadThumbnailFormSchema
>;

export async function uploadThumbnailAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const projectId = formData.get("projectId") as string;
  const file = formData.get("file") as File;

  const validatedProjectId = validate(projectIdSchema, projectId);
  if (validatedProjectId.isErr()) {
    return {
      input: { projectId },
      error: validatedProjectId.error,
    };
  }

  if (!file || !(file instanceof File)) {
    return {
      input: { projectId },
      error: new AnyError("File is required"),
    };
  }

  const result = await uploadThumbnail(context, {
    projectId: validatedProjectId.value,
    userId,
    file: {
      buffer: Buffer.from(await file.arrayBuffer()),
      mimetype: file.type,
      originalName: file.name,
      size: file.size,
    },
  });

  if (result.isErr()) {
    return {
      input: { projectId },
      error: result.error,
    };
  }

  revalidatePath(`/projects/${projectId}`);

  return {
    input: { projectId },
    result: result.value,
    error: null,
  };
}

// Upload Favicon Action
export const uploadFaviconFormSchema = z.object({
  projectId: z.string().uuid(),
  file: z.instanceof(File),
});

export type UploadFaviconFormInput = z.infer<typeof uploadFaviconFormSchema>;

export async function uploadFaviconAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const projectId = formData.get("projectId") as string;
  const file = formData.get("file") as File;

  const validatedProjectId = validate(projectIdSchema, projectId);
  if (validatedProjectId.isErr()) {
    return {
      input: { projectId },
      error: validatedProjectId.error,
    };
  }

  if (!file || !(file instanceof File)) {
    return {
      input: { projectId },
      error: new AnyError("File is required"),
    };
  }

  const result = await uploadFavicon(context, {
    projectId: validatedProjectId.value,
    userId,
    file: {
      buffer: Buffer.from(await file.arrayBuffer()),
      mimetype: file.type,
      originalName: file.name,
      size: file.size,
    },
  });

  if (result.isErr()) {
    return {
      input: { projectId },
      error: result.error,
    };
  }

  revalidatePath(`/projects/${projectId}`);

  return {
    input: { projectId },
    result: result.value,
    error: null,
  };
}

// Update Publish Status Action
export const updatePublishStatusFormSchema = z.object({
  projectId: z.string().uuid(),
  status: z.enum(["draft", "published", "archived"]),
});

export type UpdatePublishStatusFormInput = z.infer<
  typeof updatePublishStatusFormSchema
>;

const updatePublishStatusValidationSchema = z.object({
  projectId: projectIdSchema,
  status: projectStatusSchema,
});

export async function updatePublishStatusAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdatePublishStatusFormInput = {
    projectId: formData.get("projectId") as string,
    status: formData.get("status") as "draft" | "published" | "archived",
  };

  const validated = validate(updatePublishStatusValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updatePublishStatus(context, {
    projectId: validated.value.projectId,
    userId,
    status: validated.value.status,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath(`/projects/${input.projectId}`);

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Duplicate Project Action
export const duplicateProjectFormSchema = z.object({
  projectId: z.string().uuid(),
});

export type DuplicateProjectFormInput = z.infer<
  typeof duplicateProjectFormSchema
>;

const duplicateProjectValidationSchema = z.object({
  projectId: projectIdSchema,
});

export async function duplicateProjectAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: DuplicateProjectFormInput = {
    projectId: formData.get("projectId") as string,
  };

  const validated = validate(duplicateProjectValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await duplicateProject(context, {
    projectId: validated.value.projectId,
    userId,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/");

  return {
    input,
    result: result.value,
    error: null,
  };
}
