"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { deleteAccount } from "@/core/application/user/deleteAccount";
import { getUserProfile } from "@/core/application/user/getUserProfile";
import { updateEmail } from "@/core/application/user/updateEmail";
import { updatePassword } from "@/core/application/user/updatePassword";
import { updateUserProfile } from "@/core/application/user/updateUserProfile";
import { uploadAvatar } from "@/core/application/user/uploadAvatar";
import {
  emailSchema,
  passwordSchema,
  userNameSchema,
} from "@/core/domain/user/valueObject";
import type { FormState } from "@/lib/formState";
import { requireAuth } from "@/lib/session";
import { validate } from "@/lib/validation";
import { context } from "./context";
import { logoutAction } from "./user";

// Get User Profile Action (not a form action)
export async function getUserProfileAction() {
  const userId = await requireAuth();
  const result = await getUserProfile(context, { userId });

  if (result.isErr()) {
    throw new Error(result.error.message);
  }

  return result.value;
}

// Update Profile Action
export const updateProfileFormSchema = z.object({
  name: z.string().min(1).max(100),
});

export type UpdateProfileFormInput = z.infer<typeof updateProfileFormSchema>;

const updateProfileValidationSchema = z.object({
  name: userNameSchema,
});

export async function updateProfileAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdateProfileFormInput = {
    name: formData.get("name") as string,
  };

  const validated = validate(updateProfileValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updateUserProfile(context, {
    userId,
    name: validated.value.name,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/profile");

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Update Email Action
export const updateEmailFormSchema = z.object({
  email: z.string().email(),
});

export type UpdateEmailFormInput = z.infer<typeof updateEmailFormSchema>;

const updateEmailValidationSchema = z.object({
  newEmail: emailSchema,
});

export async function updateEmailAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdateEmailFormInput = {
    email: formData.get("email") as string,
  };

  const validated = validate(updateEmailValidationSchema, {
    newEmail: input.email,
  });
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updateEmail(context, {
    userId,
    newEmail: validated.value.newEmail,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  revalidatePath("/profile");

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Update Password Action
export const updatePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type UpdatePasswordFormInput = z.infer<typeof updatePasswordFormSchema>;

const updatePasswordValidationSchema = z.object({
  currentPassword: passwordSchema,
  newPassword: passwordSchema,
});

export async function updatePasswordAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: UpdatePasswordFormInput = {
    currentPassword: formData.get("currentPassword") as string,
    newPassword: formData.get("newPassword") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const validated = validate(updatePasswordValidationSchema, {
    currentPassword: input.currentPassword,
    newPassword: input.newPassword,
  });
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await updatePassword(context, {
    userId,
    currentPassword: validated.value.currentPassword,
    newPassword: validated.value.newPassword,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  return {
    input,
    result: result.value,
    error: null,
  };
}

// Delete Account Action
export const deleteAccountFormSchema = z.object({
  password: z.string().min(1),
});

export type DeleteAccountFormInput = z.infer<typeof deleteAccountFormSchema>;

const deleteAccountValidationSchema = z.object({
  password: passwordSchema,
});

export async function deleteAccountAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireAuth();

  const input: DeleteAccountFormInput = {
    password: formData.get("password") as string,
  };

  const validated = validate(deleteAccountValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await deleteAccount(context, {
    userId,
    password: validated.value.password,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  // Logout after account deletion (redirects, never returns)
  await logoutAction();

  // This line is never reached due to redirect, but TypeScript needs it
  return { input, error: null };
}

// Upload Avatar Action
export async function uploadAvatarAction(
  formData: FormData,
): Promise<{ success: boolean; avatarUrl?: string; error?: string }> {
  try {
    const userId = await requireAuth();
    const file = formData.get("avatar") as File;

    if (!file) {
      return { success: false, error: "No file provided" };
    }

    // Convert File to Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await uploadAvatar(context, {
      userId,
      file: {
        buffer,
        mimetype: file.type,
        size: file.size,
        originalName: file.name,
      },
    });

    if (result.isErr()) {
      return { success: false, error: result.error.message };
    }

    revalidatePath("/profile");

    return { success: true, avatarUrl: result.value.avatarUrl };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
