"use client";

import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { Component } from "@/core/domain/component/entity";

type ComponentEditorClientProps = {
  component: Component;
};

export function ComponentEditorClient({
  component,
}: ComponentEditorClientProps) {
  const [content, setContent] = useState(
    typeof component.content === "string"
      ? component.content
      : JSON.stringify(component.content || { elements: [] }, null, 2),
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // TODO: Implement autosave with updateComponentContentAction
    // For now, this is a placeholder
    setTimeout(() => {
      setIsSaving(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <Link href="/components">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-semibold">{component.name}</h1>
              <p className="text-sm text-muted-foreground">Component Editor</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {isSaving ? "Saving..." : "Saved"}
            </span>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Component Content (JSON)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              The visual WYSIWYG editor will be implemented in a future update.
              For now, you can edit the component structure as JSON.
            </p>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="font-mono min-h-[400px]"
              placeholder='{"elements": []}'
            />
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Component Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Category:</span>{" "}
              {component.category}
            </div>
            <div>
              <span className="font-medium">Status:</span> {component.status}
            </div>
            {component.description && (
              <div>
                <span className="font-medium">Description:</span>{" "}
                {component.description}
              </div>
            )}
            {component.tags && component.tags.length > 0 && (
              <div>
                <span className="font-medium">Tags:</span>{" "}
                {component.tags.join(", ")}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
