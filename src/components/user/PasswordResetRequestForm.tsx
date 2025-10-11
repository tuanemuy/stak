"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useActionState, useState } from "react";
import { useForm } from "react-hook-form";
import {
  type PasswordResetRequestFormInput,
  passwordResetRequestAction,
  passwordResetRequestFormSchema,
} from "@/actions/user";
import { Alert, AlertDescription } from "@/components/ui/alert";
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

export function PasswordResetRequestForm() {
  const [showSuccess, setShowSuccess] = useState(false);

  const defaultInput: PasswordResetRequestFormInput = {
    email: "",
  };

  const form = useForm<PasswordResetRequestFormInput>({
    resolver: zodResolver(passwordResetRequestFormSchema),
    defaultValues: defaultInput,
  });

  const [formState, formAction, isPending] = useActionState(
    passwordResetRequestAction,
    {
      input: defaultInput,
      error: null,
    },
  );

  const onSubmit = (data: PasswordResetRequestFormInput) => {
    const formData = new FormData();
    formData.append("email", data.email);
    formAction(formData);
    setShowSuccess(true);
  };

  if (
    showSuccess &&
    formState.result &&
    (formState.result as { success?: boolean }).success
  ) {
    return (
      <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          If an account exists with that email, we&apos;ve sent password reset
          instructions.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="you@example.com"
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
          {isPending ? "Sending..." : "Send reset link"}
        </Button>
      </form>
    </Form>
  );
}
