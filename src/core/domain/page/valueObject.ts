import { v7 as uuidv7 } from "uuid";
import * as z from "zod";
import {
  type ComponentId,
  type ComponentProps,
  componentIdSchema,
} from "../component/valueObject";
import type { ProjectId } from "../project/valueObject";
import type { UserId } from "../user/valueObject";

export const pageIdSchema = z.string().uuid().brand<"PageId">();
export type PageId = z.infer<typeof pageIdSchema>;

export function generatePageId(): PageId {
  return uuidv7() as PageId;
}

export const contentIdSchema = z.string().uuid().brand<"ContentId">();
export type ContentId = z.infer<typeof contentIdSchema>;

export function generateContentId(): ContentId {
  return uuidv7() as ContentId;
}

export const versionIdSchema = z.string().uuid().brand<"VersionId">();
export type VersionId = z.infer<typeof versionIdSchema>;

export function generateVersionId(): VersionId {
  return uuidv7() as VersionId;
}

export const assetIdSchema = z.string().uuid().brand<"AssetId">();
export type AssetId = z.infer<typeof assetIdSchema>;

export function generateAssetId(): AssetId {
  return uuidv7() as AssetId;
}

export const pageNameSchema = z.string().min(1).max(100).brand<"PageName">();
export type PageName = z.infer<typeof pageNameSchema>;

export const pagePathSchema = z
  .string()
  .regex(/^\/[a-zA-Z0-9\-/]*$/)
  .brand<"PagePath">();
export type PagePath = z.infer<typeof pagePathSchema>;

export function createPagePath(value: string): PagePath | null {
  if (!value.startsWith("/")) {
    value = "/" + value;
  }

  value = value.replace(/\/+/g, "/");
  value = value.replace(/\/$/, "") || "/";

  const result = pagePathSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function isRootPath(path: PagePath): boolean {
  return path === "/";
}

export function getPathSegments(path: PagePath): string[] {
  if (isRootPath(path)) return [];
  return path.split("/").filter((segment) => segment.length > 0);
}

export function normalizePath(path: string): string {
  if (!path.startsWith("/")) {
    path = "/" + path;
  }

  path = path.replace(/\/+/g, "/");
  path = path.replace(/\/$/, "") || "/";

  return path;
}

export enum PageStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
  ARCHIVED = "archived",
}

export const pageStatusSchema = z.nativeEnum(PageStatus);

export enum AssetType {
  IMAGE = "image",
  VIDEO = "video",
  AUDIO = "audio",
  DOCUMENT = "document",
  FONT = "font",
  OTHER = "other",
}

export const assetTypeSchema = z.nativeEnum(AssetType);

export const assetMetadataSchema = z.object({
  width: z.number().optional(),
  height: z.number().optional(),
  duration: z.number().optional(),
  mimeType: z.string().optional(),
  alt: z.string().optional(),
  title: z.string().optional(),
});
export type AssetMetadata = z.infer<typeof assetMetadataSchema>;

export const pageSeoSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().url().optional(),
  canonical: z.string().url().optional(),
  robots: z.string().optional(),
});
export type PageSeo = z.infer<typeof pageSeoSchema>;

export const responsiveStylesSchema = z.object({
  desktop: z.string().optional(),
  tablet: z.string().optional(),
  mobile: z.string().optional(),
});
export type ResponsiveStyles = z.infer<typeof responsiveStylesSchema>;

export const pageStylesSchema = z.object({
  globalStyles: z.string().optional(),
  responsive: responsiveStylesSchema.optional(),
});
export type PageStyles = z.infer<typeof pageStylesSchema>;

export const pageScriptsSchema = z.object({
  headScripts: z.array(z.string()).optional(),
  bodyScripts: z.array(z.string()).optional(),
});
export type PageScripts = z.infer<typeof pageScriptsSchema>;

export const componentStylesSchema = z.record(z.string(), z.any());
export type ComponentStyles = z.infer<typeof componentStylesSchema>;

