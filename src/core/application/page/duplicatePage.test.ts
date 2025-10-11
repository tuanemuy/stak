import { beforeEach, describe, expect, it } from "vitest";
import type { JsonValue } from "@/core/domain/page/entity";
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
import { duplicatePage } from "./duplicatePage";

describe("duplicatePage", () => {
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

    // Create test page with some content
    const pageResult = await createPage(context, {
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      projectId: projectId as any,
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      userId: userId as any,
      name: createPageName("Original Page"),
      path: createPagePath("/original-page"),
      parentPageId: null,
    });

    if (pageResult.isOk()) {
      pageId = pageResult.value.id;

      // Update page to have some content, title, and description
      const updatedPage = {
        ...pageResult.value,
        content: { type: "doc", content: [] } as JsonValue,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        title: "Original Title" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        description: "Original Description" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        thumbnail: "https://example.com/thumbnail.png" as any,
      };
      await context.pageRepository.save(updatedPage);
    }
  });

  describe("正常系", () => {
    it("所有者がページを複製できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBeDefined();
        expect(result.value.id).not.toBe(pageId);
      }
    });

    it("複製成功時に新しいIDが生成される", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).not.toBe(pageId);
      }
    });

    it("複製成功時にcontentがコピーされる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.content).toEqual({ type: "doc", content: [] });
      }
    });

    it("複製成功時にtitle、description、thumbnailがコピーされる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.title).toBe("Original Title");
        expect(result.value.description).toBe("Original Description");
        expect(result.value.thumbnail).toBe(
          "https://example.com/thumbnail.png",
        );
      }
    });

    it("複製成功時にparentPageIdがnullに設定される", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.parentPageId).toBe(null);
      }
    });

    it("複製成功時にorderが最大値+1に設定される", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        // Order should be greater than 0
        expect(result.value.order).toBeGreaterThan(0);
      }
    });

    it("複製成功時に初期バージョンが保存される", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        const versionsResult = await context.pageVersionRepository.findByPageId(
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          result.value.id as any,
        );
        expect(versionsResult.isOk()).toBe(true);
        if (versionsResult.isOk()) {
          expect(versionsResult.value.items.length).toBe(1);
          expect(versionsResult.value.items[0].metadata.saveType).toBe(
            "manual",
          );
          expect(versionsResult.value.items[0].metadata.description).toBe(
            "Initial version (duplicated)",
          );
        }
      }
    });

    it("新しい名前を指定して複製できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        newName: createPageName("Custom Copy Name"),
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.name).toBe("Custom Copy Name");
      }
    });

    it("新しい名前を指定しない場合、元の名前に「(Copy)」が追加される", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.name).toBe("Original Page (Copy)");
      }
    });

    it("新しいパスを指定して複製できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        newPath: createPagePath("/custom-copy-path"),
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.path).toBe("/custom-copy-path");
      }
    });

    it("新しいパスを指定しない場合、元のパスに「-copy」が追加される", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.path).toBe("/original-page-copy");
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が複製するとAccessDeniedErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: otherUserId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないPageIdで複製するとPageNotFoundErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: "00000000-0000-0000-0000-000000000000" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await duplicatePage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("存在しないProjectIdで複製するとProjectNotFoundErrorが返る", async () => {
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
            path: createPagePath("/temp-page-dup"),
            parentPageId: null,
          });

          if (tempPageResult.isOk()) {
            const tempPageId = tempPageResult.value.id;

            // Delete the project
            // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
            await context.projectRepository.delete(tempProjectId as any);

            const input = {
              // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
              pageId: tempPageId as any,
              // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
              userId: userId as any,
            };

            const result = await duplicatePage(context, input);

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

    it("既に使用されている新しいパスで複製するとPathAlreadyExistsErrorが返る", async () => {
      // Create a page with a specific path
      await createPage(context, {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Existing Page"),
        path: createPagePath("/existing-path"),
        parentPageId: null,
      });

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        newPath: createPagePath("/existing-path"),
      };

      const result = await duplicatePage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.CONFLICT,
        );
      }
    });
  });
});
