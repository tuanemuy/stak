"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { createPage } from "@/core/application/page/createPage";
import { deletePage } from "@/core/application/page/deletePage";
import { duplicatePage } from "@/core/application/page/duplicatePage";
import { getPage } from "@/core/application/page/getPage";
import { listPages } from "@/core/application/page/listPages";
import { updatePageContent } from "@/core/application/page/updatePageContent";
import { updatePageMetadata } from "@/core/application/page/updatePageMetadata";
import { updatePageOrder } from "@/core/application/page/updatePageOrder";
import { uploadThumbnail } from "@/core/application/page/uploadThumbnail";
import {
  pageDescriptionSchema,
  pageIdSchema,
  pageNameSchema,
  pageOrderSchema,
  pagePathSchema,
  pageTitleSchema,
} from "@/core/domain/page/valueObject";
import { projectIdSchema } from "@/core/domain/project/valueObject";
import { AnyError } from "@/lib/error";
import type { FormState } from "@/lib/formState";
import { requireAuth } from "@/lib/session";
import { validate } from "@/lib/validation";
import { context } from "./context";

// List Pages Action (not a form action)
export async function listPagesAction(projectId: string) {
  const userId = await requireAuth();

  const validatedProjectId = validate(projectIdSchema, projectId);
  if (validatedProjectId.isErr()) {
    throw new Error("Invalid project ID");
  }

  const result = await listPages(context, {
    projectId: validatedProjectId.value,
    userId,
  });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Get Page Action (not a form action)
export async function getPageAction(pageId: string) {
  const userId = await requireAuth();

  const validatedId = validate(pageIdSchema, pageId);
  if (validatedId.isErr()) {
    throw new Error("Invalid page ID");
  }

  const result = await getPage(context, {
    pageId: validatedId.value,
    userId,
  });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Create Page Action
export const createPageFormSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(100),
  path: z
    .string()
    .min(1)
    .max(200)
    .regex(/^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/),
});

export type CreatePageFormInput = z.infer<typeof createPageFormSchema>;

const createPageValidationSchema = z.object({
  projectId: projectIdSchema,
  name: pageNameSchema,
  path: pagePathSchema,
});

export async function createPageAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: CreatePageFormInput = {
    projectId: formData.get("projectId") as string,
    name: formData.get("name") as string,
    path: formData.get("path") as string,
  };

  const validated = validate(createPageValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await createPage(context, {
    projectId: validated.value.projectId,
    userId,
    name: validated.value.name,
    path: validated.value.path,
    parentPageId: null,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath(`/projects/${input.projectId}`);
  redirect(`/projects/${input.projectId}/pages/${result.value.id}/edit`);
}

// Update Page Metadata Action
export const updatePageMetadataFormSchema = z.object({
  pageId: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  path: z
    .string()
    .min(1)
    .max(200)
    .regex(/^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/)
    .optional(),
  title: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
});

export type UpdatePageMetadataFormInput = z.infer<
  typeof updatePageMetadataFormSchema
>;

const updatePageMetadataValidationSchema = z.object({
  pageId: pageIdSchema,
  name: pageNameSchema.optional(),
  path: pagePathSchema.optional(),
  title: pageTitleSchema.optional(),
  description: pageDescriptionSchema.optional(),
});

export async function updatePageMetadataAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdatePageMetadataFormInput = {
    pageId: formData.get("pageId") as string,
    name: (formData.get("name") as string) || undefined,
    path: (formData.get("path") as string) || undefined,
    title: (formData.get("title") as string) || undefined,
    description: (formData.get("description") as string) || undefined,
  };

  const validated = validate(updatePageMetadataValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updatePageMetadata(context, {
    pageId: validated.value.pageId,
    userId,
    name: validated.value.name,
    path: validated.value.path,
    title: validated.value.title,
    description: validated.value.description,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath(`/projects/[projectId]/pages/${input.pageId}/edit`);

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Update Page Content Action (for autosave)
export async function updatePageContentAction(pageId: string, content: string) {
  const userId = await requireAuth();

  const validatedId = validate(pageIdSchema, pageId);
  if (validatedId.isErr()) {
    throw new Error("Invalid page ID");
  }

  const result = await updatePageContent(context, {
    pageId: validatedId.value,
    userId,
    content,
  });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Delete Page Action
export const deletePageFormSchema = z.object({
  pageId: z.string().uuid(),
  projectId: z.string().uuid(),
});

export type DeletePageFormInput = z.infer<typeof deletePageFormSchema>;

const deletePageValidationSchema = z.object({
  pageId: pageIdSchema,
  projectId: projectIdSchema,
});

export async function deletePageAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: DeletePageFormInput = {
    pageId: formData.get("pageId") as string,
    projectId: formData.get("projectId") as string,
  };

  const validated = validate(deletePageValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await deletePage(context, {
    pageId: validated.value.pageId,
    userId,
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

// Duplicate Page Action
export const duplicatePageFormSchema = z.object({
  pageId: z.string().uuid(),
  projectId: z.string().uuid(),
});

export type DuplicatePageFormInput = z.infer<typeof duplicatePageFormSchema>;

const duplicatePageValidationSchema = z.object({
  pageId: pageIdSchema,
  projectId: projectIdSchema,
});

export async function duplicatePageAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: DuplicatePageFormInput = {
    pageId: formData.get("pageId") as string,
    projectId: formData.get("projectId") as string,
  };

  const validated = validate(duplicatePageValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await duplicatePage(context, {
    pageId: validated.value.pageId,
    userId,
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

// Update Page Order Action
export const updatePageOrderFormSchema = z.object({
  pageId: z.string().uuid(),
  newOrder: z.number().int().min(0),
});

export type UpdatePageOrderFormInput = z.infer<
  typeof updatePageOrderFormSchema
>;

const updatePageOrderValidationSchema = z.object({
  pageId: pageIdSchema,
  newOrder: pageOrderSchema,
});

export async function updatePageOrderAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdatePageOrderFormInput = {
    pageId: formData.get("pageId") as string,
    newOrder: Number(formData.get("newOrder")),
  };

  const validated = validate(updatePageOrderValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updatePageOrder(context, {
    pageId: validated.value.pageId,
    userId,
    newOrder: validated.value.newOrder,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/projects");

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Upload Page Thumbnail Action
export const uploadPageThumbnailFormSchema = z.object({
  pageId: z.string().uuid(),
  file: z.instanceof(File),
});

export type UploadPageThumbnailFormInput = z.infer<
  typeof uploadPageThumbnailFormSchema
>;

export async function uploadPageThumbnailAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const pageId = formData.get("pageId") as string;
  const file = formData.get("file") as File;

  const validatedPageId = validate(pageIdSchema, pageId);
  if (validatedPageId.isErr()) {
    return {
      input: { pageId },
      error: validatedPageId.error,
    };
  }

  if (!file || !(file instanceof File)) {
    return {
      input: { pageId },
      error: new AnyError("File is required"),
    };
  }

  const result = await uploadThumbnail(context, {
    pageId: validatedPageId.value,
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
      input: { pageId },
      error: result.error,
    };
  }

  revalidatePath(`/projects/[projectId]/pages/${pageId}/edit`);

  return {
    input: { pageId },
    result: result.value,
    error: null,
  };
}