export const componentNodeSchema: z.ZodType<ComponentNode> = z.object({
  id: z.string(),
  componentId: componentIdSchema,
  props: z.record(z.string(), z.any()),
  children: z.lazy(() => z.array(componentNodeSchema)),
  styles: componentStylesSchema.optional(),
});

export type ComponentNode = {
  id: string;
  componentId: ComponentId;
  props: Record<string, any>;
  children: ComponentNode[];
  styles?: ComponentStyles;
};

export const componentTreeSchema = z.object({
  root: componentNodeSchema,
});
export type ComponentTree = z.infer<typeof componentTreeSchema>;

export function findNodeInTree(
  tree: ComponentTree,
  nodeId: string,
): ComponentNode | null {
  function findInNode(node: ComponentNode): ComponentNode | null {
    if (node.id === nodeId) return node;

    for (const child of node.children) {
      const found = findInNode(child);
      if (found) return found;
    }

    return null;
  }

  return findInNode(tree.root);
}

export function addNodeToTree(
  tree: ComponentTree,
  parentId: string | null,
  node: ComponentNode,
  index?: number,
): ComponentTree {
  const newTree = JSON.parse(JSON.stringify(tree)) as ComponentTree;

  if (!parentId) {
    newTree.root = node;
    return newTree;
  }

  const parent = findNodeInTree(newTree, parentId);
  if (!parent) return tree;

  if (index !== undefined) {
    parent.children.splice(index, 0, node);
  } else {
    parent.children.push(node);
  }

  return newTree;
}

export function removeNodeFromTree(
  tree: ComponentTree,
  nodeId: string,
): ComponentTree {
  const newTree = JSON.parse(JSON.stringify(tree)) as ComponentTree;

  if (newTree.root.id === nodeId) {
    return tree;
  }

  function removeFromNode(node: ComponentNode): boolean {
    for (let i = 0; i < node.children.length; i++) {
      if (node.children[i].id === nodeId) {
        node.children.splice(i, 1);
        return true;
      }

      if (removeFromNode(node.children[i])) {
        return true;
      }
    }
    return false;
  }

  removeFromNode(newTree.root);
  return newTree;
}

export function moveNodeInTree(
  tree: ComponentTree,
  nodeId: string,
  newParentId: string,
  index: number,
): ComponentTree {
  const node = findNodeInTree(tree, nodeId);
  if (!node) return tree;

  const treeWithoutNode = removeNodeFromTree(tree, nodeId);
  return addNodeToTree(treeWithoutNode, newParentId, node, index);
}

export const routeParamsSchema = z.record(z.string(), z.string());
export type RouteParams = z.infer<typeof routeParamsSchema>;

export const pageRouteSchema = z.object({
  path: pagePathSchema,
  pageId: pageIdSchema,
  params: routeParamsSchema.optional(),
  isDefault: z.boolean().optional(),
});
export type PageRoute = z.infer<typeof pageRouteSchema>;

export const optimizationOptionsSchema = z.object({
  width: z.number().optional(),
  height: z.number().optional(),
  quality: z.number().optional(),
  format: z.enum(["webp", "jpeg", "png"]).optional(),
});
export type OptimizationOptions = z.infer<typeof optimizationOptionsSchema>;

export const versionDiffSchema = z.object({
  type: z.enum(["added", "removed", "modified"]),
  path: z.string(),
  oldValue: z.any().optional(),
  newValue: z.any().optional(),
});
export type VersionDiff = z.infer<typeof versionDiffSchema>;

export const pageTreeSchema: z.ZodType<PageTree> = z.object({
  id: pageIdSchema,
  name: z.string(),
  path: z.string(),
  children: z.lazy(() => z.array(pageTreeSchema)),
});

export type PageTree = {
  id: PageId;
  name: string;
  path: string;
  children: PageTree[];
};

export const urlSchema = z.string().url().brand<"Url">();
export type Url = z.infer<typeof urlSchema>;
