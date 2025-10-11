"use client";

import { Copy, Edit, MoreVertical, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { duplicateProjectAction } from "@/actions/project";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Project } from "@/core/domain/project/entity";
import { DeleteProjectDialog } from "./DeleteProjectDialog";

type ProjectCardProps = {
  project: Project;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState(false);

  const handleDuplicate = async () => {
    setIsDuplicating(true);
    try {
      const formData = new FormData();
      formData.append("projectId", project.id);

      const result = await duplicateProjectAction({ error: null }, formData);

      if (!result.error) {
        toast.success("Project duplicated successfully");
      } else {
        toast.error(result.error.message || "Failed to duplicate project");
      }
    } catch {
      toast.error("An error occurred while duplicating the project");
    } finally {
      setIsDuplicating(false);
    }
  };

  const statusColors = {
    draft: "bg-gray-500",
    published: "bg-green-500",
    archived: "bg-orange-500",
  };

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <Link href={`/projects/${project.id}`} className="flex-1">
              <CardTitle className="hover:underline">{project.name}</CardTitle>
              <CardDescription className="mt-2">
                {project.description || "No description"}
              </CardDescription>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/projects/${project.id}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDuplicate}
                  disabled={isDuplicating}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={statusColors[project.status]}>
              {project.status}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Updated {new Date(project.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </CardContent>
      </Card>

      <DeleteProjectDialog
        project={project}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
      />
    </>
  );
}
