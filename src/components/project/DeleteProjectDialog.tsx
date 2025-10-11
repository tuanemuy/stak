"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { deleteProjectAction } from "@/actions/project";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { Project } from "@/core/domain/project/entity";

type DeleteProjectDialogProps = {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DeleteProjectDialog({
  project,
  open,
  onOpenChange,
}: DeleteProjectDialogProps) {
  const [formState, formAction, isPending] = useActionState(
    deleteProjectAction,
    {
      input: { projectId: project.id },
      error: null,
    },
  );

  useEffect(() => {
    if (formState.result && !formState.error) {
      toast.success("Project deleted successfully");
      onOpenChange(false);
      // Refresh the page to show updated project list
      window.location.reload();
    }
  }, [formState, onOpenChange]);

  const onConfirm = () => {
    const formData = new FormData();
    formData.append("projectId", project.id);
    formAction(formData);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the project &quot;{project.name}&quot;
            and all of its pages. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {formState.error && (
          <div className="text-sm text-destructive">
            {formState.error.message}
          </div>
        )}

        <AlertDialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete Project"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
