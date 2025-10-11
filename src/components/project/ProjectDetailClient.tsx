"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Page } from "@/core/domain/page/entity";
import type { Project } from "@/core/domain/project/entity";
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

  return (
    <div className="container mx-auto py-8">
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
        <div className="flex gap-2">
          <Button variant="outline">Preview</Button>
          <div className="text-sm">
            Status:{" "}
            <span
              className={
                project.status === "published"
                  ? "text-green-600"
                  : "text-gray-600"
              }
            >
              {project.status}
            </span>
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
    </div>
  );
}
