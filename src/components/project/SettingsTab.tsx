"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState } from "react";
import { useForm } from "react-hook-form";
import {
  type UpdateProjectFormInput,
  updateProjectAction,
  updateProjectFormSchema,
} from "@/actions/project";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import type { Project } from "@/core/domain/project/entity";

type SettingsTabProps = {
  project: Project;
};

export function SettingsTab({ project }: SettingsTabProps) {
  const defaultInput: UpdateProjectFormInput = {
    projectId: project.id,
    name: project.name,
    description: project.description || "",
  };

  const form = useForm<UpdateProjectFormInput>({
    resolver: zodResolver(updateProjectFormSchema),
    defaultValues: defaultInput,
  });

  const [formState, formAction, isPending] = useActionState(
    updateProjectAction,
    {
      input: defaultInput,
      error: null,
    },
  );

  const onSubmit = (data: UpdateProjectFormInput) => {
    const formData = new FormData();
    formData.append("projectId", data.projectId);
    formData.append("name", data.name);
    if (data.description) {
      formData.append("description", data.description);
    }
    formAction(formData);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Project Information</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="My Awesome Website"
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
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe your project..."
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormDescription>
                      A brief description of your project (max 500 characters)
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

              {formState.result && !formState.error ? (
                <div className="text-sm text-green-600">
                  Project updated successfully!
                </div>
              ) : null}

              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Metadata</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Configure SEO metadata, thumbnails, and favicons for your project.
            (Coming soon)
          </p>
        </CardContent>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            Delete this project and all its pages. This action cannot be undone.
          </p>
          <Button variant="destructive" disabled>
            Delete Project
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
