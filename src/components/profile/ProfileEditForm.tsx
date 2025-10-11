"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  type UpdateProfileFormInput,
  updateProfileAction,
  updateProfileFormSchema,
} from "@/actions/profile";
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
import type { User } from "@/core/domain/user/entity";

type ProfileEditFormProps = {
  user: User;
};

export function ProfileEditForm({ user }: ProfileEditFormProps) {
  const defaultInput: UpdateProfileFormInput = {
    name: user.name,
  };

  const form = useForm<UpdateProfileFormInput>({
    resolver: zodResolver(updateProfileFormSchema),
    defaultValues: defaultInput,
  });

  const [formState, formAction, isPending] = useActionState(
    updateProfileAction,
    {
      input: defaultInput,
      error: null,
    },
  );

  useEffect(() => {
    if (formState.result && !formState.error) {
      toast.success("Profile updated successfully");
    }
  }, [formState]);

  const onSubmit = (data: UpdateProfileFormInput) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formAction(formData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  placeholder="Your name"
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

        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </Form>
  );
}
