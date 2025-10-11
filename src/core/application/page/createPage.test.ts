import { beforeEach, describe, expect, it } from "vitest";
import type { PageName, PagePath } from "@/core/domain/page/valueObject";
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

describe("createPage", () => {
  let context: Context;
  let userId: string;
  let projectId: string;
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
  });

  describe("正常系", () => {
    it("所有者が有効な名前とパスでページを作成できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: createPagePath("/test-page"),
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBeDefined();
        expect(result.value.name).toBe("Test Page");
        expect(result.value.path).toBe("/test-page");
        expect(result.value.projectId).toBe(projectId);
      }
    });

    it("作成成功時に初期コンテンツ構造が空のJSONとして生成される", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page 2"),
        path: createPagePath("/test-page-2"),
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.content).toEqual({});
      }
    });

    it("作成成功時に初期バージョンが保存される", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page 3"),
        path: createPagePath("/test-page-3"),
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        const pageId = result.value.id;
        const versionsResult = await context.pageVersionRepository.findByPageId(
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          pageId as any,
        );
        expect(versionsResult.isOk()).toBe(true);
        if (versionsResult.isOk()) {
          expect(versionsResult.value.items.length).toBe(1);
          expect(versionsResult.value.items[0].versionNumber).toBe(1);
          expect(versionsResult.value.items[0].metadata.saveType).toBe(
            "manual",
          );
          expect(versionsResult.value.items[0].metadata.description).toBe(
            "Initial version",
          );
        }
      }
    });

    it("親ページを指定してページを作成できる", async () => {
      // Create parent page first
      const parentInput = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Parent Page"),
        path: createPagePath("/parent"),
        parentPageId: null,
      };

      const parentResult = await createPage(context, parentInput);
      expect(parentResult.isOk()).toBe(true);

      if (parentResult.isOk()) {
        const childInput = {
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          projectId: projectId as any,
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          userId: userId as any,
          name: createPageName("Child Page"),
          path: createPagePath("/child"),
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          parentPageId: parentResult.value.id as any,
        };

        const childResult = await createPage(context, childInput);

        expect(childResult.isOk()).toBe(true);
        if (childResult.isOk()) {
          expect(childResult.value.parentPageId).toBe(parentResult.value.id);
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が作成するとAccessDeniedErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: otherUserId as any,
        name: createPageName("Test Page"),
        path: createPagePath("/test-page"),
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないProjectIdで作成するとProjectNotFoundErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: "00000000-0000-0000-0000-000000000000" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: createPagePath("/test-page"),
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("archivedステータスのプロジェクトで作成するとProjectArchivedErrorが返る", async () => {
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
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: createPagePath("/test-page"),
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.INVALID_STATE,
        );
      }
    });

    it("既に使用されているパスで作成するとPathAlreadyExistsErrorが返る", async () => {
      const input1 = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("First Page"),
        path: createPagePath("/duplicate"),
        parentPageId: null,
      };

      const result1 = await createPage(context, input1);
      expect(result1.isOk()).toBe(true);

      const input2 = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Second Page"),
        path: createPagePath("/duplicate"),
        parentPageId: null,
      };

      const result2 = await createPage(context, input2);

      expect(result2.isErr()).toBe(true);
      if (result2.isErr()) {
        if ("code" in result2.error) {
          expect(result2.error.code).toBe(ApplicationErrorCode.CONFLICT);
        }
      }
    });

    it("先頭がスラッシュで始まらないパスで作成するとInvalidPathErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: "invalid-path" as PagePath,
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("連続するスラッシュを含むパスで作成するとInvalidPathErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: "/invalid//path" as PagePath,
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("末尾にスラッシュを含むパスで作成するとInvalidPathErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: "/invalid-path/" as PagePath,
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("大文字を含むパスで作成するとInvalidPathErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: "/Invalid-Path" as PagePath,
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("存在しない親ページIDを指定するとParentPageNotFoundErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: createPagePath("/test-page"),
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        parentPageId: "00000000-0000-0000-0000-000000000000" as any,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("空の名前で作成するとバリデーションエラーが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: "" as PageName,
        path: createPagePath("/test-page"),
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
    });
  });

  describe("境界値", () => {
    it("200文字を超えるパスで作成するとInvalidPathErrorが返る", async () => {
      const longPath = "/a".repeat(101); // 202文字（200文字を超える）
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: createPageName("Test Page"),
        path: longPath as PagePath,
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
    });

    it("100文字を超える名前で作成するとバリデーションエラーが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        projectId: projectId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
        name: "a".repeat(101) as PageName,
        path: createPagePath("/test-page"),
        parentPageId: null,
      };

      const result = await createPage(context, input);

      expect(result.isErr()).toBe(true);
    });
  });
});
