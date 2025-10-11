"use client";

import { useActionState } from "react";
import {
  type DeleteComponentFormInput,
  deleteComponentAction,
} from "@/actions/component";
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

type DeleteComponentDialogProps = {
  componentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DeleteComponentDialog({
  componentId,
  open,
  onOpenChange,
}: DeleteComponentDialogProps) {
  const defaultInput: DeleteComponentFormInput = {
    componentId,
  };

  const [formState, formAction, isPending] = useActionState(
    deleteComponentAction,
    {
      input: defaultInput,
      error: null,
    },
  );

  const handleDelete = () => {
    const formData = new FormData();
    formData.append("componentId", componentId);
    formAction(formData);
    if (!formState.error) {
      onOpenChange(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Component</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this component? This action cannot
            be undone.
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
