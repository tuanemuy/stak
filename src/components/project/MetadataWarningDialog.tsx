"use client";

import { AlertTriangle } from "lucide-react";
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

export interface MetadataWarning {
  field: string;
  message: string;
}

interface MetadataWarningDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  warnings: MetadataWarning[];
  onEditSettings: () => void;
  onPublishAnyway: () => void;
}

export function MetadataWarningDialog({
  open,
  onOpenChange,
  warnings,
  onEditSettings,
  onPublishAnyway,
}: MetadataWarningDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <AlertDialogTitle>Metadata Recommendations</AlertDialogTitle>
          </div>
          <AlertDialogDescription>
            The following recommended metadata items are missing. Adding them
            will improve SEO and social media sharing.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3 my-4">
          {warnings.map((warning, index) => (
            <div
              key={`${warning.field}-${index}`}
              className="flex items-start gap-2 text-sm"
            >
              <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-medium">{warning.field}:</span>{" "}
                <span className="text-muted-foreground">{warning.message}</span>
              </div>
            </div>
          ))}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onEditSettings}>
            Edit Settings
          </AlertDialogCancel>
          <AlertDialogAction onClick={onPublishAnyway}>
            Publish Anyway
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
