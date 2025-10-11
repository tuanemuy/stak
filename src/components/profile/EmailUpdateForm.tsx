"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  type UpdateEmailFormInput,
  updateEmailAction,
  updateEmailFormSchema,
} from "@/actions/profile";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { User } from "@/core/domain/user/entity";

type EmailUpdateFormProps = {
  user: User;
};

export function EmailUpdateForm({ user }: EmailUpdateFormProps) {
  const defaultInput: UpdateEmailFormInput = {
    email: user.email,
  };

  const form = useForm<UpdateEmailFormInput>({
    resolver: zodResolver(updateEmailFormSchema),
    defaultValues: defaultInput,
  });

  const [formState, formAction, isPending] = useActionState(updateEmailAction, {
    input: defaultInput,
    error: null,
  });

  useEffect(() => {
    if (formState.result && !formState.error) {
      toast.success("Email updated successfully");
    }
  }, [formState]);

  const onSubmit = (data: UpdateEmailFormInput) => {
    const formData = new FormData();
    formData.append("email", data.email);
    formAction(formData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  {...field}
                  disabled={isPending}
                />
              </FormControl>
              <FormDescription>
                This is your primary email address for account notifications
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {formState.error && (
          <div className="text-sm text-destructive">
            {formState.error.message}
          </div>
        )}

        <Button type="submit" disabled={isPending}>
          {isPending ? "Updating..." : "Update Email"}
        </Button>
      </form>
    </Form>
  );
}
