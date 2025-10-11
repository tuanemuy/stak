import { beforeEach, describe, expect, it } from "vitest";
import {
  createComponent,
  createComponentVersion,
  type JsonValue,
} from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentId,
  ComponentName,
  ComponentTag,
  ComponentVersionId,
} from "@/core/domain/component/valueObject";
import { createVersionNumber } from "@/core/domain/component/valueObject";
import { createUser } from "@/core/domain/user/entity";
import type {
  Email,
  PasswordHash,
  UserId,
  UserName,
} from "@/core/domain/user/valueObject";
import { ApplicationErrorCode } from "@/core/error/application";
import { createTestContext } from "../__test__/helpers";
import type { Context } from "../context";
import { restoreComponentVersion } from "./restoreComponentVersion";

describe("restoreComponentVersion", () => {
  let context: Context;
  let testUser1Id: UserId;
  let testUser2Id: UserId;

  beforeEach(async () => {
    context = await createTestContext();

    // Create test users
    const user1Result = createUser({
      email: "user1@example.com" as Email,
      passwordHash: "hashedPassword123" as PasswordHash,
      name: "Test User 1" as UserName,
    });
    if (user1Result.isOk()) {
      const saveResult = await context.userRepository.save(
        user1Result.value.data,
      );
      if (saveResult.isOk()) {
        testUser1Id = saveResult.value.id;
      }
    }

    const user2Result = createUser({
      email: "user2@example.com" as Email,
      passwordHash: "hashedPassword123" as PasswordHash,
      name: "Test User 2" as UserName,
    });
    if (user2Result.isOk()) {
      const saveResult = await context.userRepository.save(
        user2Result.value.data,
      );
      if (saveResult.isOk()) {
        testUser2Id = saveResult.value.id;
      }
    }
  });

  describe("正常系", () => {
    it("所有者がコンポーネントを特定のバージョンに復元できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, content: { current: "latest content" } };
        await context.componentRepository.save(component);
        const componentId = component.id;

        // Create a version to restore
        const oldContent: JsonValue = { old: "old content" };
        const versionResult = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: oldContent,
          metadata: { saveType: "manual", description: "Old version" },
        });

        expect(versionResult.isOk()).toBe(true);
        if (versionResult.isOk()) {
          await context.componentVersionRepository.save(versionResult.value);
          const versionId = versionResult.value.id;

          const result = await restoreComponentVersion(context, {
            componentId,
            versionId,
            userId: testUser1Id,
          });

          expect(result.isOk()).toBe(true);
          if (result.isOk()) {
            expect(result.value.content).toEqual(oldContent);
          }
        }
      }
    });

    it("復元成功時にコンテンツ構造が指定されたバージョンのものに置き換えられる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, content: { version: "current" } };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const restoredContent: JsonValue = { version: "restored" };
        const versionResult = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: restoredContent,
          metadata: { saveType: "manual", description: "Restore version" },
        });

        expect(versionResult.isOk()).toBe(true);
        if (versionResult.isOk()) {
          await context.componentVersionRepository.save(versionResult.value);
          const versionId = versionResult.value.id;

          const result = await restoreComponentVersion(context, {
            componentId,
            versionId,
            userId: testUser1Id,
          });

          expect(result.isOk()).toBe(true);
          if (result.isOk()) {
            expect(result.value.content).toEqual(restoredContent);
          }
        }
      }
    });

    it("復元成功時に更新日時が更新される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "navigation" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;
        const originalUpdatedAt = componentResult.value.data.updatedAt;

        const versionResult = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: { version: "old" },
          metadata: { saveType: "manual", description: "Old version" },
        });

        expect(versionResult.isOk()).toBe(true);
        if (versionResult.isOk()) {
          await context.componentVersionRepository.save(versionResult.value);
          const versionId = versionResult.value.id;

          await new Promise((resolve) => setTimeout(resolve, 10));

          const result = await restoreComponentVersion(context, {
            componentId,
            versionId,
            userId: testUser1Id,
          });

          expect(result.isOk()).toBe(true);
          if (result.isOk()) {
            expect(result.value.updatedAt.getTime()).toBeGreaterThan(
              originalUpdatedAt.getTime(),
            );
          }
        }
      }
    });

    it("復元成功時に復元を記録するバージョンが作成される（手動保存扱い）", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "form" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const versionResult = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: { restored: "content" },
          metadata: { saveType: "manual", description: "Version to restore" },
        });

        expect(versionResult.isOk()).toBe(true);
        if (versionResult.isOk()) {
          await context.componentVersionRepository.save(versionResult.value);
          const versionId = versionResult.value.id;

          const result = await restoreComponentVersion(context, {
            componentId,
            versionId,
            userId: testUser1Id,
          });

          expect(result.isOk()).toBe(true);

          // Check that a new version was created for the restoration
          const versionsResult =
            await context.componentVersionRepository.findByComponentId(
              componentId,
              { page: 1, limit: 10 },
            );
          expect(versionsResult.isOk()).toBe(true);
          if (versionsResult.isOk()) {
            expect(versionsResult.value.items.length).toBeGreaterThanOrEqual(2);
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
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が復元するとAccessDeniedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "media" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const versionResult = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: { version: "old" },
          metadata: { saveType: "manual", description: "Old version" },
        });

        expect(versionResult.isOk()).toBe(true);
        if (versionResult.isOk()) {
          await context.componentVersionRepository.save(versionResult.value);
          const versionId = versionResult.value.id;

          const result = await restoreComponentVersion(context, {
            componentId,
            versionId,
            userId: testUser2Id,
          });

          expect(result.isErr()).toBe(true);
          if (result.isErr()) {
            expect("code" in result.error && result.error.code).toBe(
              ApplicationErrorCode.PERMISSION_DENIED,
            );
          }
        }
      }
    });

    it("存在しないComponentIdで復元するとComponentNotFoundErrorが返る", async () => {
      const fakeComponentId =
        "00000000-0000-0000-0000-000000000000" as ComponentId;
      const fakeVersionId =
        "00000000-0000-0000-0000-000000000001" as ComponentVersionId;

      const result = await restoreComponentVersion(context, {
        componentId: fakeComponentId,
        versionId: fakeVersionId,
        userId: testUser1Id,
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });

    it("存在しないVersionIdで復元するとVersionNotFoundErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "other" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const fakeVersionId =
          "00000000-0000-0000-0000-000000000001" as ComponentVersionId;

        const result = await restoreComponentVersion(context, {
          componentId,
          versionId: fakeVersionId,
          userId: testUser1Id,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.NOT_FOUND,
          );
        }
      }
    });

    it("archivedステータスのコンポーネントを復元するとComponentArchivedErrorが返る", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Archived Component" as ComponentName,
        description: "Archived description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        let component = componentResult.value.data;
        component = { ...component, status: "archived" };
        await context.componentRepository.save(component);
        const componentId = component.id;

        const versionResult = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: { version: "old" },
          metadata: { saveType: "manual", description: "Old version" },
        });

        expect(versionResult.isOk()).toBe(true);
        if (versionResult.isOk()) {
          await context.componentVersionRepository.save(versionResult.value);
          const versionId = versionResult.value.id;

          const result = await restoreComponentVersion(context, {
            componentId,
            versionId,
            userId: testUser1Id,
          });

          expect(result.isErr()).toBe(true);
          if (result.isErr()) {
            expect("code" in result.error && result.error.code).toBe(
              ApplicationErrorCode.INVALID_STATE,
            );
          }
        }
      }
    });
  });
});
