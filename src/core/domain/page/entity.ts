import { err, ok, type Result } from "neverthrow";
import * as z from "zod";
import type { AggregateOperationResult } from "@/core/types";
import { ValidationError, validate } from "@/lib/validation";
import { type ComponentId, componentIdSchema } from "../component/valueObject";
import { type ProjectId, projectIdSchema } from "../project/valueObject";
import { type UserId, userIdSchema } from "../user/valueObject";
import {
  createAssetUploadedEvent,
  createComponentAddedEvent,
  createComponentRemovedEvent,
  createPageCreatedEvent,
  createPageDeletedEvent,
  createPagePublishedEvent,
  createPageUpdatedEvent,
  createVersionCreatedEvent,
} from "./events";
import {
  type AssetId,
  type AssetMetadata,
  type AssetType,
  addNodeToTree,
  assetIdSchema,
  assetMetadataSchema,
  assetTypeSchema,
  type ComponentNode,
  type ComponentTree,
  type ContentId,
  componentTreeSchema,
  contentIdSchema,
  findNodeInTree,
  generateAssetId,
  generateContentId,
  generatePageId,
  generateVersionId,
  moveNodeInTree,
  type PageId,
  type PageName,
  type PagePath,
  type PageScripts,
  type PageSeo,
  PageStatus,
  type PageStyles,
  pageIdSchema,
  pageNameSchema,
  pagePathSchema,
  pageScriptsSchema,
  pageSeoSchema,
  pageStatusSchema,
  pageStylesSchema,
  removeNodeFromTree,
  type Url,
  urlSchema,
  type VersionId,
  versionIdSchema,
} from "./valueObject";

export type Page = Readonly<{
  id: PageId;
  projectId: ProjectId;
  name: PageName;
  path: PagePath;
  content: ComponentTree;
  seo: PageSeo;
  status: PageStatus;
  order: number;
  parentPageId?: PageId;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}>;

export const pageSchema = z.object({
  id: pageIdSchema,
  projectId: projectIdSchema,
  name: pageNameSchema,
  path: pagePathSchema,
  content: componentTreeSchema,
  seo: pageSeoSchema,
  status: pageStatusSchema,
  order: z.number().nonnegative(),
  parentPageId: pageIdSchema.optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  publishedAt: z.date().optional(),
});

export function reconstructPage(data: unknown): Result<Page, ValidationError> {
  return validate(pageSchema, data);
}

export type CreatePageParams = {
  projectId: ProjectId;
  name: PageName;
  path: PagePath;
  parentPageId?: PageId;
  templatePageId?: PageId;
};

export function createPage(
  params: CreatePageParams,
): Result<AggregateOperationResult<Page>, ValidationError> {
  const now = new Date();

  const page: Page = {
    id: generatePageId(),
    projectId: params.projectId,
    name: params.name,
    path: params.path,
    content: {
      root: {
        id: "root",
        componentId: "container" as ComponentId,
        props: {},
        children: [],
      },
    },
    seo: {},
    status: PageStatus.DRAFT,
    order: 0,
    parentPageId: params.parentPageId,
    createdAt: now,
    updatedAt: now,
  };

  return validate(pageSchema, page).map((validatedPage) => ({
    data: validatedPage,
    events: [
      createPageCreatedEvent(
        validatedPage.id,
        validatedPage.projectId,
        validatedPage.path,
      ),
    ],
  }));
}

export function updatePage(
  page: Page,
  updates: {
    name?: PageName;
    path?: PagePath;
    seo?: PageSeo;
    status?: PageStatus;
    order?: number;
  },
): Result<AggregateOperationResult<Page>, ValidationError> {
  const changes: string[] = [];

  if (updates.name && updates.name !== page.name) {
    changes.push("name");
  }
  if (updates.path && updates.path !== page.path) {
    changes.push("path");
  }
  if (updates.seo && JSON.stringify(updates.seo) !== JSON.stringify(page.seo)) {
    changes.push("seo");
  }
  if (updates.status && updates.status !== page.status) {
    changes.push("status");
  }
  if (updates.order !== undefined && updates.order !== page.order) {
    changes.push("order");
  }

  const updatedPage: Page = {
    ...page,
    ...updates,
    updatedAt: new Date(),
  };

  return validate(pageSchema, updatedPage).map((validatedPage) => ({
    data: validatedPage,
    events: [createPageUpdatedEvent(validatedPage.id, changes)],
  }));
}

export function publishPage(
  page: Page,
): Result<AggregateOperationResult<Page>, ValidationError> {
  const now = new Date();

  const updatedPage: Page = {
    ...page,
    status: PageStatus.PUBLISHED,
    publishedAt: now,
    updatedAt: now,
  };

  return validate(pageSchema, updatedPage).map((validatedPage) => ({
    data: validatedPage,
    events: [createPagePublishedEvent(validatedPage.id, 1)],
  }));
}

export function deletePage(
  page: Page,
): Result<AggregateOperationResult<never>, ValidationError> {
  return ok({
    events: [createPageDeletedEvent(page.id, page.projectId)],
  });
}

export function addComponentToPage(
  page: Page,
  componentId: ComponentId,
  parentNodeId?: string,
  index?: number,
  props?: Record<string, any>,
): Result<AggregateOperationResult<Page>, ValidationError> {
  const nodeId = `node_${Date.now()}_${Math.random().toString(36).slice(2)}`;

  const newNode: ComponentNode = {
    id: nodeId,
    componentId,
    props: props || {},
    children: [],
  };

  const updatedContent = addNodeToTree(
    page.content,
    parentNodeId || "root",
    newNode,
    index,
  );

  const updatedPage: Page = {
    ...page,
    content: updatedContent,
    updatedAt: new Date(),
  };

  return validate(pageSchema, updatedPage).map((validatedPage) => ({
    data: validatedPage,
    events: [createComponentAddedEvent(validatedPage.id, componentId, nodeId)],
  }));
}

