"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState } from "react";
import { useForm } from "react-hook-form";
import {
  type PasswordResetExecuteFormInput,
  passwordResetExecuteAction,
  passwordResetExecuteFormSchema,
} from "@/actions/user";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

type PasswordResetExecuteFormProps = {
  token: string;
};

export function PasswordResetExecuteForm({
  token,
}: PasswordResetExecuteFormProps) {
  const defaultInput: PasswordResetExecuteFormInput = {
    password: "",
    confirmPassword: "",
  };

  const form = useForm<PasswordResetExecuteFormInput>({
    resolver: zodResolver(passwordResetExecuteFormSchema),
    defaultValues: defaultInput,
  });

  const [formState, formAction, isPending] = useActionState(
    passwordResetExecuteAction,
    {
      input: defaultInput,
      error: null,
    },
  );

  const onSubmit = (data: PasswordResetExecuteFormInput) => {
    const formData = new FormData();
    formData.append("token", token);
    formData.append("password", data.password);
    formData.append("confirmPassword", data.confirmPassword);
    formAction(formData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New Password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Enter new password"
                  {...field}
                  disabled={isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm Password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Confirm new password"
                  {...field}
                  disabled={isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {formState.error && (
          <div className="text-sm text-destructive">
            {formState.error.message}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Resetting password..." : "Reset password"}
        </Button>
      </form>
    </Form>
  );
}
