import { beforeEach, describe, expect, it } from "vitest";
import {
  createComponent,
  createComponentVersion,
} from "@/core/domain/component/entity";
import type {
  ComponentCategory,
  ComponentDescription,
  ComponentId,
  ComponentName,
  ComponentTag,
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
import { deleteComponent } from "./deleteComponent";

describe("deleteComponent", () => {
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
    it("所有者がコンポーネントを削除できる", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "layout" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        const result = await deleteComponent(context, {
          componentId,
          userId: testUser1Id,
        });

        expect(result.isOk()).toBe(true);
        if (result.isOk()) {
          expect(result.value.success).toBe(true);
        }

        // Verify component is deleted
        const findResult =
          await context.componentRepository.findById(componentId);
        expect(findResult.isOk()).toBe(true);
        if (findResult.isOk()) {
          expect(findResult.value).toBeNull();
        }
      }
    });

    it("削除成功時にバージョン履歴も削除される", async () => {
      const componentResult = createComponent({
        ownerId: testUser1Id,
        name: "Test Component" as ComponentName,
        description: "Test description" as ComponentDescription,
        category: "content" as ComponentCategory,
        tags: [] as ComponentTag[],
      });

      expect(componentResult.isOk()).toBe(true);
      if (componentResult.isOk()) {
        await context.componentRepository.save(componentResult.value.data);
        const componentId = componentResult.value.data.id;

        // Create some versions
        const version1Result = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(1),
          content: { version: 1 },
          metadata: { saveType: "manual", description: "Version 1" },
        });

        const version2Result = createComponentVersion({
          componentId,
          versionNumber: createVersionNumber(2),
          content: { version: 2 },
          metadata: { saveType: "manual", description: "Version 2" },
        });

        if (version1Result.isOk() && version2Result.isOk()) {
          await context.componentVersionRepository.save(version1Result.value);
          await context.componentVersionRepository.save(version2Result.value);

          // Delete the component
          const result = await deleteComponent(context, {
            componentId,
            userId: testUser1Id,
          });

          expect(result.isOk()).toBe(true);

          // Verify versions are deleted (cascade delete should handle this)
          const versionsResult =
            await context.componentVersionRepository.findByComponentId(
              componentId,
              { page: 1, limit: 10 },
            );
          expect(versionsResult.isOk()).toBe(true);
          if (versionsResult.isOk()) {
            expect(versionsResult.value.items.length).toBe(0);
          }
        }
      }
    });
  });

  describe("異常系", () => {
    it("所有者以外が削除するとAccessDeniedErrorが返る", async () => {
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

        const result = await deleteComponent(context, {
          componentId,
          userId: testUser2Id,
        });

        expect(result.isErr()).toBe(true);
        if (result.isErr()) {
          expect("code" in result.error && result.error.code).toBe(
            ApplicationErrorCode.PERMISSION_DENIED,
          );
        }
      }
    });

    it("存在しないComponentIdで削除するとComponentNotFoundErrorが返る", async () => {
      const fakeComponentId =
        "00000000-0000-0000-0000-000000000000" as ComponentId;

      const result = await deleteComponent(context, {
        componentId: fakeComponentId,
        userId: testUser1Id,
      });

      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect("code" in result.error && result.error.code).toBe(
          ApplicationErrorCode.NOT_FOUND,
        );
      }
    });
  });
});
