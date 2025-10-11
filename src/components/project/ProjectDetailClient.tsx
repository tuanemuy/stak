"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { updatePublishStatusAction } from "@/actions/project";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Page } from "@/core/domain/page/entity";
import type { Project } from "@/core/domain/project/entity";
import {
  type MetadataWarning,
  MetadataWarningDialog,
} from "./MetadataWarningDialog";
import { PageListTab } from "./PageListTab";
import { SettingsTab } from "./SettingsTab";

type ProjectDetailClientProps = {
  project: Project;
  pages: Page[];
};

export function ProjectDetailClient({
  project,
  pages,
}: ProjectDetailClientProps) {
  const [activeTab, setActiveTab] = useState("pages");
  const [currentStatus, setCurrentStatus] = useState(project.status);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showMetadataWarning, setShowMetadataWarning] = useState(false);
  const [metadataWarnings, setMetadataWarnings] = useState<MetadataWarning[]>(
    [],
  );

  const handlePublishToggle = async (checked: boolean) => {
    const newStatus = checked ? "published" : "draft";

    // Check metadata warnings when publishing
    if (newStatus === "published" && currentStatus === "draft") {
      const warnings: MetadataWarning[] = [];

      if (!project.title || project.title.trim() === "") {
        warnings.push({
          field: "Title",
          message:
            "A title is recommended for better SEO and search results display.",
        });
      }
      if (!project.description || project.description.trim() === "") {
        warnings.push({
          field: "Description",
          message:
            "A description helps users understand your site in search results.",
        });
      }
      if (!project.thumbnail) {
        warnings.push({
          field: "Thumbnail",
          message:
            "A thumbnail image will be displayed when sharing on social media.",
        });
      }
      if (!project.favicon) {
        warnings.push({
          field: "Favicon",
          message: "A favicon improves brand recognition in browser tabs.",
        });
      }

      if (warnings.length > 0) {
        setMetadataWarnings(warnings);
        setShowMetadataWarning(true);
        return;
      }
    }

    // Update status
    await updateStatus(newStatus);
  };

  const updateStatus = async (
    newStatus: "draft" | "published" | "archived",
  ) => {
    setIsUpdatingStatus(true);
    try {
      const formData = new FormData();
      formData.append("projectId", project.id);
      formData.append("status", newStatus);

      const result = await updatePublishStatusAction({ error: null }, formData);

      if (!result.error) {
        setCurrentStatus(newStatus);
        toast.success(
          `Project ${newStatus === "published" ? "published" : "unpublished"} successfully`,
        );
      } else {
        toast.error(result.error.message || "Failed to update publish status");
      }
    } catch {
      toast.error("An error occurred while updating the publish status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleEditSettings = () => {
    setShowMetadataWarning(false);
    setActiveTab("settings");
  };

  const handlePublishAnyway = async () => {
    setShowMetadataWarning(false);
    await updateStatus("published");
  };

  return (
    <>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{project.name}</h1>
          {project.description && (
            <p className="text-muted-foreground">{project.description}</p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline">Preview</Button>
          <div className="flex items-center gap-2">
            <Switch
              id="publish-status"
              checked={currentStatus === "published"}
              onCheckedChange={handlePublishToggle}
              disabled={isUpdatingStatus}
            />
            <Label
              htmlFor="publish-status"
              className={
                currentStatus === "published"
                  ? "text-green-600 font-medium"
                  : "text-muted-foreground"
              }
            >
              {currentStatus === "published" ? "Published" : "Draft"}
            </Label>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="pages">Pages</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="pages" className="mt-6">
          <PageListTab projectId={project.id} pages={pages} />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <SettingsTab project={project} />
        </TabsContent>
      </Tabs>

      <MetadataWarningDialog
        open={showMetadataWarning}
        onOpenChange={setShowMetadataWarning}
        warnings={metadataWarnings}
        onEditSettings={handleEditSettings}
        onPublishAnyway={handlePublishAnyway}
      />
    </>
  );
}
