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
import { updatePageMetadata } from "./updatePageMetadata";

describe("updatePageMetadata", () => {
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
    it("所有者がページのメタデータを更新できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Updated Page"),
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        title: "Updated Title" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        description: "Updated description" as any,
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.name).toBe("Updated Page");
        expect(result.value.title).toBe("Updated Title");
        expect(result.value.description).toBe("Updated description");
      }
    });

    it("名前を更新できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("New Name"),
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.name).toBe("New Name");
      }
    });

    it("パスを更新できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        path: createPagePath("/new-path"),
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.path).toBe("/new-path");
      }
    });

    it("親ページIDを更新できる", async () => {
      // Create parent page
      const parentResult = await createPage(context, {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Parent Page"),
        path: createPagePath("/parent"),
        parentPageId: null,
      });

      expect(parentResult.isOk()).toBe(true);

      if (parentResult.isOk()) {
        const input = {
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          pageId: pageId as any,
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          userId: userId as any,
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          parentPageId: parentResult.value.id as any,
        };

        const result = await updatePageMetadata(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.parentPageId).toBe(parentResult.value.id);
        }
      }
    });

    it("titleを更新できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        title: "New Title" as any,
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.title).toBe("New Title");
      }
    });

    it("descriptionを更新できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        description: "New description" as any,
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.description).toBe("New description");
      }
    });

    it("更新成功時に更新日時が更新される", async () => {
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      const pageResult = await context.pageRepository.findById(pageId as any);
      if (pageResult.isOk() && pageResult.value) {
        const originalUpdatedAt = pageResult.value.updatedAt;

        // Wait a bit to ensure timestamp difference
        await new Promise((resolve) => setTimeout(resolve, 10));

        const input = {
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          pageId: pageId as any,
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          userId: userId as any,
          name: createPageName("Updated Name"),
        };

        const result = await updatePageMetadata(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.updatedAt.getTime()).toBeGreaterThan(
            originalUpdatedAt.getTime(),
          );
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が更新するとAccessDeniedErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: otherUserId as any,
        name: createPageName("Updated Page"),
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないPageIdで更新するとPageNotFoundErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: "00000000-0000-0000-0000-000000000000" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Updated Page"),
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("存在しないProjectIdで更新するとProjectNotFoundErrorが返る", async () => {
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
            path: createPagePath("/temp-page-meta"),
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
              name: createPageName("Updated Page"),
            };

            const result = await updatePageMetadata(context, input);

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

    it("archivedステータスのプロジェクトで更新するとProjectArchivedErrorが返る", async () => {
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

      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Updated Page"),
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.INVALID_STATE,
        );
      }
    });

    it("既に使用されているパスに更新するとPathAlreadyExistsErrorが返る", async () => {
      // Create another page with a specific path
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
        path: createPagePath("/existing-path"),
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.CONFLICT,
        );
      }
    });

    it("先頭がスラッシュで始まらないパスに更新するとInvalidPathErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        path: "invalid-path" as any,
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("循環参照を引き起こす親ページIDに更新するとCircularReferenceErrorが返る", async () => {
      // Create a child page
      const childResult = await createPage(context, {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Child Page"),
        path: createPagePath("/child"),
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        parentPageId: pageId as any,
      });

      expect(childResult.isOk()).toBe(true);

      if (childResult.isOk()) {
        // Try to set the current page's parent to its child (circular reference)
        const input = {
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          pageId: pageId as any,
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          userId: userId as any,
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          parentPageId: childResult.value.id as any,
        };

        const result = await updatePageMetadata(context, input);

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.INVALID_STATE,
          );
        }
      }
    });
  });

  describe("境界値", () => {
    it("100文字を超えるtitleに更新するとバリデーションエラーが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        title: "a".repeat(101) as any,
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("500文字を超えるdescriptionに更新するとバリデーションエラーが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        description: "a".repeat(501) as any,
      };

      const result = await updatePageMetadata(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
