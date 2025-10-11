"use client";

import { useActionState } from "react";
import { type DeletePageFormInput, deletePageAction } from "@/actions/page";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type DeletePageDialogProps = {
  projectId: string;
  pageId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DeletePageDialog({
  projectId,
  pageId,
  open,
  onOpenChange,
}: DeletePageDialogProps) {
  const defaultInput: DeletePageFormInput = {
    projectId,
    pageId,
  };

  const [formState, formAction, isPending] = useActionState(deletePageAction, {
    input: defaultInput,
    error: null,
  });

  const handleDelete = () => {
    const formData = new FormData();
    formData.append("projectId", projectId);
    formData.append("pageId", pageId);
    formAction(formData);
    if (!formState.error) {
      onOpenChange(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Page</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this page? This action cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {formState.error && (
          <div className="text-sm text-destructive">
            {formState.error.message}
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
