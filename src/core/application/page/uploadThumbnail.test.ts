import { beforeEach, describe, expect, it } from "vitest";
import { createPageName, createPagePath } from "@/core/domain/page/valueObject";
import { createProject } from "@/core/domain/project/entity";
import type {
  ProjectDescription,
  ProjectName,
} from "@/core/domain/project/valueObject";
import { createUser } from "@/core/domain/user/entity";
import type {
  Email,
  PasswordHash,
  UserName,
} from "@/core/domain/user/valueObject";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { createPage } from "./createPage";
import { uploadThumbnail } from "./uploadThumbnail";

describe("uploadThumbnail", () => {
  let context: Context;
  let userId: string;
  let projectId: string;
  let pageId: string;
  let otherUserId: string;

  beforeEach(async () => {
    context = await createTestContext();

    // Create test user
    const userResult = createUser({
      email: "owner@example.com" as Email,
      passwordHash: "hashedpassword" as PasswordHash,
      name: "Owner User" as UserName,
    });

    if (userResult.isOk()) {
      const saveUserResult = await context.userRepository.save(
        userResult.value.data,
      );
      if (saveUserResult.isOk()) {
        userId = saveUserResult.value.id;
      }
    }

    // Create another user for access control tests
    const otherUserResult = createUser({
      email: "other@example.com" as Email,
      passwordHash: "hashedpassword" as PasswordHash,
      name: "Other User" as UserName,
    });

    if (otherUserResult.isOk()) {
      const saveOtherUserResult = await context.userRepository.save(
        otherUserResult.value.data,
      );
      if (saveOtherUserResult.isOk()) {
        otherUserId = saveOtherUserResult.value.id;
      }
    }

    // Create test project
    const projectResult = createProject({
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      ownerId: userId as any,
      name: "Test Project" as ProjectName,
      description: "Test Description" as ProjectDescription,
    });

    if (projectResult.isOk()) {
      const saveProjectResult = await context.projectRepository.save(
        projectResult.value.data,
      );
      if (saveProjectResult.isOk()) {
        projectId = saveProjectResult.value.id;
      }
    }

    // Create test page
    const pageResult = await createPage(context, {
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      projectId: projectId as any,
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      userId: userId as any,
      name: createPageName("Test Page"),
      path: createPagePath("/test-page"),
      parentPageId: null,
    });

    if (pageResult.isOk()) {
      pageId = pageResult.value.id;
    }
  });

  describe("正常系", () => {
    it("所有者が有効な画像ファイル（PNG）でサムネイルをアップロードできる", async () => {
      const file = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/png",
        size: 1024,
        originalName: "thumbnail.png",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toBeDefined();
        expect(result.value.thumbnail).toContain("thumbnail.png");
      }
    });

    it("所有者が有効な画像ファイル（JPEG）でサムネイルをアップロードできる", async () => {
      const file = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/jpeg",
        size: 1024,
        originalName: "thumbnail.jpg",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toBeDefined();
        expect(result.value.thumbnail).toContain("thumbnail.jpg");
      }
    });

    it("所有者が有効な画像ファイル（WebP）でサムネイルをアップロードできる", async () => {
      const file = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/webp",
        size: 1024,
        originalName: "thumbnail.webp",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toBeDefined();
        expect(result.value.thumbnail).toContain("thumbnail.webp");
      }
    });

    it("アップロード成功時にthumbnailが更新される", async () => {
      const file = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/png",
        size: 1024,
        originalName: "new-thumbnail.png",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.thumbnail).toBeDefined();
        expect(result.value.thumbnail).toContain("new-thumbnail.png");
      }
    });

    it("古いサムネイルがある場合、新しいサムネイルアップロード時に削除される", async () => {
      // First upload
      const file1 = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/png",
        size: 1024,
        originalName: "old-thumbnail.png",
      };

      const input1 = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file1 as any,
      };

      const result1 = await uploadThumbnail(context, input1);
      expect(result1.isOk()).toBe(true);

      // Second upload (should replace old one)
      const file2 = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/png",
        size: 1024,
        originalName: "new-thumbnail.png",
      };

      const input2 = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file2 as any,
      };

      const result2 = await uploadThumbnail(context, input2);

      expect(result2.isOk()).toBe(true);
      if (result2.isOk()) {
        expect(result2.value.thumbnail).toContain("new-thumbnail.png");
        expect(result2.value.thumbnail).not.toContain("old-thumbnail.png");
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外がアップロードするとAccessDeniedErrorが返る", async () => {
      const file = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/png",
        size: 1024,
        originalName: "thumbnail.png",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: otherUserId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないPageIdでアップロードするとPageNotFoundErrorが返る", async () => {
      const file = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/png",
        size: 1024,
        originalName: "thumbnail.png",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: "00000000-0000-0000-0000-000000000000" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("存在しないProjectIdでアップロードするとProjectNotFoundErrorが返る", async () => {
      // Create a page with a project that will be deleted
      const tempProjectResult = createProject({
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        ownerId: userId as any,
        name: "Temp Project" as ProjectName,
        description: "Temp Description" as ProjectDescription,
      });

      if (tempProjectResult.isOk()) {
        const saveTempProjectResult = await context.projectRepository.save(
          tempProjectResult.value.data,
        );
        if (saveTempProjectResult.isOk()) {
          const tempProjectId = saveTempProjectResult.value.id;

          const tempPageResult = await createPage(context, {
            // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
            projectId: tempProjectId as any,
            // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
            userId: userId as any,
            name: createPageName("Temp Page"),
            path: createPagePath("/temp-page-thumb"),
            parentPageId: null,
          });

          if (tempPageResult.isOk()) {
            const tempPageId = tempPageResult.value.id;

            // Delete the project
            // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
            await context.projectRepository.delete(tempProjectId as any);

            const file = {
              buffer: Buffer.from("dummy content"),
              mimetype: "image/png",
              size: 1024,
              originalName: "thumbnail.png",
            };

            const input = {
              // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
              pageId: tempPageId as any,
              // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
              userId: userId as any,
              // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
              file: file as any,
            };

            const result = await uploadThumbnail(context, input);

            expect(result.isErr()).toBe(true);
            if (result.isErr()) {
              expect("code" in result.error && result.error.code).toBe(
                ApplicationErrorCode.NOT_FOUND,
              );
            }
          }
        }
      }
    });

    it("archivedステータスのプロジェクトでアップロードするとProjectArchivedErrorが返る", async () => {
      // Archive the project
      const projectResult = await context.projectRepository.findById(
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId as any,
      );
      if (projectResult.isOk() && projectResult.value) {
        const archivedProject = {
          ...projectResult.value,
          status: "archived" as const,
        };
        await context.projectRepository.save(archivedProject);
      }

      const file = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/png",
        size: 1024,
        originalName: "thumbnail.png",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.INVALID_STATE,
        );
      }
    });

    it("許可されていないフォーマット（GIF）でアップロードするとImageUploadErrorが返る", async () => {
      const file = {
        buffer: Buffer.from("dummy content"),
        mimetype: "image/gif",
        size: 1024,
        originalName: "thumbnail.gif",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("5MBを超える画像ファイルでアップロードするとImageUploadErrorが返る", async () => {
      // Create a large file (5MB + 1 byte)
      const largeContent = Buffer.alloc(5 * 1024 * 1024 + 1);
      const file = {
        buffer: largeContent,
        mimetype: "image/png",
        size: largeContent.length,
        originalName: "large-thumbnail.png",
      };

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        file: file as any,
      };

      const result = await uploadThumbnail(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
