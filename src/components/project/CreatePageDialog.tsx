"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState } from "react";
import { useForm } from "react-hook-form";
import {
  type CreatePageFormInput,
  createPageAction,
  createPageFormSchema,
} from "@/actions/page";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

type CreatePageDialogProps = {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CreatePageDialog({
  projectId,
  open,
  onOpenChange,
}: CreatePageDialogProps) {
  const defaultInput: CreatePageFormInput = {
    projectId,
    name: "",
    path: "/",
  };

  const form = useForm<CreatePageFormInput>({
    resolver: zodResolver(createPageFormSchema),
    defaultValues: defaultInput,
  });

  const [formState, formAction, isPending] = useActionState(createPageAction, {
    input: defaultInput,
    error: null,
  });

  // Auto-generate path from name
  const handleNameChange = (name: string) => {
    form.setValue("name", name);
    if (name) {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      form.setValue("path", `/${slug}`);
    } else {
      form.setValue("path", "/");
    }
  };

  const onSubmit = (data: CreatePageFormInput) => {
    const formData = new FormData();
    formData.append("projectId", data.projectId);
    formData.append("name", data.name);
    formData.append("path", data.path);
    formAction(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Page</DialogTitle>
          <DialogDescription>
            Add a new page to your project. You can edit the content later.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Page Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Home"
                      {...field}
                      onChange={(e) => handleNameChange(e.target.value)}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="path"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Page Path</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="/home"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormDescription>
                    URL path for this page (e.g., /home, /about)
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create Page"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
