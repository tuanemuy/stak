"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import * as z from "zod";
import { authenticateUser } from "@/core/application/user/authenticateUser";
import { registerUser } from "@/core/application/user/registerUser";
import { requestPasswordReset } from "@/core/application/user/requestPasswordReset";
import { resetPassword } from "@/core/application/user/resetPassword";
import {
  emailSchema,
  passwordResetTokenSchema,
  passwordSchema,
  userNameSchema,
} from "@/core/domain/user/valueObject";
import type { FormState } from "@/lib/formState";
import { validate } from "@/lib/validation";
import { context } from "./context";

// Login Action
export const loginFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export type LoginFormInput = z.infer<typeof loginFormSchema>;

// Internal schema for validation with branded types
const loginValidationSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export async function loginAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const input: LoginFormInput = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const validated = validate(loginValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await authenticateUser(context, validated.value);
  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  // Set session and refresh tokens in cookies
  const cookieStore = await cookies();
  cookieStore.set("sessionToken", result.value.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 24 hours
  });
  cookieStore.set("refreshToken", result.value.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  // Redirect to dashboard
  redirect("/");
}

// Register Action
export const registerFormSchema = z
  .object({
    name: z.string().min(1).max(100),
    email: z.string().email(),
    password: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormInput = z.infer<typeof registerFormSchema>;

// Internal schema for validation with branded types
const registerValidationSchema = z.object({
  name: userNameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export async function registerAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const input: RegisterFormInput = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const validated = validate(registerValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await registerUser(context, {
    name: validated.value.name,
    email: validated.value.email,
    password: validated.value.password,
  });

  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  // Set session and refresh tokens in cookies
  const cookieStore = await cookies();
  cookieStore.set("sessionToken", result.value.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 24 hours
  });
  cookieStore.set("refreshToken", result.value.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  // Redirect to dashboard
  redirect("/");
}

// Logout Action
export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("sessionToken");
  cookieStore.delete("refreshToken");
  redirect("/login");
}

// Password Reset Request Action
export const passwordResetRequestFormSchema = z.object({
  email: z.string().email(),
});

export type PasswordResetRequestFormInput = z.infer<
  typeof passwordResetRequestFormSchema
>;

const passwordResetRequestValidationSchema = z.object({
  email: emailSchema,
});

export async function passwordResetRequestAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const input: PasswordResetRequestFormInput = {
    email: formData.get("email") as string,
  };

  const validated = validate(passwordResetRequestValidationSchema, input);
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await requestPasswordReset(context, validated.value);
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

// Password Reset Execute Action
export const passwordResetExecuteFormSchema = z
  .object({
    password: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type PasswordResetExecuteFormInput = z.infer<
  typeof passwordResetExecuteFormSchema
>;

const passwordResetExecuteValidationSchema = z.object({
  token: passwordResetTokenSchema,
  newPassword: passwordSchema,
});

export async function passwordResetExecuteAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const input: PasswordResetExecuteFormInput = {
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const token = formData.get("token") as string;

  const validated = validate(passwordResetExecuteValidationSchema, {
    token,
    newPassword: input.password,
  });
  if (validated.isErr()) {
    return {
      input,
      error: validated.error,
    };
  }

  const result = await resetPassword(context, validated.value);
  if (result.isErr()) {
    return {
      input,
      error: result.error,
    };
  }

  // Redirect to login page after successful password reset
  redirect("/login");
}
