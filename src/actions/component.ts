"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { archiveComponent } from "@/core/application/component/archiveComponent";
import { createComponent } from "@/core/application/component/createComponent";
import { deleteComponent } from "@/core/application/component/deleteComponent";
import { duplicateComponent } from "@/core/application/component/duplicateComponent";
import { getComponent } from "@/core/application/component/getComponent";
import { listComponents } from "@/core/application/component/listComponents";
import { publishComponent } from "@/core/application/component/publishComponent";
import { searchPublicComponents } from "@/core/application/component/searchPublicComponents";
import { updateComponentContent } from "@/core/application/component/updateComponentContent";
import { updateComponentMetadata } from "@/core/application/component/updateComponentMetadata";
import { uploadThumbnail } from "@/core/application/component/uploadThumbnail";
import {
  componentCategorySchema,
  componentDescriptionSchema,
  componentIdSchema,
  componentNameSchema,
  componentTagsSchema,
} from "@/core/domain/component/valueObject";
import { AnyError } from "@/lib/error";
import type { FormState } from "@/lib/formState";
import { requireAuth } from "@/lib/session";
import { validate } from "@/lib/validation";
import { context } from "./context";

// List Components Action (not a form action)
export async function listComponentsAction() {
  const userId = await requireAuth();
  const result = await listComponents(context, { userId });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Get Component Action (not a form action)
export async function getComponentAction(componentId: string) {
  const userId = await requireAuth();

  const validatedId = validate(componentIdSchema, componentId);
  if (validatedId.isErr()) {
    throw new Error("Invalid component ID");
  }

  const result = await getComponent(context, {
    componentId: validatedId.value,
    userId,
  });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Search Public Components Action (not a form action)
export async function searchPublicComponentsAction(query?: string) {
  await requireAuth();

  const result = await searchPublicComponents(context, {
    filter: query ? { query } : undefined,
  });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Create Component Action
export const createComponentFormSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  category: z.enum([
    "layout",
    "navigation",
    "content",
    "form",
    "media",
    "other",
  ]),
});

export type CreateComponentFormInput = z.infer<
  typeof createComponentFormSchema
>;

const createComponentValidationSchema = z.object({
  name: componentNameSchema,
  description: componentDescriptionSchema.optional(),
  category: componentCategorySchema,
});

export async function createComponentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: CreateComponentFormInput = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || undefined,
    category: formData.get("category") as
      | "layout"
      | "navigation"
      | "content"
      | "form"
      | "media"
      | "other",
  };

  const validated = validate(createComponentValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await createComponent(context, {
    ownerId: userId,
    name: validated.value.name,
    description: validated.value.description
      ? validated.value.description
      : ("" as ReturnType<typeof componentDescriptionSchema.parse>),
    category: validated.value.category,
    tags: [],
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/components");
  redirect(`/components/${result.value.id}/edit`);
}

// Update Component Metadata Action
export const updateComponentMetadataFormSchema = z.object({
  componentId: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  category: z
    .enum(["layout", "navigation", "content", "form", "media", "other"])
    .optional(),
  tags: z.array(z.string().min(1).max(50)).max(10).optional(),
});

export type UpdateComponentMetadataFormInput = z.infer<
  typeof updateComponentMetadataFormSchema
>;

const updateComponentMetadataValidationSchema = z.object({
  componentId: componentIdSchema,
  name: componentNameSchema.optional(),
  description: componentDescriptionSchema.optional(),
  category: componentCategorySchema.optional(),
  tags: componentTagsSchema.optional(),
});

export async function updateComponentMetadataAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdateComponentMetadataFormInput = {
    componentId: formData.get("componentId") as string,
    name: (formData.get("name") as string) || undefined,
    description: (formData.get("description") as string) || undefined,
    category:
      (formData.get("category") as
        | "layout"
        | "navigation"
        | "content"
        | "form"
        | "media"
        | "other") || undefined,
    tags: formData.get("tags")
      ? JSON.parse(formData.get("tags") as string)
      : undefined,
  };

  const validated = validate(updateComponentMetadataValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updateComponentMetadata(context, {
    componentId: validated.value.componentId,
    userId,
    name: validated.value.name,
    description: validated.value.description || undefined,
    category: validated.value.category,
    tags: validated.value.tags,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath(`/components/${input.componentId}/edit`);

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Update Component Content Action (for autosave)
export async function updateComponentContentAction(
  componentId: string,
  content: string,
) {
  const userId = await requireAuth();

  const validatedId = validate(componentIdSchema, componentId);
  if (validatedId.isErr()) {
    throw new Error("Invalid component ID");
  }

  const result = await updateComponentContent(context, {
    componentId: validatedId.value,
    userId,
    content,
  });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Delete Component Action
export const deleteComponentFormSchema = z.object({
  componentId: z.string().uuid(),
});

export type DeleteComponentFormInput = z.infer<
  typeof deleteComponentFormSchema
>;

const deleteComponentValidationSchema = z.object({
  componentId: componentIdSchema,
});

export async function deleteComponentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: DeleteComponentFormInput = {
    componentId: formData.get("componentId") as string,
  };

  const validated = validate(deleteComponentValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await deleteComponent(context, {
    componentId: validated.value.componentId,
    userId,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/components");

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Duplicate Component Action
export const duplicateComponentFormSchema = z.object({
  componentId: z.string().uuid(),
});

export type DuplicateComponentFormInput = z.infer<
  typeof duplicateComponentFormSchema
>;

const duplicateComponentValidationSchema = z.object({
  componentId: componentIdSchema,
});

export async function duplicateComponentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: DuplicateComponentFormInput = {
    componentId: formData.get("componentId") as string,
  };

  const validated = validate(duplicateComponentValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await duplicateComponent(context, {
    componentId: validated.value.componentId,
    userId,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/components");

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Publish Component Action
export const publishComponentFormSchema = z.object({
  componentId: z.string().uuid(),
});

export type PublishComponentFormInput = z.infer<
  typeof publishComponentFormSchema
>;

const publishComponentValidationSchema = z.object({
  componentId: componentIdSchema,
});

export async function publishComponentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: PublishComponentFormInput = {
    componentId: formData.get("componentId") as string,
  };

  const validated = validate(publishComponentValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await publishComponent(context, {
    componentId: validated.value.componentId,
    userId,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath(`/components/${input.componentId}/edit`);
  revalidatePath("/components");

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Archive Component Action
export const archiveComponentFormSchema = z.object({
  componentId: z.string().uuid(),
});

export type ArchiveComponentFormInput = z.infer<
  typeof archiveComponentFormSchema
>;

const archiveComponentValidationSchema = z.object({
  componentId: componentIdSchema,
});

export async function archiveComponentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: ArchiveComponentFormInput = {
    componentId: formData.get("componentId") as string,
  };

  const validated = validate(archiveComponentValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await archiveComponent(context, {
    componentId: validated.value.componentId,
    userId,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/components");

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Upload Component Thumbnail Action
export const uploadComponentThumbnailFormSchema = z.object({
  componentId: z.string().uuid(),
  file: z.instanceof(File),
});

export type UploadComponentThumbnailFormInput = z.infer<
  typeof uploadComponentThumbnailFormSchema
>;

export async function uploadComponentThumbnailAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const componentId = formData.get("componentId") as string;
  const file = formData.get("file") as File;

  const validatedComponentId = validate(componentIdSchema, componentId);
  if (validatedComponentId.isErr()) {
    return {
      input: { componentId },
      error: validatedComponentId.error,
    };
  }

  if (!file || !(file instanceof File)) {
    return {
      input: { componentId },
      error: new AnyError("File is required"),
    };
  }

  const result = await uploadThumbnail(context, {
    componentId: validatedComponentId.value,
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
      input: { componentId },
      error: result.error,
    };
  }

  revalidatePath(`/components/${componentId}/edit`);
  revalidatePath("/components");

  return {
    input: { componentId },
    result: result.value,
    error: null,
  };
}
