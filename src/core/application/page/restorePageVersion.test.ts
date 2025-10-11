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
import { restorePageVersion } from "./restorePageVersion";
import { savePageVersion } from "./savePageVersion";
import { updatePageContent } from "./updatePageContent";

describe("restorePageVersion", () => {
  let context: Context;
  let userId: string;
  let projectId: string;
  let pageId: string;
  let versionId: string;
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

    // Create a version to restore
    const versionResult = await savePageVersion(context, {
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      pageId: pageId as any,
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      userId: userId as any,
      description: "Version to restore",
    });

    if (versionResult.isOk()) {
      versionId = versionResult.value.id;
    }

    // Update page content to have different content
    await updatePageContent(context, {
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      pageId: pageId as any,
      // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
      userId: userId as any,
      content: { type: "new", content: "updated" } as JsonValue,
    });
  });

  describe("正常系", () => {
    it("所有者がページを特定のバージョンに復元できる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        versionId: versionId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await restorePageVersion(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe(pageId);
      }
    });

    it("復元成功時にコンテンツ構造が指定されたバージョンのものに置き換えられる", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        versionId: versionId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await restorePageVersion(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        // Content should be restored to the version's content
        // which was the initial empty content
        expect(result.value.content).toEqual({});
      }
    });

    it("復元成功時に更新日時が更新される", async () => {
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
          versionId: versionId as any,
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          userId: userId as any,
        };

        const result = await restorePageVersion(context, input);

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.updatedAt.getTime()).toBeGreaterThan(
            originalUpdatedAt.getTime(),
          );
        }
      }
    });

    it("復元成功時に復元を記録するバージョンが作成される（手動保存扱い）", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        versionId: versionId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await restorePageVersion(context, input);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        // Check that a new version was created
        const versionsResult = await context.pageVersionRepository.findByPageId(
          // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
          pageId as any,
        );
        expect(versionsResult.isOk()).toBe(true);
        if (versionsResult.isOk()) {
          // Find the restoration version
          const restorationVersion = versionsResult.value.items.find((v) =>
            v.metadata.description?.includes("Restored from version"),
          );
          expect(restorationVersion).toBeDefined();
          if (restorationVersion) {
            expect(restorationVersion.metadata.saveType).toBe("manual");
          }
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が復元するとAccessDeniedErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        versionId: versionId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: otherUserId as any,
      };

      const result = await restorePageVersion(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.PERMISSION_DENIED,
        );
      }
    });

    it("存在しないPageIdで復元するとPageNotFoundErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: "00000000-0000-0000-0000-000000000000" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        versionId: versionId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await restorePageVersion(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("存在しないProjectIdで復元するとProjectNotFoundErrorが返る", async () => {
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
            path: createPagePath("/temp-page-restore"),
            parentPageId: null,
          });

          if (tempPageResult.isOk()) {
            const tempPageId = tempPageResult.value.id;

            const tempVersionResult = await savePageVersion(context, {
              // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
              pageId: tempPageId as any,
              // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
              userId: userId as any,
            });

            if (tempVersionResult.isOk()) {
              const tempVersionId = tempVersionResult.value.id;

              // Delete the project
              // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
              await context.projectRepository.delete(tempProjectId as any);

              const input = {
                // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
                pageId: tempPageId as any,
                // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
                versionId: tempVersionId as any,
                // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
                userId: userId as any,
              };

              const result = await restorePageVersion(context, input);

              expect(result.isErr()).toBe(true);
              if (result.isErr()) {
                expect("code" in result.error && result.error.code).toBe(
                  ApplicationErrorCode.NOT_FOUND,
                );
              }
            }
          }
        }
      }
    });

    it("存在しないVersionIdで復元するとVersionNotFoundErrorが返る", async () => {
      const input = {
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        pageId: pageId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        versionId: "00000000-0000-0000-0000-000000000000" as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await restorePageVersion(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("archivedステータスのプロジェクトで復元するとProjectArchivedErrorが返る", async () => {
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
        versionId: versionId as any,
        // biome-ignore lint/suspicious/noExplicitAny: Test data type assertion
        userId: userId as any,
      };

      const result = await restorePageVersion(context, input);

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.INVALID_STATE,
        );
      }
    });
  });
});