export function removeComponentFromPage(
  page: Page,
  nodeId: string,
): Result<AggregateOperationResult<Page>, ValidationError> {
  const updatedContent = removeNodeFromTree(page.content, nodeId);

  const updatedPage: Page = {
    ...page,
    content: updatedContent,
    updatedAt: new Date(),
  };

  return validate(pageSchema, updatedPage).map((validatedPage) => ({
    data: validatedPage,
    events: [createComponentRemovedEvent(validatedPage.id, nodeId)],
  }));
}

export function updateComponentInPage(
  page: Page,
  nodeId: string,
  props?: Record<string, any>,
  styles?: Record<string, any>,
): Result<AggregateOperationResult<Page>, ValidationError> {
  const node = findNodeInTree(page.content, nodeId);
  if (!node) {
    return err(new ValidationError({} as any, "Component node not found"));
  }

  const updatedContent = JSON.parse(
    JSON.stringify(page.content),
  ) as ComponentTree;
  const updatedNode = findNodeInTree(updatedContent, nodeId);

  if (updatedNode) {
    if (props) {
      updatedNode.props = { ...updatedNode.props, ...props };
    }
    if (styles) {
      updatedNode.styles = { ...updatedNode.styles, ...styles };
    }
  }

  const updatedPage: Page = {
    ...page,
    content: updatedContent,
    updatedAt: new Date(),
  };

  return validate(pageSchema, updatedPage).map((validatedPage) => ({
    data: validatedPage,
    events: [],
  }));
}

export function moveComponentInPage(
  page: Page,
  nodeId: string,
  targetParentId: string,
  targetIndex: number,
): Result<AggregateOperationResult<Page>, ValidationError> {
  const updatedContent = moveNodeInTree(
    page.content,
    nodeId,
    targetParentId,
    targetIndex,
  );

  const updatedPage: Page = {
    ...page,
    content: updatedContent,
    updatedAt: new Date(),
  };

  return validate(pageSchema, updatedPage).map((validatedPage) => ({
    data: validatedPage,
    events: [],
  }));
}

export type PageContent = Readonly<{
  id: ContentId;
  pageId: PageId;
  structure: ComponentTree;
  styles: PageStyles;
  scripts?: PageScripts;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}>;

export const pageContentSchema = z.object({
  id: contentIdSchema,
  pageId: pageIdSchema,
  structure: componentTreeSchema,
  styles: pageStylesSchema,
  scripts: pageScriptsSchema.optional(),
  version: z.number().positive(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructPageContent(
  data: unknown,
): Result<PageContent, ValidationError> {
  return validate(pageContentSchema, data);
}

export function createPageContent(
  pageId: PageId,
  structure: ComponentTree,
  styles?: PageStyles,
  scripts?: PageScripts,
): Result<PageContent, ValidationError> {
  const now = new Date();

  const content: PageContent = {
    id: generateContentId(),
    pageId,
    structure,
    styles: styles || {},
    scripts,
    version: 1,
    createdAt: now,
    updatedAt: now,
  };

  return validate(pageContentSchema, content);
}

export type PageVersion = Readonly<{
  id: VersionId;
  pageId: PageId;
  version: number;
  content: PageContent;
  createdBy: UserId;
  message?: string;
  createdAt: Date;
}>;

export const pageVersionSchema = z.object({
  id: versionIdSchema,
  pageId: pageIdSchema,
  version: z.number().positive(),
  content: pageContentSchema,
  createdBy: userIdSchema,
  message: z.string().optional(),
  createdAt: z.date(),
});

export function reconstructPageVersion(
  data: unknown,
): Result<PageVersion, ValidationError> {
  return validate(pageVersionSchema, data);
}

export function createPageVersion(
  pageId: PageId,
  version: number,
  content: PageContent,
  createdBy: UserId,
  message?: string,
): Result<AggregateOperationResult<PageVersion>, ValidationError> {
  const pageVersion: PageVersion = {
    id: generateVersionId(),
    pageId,
    version,
    content,
    createdBy,
    message,
    createdAt: new Date(),
  };

  return validate(pageVersionSchema, pageVersion).map((validatedVersion) => ({
    data: validatedVersion,
    events: [createVersionCreatedEvent(pageId, version, createdBy)],
  }));
}

export type PageAsset = Readonly<{
  id: AssetId;
  pageId: PageId;
  type: AssetType;
  url: Url;
  name: string;
  size: number;
  metadata?: AssetMetadata;
  createdAt: Date;
  updatedAt: Date;
}>;

export const pageAssetSchema = z.object({
  id: assetIdSchema,
  pageId: pageIdSchema,
  type: assetTypeSchema,
  url: urlSchema,
  name: z.string().min(1),
  size: z.number().nonnegative(),
  metadata: assetMetadataSchema.optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export function reconstructPageAsset(
  data: unknown,
): Result<PageAsset, ValidationError> {
  return validate(pageAssetSchema, data);
}

export function createPageAsset(
  pageId: PageId,
  type: AssetType,
  url: Url,
  name: string,
  size: number,
  metadata?: AssetMetadata,
): Result<AggregateOperationResult<PageAsset>, ValidationError> {
  const now = new Date();

  const asset: PageAsset = {
    id: generateAssetId(),
    pageId,
    type,
    url,
    name,
    size,
    metadata,
    createdAt: now,
    updatedAt: now,
  };

  return validate(pageAssetSchema, asset).map((validatedAsset) => ({
    data: validatedAsset,
    events: [createAssetUploadedEvent(pageId, validatedAsset.id, size)],
  }));
}
