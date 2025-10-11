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
import { getPage } from "./getPage";

describe("getPage", () => {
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
    it("所有者がページを取得できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await getPage(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe(pageId);
        expect(result.value.name).toBe("Test Page");
        expect(result.value.path).toBe("/test-page");
        expect(result.value.projectId).toBe(projectId);
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が取得するとAccessDeniedErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: otherUserId as any,
      };

      const result = await getPage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないPageIdで取得するとPageNotFoundErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: "00000000-0000-0000-0000-000000000000" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await getPage(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("存在しないProjectIdで取得するとProjectNotFoundErrorが返る", async () => {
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
            path: createPagePath("/temp-page"),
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

            const result = await getPage(context, input);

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
  });
});
